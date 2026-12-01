import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { storage } from './firebase'
import { ref, uploadString, getDownloadURL, uploadBytes } from 'firebase/storage'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getProxyUrl = (url: string) => {
  if (
    !url || 
    url.startsWith('data:') || 
    url.startsWith('/uploads') || 
    url.startsWith('http://localhost') || 
    url.startsWith('https://localhost') ||
    url.includes('firebasestorage.googleapis.com') ||
    url.includes('storage.googleapis.com')
  ) {
    return url;
  }
  
  // Proxy everything else including GCS and Wikimedia to bypass hotlink protection and handle private buckets
  return `/api/proxy-image?url=${encodeURIComponent(url)}`;
};

export const getAssetProxyUrl = (url: string) => {
    return getProxyUrl(url);
};

export const getRobustImageUrl = (url: string, title?: string, modality?: string) => {
  if (!url || url === '') {
    const fileName = title || modality || 'Image';
    return `https://placehold.co/600x400/1e293b/94a3b8?text=${encodeURIComponent(fileName)}`;
  }

  // Handle Wikipedia/Wikimedia common URL pitfalls
  if (url.includes('wikimedia.org') || url.includes('wikipedia.org')) {
    // If it's a "Special:FilePath" URL, ensure it's not double-wrapped or malformed
    if (url.includes('Special:FilePath')) {
      // Ensure it doesn't have trailing garbage often added by LLMs
      url = url.split(/[?#]/)[0];
    }
  }

  return url;
};

export const uploadDataUrlToServer = async (dataUrl: string, originalFilename?: string): Promise<string> => {
  if (!dataUrl) throw new Error("No data URL specified");
  if (!dataUrl.startsWith("data:")) return dataUrl; // already an external url or upload path

  try {
    // 1. Try Firebase Client SDK first (bypasses server permission issues & generates public token)
    try {
      if (storage) {
        const randSuffix = Math.random().toString(36).substring(2, 11);
        const filename = originalFilename 
          ? originalFilename.replace(/[^a-zA-Z0-9.\-_]/g, "_") 
          : `upload_${Date.now()}_${randSuffix}.jpg`;
        const storageRef = ref(storage, `uploads/${filename}`);
        await uploadString(storageRef, dataUrl, 'data_url');
        const downloadUrl = await getDownloadURL(storageRef);
        console.log("Successfully uploaded to Firebase Storage via Client SDK.");
        return downloadUrl;
      }
    } catch (firebaseErr) {
      console.warn("Client-side Firebase upload failed, falling back to server API...", firebaseErr);
    }

    // 2. Fallback
    // If the file is small enough, store it directly as a raw Base64 Data URL.
    // This perfectly guarantees cross-device synchronization when saved to Firestore, 
    // since the server API fallback is ephemeral.
    if (dataUrl.length < 6000000) { // ~5MB to support audio clips!
       console.log("Using raw Data URL for global sync fallback.");
       return dataUrl;
    }

    console.warn("File is large (>5MB). Falling back to ephemeral server API. This file may not sync across all devices globally.");
    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        dataUrl,
        filename: originalFilename
      })
    });
    
    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    const resData = await response.json();
    return resData.url;
  } catch (err) {
    console.error("uploadDataUrlToServer error:", err);
    throw err;
  }
};

export const uploadFileToServer = async (file: File): Promise<string> => {
  try {
    // 1. Try Firebase Client SDK RAW file upload first!
    // This is extremely robust, memory-efficient, and returns a public authenticated download URL.
    try {
      if (storage) {
        const randSuffix = Math.random().toString(36).substring(2, 11);
        const filename = file.name
          ? file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")
          : `upload_${Date.now()}_${randSuffix}.bin`;
        const storageRef = ref(storage, `uploads/${filename}`);
        await uploadBytes(storageRef, file);
        const downloadUrl = await getDownloadURL(storageRef);
        console.log("Successfully uploaded raw File to Firebase Storage via Client SDK.");
        return downloadUrl;
      }
    } catch (firebaseErr) {
      console.warn("Client-side Firebase uploadBytes failed, falling back to DataURL...", firebaseErr);
    }

    // 2. DataURL fallback
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const url = await uploadDataUrlToServer(reader.result as string, file.name);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  } catch (err) {
    console.error("uploadFileToServer outer error:", err);
    throw err;
  }
};
