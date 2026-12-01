import { safeGetStorage, safeSetStorage, safeRemoveStorage } from '../lib/storage';
import { collection, doc, getDoc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { getProxyUrl, uploadDataUrlToServer } from '../lib/utils';
import { UsageTracker } from '../lib/usageTracker';

export interface ClinicalAsset {
  questionId: string;
  imageUrl: string;
  diagnosis: string;
  modality: string;
  updatedAt: any;
}

let assetCache: Record<string, string> = {};
const CACHE_DURATION = 86400000; // 24 hours
const CACHE_PREFIX = 'asset_cache_';
const TIME_PREFIX = 'asset_time_';

export const ClinicalAssetService = {
  async getAsset(questionId: string): Promise<string | null> {
    // 1. Check in-memory
    if (assetCache[questionId]) return assetCache[questionId];

    // 2. Check localStorage
    const cachedUrl = safeGetStorage(CACHE_PREFIX + questionId);
    if (cachedUrl) {
      assetCache[questionId] = cachedUrl;
      return cachedUrl;
    }

    try {
      // 3. Try Firestore first as it is stable, persistent, and survives server scale-downs!
      try {
        const snap = await getDoc(doc(db, 'clinicalAssets', questionId));
        if (snap.exists() && snap.data().imageUrl) {
          const url = snap.data().imageUrl;
          assetCache[questionId] = url;
          safeSetStorage(CACHE_PREFIX + questionId, url);
          return url;
        }
      } catch (fsErr) {
        console.warn('Firestore getAsset failed, trying GCS REST API:', fsErr);
      }

      // 4. Fetch full map from server (GCS REST API)
      const res = await fetch('/api/gcs/clinical-assets');
      if (res.ok) {
        const assets = await res.json();
        const imageUrl = assets[questionId];
        if (imageUrl) {
          assetCache[questionId] = imageUrl;
          safeSetStorage(CACHE_PREFIX + questionId, imageUrl);
          return imageUrl;
        }
      }
      return null;
    } catch (e) {
      console.warn('ClinicalAssetService.getAsset error:', e);
      return null;
    }
  },

  async saveAsset(questionId: string, imageUrl: string, diagnosis: string, modality: string) {
    try {
      let finalUrl = imageUrl;

      // Internalize if it's external or dataUrl
      if (imageUrl.startsWith('data:') || !imageUrl.includes(window.location.hostname)) {
        try {
          const proxyUrl = imageUrl.startsWith('data:') ? imageUrl : getProxyUrl(imageUrl);
          const response = await fetch(proxyUrl);
          if (response.ok) {
            const blob = await response.blob();
            const extension = imageUrl.includes('data:') ? 'jpg' : (imageUrl.split('.').pop()?.split('?')[0] || 'jpg');
            
            const reader = new FileReader();
            const base64DataUrl = await new Promise<string>((resolve, reject) => {
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
            
            finalUrl = await uploadDataUrlToServer(base64DataUrl, `clinical_assets_${questionId}.${extension}`);
            console.log(`Successfully internalized asset for ${questionId}: ${finalUrl}`);
          }
        } catch (uploadError) {
          console.warn('Failed to internalize asset, falling back to original URL:', uploadError);
        }
      }

      // 1. Save directly to Firestore for bulletproof persistence
      try {
        await setDoc(doc(db, 'clinicalAssets', questionId), {
          questionId,
          imageUrl: finalUrl,
          diagnosis,
          modality,
          updatedAt: new Date().toISOString()
        });
        console.log(`Firestore saved clinicalAsset: ${questionId}`);
      } catch (fsErr) {
        console.warn('Firestore saveAsset failed:', fsErr);
      }

      // 2. Save to server-side GCS REST API
      try {
        await fetch('/api/gcs/clinical-assets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId, imageUrl: finalUrl, diagnosis, modality })
        });
      } catch (gcsErr) {
        console.warn('GCS saveAsset failed, but Firestore is updated:', gcsErr);
      }
      
      // Update caches
      assetCache[questionId] = finalUrl;
      safeSetStorage(CACHE_PREFIX + questionId, finalUrl);
      
      return true;
    } catch (e) {
      console.error('ClinicalAssetService.saveAsset error:', e);
      return false;
    }
  },

  async deleteAsset(questionId: string) {
    try {
      // 1. Delete from Firestore
      try {
        await deleteDoc(doc(db, 'clinicalAssets', questionId));
        console.log(`Firestore deleted clinicalAsset: ${questionId}`);
      } catch (fsErr) {
        console.warn('Firestore deleteAsset failed:', fsErr);
      }

      // 2. Delete from GCS
      try {
        await fetch('/api/gcs/clinical-assets/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId })
        });
      } catch (gcsErr) {
        console.warn('GCS deleteAsset failed:', gcsErr);
      }
      
      delete assetCache[questionId];
      safeRemoveStorage(CACHE_PREFIX + questionId);
      
      return true;
    } catch (e) {
      console.error('ClinicalAssetService.deleteAsset error:', e);
      return false;
    }
  }
};
