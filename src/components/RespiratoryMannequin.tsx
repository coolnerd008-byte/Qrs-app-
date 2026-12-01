import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Stethoscope, Save, Edit2, Upload, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { BookmarkService } from '../services/BookmarkService';
import { cn, uploadFileToServer, getAssetProxyUrl } from '../lib/utils';
import { doc, getDocs, getDoc, collection, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType, isQuotaExceeded } from '../lib/firestoreErrorHandler';

type Post = 'rul' | 'lul' | 'rll' | 'lll';

const POSTS: Post[] = ['rul', 'lul', 'rll', 'lll'];

export interface RespiratoryCase {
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
    rul: { rul: 1.0, lul: 0.85, rll: 0.70, lll: 0.55 }, 
    lul: { rul: 0.85, lul: 1.0, rll: 0.55, lll: 0.70 },
    rll: { rul: 0.70, lul: 0.55, rll: 1.0, lll: 0.85 },
    lll: { rul: 0.55, lul: 0.70, rll: 0.85, lll: 1.0 },
  };
  return distances[primary][active];
};

const STORAGE_BASE_URL = 'https://storage.googleapis.com/gen-lang-client-0094673033.firebasestorage.app/sounds';

const DISEASES: RespiratoryCase[] = [
  {
    id: 'NORMAL',
    name: 'Normal Vesicular Breathing',
    primaryPost: 'rll',
    soundUrl: `${STORAGE_BASE_URL}/normal_breathing.wav`,
  },
  {
    id: 'WHEEZE',
    name: '32yo F with asthma exacerbation (Wheeze)',
    primaryPost: 'lll',
    soundUrl: `${STORAGE_BASE_URL}/asthma_wheeze.wav`,
  },
  {
    id: 'CRACKLES',
    name: '68yo M with community acquired pneumonia (Crackles)',
    primaryPost: 'rll',
    soundUrl: `${STORAGE_BASE_URL}/crackles.wav`,
  }
];

export function RespiratoryMannequin({ isAdmin: propIsAdmin }: { isAdmin?: boolean }) {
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
  const [customCases, setCustomCases] = useState<Record<string, RespiratoryCase>>({});
  
  const isProduction = (import.meta as any).env?.MODE === 'production';
  const canEdit = isAdmin;

  const saveToLibrary = async () => {
    if (!auth.currentUser) return;
    await BookmarkService.bookmarkItem(auth.currentUser.uid, {
        userId: auth.currentUser.uid,
        itemId: selectedCaseId,
        itemType: 'CASE',
        title: currentDisease.name,
        metadata: { findings }
    });
    alert('Saved to library!');
  };

  const addFinding = (finding: string) => {
    setFindings(prev => prev + (prev ? '\n' : '') + finding);
  };
  
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPrimaryPost, setEditPrimaryPost] = useState<Post>('rll');
  const [editSecondaryPost, setEditSecondaryPost] = useState<Post | undefined>(undefined);
  const [editSoundUrl, setEditSoundUrl] = useState('');
  const [editInstructorKey, setEditInstructorKey] = useState('');
  const [uploading, setUploading] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
        soundUrl: editSoundUrl,
        instructorKey: editInstructorKey,
        createdBy: auth.currentUser?.uid || 'admin',
        updatedAt: serverTimestamp()
      };
      
      const newId = isCreatingNew || !selectedCaseId.startsWith('custom_') ? `custom_${Date.now()}` : selectedCaseId;
      const savedCase = { id: newId, ...dataToSave } as RespiratoryCase;
      
      const newCasesMap = { ...customCases, [newId]: savedCase };
      setCustomCases(newCasesMap);
      
      try {
        await setDoc(doc(db, 'respiratoryCases', newId), dataToSave, { merge: true });
        await setDoc(doc(db, 'appData', 'respiratoryCases'), { cases: newCasesMap }, { merge: true });
      } catch (firestoreErr) {
        console.warn("Firestore save failed, falling back to GCS and local:", firestoreErr);
      }
      
      // Save to GCS backup for device sync
      try {
        await fetch('/api/gcs/respiratory-cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCasesMap)
        });
      } catch (e) {
        console.warn("GCS backup failed:", e);
      }
      
      localStorage.setItem('respiratoryCasesCache', JSON.stringify(newCasesMap));
      
      setSelectedCaseId(newId);
      setIsEditing(false);
      setIsCreatingNew(false);
      alert("Vignette updated and saved successfully.");
    } catch (e: any) {
      console.error(e);
      alert("Failed to save pathology. Check your connection or administrative permissions.");
    }
  };

  const createNewVignette = () => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    setIsCreatingNew(true);
    setEditName('New Vignette');
    setEditPrimaryPost('rll');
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
    setEditInstructorKey(caseToEdit.instructorKey || '');
    setIsEditing(true);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const [deletedCaseIds, setDeletedCaseIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('deletedRespiratoryBuiltinsCache');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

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
      localStorage.setItem('deletedRespiratoryBuiltinsCache', JSON.stringify(updatedDeleted));
      try {
        await setDoc(doc(db, 'settings', 'respiratory'), { deletedBuiltins: updatedDeleted }, { merge: true });
      } catch (e) {
        console.warn("Could not save settings delete:", e);
      }

      if (caseToDelete.id.startsWith('custom_')) {
        const newCasesMap = { ...customCases };
        delete newCasesMap[caseToDelete.id];
        setCustomCases(newCasesMap);
        
        try {
          await deleteDoc(doc(db, 'respiratoryCases', caseToDelete.id));
          await setDoc(doc(db, 'appData', 'respiratoryCases'), { cases: newCasesMap }, { merge: false });
        } catch (firestoreErr) {
          console.warn("Firestore delete failed, falling back to GCS and local:", firestoreErr);
        }
        
        // Update GCS backup
        try {
          await fetch('/api/gcs/respiratory-cases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCasesMap)
          });
        } catch (e) {
          console.warn("GCS backup update failed:", e);
        }
        
        localStorage.setItem('respiratoryCasesCache', JSON.stringify(newCasesMap));
      }
      
      const availableCases = allCases.filter(c => c.id !== caseToDelete.id);
      setSelectedCaseId(availableCases.length > 0 ? availableCases[0].id : 'NORMAL');
      
      setActivePost(null);
      setIsPlaying(false);
      setIsEditing(false);
      alert("Vignette deleted successfully!");
    } catch (e: any) {
      console.error("Delete failed:", e);
      alert("Error deleting vignette.");
    } finally {
      setIsDeleting(false);
    }
  };

  const restoreBuiltins = async () => {
    if (!isAdmin) {
      alert("Permission denied.");
      return;
    }
    if (!confirm("Are you sure you want to restore all pre-loaded standard respiratory cases?")) return;
    setDeletedCaseIds([]);
    localStorage.removeItem('deletedRespiratoryBuiltinsCache');
    try {
      await setDoc(doc(db, 'settings', 'respiratory'), { deletedBuiltins: [] }, { merge: true });
      alert("All standard respiratory cases have been restored successfully!");
    } catch (e) {
      console.warn("Could not clear respiratory settings in Firestore, restored locally:", e);
      alert("Standard respiratory cases restored locally.");
    }
  };

  // Merge default cases with custom cases
  const filteredBuiltins = DISEASES.filter(d => !deletedCaseIds.includes(d.id));
  const mergedCasesMap = new Map<string, RespiratoryCase>();
  filteredBuiltins.forEach(d => mergedCasesMap.set(d.id, d));
  Object.values(customCases).forEach(c => {
    if (c && c.id && !deletedCaseIds.includes(c.id)) {
      mergedCasesMap.set(c.id, c);
    }
  });

  const allCases = Array.from(mergedCasesMap.values());
  const currentDisease = mergedCasesMap.get(selectedCaseId) || DISEASES[0];

  useEffect(() => {
    const fetchRespiratoryData = async () => {
      const CACHE_KEY = 'respiratoryCasesCache';
      const DELETED_CACHE_KEY = 'deletedRespiratoryBuiltinsCache';
      
      const cachedData = localStorage.getItem(CACHE_KEY);
      const cachedDeleted = localStorage.getItem(DELETED_CACHE_KEY);
      
      if (cachedData) {
        setCustomCases(JSON.parse(cachedData));
      }
      if (cachedDeleted) {
        setDeletedCaseIds(JSON.parse(cachedDeleted));
      }
      
      // Load deleted IDs from settings first
      try {
          const settingsDoc = await getDoc(doc(db, 'settings', 'respiratory'));
          if (settingsDoc.exists()) {
             const deleted = settingsDoc.data().deletedBuiltins || [];
             setDeletedCaseIds(deleted);
             localStorage.setItem(DELETED_CACHE_KEY, JSON.stringify(deleted));
          }
      } catch (e) {
          console.warn("Could not load respiratory settings:", e);
      }
      
      try {
          // 1. Try Firestore: First fetch all individual documents in collection 'respiratoryCases'
          let firestoreCases: Record<string, RespiratoryCase> = {};
          let firestoreSuccess = false;
          try {
            const querySnap = await getDocs(collection(db, 'respiratoryCases'));
            querySnap.forEach((doc) => {
              const data = doc.data();
              firestoreCases[doc.id] = { id: doc.id, ...data } as RespiratoryCase;
            });
            firestoreSuccess = true;
          } catch (e) {
            console.warn("Collection 'respiratoryCases' fetch failed:", e);
          }

          // Then merge with single doc appData/respiratoryCases if available
          try {
            const docRef = doc(db, 'appData', 'respiratoryCases');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
               const appDataMap = docSnap.data().cases || {};
               firestoreCases = { ...firestoreCases, ...appDataMap };
               firestoreSuccess = true;
            }
          } catch (e) {
            console.warn("Single doc appData/respiratoryCases fetch failed:", e);
          }

          // 2. Try GCS backup
          let gcsCases: Record<string, RespiratoryCase> = {};
          let gcsSuccess = false;
          try {
            const res = await fetch('/api/gcs/respiratory-cases');
            if (res.ok) {
              gcsCases = await res.json();
              gcsSuccess = true;
            }
          } catch (e) {
            console.warn("GCS fetch failed:", e);
          }

          let mergedCasesResult: Record<string, RespiratoryCase> = {};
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
                  mergedCasesResult[key] = { ...fsCase, soundUrl: gcsSound };
                } else if (gcsSound && !fsSound) {
                  mergedCasesResult[key] = { ...fsCase, soundUrl: gcsSound };
                } else {
                  mergedCasesResult[key] = { ...gcsCase, ...fsCase };
                }
              } else if (fsCase) {
                mergedCasesResult[key] = fsCase;
              } else {
                mergedCasesResult[key] = gcsCase;
              }
            });
          } else {
            // Offline fallback: Merge local cache and whatever we might have
            const parsedCache = cachedData ? JSON.parse(cachedData) : {};
            const baseMerge = { ...gcsCases, ...firestoreCases };
            mergedCasesResult = { ...parsedCache, ...baseMerge };
          }
          
          setCustomCases(mergedCasesResult);
          localStorage.setItem(CACHE_KEY, JSON.stringify(mergedCasesResult));
        } catch (e) {
          console.warn("Fetch failed, using cache:", e);
        }
    };
    fetchRespiratoryData();
  }, []);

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
        if ((audioRef.current as any)._rawSrc !== targetSrc) {
           // Handle CORS for external URLs, but not for data URIs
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
    <div className="mannequin-wrapper">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start bg-black/50 p-4 rounded-[1.5rem] border border-white/10 mt-4 w-full max-w-4xl mx-auto">
        <div className="flex flex-col gap-4">
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-4 shadow-sm w-full">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <ShieldCheck className="w-5 h-5 text-brand-teal" />
                <h4 className="text-xs font-black text-white uppercase tracking-[0.2em]">Respiratory Vignettes</h4>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-teal/80 bg-brand-teal/10 px-2.5 py-1 rounded">
                  {allCases.length} Cases Available
                </span>
                <div className="flex gap-2">
                </div>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                  {allCases.map((caseItem, index) => {
                      const isSelected = selectedCaseId === caseItem.id;
                      return (
                          <div key={caseItem.id} className={cn("p-3 rounded-2xl border border-white/5 bg-white/5 flex flex-col justify-between gap-1 hover:border-brand-teal/20 transition-all cursor-pointer", isSelected && "border-brand-teal/40 bg-brand-teal/5")} onClick={() => { setSelectedCaseId(caseItem.id); setActivePost(null); setIsPlaying(false); }}>
                              <div className="flex items-center justify-between gap-2">
                                  <h5 className="text-[11px] font-black text-slate-200 leading-snug">Vignette {index + 1}</h5>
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
        </div>

        <div className="space-y-6">
            <div className="relative aspect-[3/4] bg-white/5 rounded-[1.5rem] border border-white/10 p-1 flex justify-center items-center overflow-hidden shadow-inner">
               {/* Human Torso Mannequin SVG Outline */}
               <svg viewBox="0 0 200 300" className="w-[60%] h-auto opacity-40">
                 <path d="M70 20 C70 0, 130 0, 130 20 L120 70 C140 75, 180 80, 190 100 C200 120, 200 200, 200 300 L0 300 C0 200, 0 120, 10 100 C20 80, 60 75, 80 70 Z" fill="none" stroke="currentColor" strokeWidth="2" className="text-brand-teal"/>
                 <path d="M40 90 Q100 100 160 90" fill="none" stroke="currentColor" strokeWidth="1"/>
                 <path d="M100 100 L100 220" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4"/>
               </svg>

               {/* Listening Posts Overlay */}
               <button onClick={() => handlePostClick('rul')} className={cn("absolute top-[35%] left-[30%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'rul' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Right Upper Lobe"><Stethoscope className={cn("w-5 h-5", activePost === 'rul' && isPlaying && "animate-pulse")} /></button>
               <button onClick={() => handlePostClick('lul')} className={cn("absolute top-[35%] left-[70%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'lul' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Left Upper Lobe"><Stethoscope className={cn("w-5 h-5", activePost === 'lul' && isPlaying && "animate-pulse")} /></button>
               <button onClick={() => handlePostClick('rll')} className={cn("absolute top-[60%] left-[25%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'rll' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Right Lower Lobe (Anterior)"><Stethoscope className={cn("w-5 h-5", activePost === 'rll' && isPlaying && "animate-pulse")} /></button>
               <button onClick={() => handlePostClick('lll')} className={cn("absolute top-[60%] left-[75%] transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all z-10 shadow-lg", activePost === 'lll' ? "bg-brand-teal text-black scale-110 shadow-brand-teal/50" : "bg-brand-blue/80 text-white hover:bg-brand-teal/90 hover:scale-105 border border-white/20")} title="Left Lower Lobe (Anterior)"><Stethoscope className={cn("w-5 h-5", activePost === 'lll' && isPlaying && "animate-pulse")} /></button>
               
               {/* Sound Indication */}
               {activePost && (
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                     <div className="bg-black/80 backdrop-blur-sm border border-brand-teal/30 text-brand-teal text-[10px] uppercase font-black px-4 py-2 rounded-full flex items-center gap-2">
                       {isPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                       {activePost.toUpperCase()} Lobe {isPlaying ? 'Playing...' : 'Paused'}
                     </div>
                  </div>
               )}
             </div>

             {/* Candidate Findings Box (with Key Reveal functionality) */}
             <div className="bg-white/5 border border-white/10 rounded-2xl p-4 w-full">
                <div className="flex justify-between items-center mb-2">
                  <button onClick={saveToLibrary} className="text-[9px] font-black text-brand-teal uppercase tracking-widest hover:text-white">Bookmark to Library</button>
                </div>
                <button onClick={() => setKeyRevealed(!keyRevealed)} className="text-[9px] bg-brand-teal/20 px-2 py-1 rounded text-brand-teal mb-2">
                   {keyRevealed ? 'Hide Key' : 'Reveal Key'}
                </button>
                <textarea value={findings} onChange={(e) => setFindings(e.target.value)} placeholder="Write your auscultation findings here..." className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-brand-teal transition-all resize-none h-24" />
                {keyRevealed && (
                  <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                     <h4 className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">Instructor Key:</h4>
                     <p className="text-xs text-emerald-100">{currentDisease.instructorKey || (currentDisease as any).keyFinding || 'No key provided.'}</p>
                  </div>
                )}
             </div>
        </div>
      </div>
      {/* Edit Modal (Removed) */}
      
      <audio ref={audioRef} loop />
    </div>
  );
}
