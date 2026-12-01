import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Stethoscope, Save, Edit2, Upload, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { BookmarkService } from '../services/BookmarkService';
import { useUsageLimit } from '../hooks/useUsageLimit';
import { cn, uploadFileToServer, getAssetProxyUrl } from '../lib/utils';
import { doc, getDocs, getDoc, collection, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType, isQuotaExceeded } from '../lib/firestoreErrorHandler';

type Post = 'aortic' | 'pulmonic' | 'tricuspid' | 'mitral';

const POSTS: Post[] = ['aortic', 'pulmonic', 'tricuspid', 'mitral'];

export interface MannequinCase {
  id: string;
  name: string;
  primaryPost: Post;
  secondaryPost?: Post;
  soundUrl: string;
  instructorKey?: string;
}

const getVolumeForPost = (primary: Post, active: Post) => {
  if (primary === active) return 1.0; 
  
  const distances: Record<Post, Record<Post, number>> = {
    aortic: { aortic: 1.0, pulmonic: 0.85, tricuspid: 0.70, mitral: 0.55 }, 
    pulmonic: { aortic: 0.85, pulmonic: 1.0, tricuspid: 0.75, mitral: 0.60 },
    tricuspid: { aortic: 0.70, pulmonic: 0.75, tricuspid: 1.0, mitral: 0.85 },
    mitral: { aortic: 0.55, pulmonic: 0.60, tricuspid: 0.85, mitral: 1.0 },
  };
  return distances[primary][active];
};

const STORAGE_BASE_URL = 'https://storage.googleapis.com/gen-lang-client-0094673033.firebasestorage.app/sounds';

const DISEASES: MannequinCase[] = [
  {
    id: 'NORMAL',
    name: 'Healthy 25yo adult',
    primaryPost: 'aortic',
    soundUrl: `${STORAGE_BASE_URL}/normal_heart.wav`,
  },
  {
    id: 'AS',
    name: '72yo M with exertional syncope and chest pain',
    primaryPost: 'aortic',
    soundUrl: `${STORAGE_BASE_URL}/aortic_stenosis.wav`,
  },
  {
    id: 'MR',
    name: '55yo M with acute dyspnea following an MI',
    primaryPost: 'mitral',
    soundUrl: `${STORAGE_BASE_URL}/mitral_regurgitation.wav`,
  },
  {
    id: 'AR',
    name: '45yo F with bounding pulses and wide pulse pressure',
    primaryPost: 'aortic',
    soundUrl: `${STORAGE_BASE_URL}/aortic_regurgitation.wav`,
  },
  {
    id: 'MS',
    name: 'Young female with SOB and palpitations',
    primaryPost: 'mitral',
    soundUrl: `${STORAGE_BASE_URL}/mitral_stenosis.wav`,
  },
  {
    id: 'VSD',
    name: 'Neonate with poor feeding and sweating',
    primaryPost: 'tricuspid',
    soundUrl: `${STORAGE_BASE_URL}/vsd_sounds.wav`,
  },
  {
    id: 'ASD',
    name: '30yo F with progressive dyspnea and RV heave',
    primaryPost: 'pulmonic',
    soundUrl: `${STORAGE_BASE_URL}/asd_sounds.wav`,
  }
];

export function InteractiveMannequin({ isAdmin: propIsAdmin }: { isAdmin?: boolean }) {
  const isDeployed = (import.meta as any).env?.PROD || (
    typeof window !== 'undefined' && 
    window.location && 
    window.location.hostname && 
    !window.location.hostname.includes('ais-dev-') && 
    !window.location.hostname.includes('localhost') && 
    window.location.hostname !== '127.0.0.1'
  );
  const isAdmin = propIsAdmin && !isDeployed;

  const [selectedCaseId, setSelectedCaseId] = useState(DISEASES[0].id);
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [findings, setFindings] = useState('');
  const [keyRevealed, setKeyRevealed] = useState(false);

  useEffect(() => {
    setKeyRevealed(false);
  }, [selectedCaseId]);
  const [customCases, setCustomCases] = useState<Record<string, MannequinCase>>({});
  
  const isProduction = (import.meta as any).env?.MODE === 'production';
  const canEdit = isAdmin;

  const { incrementUsage } = useUsageLimit();
  
  const saveToLibrary = async () => {
    if (!auth.currentUser) return;
    await BookmarkService.bookmarkItem(auth.currentUser.uid, {
        userId: auth.currentUser.uid,
        itemId: selectedCaseId,
        itemType: 'CASE',
        title: currentDisease.name,
        metadata: { findings }
    });
    await incrementUsage();
    alert('Saved to library!');
  };

  const addFinding = (finding: string) => {
    setFindings(prev => prev + (prev ? '\n' : '') + finding);
  };
  
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPrimaryPost, setEditPrimaryPost] = useState<Post>('mitral');
  const [editSecondaryPost, setEditSecondaryPost] = useState<Post | undefined>(undefined);
  const [editSoundUrl, setEditSoundUrl] = useState('');
  const [editInstructorKey, setEditInstructorKey] = useState('');
  const [uploading, setUploading] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [deletedCaseIds, setDeletedCaseIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('deletedMannequinBuiltinsCache');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  // Merge default cases with custom cases and filter out deleted ids
  const filteredBuiltins = DISEASES.filter(d => !deletedCaseIds.includes(d.id));
  const mergedCasesMap = new Map<string, MannequinCase>();
  filteredBuiltins.forEach(d => mergedCasesMap.set(d.id, d));
  Object.values(customCases).forEach(c => {
    if (c && c.id && !deletedCaseIds.includes(c.id)) {
      mergedCasesMap.set(c.id, c);
    }
  });
  const allCases = Array.from(mergedCasesMap.values());
  const currentDisease = mergedCasesMap.get(selectedCaseId) || allCases[0] || DISEASES[0];

  useEffect(() => {
    const fetchMannequinData = async () => {
      const CACHE_KEY = 'mannequinCasesCache';
      const DELETED_CACHE_KEY = 'deletedMannequinBuiltinsCache';
      
      const cachedData = localStorage.getItem(CACHE_KEY);
      const cachedDeleted = localStorage.getItem(DELETED_CACHE_KEY);
      
      if (cachedData) {
        setCustomCases(JSON.parse(cachedData));
      }
      if (cachedDeleted) {
        setDeletedCaseIds(JSON.parse(cachedDeleted));
      }
      
      try {
          // Load settings (deleted IDs) first to ensure they are available for filtering
          try {
              const settingsDoc = await getDoc(doc(db, 'settings', 'mannequin'));
              if (settingsDoc.exists()) {
                 const deleted = settingsDoc.data().deletedBuiltins || [];
                 setDeletedCaseIds(deleted);
                 localStorage.setItem(DELETED_CACHE_KEY, JSON.stringify(deleted));
              }
          } catch (e) {
              console.warn("Could not load settings:", e);
          }

          // 1. Try Firestore: First fetch all individual documents in collection 'mannequinCases'
          let firestoreCases: Record<string, MannequinCase> = {};
          let firestoreSuccess = false;
          try {
            const querySnap = await getDocs(collection(db, 'mannequinCases'));
            querySnap.forEach((doc) => {
              const data = doc.data();
              firestoreCases[doc.id] = { id: doc.id, ...data } as MannequinCase;
            });
            firestoreSuccess = true;
          } catch (e) {
            console.warn("Collection 'mannequinCases' fetch failed:", e);
          }

          // Then merge with single doc appData/mannequinCases if available
          try {
            const docRef = doc(db, 'appData', 'mannequinCases');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
               const appDataMap = docSnap.data().cases || {};
               firestoreCases = { ...firestoreCases, ...appDataMap };
               firestoreSuccess = true;
            }
          } catch (e) {
            console.warn("Single doc appData/mannequinCases fetch failed:", e);
          }

          // 2. Try GCS backup
          let gcsCases: Record<string, MannequinCase> = {};
          let gcsSuccess = false;
          try {
            const res = await fetch('/api/gcs/mannequin-cases');
            if (res.ok) {
              gcsCases = await res.json();
              gcsSuccess = true;
            }
          } catch (e) {
            console.warn("GCS fetch failed:", e);
          }

          let mergedCases: Record<string, MannequinCase> = {};
          if (firestoreSuccess || gcsSuccess) {
            // Robust merge: GCS has unlimited capacity and fully supports base64 audio clips.
            // If a case has a fully-formed base64 soundUrl in GCS, do not let an empty/truncated
            // Firestore soundUrl overwrite it.
            const allKeys = new Set([...Object.keys(gcsCases), ...Object.keys(firestoreCases)]);
            allKeys.forEach(key => {
              const gcsCase = gcsCases[key];
              const fsCase = firestoreCases[key];
              if (gcsCase && fsCase) {
                const fsSound = fsCase.soundUrl || '';
                const gcsSound = gcsCase.soundUrl || '';
                // If GCS sound URL is base64 and Firestore is not, use GCS sound URL
                if (gcsSound.startsWith('data:') && !fsSound.startsWith('data:')) {
                  mergedCases[key] = { ...fsCase, soundUrl: gcsSound };
                } else if (gcsSound && !fsSound) {
                  mergedCases[key] = { ...fsCase, soundUrl: gcsSound };
                } else {
                  mergedCases[key] = { ...gcsCase, ...fsCase };
                }
              } else if (fsCase) {
                mergedCases[key] = fsCase;
              } else {
                mergedCases[key] = gcsCase;
              }
            });
          } else {
            // Offline fallback: Merge local cache and whatever we might have
            const parsedCache = cachedData ? JSON.parse(cachedData) : {};
            const baseMerge = { ...gcsCases, ...firestoreCases };
            mergedCases = { ...parsedCache, ...baseMerge };
          }
          
          setCustomCases(mergedCases);
          localStorage.setItem(CACHE_KEY, JSON.stringify(mergedCases));
        } catch (e) {
          console.warn("Fetch failed, using cache:", e);
        }
    };
    fetchMannequinData();
  }, []);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const url = await uploadFileToServer(file);
      setEditSoundUrl(url);
    } catch (error: any) {
      console.error("Audio upload failed:", error);
      alert("Failed to upload audio. Please try another audio file.");
    } finally {
      setUploading(false);
    }
  };

// ... (skipping some parts)
  const handleSaveVignette = async () => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    if (!editName || !editSoundUrl) {
      alert("Name and Sound URL are required.");
      return;
    }
    
    try {
      const dataToSave = {
        name: editName,
        primaryPost: editPrimaryPost,
        secondaryPost: editSecondaryPost,
        soundUrl: editSoundUrl,
        instructorKey: editInstructorKey,
        createdBy: auth.currentUser?.uid || 'admin',
        updatedAt: serverTimestamp()
      };
      
      const isBuiltinOverride = !selectedCaseId.startsWith('custom_');
      const newId = isCreatingNew || isBuiltinOverride ? `custom_${Date.now()}` : selectedCaseId;
      const savedCase = { id: newId, ...dataToSave } as MannequinCase;
      
      const newCasesMap = { ...customCases, [newId]: savedCase };
      
      // If overriding a built-in, mark the built-in as deleted effectively hiding it
      if (isBuiltinOverride && !isCreatingNew) {
        const updatedDeleted = Array.from(new Set([...deletedCaseIds, selectedCaseId]));
        setDeletedCaseIds(updatedDeleted);
        localStorage.setItem('deletedMannequinBuiltinsCache', JSON.stringify(updatedDeleted));
        try {
          await setDoc(doc(db, 'settings', 'mannequin'), { deletedBuiltins: updatedDeleted }, { merge: true });
        } catch (e) {}
      }

      setCustomCases(newCasesMap);
      
      try {
        await setDoc(doc(db, 'mannequinCases', newId), dataToSave, { merge: true });
        await setDoc(doc(db, 'appData', 'mannequinCases'), { cases: newCasesMap }, { merge: true });
      } catch (firestoreErr) {
        console.warn("Firestore save failed, falling back to GCS and local:", firestoreErr);
      }
      
      // 2. Save to GCS backup
      try {
        await fetch('/api/gcs/mannequin-cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCasesMap)
        });
      } catch (e) {
        console.warn("GCS backup failed:", e);
      }
      
      // Update cache safely instead of blowing it away, to protect against quota limits
      try {
        const existingCache = JSON.parse(localStorage.getItem('mannequinCasesCache') || '{}');
        existingCache[newId] = savedCase;
        localStorage.setItem('mannequinCasesCache', JSON.stringify(existingCache));
        localStorage.setItem('mannequinCaseTimestamp', Date.now().toString());
      } catch (err) {
        console.warn("Could not update local cache", err);
      }
      
      setSelectedCaseId(newId);
      setIsEditing(false);
      setIsCreatingNew(false);
      alert("Vignette updated and saved successfully.");
    } catch (e: any) {
      console.error(e);
      if (e.message?.includes('too large')) {
        alert("Failed to save: The audio file is too large for the database. Please try a smaller audio clip (< 500KB) or ensure Firebase Storage is properly configured.");
      } else {
        alert("Failed to save pathology. Check your connection or administrative permissions.");
      }
    }
  };

  const createNewVignette = () => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    setIsCreatingNew(true);
    setEditName('New Vignette');
    setEditPrimaryPost('mitral');
    setEditSecondaryPost(undefined);
    setEditSoundUrl('');
    setEditInstructorKey('');
    setIsEditing(true);
  };

  const editCurrentVignette = (id?: string) => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    const targetId = id || selectedCaseId;
    const caseToEdit = mergedCasesMap.get(targetId);
    if (!caseToEdit) return;
    
    setEditName(caseToEdit.name);
    setEditPrimaryPost(caseToEdit.primaryPost);
    setEditSecondaryPost(caseToEdit.secondaryPost);
    setEditSoundUrl(caseToEdit.soundUrl);
    setEditInstructorKey(caseToEdit.instructorKey || (caseToEdit as any).keyFinding || '');
    setIsEditing(true);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const deleteVignette = async (id?: string) => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    const targetId = id || selectedCaseId;
    const caseToDelete = mergedCasesMap.get(targetId);
    if (!caseToDelete) return;
    
    if (!confirm(`Are you sure you want to delete "${caseToDelete.name}"?`)) return;

    setIsDeleting(true);
    try {
      // Register deleted ID across both custom and built-ins to prevent any sync resurrection
      const updatedDeleted = Array.from(new Set([...deletedCaseIds, caseToDelete.id]));
      setDeletedCaseIds(updatedDeleted);
      localStorage.setItem('deletedMannequinBuiltinsCache', JSON.stringify(updatedDeleted));
      try {
        await setDoc(doc(db, 'settings', 'mannequin'), { deletedBuiltins: updatedDeleted }, { merge: true });
      } catch (e) {
        console.warn("Could not save settings delete:", e);
      }

      if (caseToDelete.id.startsWith('custom_')) {
        const newCasesMap = { ...customCases };
        delete newCasesMap[caseToDelete.id];
        setCustomCases(newCasesMap);
        
        try {
          // 1. Delete/Update Firestore:
          // A. Delete from collection 'mannequinCases'
          await deleteDoc(doc(db, 'mannequinCases', caseToDelete.id));
          
          // B. Update legacy doc appData/mannequinCases
          await setDoc(doc(db, 'appData', 'mannequinCases'), { cases: newCasesMap }, { merge: false });
        } catch (firestoreErr) {
          console.warn("Firestore delete failed, falling back to GCS and local:", firestoreErr);
        }
        
        // 2. Update GCS backup
        try {
          await fetch('/api/gcs/mannequin-cases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCasesMap)
          });
        } catch (e) {
          console.warn("GCS backup update failed:", e);
        }
        
        try {
            localStorage.setItem('mannequinCasesCache', JSON.stringify(newCasesMap));
        } catch(e) {}
      }
      
      // Select next available case
      const availableCases = allCases.filter(c => c.id !== caseToDelete.id);
      if (availableCases.length > 0) {
        setSelectedCaseId(availableCases[0].id);
      } else if (DISEASES.length > 0) {
        // Fallback to first possible builtin if everything else is gone
        setSelectedCaseId(DISEASES[0].id);
      }
      
      setActivePost(null);
      setIsPlaying(false);
      setIsEditing(false);
      alert("Vignette deleted successfully.");
    } catch (e: any) {
      console.error("Delete failed:", e);
      const msg = e instanceof Error ? e.message : String(e);
      alert("Error deleting vignette: " + (msg.includes('permission') ? "Permission denied" : msg));
    } finally {
      setIsDeleting(false);
    }
  };

  const restoreBuiltins = async () => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    if (!confirm("Are you sure you want to restore all pre-loaded standard vignettes (cardiovascular auscultation)?")) return;
    setDeletedCaseIds([]);
    localStorage.removeItem('deletedMannequinBuiltinsCache');
    try {
      await setDoc(doc(db, 'settings', 'mannequin'), { deletedBuiltins: [] }, { merge: true });
      alert("All standard vignettes have been restored successfully!");
    } catch (e) {
      console.warn("Could not clear settings in Firestore, restored locally:", e);
      alert("Standard vignettes restored locally.");
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const handleError = (e: any) => {
      console.error("Audio element error:", e);
      const error = audio.error;
      if (error) {
        console.error("Audio Error Details:", {
          code: error.code,
          message: error.message
        });
      }
    };
    
    audio.addEventListener('error', handleError);
    return () => audio.removeEventListener('error', handleError);
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      if (activePost && isPlaying) {
        
        const rawSrc = isEditing ? editSoundUrl : currentDisease.soundUrl;
        const targetSrc = getAssetProxyUrl(rawSrc);
        
        if (!targetSrc) {
           console.warn("No sound URL provided for this vignette.");
           audioRef.current.pause();
           return;
        }

        // Update audio source if it changed
        // We also use load() to ensure the browser processes the new source.
        if ((audioRef.current as any)._rawSrc !== targetSrc) {
           // Handle CORS for external URLs
           if (targetSrc.startsWith('http')) {
             audioRef.current.crossOrigin = "anonymous";
           } else {
             audioRef.current.removeAttribute('crossOrigin');
           }
           
           audioRef.current.src = targetSrc;
           (audioRef.current as any)._rawSrc = targetSrc;
           audioRef.current.load();
        }

        const primary = isEditing ? editPrimaryPost : currentDisease.primaryPost;
        const vol = getVolumeForPost(primary, activePost); 
        audioRef.current.volume = vol;
        
        // Ensure source exists before playing
        if (audioRef.current.src && audioRef.current.paused) {
            audioRef.current.play().catch(e => {
            if (e.name === 'NotSupportedError') {
                console.warn('Browser does not support this audio format:', e);
            } else if (e.name !== 'AbortError') {
               console.warn('Audio play failed:', e);
            }
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [activePost, isPlaying, selectedCaseId, currentDisease, isEditing, editSoundUrl, editPrimaryPost]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handlePostClick = (post: Post) => {
    let nextPlaying = isPlaying;
    let nextPost = activePost;

    if (activePost === post) {
      nextPlaying = !isPlaying;
      setIsPlaying(nextPlaying);
    } else {
      nextPost = post;
      nextPlaying = true;
      setActivePost(post);
      setIsPlaying(true);
    }

    if (audioRef.current) {
      if (nextPlaying && nextPost) {
        const rawSrc = isEditing ? editSoundUrl : currentDisease.soundUrl;
        const targetSrc = getAssetProxyUrl(rawSrc);
        if (targetSrc) {
          if ((audioRef.current as any)._rawSrc !== targetSrc) {
            if (targetSrc.startsWith('http')) {
              audioRef.current.crossOrigin = "anonymous";
            } else {
              audioRef.current.removeAttribute('crossOrigin');
            }
            audioRef.current.src = targetSrc;
            (audioRef.current as any)._rawSrc = targetSrc;
            audioRef.current.load();
          }
          const primary = isEditing ? editPrimaryPost : currentDisease.primaryPost;
          const vol = getVolumeForPost(primary, nextPost);
          audioRef.current.volume = vol;
          if (audioRef.current.paused) {
            audioRef.current.play().catch(e => {
              if (e.name === 'NotSupportedError') {
                console.warn('Browser does not support this audio format:', e);
              } else if (e.name !== 'AbortError') {
                console.warn("Direct play failed, fallback to effect-guided play:", e);
              }
            });
          }
        }
      } else {
        audioRef.current.pause();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start bg-black/50 p-4 rounded-[1.5rem] border border-white/10 mt-4 w-full max-w-4xl mx-auto">
      {/* Left Column: Vignettes List + Mannequin */}
      <div className="space-y-4">
        <div className="border border-brand-teal/20 bg-black/40 backdrop-blur-md rounded-2xl p-4 space-y-4 shadow-sm w-full">
            <div className="flex flex-col gap-3 border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-teal" />
                <h4 className="text-xs font-black text-white uppercase tracking-[0.2em]">Cardiovascular Auscultation Vignettes</h4>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-teal/80 bg-brand-teal/10 px-2.5 py-1 rounded">
                  {Object.values(allCases).length} Cases Available
                </span>
                <div className="flex gap-2">
                  {deletedCaseIds.length > 0 && (
                    <button
                      onClick={restoreBuiltins}
                      className="px-2.5 py-1 bg-amber-500/20 text-amber-200 border border-amber-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer hover:bg-amber-500 hover:text-black"
                    >
                      Restore Defaults
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      onClick={createNewVignette}
                      className="px-2.5 py-1 bg-brand-teal text-black rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer hover:bg-white"
                    >
                      + Add Vignette
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                {allCases.map((caseItem, index) => {
                    const isSelected = selectedCaseId === caseItem.id;
                    const isEditingThis = isEditing && isSelected;
                    return (
                        <div key={caseItem.id} className={cn("p-3 rounded-2xl border border-white/5 bg-white/5 flex flex-col justify-between gap-1 hover:border-brand-teal/20 transition-all cursor-pointer", isSelected && "border-brand-teal/40 bg-brand-teal/5")} onClick={() => { setSelectedCaseId(caseItem.id); setActivePost(null); setIsPlaying(false); }}>
                            <div className="flex items-center justify-between gap-2">
                                <h5 className="text-[11px] font-black text-slate-200 leading-snug">Vignette {index + 1}</h5>
                                {isAdmin && !isEditingThis && (
                                   <div className="flex items-center gap-2">
                                       <button onClick={(e) => { e.stopPropagation(); editCurrentVignette(caseItem.id); }} className="text-brand-teal hover:text-white"><Edit2 size={12} /></button>
                                       <button onClick={(e) => { e.stopPropagation(); deleteVignette(caseItem.id); }} className="text-rose-500 hover:text-white"><Trash2 size={12} /></button>
                                   </div>
                                )}
                                {isEditingThis && (
                                   <button onClick={(e) => { e.stopPropagation(); setIsEditing(false); }} className="text-[10px] font-black uppercase text-white hover:text-brand-teal">Cancel</button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Selected Vignette Info */}
        <div className="bg-brand-blue/20 border border-brand-blue/50 text-white p-4 rounded-2xl text-xs font-medium space-y-2">
             <p className="font-bold text-brand-teal uppercase tracking-widest">{currentDisease.name}</p>
             <p className="text-[10px] text-brand-teal/80">Turn volume up or use headphones for auscultation sounds</p>
        </div>

        <div className="relative aspect-[3/4] bg-white/5 rounded-[1.5rem] border border-white/10 p-2 flex justify-center items-center overflow-hidden shadow-inner">
           <svg viewBox="0 0 200 300" className="w-[60%] h-auto opacity-40">
             <path d="M70 20 C70 0, 130 0, 130 20 L120 70 C140 75, 180 80, 190 100 C200 120, 200 200, 200 300 L0 300 C0 200, 0 120, 10 100 C20 80, 60 75, 80 70 Z" fill="none" stroke="currentColor" strokeWidth="2" className="text-brand-teal"/>
             <path d="M40 90 Q100 100 160 90" fill="none" stroke="currentColor" strokeWidth="1"/>
             <path d="M100 100 L100 220" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4"/>
           </svg>

           <button onClick={() => handlePostClick('aortic')} className={cn("absolute top-[40%] left-[38%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'aortic' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Aortic (Right 2nd ICS)"><Stethoscope className={cn("w-5 h-5", activePost === 'aortic' && isPlaying && "animate-pulse")} /></button>
           <button onClick={() => handlePostClick('pulmonic')} className={cn("absolute top-[40%] left-[62%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'pulmonic' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Pulmonic (Left 2nd ICS)"><Stethoscope className={cn("w-5 h-5", activePost === 'pulmonic' && isPlaying && "animate-pulse")} /></button>
           <button onClick={() => handlePostClick('tricuspid')} className={cn("absolute top-[58%] left-[58%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'tricuspid' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Tricuspid (Left lower sternal border)"><Stethoscope className={cn("w-5 h-5", activePost === 'tricuspid' && isPlaying && "animate-pulse")} /></button>
           <button onClick={() => handlePostClick('mitral')} className={cn("absolute top-[65%] left-[75%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'mitral' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Mitral (Apex)"><Stethoscope className={cn("w-5 h-5", activePost === 'mitral' && isPlaying && "animate-pulse")} /></button>
           
           {activePost && (
              <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                 <div className="bg-black/80 backdrop-blur-sm border border-brand-teal/30 text-brand-teal text-[10px] uppercase font-black px-4 py-2 rounded-full flex items-center gap-2">
                   {isPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                   {activePost} Post {isPlaying ? 'Playing...' : 'Paused'}
                 </div>
              </div>
           )}
         </div>
      </div>
      
      {/* Right Column: Findings + Key */}
      <div className="space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 w-full space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Candidate Findings</span>
            <button onClick={saveToLibrary} className="text-[9px] font-black text-brand-teal uppercase tracking-widest hover:text-white transition-colors bg-brand-teal/10 px-2 py-1 rounded-lg border border-brand-teal/20">
              Bookmark to Library
            </button>
          </div>
          <textarea 
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            placeholder="Write your auscultation findings here..."
            className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-xs text-slate-300 outline-none focus:border-brand-teal transition-all resize-none h-28"
          />
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 w-full space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-[10px] text-brand-teal font-black uppercase tracking-widest">Instructor Answer Key</h4>
              <p className="text-[9px] text-slate-500 italic">Reveal official master key</p>
            </div>
            <button 
              onClick={() => setKeyRevealed(!keyRevealed)}
              className={cn("px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all cursor-pointer", keyRevealed ? "bg-rose-500/10 text-rose-500" : "bg-brand-teal text-black")}
            >
              {keyRevealed ? 'Hide' : 'Reveal'}
            </button>
          </div>

          {keyRevealed && (
            <div className="p-3.5 bg-brand-teal/5 border border-brand-teal/20 rounded-2xl space-y-1">
               <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                 {currentDisease?.instructorKey || (currentDisease as any).keyFinding || 'Auscultative clinical core findings.'}
               </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Edit Modal */}
      {isEditing && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-brand-teal p-6 rounded-3xl w-full max-w-lg space-y-4 shadow-2xl">
                <h4 className="text-[10px] text-brand-teal font-black uppercase tracking-widest flex items-center gap-2"><Upload size={14}/> Edit Vignette Info</h4>
                <div className="flex flex-col gap-3">
                   <div>
                     <label className="text-[10px] uppercase font-black text-slate-300 ml-2 block mb-1">Vignette Text</label>
                     <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-black text-white text-xs p-3 rounded-xl border border-white/10 outline-none focus:border-brand-teal" />
                   </div>
                   
                   <div>
                     <label className="text-[10px] uppercase font-black text-slate-300 ml-2 block mb-1">Primary Origin (Loudest Point)</label>
                     <select value={editPrimaryPost} onChange={(e) => setEditPrimaryPost(e.target.value as Post)} className="w-full bg-black text-white text-xs p-3 rounded-xl border border-white/10 outline-none focus:border-brand-teal capitalize">
                        {POSTS.map(p => <option key={p} value={p}>{p.toUpperCase()} Point</option>)}
                     </select>
                   </div>

                   <div>
                     <label className="text-[10px] uppercase font-black text-slate-300 ml-2 block mb-1">Secondary Origin (Lowest Point)</label>
                     <select value={editSecondaryPost || ''} onChange={(e) => setEditSecondaryPost(e.target.value as Post || undefined)} className="w-full bg-black text-white text-xs p-3 rounded-xl border border-white/10 outline-none focus:border-brand-teal capitalize">
                        <option value="">None</option>
                        {POSTS.map(p => <option key={p} value={p}>{p.toUpperCase()} Point</option>)}
                     </select>
                   </div>
    
                   <div>
                     <label className="text-[10px] uppercase font-black text-slate-300 ml-2 block mb-1">Instructor Key Findings</label>
                     <textarea value={editInstructorKey} onChange={e => setEditInstructorKey(e.target.value)} className="w-full bg-black text-white text-xs p-3 rounded-xl border border-white/10 outline-none focus:border-brand-teal h-24" />
                   </div>
                   
                   <div>
                     <label className="text-[10px] uppercase font-black text-slate-300 ml-2 block mb-1">Audio Source</label>
                     {editSoundUrl ? (
                       <div className="flex items-center gap-3 bg-black border border-brand-teal/30 p-3 rounded-xl">
                          <Volume2 className="w-4 h-4 text-brand-teal" />
                          <span className="text-xs text-white flex-1 truncate">Audio track loaded</span>
                          <label className="text-[10px] uppercase font-black text-brand-teal cursor-pointer hover:text-white">
                            Replace
                            <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload} />
                          </label>
                       </div>
                     ) : (
                       <label className="flex items-center justify-center gap-2 w-full bg-black/50 border-2 border-dashed border-white/20 p-4 rounded-xl hover:bg-white/5 hover:border-brand-teal/50 transition-colors cursor-pointer text-slate-400 hover:text-brand-teal">
                         <Upload size={16}/>
                         <span className="text-xs font-black uppercase tracking-widest">Select Audio File</span>
                         <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload} />
                       </label>
                     )}
                     {uploading && <span className="text-[10px] text-brand-teal animate-pulse px-2 block mt-2">Uploading Audio...</span>}
                   </div>
               </div>
                <div className="flex gap-2">
                    <button onClick={() => { setIsEditing(false); setIsCreatingNew(false); }} className="px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-white/10 rounded-xl text-white hover:bg-white/20">Cancel</button>
                    <button onClick={handleSaveVignette} className="px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-brand-teal rounded-xl text-black hover:bg-white">Save Config</button>
                </div>
            </div>
         </div>
      )}

      <audio ref={audioRef} loop />
    </div>
  );
}
