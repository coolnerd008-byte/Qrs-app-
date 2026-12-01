import { collection, doc, getDocs, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface VaultItem {
  id: string;
  userId: string;
  title: string;
  type: 'image' | 'discussion' | 'document' | 'link';
  content: string;
  mediaUrl?: string; // GCS or Data URL
  mimeType?: string;
  source?: string; // e.g. 'WhatsApp', 'Google', 'Manual'
  createdAt: string;
  smartAnalysis?: string; // AI analysis summary
}

const LOCAL_STORAGE_KEY = 'personal_vault_items';
const VAULT_LIMIT = 35;

export const VaultService = {
  // Save or update an item
  async saveItem(userId: string | null, item: Omit<VaultItem, 'userId' | 'createdAt'> & { userId?: string, createdAt?: string }): Promise<{ success: boolean; item?: VaultItem; error?: string }> {
    const currentItems = await this.getItems(userId);
    
    // Check limit for new items (if updating, ID already exists in the list)
    const isNew = !currentItems.some(i => i.id === item.id);
    if (isNew && currentItems.length >= VAULT_LIMIT) {
      return { 
        success: false, 
        error: `Personal Vault slots are fully utilized (${currentItems.length}/${VAULT_LIMIT}). Please remove an existing item to free up a vault slot.` 
      };
    }

    const finalItem: VaultItem = {
      ...item,
      userId: userId || 'anonymous',
      createdAt: item.createdAt || new Date().toISOString()
    } as VaultItem;

    if (userId) {
      try {
        // Store in Firestore
        const docRef = doc(db, 'users', userId, 'personal_vault', finalItem.id);
        await setDoc(docRef, finalItem);
        
        // Update local cache as well for offline-first resilience
        this.updateLocalCache(userId, finalItem);
        return { success: true, item: finalItem };
      } catch (err: any) {
        console.warn('[VaultService] Firestore save failed, using offline fallback:', err);
        // Fallback to local storage
        this.saveToLocalStorage(finalItem);
        return { success: true, item: finalItem };
      }
    } else {
      // Offline/anonymous save
      this.saveToLocalStorage(finalItem);
      return { success: true, item: finalItem };
    }
  },

  // Delete an item
  async deleteItem(userId: string | null, itemId: string): Promise<boolean> {
    if (userId) {
      try {
        const docRef = doc(db, 'users', userId, 'personal_vault', itemId);
        await deleteDoc(docRef);
      } catch (err) {
        console.warn('[VaultService] Firestore delete failed:', err);
      }
    }
    
    // Always clean up local storage
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      try {
        const items = JSON.parse(cached) as VaultItem[];
        const filtered = items.filter(i => i.id !== itemId);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
      } catch (e) {
        console.error(e);
      }
    }
    return true;
  },

  // Get all items (Firestore + local fallback/merge)
  async getItems(userId: string | null): Promise<VaultItem[]> {
    let cloudItems: VaultItem[] = [];
    
    if (userId) {
      try {
        const colRef = collection(db, 'users', userId, 'personal_vault');
        const q = query(colRef, orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        
        snap.forEach(docSnap => {
          cloudItems.push(docSnap.data() as VaultItem);
        });
        
        // Sync to local cache
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudItems));
        return cloudItems;
      } catch (err) {
        console.warn('[VaultService] Firestore load failed, falling back to local storage cache:', err);
      }
    }

    // Retrieve from local storage
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (cached) {
      try {
        const items = JSON.parse(cached) as VaultItem[];
        // If logged in but firebase fetch failed, filter for this user
        if (userId) {
          return items.filter(i => i.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        return items.filter(i => i.userId === 'anonymous').sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch {
        return [];
      }
    }
    return [];
  },

  // Helper: Save item to local storage
  saveToLocalStorage(item: VaultItem) {
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    let items: VaultItem[] = [];
    if (cached) {
      try {
        items = JSON.parse(cached);
      } catch (e) {
        items = [];
      }
    }
    
    const idx = items.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      items[idx] = item;
    } else {
      items.unshift(item);
    }
    
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  },

  // Helper: Update a specific item in the local cache
  updateLocalCache(userId: string, item: VaultItem) {
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
    let items: VaultItem[] = [];
    if (cached) {
      try {
        items = JSON.parse(cached);
      } catch {
        items = [];
      }
    }
    const idx = items.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      items[idx] = item;
    } else {
      items.unshift(item);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }
};
