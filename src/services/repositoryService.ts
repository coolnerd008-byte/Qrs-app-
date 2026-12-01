import { uploadDataUrlToServer } from '../lib/utils';
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

let communityCasesCache: any[] | null = null;
let communityCasesTimestamp: number = 0;
const CACHE_DURATION = 1000 * 5; // 5 seconds in-memory cache to stay fluid but update frequently

export const RepositoryService = {
  async curateImage(base64Image: string, tags: string[], relatedVignetteConcept: string, analysis: string, uploadedBy: string) {
    try {
      // Use server-side GCS upload
      const fileName = `curated_${Date.now()}_${uploadedBy}.jpg`;
      const imageUrl = await uploadDataUrlToServer(base64Image, fileName);
      return imageUrl;
    } catch (e) {
      console.error("Failed to curate image:", e);
      throw e;
    }
  },

  async saveCommunityCase(base64Image: string, vignette: string, diagnosis: string, category: string, visitorId: string, source: string) {
    try {
      let imageUrl = base64Image;
      if (base64Image.startsWith('data:')) {
        imageUrl = await uploadDataUrlToServer(base64Image);
      }
      
      const caseData = {
        imageUrls: [imageUrl],
        vignette,
        diagnosis,
        category,
        visitorId,
        source
      };
      
      await this.saveOrUpdateCaseDirect(null, caseData);
      return true;
    } catch (e) {
      console.error("Failed to save GCS community case:", e);
      return false;
    }
  },

  async getCommunityCases(category?: string) {
    // Return cached if valid
    if (communityCasesCache && (Date.now() - communityCasesTimestamp < CACHE_DURATION)) {
      return category ? communityCasesCache.filter(c => c.category === category) : communityCasesCache;
    }

    try {
      // 1. Fetch from GCS as base / original backup
      let serverCases: any[] = [];
      try {
        const res = await fetch('/api/gcs/community-cases');
        if (res.ok) {
          serverCases = await res.json();
        }
      } catch (e) {
        console.warn("Could not download cases from GCS REST api:", e);
      }

      // 2. Query Firestore 'communityCases' collection to sync any cloud-persisted ones
      let firestoreCases: any[] = [];
      try {
        const querySnapshot = await getDocs(collection(db, 'communityCases'));
        querySnapshot.forEach((docRef) => {
          firestoreCases.push({ id: docRef.id, ...docRef.data() });
        });
      } catch (e) {
        console.warn("Could not fetch from Firestore 'communityCases':", e);
      }

      // 3. Merge them securely (de-duplicate by ID, keeping Firestore version as priority)
      const mergedMap = new Map<string, any>();
      serverCases.forEach(c => {
        if (c && c.id) mergedMap.set(c.id, c);
      });
      firestoreCases.forEach(c => {
        if (c && c.id) mergedMap.set(c.id, c);
      });

      const data = Array.from(mergedMap.values());
      
      // Ensure the array structure is sorted newest first if they have createdAt
      const sortedData = data.sort((a: any, b: any) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });

      communityCasesCache = sortedData;
      communityCasesTimestamp = Date.now();

      return category ? sortedData.filter(c => c.category === category) : sortedData;
    } catch (e: any) {
      console.warn("Could not download cases. Error:", e.message);
      return [];
    }
  },

  async saveOrUpdateCaseDirect(id: string | null, caseData: any) {
    try {
      const generatedId = id || `case_${Date.now()}__${Math.random().toString(36).substring(2, 11)}`;
      
      // Save directly to Firestore for bulletproof persistence across all devices forever!
      try {
        await setDoc(doc(db, 'communityCases', generatedId), {
          ...caseData,
          id: generatedId,
          createdAt: caseData.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        console.log("Successfully persisted case in Firestore:", generatedId);
      } catch (fsErr) {
        console.warn("Firestore save failed, falling back purely to GCS REST API:", fsErr);
      }

      // We still update GCS so both endpoints are aligned
      let saved = { id: generatedId, ...caseData };
      try {
        const res = await fetch('/api/gcs/community-cases', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            id: generatedId,
            ...caseData
          })
        });
        if (res.ok) {
          saved = await res.json();
        }
      } catch (e) {
        console.warn("GCS save failed, but Firestore was updated:", e);
      }

      this.clearCommunityCasesCache();
      return saved;
    } catch (e) {
      console.error("Failed to save or update case on GCS:", e);
      throw e;
    }
  },

  async deleteCaseDirect(id: string) {
    try {
      // 1. Delete from Firestore
      try {
        await deleteDoc(doc(db, 'communityCases', id));
        console.log("Successfully deleted case from Firestore:", id);
      } catch (fsErr) {
        console.warn("Firestore delete failed:", fsErr);
      }

      // 2. Delete from GCS server backup
      try {
        const res = await fetch('/api/gcs/community-cases/delete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ id })
        });
        if (!res.ok) throw new Error("Server GCS/Local database failed to delete case");
      } catch (e) {
        console.warn("GCS delete failed, but Firestore is deleted.");
      }
      
      this.clearCommunityCasesCache();
      return true;
    } catch (e) {
      console.error("Failed to delete case on GCS:", e);
      throw e;
    }
  },

  async getDeletedStaticCases(): Promise<string[]> {
    try {
      // 1. Fetch from Firestore (settings/deletedStaticCases)
      try {
        const snap = await getDoc(doc(db, 'settings', 'deletedStaticCases'));
        if (snap.exists() && Array.isArray(snap.data().ids)) {
          return snap.data().ids;
        }
      } catch (fsErr) {
        console.warn("Firestore getDeletedStaticCases failed, falling back to REST:", fsErr);
      }

      // 2. Fetch from REST api as backup
      const res = await fetch('/api/gcs/deleted-static-cases');
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch (e) {
      console.error("getDeletedStaticCases error:", e);
      return [];
    }
  },

  async addDeletedStaticCase(id: string): Promise<boolean> {
    try {
      // 1. Write/merge in Firestore
      try {
        const docRef = doc(db, 'settings', 'deletedStaticCases');
        const snap = await getDoc(docRef);
        let ids: string[] = [];
        if (snap.exists() && Array.isArray(snap.data().ids)) {
          ids = snap.data().ids;
        }
        if (!ids.includes(id)) {
          ids.push(id);
          await setDoc(docRef, { ids, updatedAt: new Date().toISOString() });
        }
        console.log("Firestore registered static deletion of:", id);
      } catch (fsErr) {
        console.warn("Firestore sync of deleted static case failed:", fsErr);
      }

      // 2. REST server backup
      const res = await fetch('/api/gcs/deleted-static-cases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id })
      });
      return res.ok;
    } catch (e) {
      console.error("addDeletedStaticCase error:", e);
      return false;
    }
  },

  clearCommunityCasesCache() {
    communityCasesCache = null;
    communityCasesTimestamp = 0;
  }
};
