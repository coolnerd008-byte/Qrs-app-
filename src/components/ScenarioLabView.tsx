import { useState, useRef, useEffect } from 'react';
import { 
  Upload, ChevronLeft, ShieldCheck, Activity, Brain, Image as ImageIcon, 
  Search, Camera, Save, ArrowRight, X, ZoomIn, ZoomOut, Crop, Plus, Users, Trash2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, where, serverTimestamp, updateDoc, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { GeminiService } from '../services/geminiService';
import { cn, getProxyUrl, getRobustImageUrl, uploadDataUrlToServer } from '../lib/utils';
import { CropTool } from './CropTool';
import { ReliableImage } from './ReliableImage';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { RepositoryService } from '../services/repositoryService';
import { DIAGNOSTIC_CASES } from '../data';

type Section = 'ECG' | 'Echo' | 'CT' | 'MRI' | 'EP' | 'MPI' | 'Cath';
const sections: Section[] = ['ECG', 'Echo', 'CT', 'MRI', 'EP', 'MPI', 'Cath'];

interface ScenarioSlot {
  id: string;
  name?: string;
  imageUrls?: string[];
  vignette?: string;
  findings?: string;
  diagnosis?: string;
  visitorId?: string;
  hideFindings: boolean;
  status: 'draft' | 'completed';
  createdAt?: any;
  isCommunity?: boolean;
}

const scenariosCache: Record<string, any[]> = {};

export function ScenarioLabView({ onBack, isAdmin: propIsAdmin, fixedSection }: { onBack: () => void; isAdmin: boolean; fixedSection?: string }) {
  const isDeployed = (import.meta as any).env?.PROD || (
    typeof window !== 'undefined' && 
    window.location && 
    window.location.hostname && 
    !window.location.hostname.includes('ais-dev-') && 
    !window.location.hostname.includes('localhost') && 
    window.location.hostname !== '127.0.0.1'
  );
  const isAdmin = propIsAdmin && !isDeployed;

  const [activeSection, setActiveSection] = useState<string>(fixedSection || 'ECG');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [scenarios, setScenarios] = useState<Record<string, ScenarioSlot[]>>(() => {
    const initial: Record<string, ScenarioSlot[]> = {};
    if (fixedSection) {
       initial[fixedSection] = [];
    } else {
       sections.forEach(s => initial[s] = []);
    }
    return initial;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSlot, setEditSlot] = useState<Partial<ScenarioSlot>>({ hideFindings: true, status: 'draft' });
  const [viewSlotId, setViewSlotId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [zoomedImageIndex, setZoomedImageIndex] = useState<number | null>(null);
  const [croppingImageIndex, setCroppingImageIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  
  const [isFetching, setIsFetching] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with Firestore and Static Cases
  useEffect(() => {
    const fetchEverything = async () => {
      setIsFetching(true);
      try {
        const [communityCases, assetMap, deletedStaticCases] = await Promise.all([
          RepositoryService.getCommunityCases(activeSection),
          fetch('/api/gcs/clinical-assets').then(res => res.ok ? res.json() : {}),
          RepositoryService.getDeletedStaticCases()
        ]);

        console.log('Fetched community cases, asset map, and deleted static cases for', activeSection);
        const formatted = communityCases.map(data => ({
          id: data.id,
          ...data,
          hideFindings: true,
          findings: data.diagnosis,
          imageUrls: data.imageUrls || (data.imageUrl ? [data.imageUrl] : []),
          status: 'completed' as const
        })) as ScenarioSlot[];

        const sectionKey = activeSection.toUpperCase();
        
        const staticCases = DIAGNOSTIC_CASES.filter(c => {
          if (deletedStaticCases && deletedStaticCases.includes(c.id)) return false;
          const itemCat = c.category?.toUpperCase();
          if (sectionKey === 'CT' || sectionKey === 'MRI') return itemCat === 'IMAGING';
          if (activeSection === 'MPI') return itemCat === 'MPI' || itemCat === 'IMAGING';
          if (activeSection === 'Cath') return itemCat === 'CATH' || itemCat === 'IMAGING';
          if (activeSection === 'Echo') return itemCat === 'ECHO';
          return itemCat === sectionKey;
        }).map(c => {
          // Override with assetMap if present
          const overrideUrl = assetMap[c.id];
          const finalUrls = overrideUrl ? [overrideUrl] : (c.imageUrls || (c.url ? [c.url] : []));
          
          return {
            id: c.id,
            name: c.title,
            vignette: c.vignette,
            findings: c.desc,
            imageUrls: finalUrls,
            status: 'completed' as const,
            hideFindings: true,
            category: activeSection,
            isCommunity: false
          };
        }) as ScenarioSlot[];

        // Create a map to de-duplicate and override by ID
        const mergedMap = new Map<string, ScenarioSlot>();
        
        // Seed map with static cases
        staticCases.forEach(s => {
          mergedMap.set(s.id, s);
        });

        // Override or add community cases
        formatted.forEach(f => {
          const existing = mergedMap.get(f.id);
          if (existing) {
            // If it corresponds to a static case ID, override it cleanly and make it editable/deletable
            mergedMap.set(f.id, {
              ...existing,
              ...f,
              isCommunity: true
            });
          } else {
            // New standalone community case
            mergedMap.set(f.id, {
              ...f,
              isCommunity: true
            });
          }
        });

        const combined = Array.from(mergedMap.values());
        scenariosCache[activeSection] = combined;
        setScenarios(prev => ({
          ...prev,
          [activeSection]: combined
        }));
      } catch (error) {
        console.error("Library sync error:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchEverything();
  }, [activeSection, refreshTrigger]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      Array.from(files).forEach(file => {
          const reader = new FileReader();
          reader.onload = () => {
            newImages.push(reader.result as string);
            if(newImages.length === files.length) {
                setEditSlot(prev => ({ ...prev, imageUrls: [...(prev.imageUrls || []), ...newImages] }));
            }
          };
          reader.readAsDataURL(file);
      });
    }
  };

  const handleSave = async () => {
    if (!editSlot.vignette || !(editSlot.imageUrls && editSlot.imageUrls.length > 0) || !editSlot.findings) {
      alert("Please provide a vignette, at least one image, and a diagnostic key/findings.");
      return;
    }

    setLoading(true);
    try {
      const compressedImageUrls = await Promise.all((editSlot.imageUrls || []).map(async (url) => {
          if (!url.startsWith('data:')) return url;

          const img = new Image();
          img.src = url;
          await new Promise((resolve) => (img.onload = resolve));
          
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const scaleFactor = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleFactor;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          return await uploadDataUrlToServer(compressedDataUrl, `lab_${Date.now()}_img.jpg`);
      }));

      const caseData: any = {
        imageUrls: compressedImageUrls,
        vignette: editSlot.vignette || '',
        diagnosis: editSlot.findings || '',
        category: activeSection,
        visitorId: auth.currentUser?.uid || 'anonymous',
        source: 'ScenarioLabView'
      };

      if (editingId) {
          await RepositoryService.saveOrUpdateCaseDirect(editingId, caseData);
          setViewSlotId(editingId);
      } else {
          const saved = await RepositoryService.saveOrUpdateCaseDirect(null, caseData);
          setViewSlotId(saved.id);
      }
      
      setEditSlot({ hideFindings: true, status: 'draft' });
      setIsEditing(false);
      setEditingId(null);
      RepositoryService.clearCommunityCasesCache();
      setRefreshTrigger(prev => prev + 1);
      
      console.log("Successfully saved case");
    } catch (e) {
      console.error(e);
      alert("Failed to save case to cloud storage.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, isStatic: boolean = false) => {
    try {
      if (isStatic) {
        await RepositoryService.addDeletedStaticCase(id);
      } else {
        await RepositoryService.deleteCaseDirect(id);
      }
      if (viewSlotId === id) setViewSlotId(null);
      setConfirmDeleteId(null);
      RepositoryService.clearCommunityCasesCache();
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error(e);
      alert("Removal failed. Verify your connection/permissions.");
    }
  };

  const currentScenarios = scenarios[activeSection];
  const viewedScenario = currentScenarios.find(s => s.id === viewSlotId);

  const getSectionLabel = (s: string) => {
    if (s === 'EP') return 'Cardiac Tracings';
    if (s === 'CARDIAC_TOACS') return 'Cardiac Toacs';
    return s;
  };

  return (
    <div className="flex flex-col h-[85vh] max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center pb-4 border-b border-white/10">
        <div className="flex items-center gap-4 sm:gap-6">
          <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white italic tracking-tighter uppercase leading-none">{fixedSection === 'CARDIAC_TOACS' ? 'Cardiac Toacs Images' : 'Clinical Objectives Lab'}</h2>
            <p className="text-[9px] sm:text-[10px] font-black text-brand-teal uppercase tracking-[0.4em] mt-1">Image-Based Training & Library</p>
          </div>
        </div>
        
        {!fixedSection && (
          <div className="flex flex-wrap items-center gap-1.5 md:gap-2 bg-white/5 p-1 rounded-2xl border border-white/10 w-full lg:w-auto justify-start sm:justify-start lg:justify-end">
            {sections.map(s => (
              <button
                key={s}
                onClick={() => { setActiveSection(s); setIsEditing(false); setViewSlotId(null); }}
                className={cn(
                  "px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-[8px] sm:text-[9px] font-black uppercase tracking-widest transition-all shrink-0",
                  activeSection === s ? "bg-brand-teal text-black shadow-lg" : "text-slate-500 hover:text-white"
                )}
              >
                {getSectionLabel(s as Section)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
         <div></div>
         {isFetching ? (
           <div className="space-y-8">
              <div className="flex flex-col items-center justify-center py-20 space-y-6 border border-dashed border-white/5 rounded-[2.5rem] bg-white/5 backdrop-blur-sm">
                  <div className="relative">
                    <div className="w-16 h-16 border-2 border-brand-teal/10 border-t-brand-teal rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div
                          animate={{ 
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 1, 0.5]
                          }}
                          transition={{ 
                            repeat: Infinity, 
                            duration: 2,
                            ease: "easeInOut"
                          }}
                        >
                          <Brain className="w-6 h-6 text-brand-teal" />
                        </motion.div>
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-[10px] font-black uppercase text-brand-teal tracking-[0.4em] animate-pulse">Synchronizing Assets</p>
                    <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">Compiling clinical metadata for {activeSection}...</p>
                  </div>
              </div>

              {/* Skeleton Grid for smoother perception */}
              <div className="grid grid-cols-4 md:grid-cols-7 lg:grid-cols-9 gap-3 opacity-20">
                {[...Array(14)].map((_, i) => (
                  <div key={i} className="aspect-square bg-white/5 rounded-[1.25rem] border border-white/5 animate-pulse" />
                ))}
              </div>
           </div>
         ) : currentScenarios.length === 0 && !isEditing ? (
           <div className="text-center py-32 border border-dashed border-white/5 rounded-[3rem] bg-white/[0.02] flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                <ImageIcon className="w-6 h-6 text-slate-700" />
              </div>
              <div className="space-y-1">
                <p className="text-sm text-slate-400 font-black uppercase tracking-widest italic">Inventory Depleted</p>
                <p className="text-[10px] text-slate-600 font-medium uppercase tracking-widest">No clinical scenarios found for {activeSection}.</p>
              </div>
              <button 
                onClick={() => { setIsEditing(true); setViewSlotId(null); setEditSlot({ hideFindings: true, status: 'draft' }); }}
                className="mt-4 px-6 py-2 bg-white/5 text-[9px] font-black uppercase text-slate-400 rounded-lg border border-white/10 hover:text-brand-teal hover:border-brand-teal transition-all"
              >
                Create Manual Case
              </button>
           </div>
         ) : !isEditing && (
           <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 2xl:grid-cols-11 gap-3 pb-20">
             {currentScenarios.map((slot, idx) => (
                <button
                  key={slot.id}
                  onClick={() => { setViewSlotId(slot.id); setIsEditing(false); setShowKey(false); }}
                  className="aspect-square bg-card border border-white/5 hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all text-left rounded-[1.25rem] group shadow-sm flex flex-col items-center justify-center p-3 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative z-10 flex flex-col items-center text-center gap-1.5 h-full w-full">
                     {slot.imageUrls && slot.imageUrls.length > 0 ? (
                       <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-brand-teal/50 transition-colors shadow-lg">
                         <ReliableImage 
                           src={slot.imageUrls[0]} 
                           alt="Case Thumbnail"
                           className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" 
                         />
                       </div>
                     ) : (
                       <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-brand-teal/20 transition-colors">
                          <ImageIcon className="w-4 h-4 text-slate-500 group-hover:text-brand-teal transition-colors" />
                       </div>
                     )}
                     
                     <span className="text-[8px] font-black text-brand-teal uppercase tracking-[0.15em] shrink-0">
                       Case #{(idx + 1).toString().padStart(2, '0')}
                     </span>
                     <div className="flex-1 overflow-hidden flex flex-col justify-center">
                       <p className="text-[10px] sm:text-[11px] text-white font-bold italic line-clamp-3 leading-tight px-1 group-hover:text-brand-teal transition-colors">
                         {slot.vignette ? `"${slot.vignette.substring(0, 45)}..."` : 'Clinical Case'}
                       </p>
                     </div>
                  </div>

                  {/* Corner indicator if image is present */}
                  {slot.imageUrls && slot.imageUrls.length > 0 && (
                    <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-brand-teal shadow-[0_0_8px_rgba(64,224,208,0.5)]" title="Contains Scans" />
                  )}
                </button>
             ))}
           </div>
         )}

       </div>

      <AnimatePresence>
        {(isEditing || viewedScenario) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-8"
          >
             <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-6xl h-[90vh] max-h-[92vh] sm:max-h-[95vh] rounded-2xl sm:rounded-[3rem] shadow-2xl overflow-hidden relative p-5 sm:p-8 md:p-12 flex flex-col">
               <button 
                 onClick={() => { setViewSlotId(null); setIsEditing(false); setShowKey(false); }} 
                 className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2.5 sm:p-4 rounded-full bg-white/5 text-slate-400 hover:text-white hover:bg-rose-500 transition-all z-50 border border-white/10 hover:border-rose-500"
               >
                 <X className="w-5 h-5" />
               </button>
             
              {isEditing ? (
               <div className="h-full flex flex-col gap-8">
                  <div className="flex items-center justify-between pr-10 sm:pr-0">
                     <h3 className="text-lg sm:text-2xl font-black text-white italic uppercase tracking-tighter">Draft New Case</h3>
                     <button onClick={() => setIsEditing(false)} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white hidden sm:block">Cancel</button>
                  </div>

                  <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 overflow-y-auto custom-scrollbar pr-1 sm:pr-4 pb-12">
                     <div className="space-y-6">
                        <div className="space-y-3">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">1. Clinical Vignette</label>
                           <textarea 
                             value={editSlot.vignette || ''} 
                             onChange={(e) => setEditSlot(prev => ({ ...prev, vignette: e.target.value }))}
                             placeholder="Provide patient demographics, history, and presentation..."
                             className="w-full h-40 bg-black border border-white/10 rounded-3xl p-6 text-sm text-slate-300 font-serif leading-relaxed outline-none focus:border-brand-teal transition-all resize-none shadow-inner"
                           />
                        </div>

                        <div className="space-y-3">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">2. Diagnostic Key / Findings</label>
                           <textarea 
                             value={editSlot.findings || ''} 
                             onChange={(e) => setEditSlot(prev => ({ ...prev, findings: e.target.value }))}
                             placeholder="List the key diagnostic markers and final interpretation..."
                             className="w-full h-40 bg-black border border-white/10 rounded-3xl p-6 text-sm text-slate-300 font-serif leading-relaxed outline-none focus:border-emerald-500/50 transition-all resize-none shadow-inner"
                           />
                        </div>
                     </div>

                     <div className="space-y-6">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">3. Modality Images ({activeSection})</label>
                        <div 
                          className={cn(
                            "aspect-square rounded-[2.5rem] border-2 border-dashed border-white/10 bg-white/5 transition-all flex flex-col items-center justify-center text-center p-8 relative overflow-hidden group",
                            !(editSlot.imageUrls && editSlot.imageUrls.length > 0) && "hover:border-brand-teal/50 cursor-pointer"
                          )}
                          onClick={() => {
                            if (!(editSlot.imageUrls && editSlot.imageUrls.length > 0)) {
                              fileInputRef.current?.click();
                            }
                          }}
                        >
                           {editSlot.imageUrls && editSlot.imageUrls.length > 0 ? (
                             <div className="grid grid-cols-2 gap-2 w-full h-full overflow-y-auto custom-scrollbar">
                                {editSlot.imageUrls.map((url, i) => (
                                    <div key={i} className="relative group/item aspect-square bg-[#0c0c0c] border border-white/5 rounded-2xl overflow-hidden flex items-center justify-center">
                                        <ReliableImage src={url} alt="Draft preview" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                           <button
                                              type="button"
                                              onClick={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();
                                                  setCroppingImageIndex(i);
                                              }}
                                              className="p-2 bg-brand-teal text-black rounded-lg hover:bg-white transition-all shadow-xl flex items-center justify-center"
                                              title="Crop image"
                                           >
                                              <Crop size={14} />
                                           </button>
                                           <button
                                               type="button"
                                               onClick={(e) => {
                                                   e.preventDefault();
                                                   e.stopPropagation();
                                                   setEditSlot(prev => ({
                                                       ...prev,
                                                       imageUrls: prev.imageUrls?.filter((_, index) => index !== i)
                                                   }));
                                               }}
                                               className="p-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-all shadow-xl flex items-center justify-center"
                                               title="Delete image"
                                           >
                                               <X size={14} />
                                           </button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                   type="button"
                                   onClick={(e) => {
                                       e.preventDefault();
                                       e.stopPropagation();
                                       fileInputRef.current?.click();
                                   }}
                                   className="aspect-square border-2 border-dashed border-white/10 hover:border-brand-teal/50 rounded-2xl flex flex-col items-center justify-center text-center p-4 bg-white/5 hover:bg-white/10 transition-all group/btnAdd"
                                >
                                   <Plus className="w-6 h-6 text-slate-500 group-hover/btnAdd:text-brand-teal transition-colors" />
                                   <span className="text-[9px] font-black uppercase text-slate-400 group-hover/btnAdd:text-white transition-colors mt-1">Add Image</span>
                                </button>
                             </div>
                           ) : (
                             <div className="space-y-4">
                                <Upload className="w-12 h-12 text-slate-700 mx-auto" />
                                <div>
                                   <p className="text-white text-xs font-black uppercase">Click to Upload Assets</p>
                                   <p className="text-slate-600 text-[10px] mt-2">Multiple files allowed</p>
                                </div>
                             </div>
                           )}
                        </div>
                     </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-white/5">
                     <button 
                       onClick={handleSave}
                       disabled={loading}
                       className="w-full py-5 bg-brand-teal text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-brand-teal/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                              <Brain className="w-5 h-5" />
                            </motion.div>
                            Syncing to Library...
                          </div>
                        ) : (
                          <>
                            <Save className="w-5 h-5" /> Permanently Embed Scenario
                          </>
                        )}
                     </button>
                  </div>
               </div>
             ) : viewedScenario ? (
               <div className="flex-1 flex flex-col gap-6 sm:gap-8 lg:gap-10 overflow-y-auto custom-scrollbar pr-1 sm:pr-4 pb-12">
                   <div className="flex items-center justify-between pr-10 sm:pr-0">
                      <h3 className="text-xl sm:text-2xl font-black text-white italic uppercase tracking-tighter">Case Details</h3>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                        {viewedScenario.imageUrls?.map((url, i) => (
                         <div key={i} className="aspect-square sm:aspect-video lg:aspect-square rounded-3xl overflow-hidden border border-white/10 bg-black relative shadow-2xl group cursor-pointer" onClick={() => setZoomedImageIndex(i)}>
                            <ReliableImage 
                              src={url} 
                              alt={`Clinical Scan ${i + 1}`}
                              className="w-full h-full object-contain" 
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity pointer-events-none">
                                <Search className="w-10 h-10 text-white"/>
                            </div>
                         </div>
                        ))}
                     </div>
                     <div className="space-y-8 py-4">
                        <div className="space-y-3">
                           <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-widest italic flex items-center gap-2">
                             <Activity className="w-4 h-4" /> Clinical Vignette
                           </h4>
                           <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                              <p className="text-sm text-slate-300 font-serif leading-relaxed line-height-[1.6]">
                                {viewedScenario.vignette}
                              </p>
                           </div>
                        </div>
                        
                         {/* Candidate Findings Box (Added) */}
                         <div className="space-y-3 mb-8">
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2">
                              <Brain className="w-4 h-4" /> Your Findings
                            </h4>
                            <textarea 
                              placeholder="Write your findings here to compare with the key..."
                              className="w-full h-24 bg-black/40 border border-white/5 rounded-2xl p-4 text-xs text-slate-300 font-serif leading-relaxed outline-none focus:border-brand-teal transition-all resize-none shadow-inner"
                            />
                         </div>
                        
                        <div className="space-y-3">
                           <div className="flex items-center justify-between">
                             <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic flex items-center gap-2">
                               <ShieldCheck className="w-4 h-4" /> Diagnostic Key
                             </h4>
                             <button 
                               onClick={() => setShowKey(!showKey)}
                               className="text-[9px] font-black text-slate-500 hover:text-white transition-colors uppercase tracking-[0.2em]"
                             >
                               {showKey ? "Hide Results" : "Reveal Key"}
                             </button>
                           </div>
                           <div className={cn(
                             "p-6 rounded-3xl border transition-all",
                             !showKey ? "bg-white/5 border-white/5 blur-md select-none" : "bg-emerald-500/5 border-emerald-500/20"
                           )}>
                              {!showKey ? (
                                <p className="text-[10px] text-slate-500 text-center py-4">Assess the image and hypothesize the findings before revealing the key.</p>
                              ) : (
                                <div className="text-xs text-slate-300 font-serif leading-relaxed whitespace-pre-wrap">
                                   {viewedScenario.diagnosis || viewedScenario.findings}
                                </div>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
              ) : null}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <input 
        ref={fileInputRef} 
        type="file" 
        className="hidden" 
        accept="image/*" 
        multiple
        onChange={handleFileChange} 
      />
      
      {/* Zoom Popup */}
      <AnimatePresence>
        {zoomedImageIndex !== null && viewedScenario?.imageUrls?.[zoomedImageIndex] && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 select-none"
          >
            {/* Responsive floating toolbar */}
            <div className="absolute top-4 left-4 right-4 sm:left-auto sm:right-4 flex justify-between sm:justify-end gap-2 bg-[#0A0A0A]/80 sm:bg-transparent border border-white/5 sm:border-none p-1.5 sm:p-0 rounded-2xl backdrop-blur-md sm:backdrop-blur-none z-50">
               <div className="flex items-center gap-1.5">
                  {viewedScenario && viewedScenario.imageUrls && viewedScenario.imageUrls.length > 1 && (
                    <>
                      <button 
                        onClick={() => setZoomedImageIndex(z => (z !== null ? Math.max(0, z - 1) : 0))} 
                        disabled={zoomedImageIndex === 0}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white disabled:opacity-30 border border-white/5"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button 
                        onClick={() => setZoomedImageIndex(z => (z !== null ? Math.min((viewedScenario.imageUrls?.length || 1) - 1, z + 1) : 0))} 
                        disabled={zoomedImageIndex === (viewedScenario.imageUrls?.length || 1) - 1}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white disabled:opacity-30 border border-white/5"
                      >
                        <ChevronLeft className="rotate-180" size={16} />
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => {
                      setCroppingImageIndex(zoomedImageIndex);
                      setZoomedImageIndex(null);
                    }} 
                    className="p-2 bg-brand-teal text-black rounded-full hover:scale-110 transition-all"
                    title="Crop Image"
                  >
                    <Crop size={16} />
                  </button>
               </div>
               <div className="flex items-center gap-1.5">
                  <button onClick={() => setZoomLevel(z => Math.max(0.5, z - 0.25))} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-white"><ZoomOut size={16} /></button>
                  <button onClick={() => setZoomLevel(z => Math.min(3, z + 0.25))} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-white"><ZoomIn size={16} /></button>
                  <button onClick={() => { setZoomedImageIndex(null); setZoomLevel(1); }} className="p-2 bg-rose-500/20 hover:bg-rose-500 rounded-full text-rose-400 hover:text-white transition-all"><X size={16} /></button>
               </div>
            </div>
            
            <div className="relative w-full h-full flex items-center justify-center cursor-zoom-out" onClick={() => { setZoomedImageIndex(null); setZoomLevel(1); }}>
              <div onClick={(e) => e.stopPropagation()} className="relative flex items-center justify-center max-w-[90vw] max-h-[80vh] transition-transform">
                <ReliableImage 
                    src={viewedScenario.imageUrls[zoomedImageIndex]} 
                    alt="Zoomed Clinical Scan"
                    style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease-out' }}
                    className="max-w-full max-h-full object-contain cursor-grab"
                />
              </div>
            </div>

            <div className="absolute bottom-4 text-[9px] uppercase tracking-[0.3em] text-slate-500 font-semibold pointer-events-none text-center">
               Tap background or rose X button to exit scan zoom
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {croppingImageIndex !== null && editSlot.imageUrls?.[croppingImageIndex] && (
        <CropTool 
            image={editSlot.imageUrls[croppingImageIndex]} 
            onCrop={(cropped) => {
                setEditSlot(prev => ({
                    ...prev,
                    imageUrls: prev.imageUrls?.map((url, i) => i === croppingImageIndex ? cropped : url)
                }));
                setCroppingImageIndex(null);
            }}
            onCancel={() => setCroppingImageIndex(null)}
        />
      )}

      {/* For viewed scenarios, cropping creates a temporary copy or allows focusing */}
      {croppingImageIndex !== null && viewedScenario?.imageUrls?.[croppingImageIndex] && (
        <CropTool 
            image={viewedScenario.imageUrls[croppingImageIndex]} 
            onCrop={async (cropped) => {
                // 1. Update UI
                setZoomedImageIndex(null);
                setCroppingImageIndex(null);
                
                // 2. Persist to record if owner
                if (viewedScenario.id) {
                    try {
                        const uploadedUrl = await uploadDataUrlToServer(cropped, `crop_${Date.now()}.jpg`);
                        const newUrls = [...(viewedScenario.imageUrls || [])];
                        newUrls[croppingImageIndex] = uploadedUrl;
                        
                        // Update local state first for immediate feedback
                        setScenarios(prev => ({
                            ...prev,
                            [activeSection]: prev[activeSection].map(s => s.id === viewSlotId ? { ...s, imageUrls: newUrls } : s)
                        }));

                        await RepositoryService.saveOrUpdateCaseDirect(viewedScenario.id, {
                            imageUrls: newUrls
                        });
                        console.log("Successfully updated record with cropped image");
                    } catch (e) {
                        console.error("Failed to persist cropped image:", e);
                        handleFirestoreError(e, OperationType.UPDATE, 'communityCases');
                    }
                }
            }}
            onCancel={() => setCroppingImageIndex(null)}
        />
      )}
    </div>
  );
}

