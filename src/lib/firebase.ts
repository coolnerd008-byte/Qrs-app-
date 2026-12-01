import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '@/firebase-applet-config.json';
import { isQuotaExceeded } from './firestoreErrorHandler';

const app = initializeApp(firebaseConfig);

// Setup a global self-healing error handler for Firestore cache corruption
if (typeof window !== 'undefined') {
  const handleFirestoreAssertionError = (errorMsg: string, errorStack: string) => {
    if (
      errorMsg.includes('Assertion Failed') || 
      errorMsg.includes('firebase_firestore') ||
      errorStack.includes('firebase_firestore') ||
      errorMsg.includes("'Te'") ||
      errorStack.includes("'Te'")
    ) {
      console.warn("[Firestore Recovery] Detected critical cache error. Fallback to memory-only local cache.");
      localStorage.setItem('firestore_force_memory_cache', 'true');
      
      const lastReload = localStorage.getItem('firestore_recovery_reload') || '0';
      if (Date.now() - parseInt(lastReload, 10) > 12000) {
        localStorage.setItem('firestore_recovery_reload', Date.now().toString());
        // Do not automatically reload to prevent losing user state when returning to tab
      }
    }
  };

  window.addEventListener('error', (event) => {
    handleFirestoreAssertionError(event.message || '', event.error?.stack || '');
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = (reason instanceof Error ? reason.message : String(reason)) || '';
    const stack = (reason instanceof Error ? reason.stack : '') || '';
    handleFirestoreAssertionError(msg, stack);
  });
}

const getLocalCacheConfig = () => {
  try {
    if (typeof window === 'undefined' || !window.indexedDB) {
      console.log("[Firestore] No IndexedDB detected. Using memoryLocalCache.");
      return memoryLocalCache();
    }

    // Sandboxed preview iframes frequently block or partition IndexedDB access
    if (window.self !== window.top) {
      console.log("[Firestore] Inside sandboxed iframe. Using memoryLocalCache.");
      return memoryLocalCache();
    }

    if (localStorage.getItem('firestore_force_memory_cache') === 'true') {
      console.log("[Firestore] Force memory cache mode. Using memoryLocalCache.");
      return memoryLocalCache();
    }

    return persistentLocalCache({ tabManager: persistentMultipleTabManager() });
  } catch (e) {
    console.warn("[Firestore] Failed to check / configure cache, using memoryLocalCache:", e);
    return memoryLocalCache();
  }
};

// CRITICAL: The app will break without this database ID line.
export const db = initializeFirestore(app, {
  localCache: getLocalCacheConfig()
}, firebaseConfig.firestoreDatabaseId as string);

export const auth = getAuth(app);
export const storage = getStorage(app);

// CRITICAL CONSTRAINT: When the application initially boots, call getFromServer to test the connection.
async function testConnection() {
  if (isQuotaExceeded()) {
    console.warn("Firestore quota is currently exceeded according to local tracking. Skipping connectivity test.");
    return;
  }
  try {
    const testDoc = doc(db, '_connection_test_', 'health_check');
    await Promise.race([
      getDocFromServer(testDoc),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
    ]);
    console.log("Firestore backend reached successfully via forced long-polling.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('Quota limit exceeded')) {
       localStorage.setItem('firestore_quota_exceeded', Date.now().toString());
    }
    console.warn("[Firestore] Connectivity test failed or timed out.");
    console.info("TIP: 'Could not reach Cloud Firestore' is often caused by browser ad-blockers or corporate proxies blocking Firebase domains. The app will continue in offline mode.");
    if (error instanceof Error) {
      console.log("Details:", error.message);
    }
  }
}

testConnection();

