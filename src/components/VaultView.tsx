import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Vault, 
  Plus, 
  Trash2, 
  ExternalLink, 
  FileText, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Sparkles, 
  Upload, 
  X, 
  CheckCircle, 
  MessageSquare, 
  Clock, 
  Lock, 
  ChevronRight, 
  AlertCircle,
  FileDown,
  RefreshCw,
  Search,
  Share2
} from 'lucide-react';
import { VaultService, VaultItem } from '../services/vaultService';
import { GeminiService } from '../services/geminiService';

interface VaultViewProps {
  user: any;
  onBack: () => void;
}

export function VaultView({ user, onBack }: VaultViewProps) {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  
  // Add Form State
  const [isAdding, setIsAdding] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<'image' | 'discussion' | 'document' | 'link'>('image');
  const [formContent, setFormContent] = useState('');
  const [formSource, setFormSource] = useState('Manual');
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [uploadingFile, setUploadingFile] = useState(false);
  
  // Active Item Detail Modal
  const [activeItem, setActiveItem] = useState<VaultItem | null>(null);
  const [analyzingItem, setAnalyzingItem] = useState<string | null>(null);

  // Incoming Share Target detection state
  const [incomingShare, setIncomingShare] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load items and listen to Android Native Share events
  useEffect(() => {
    loadItems();
    checkForIncomingShare();

    // Listen to real-time custom event triggered by native Android interface
    const handleAndroidShareEvent = (e: Event) => {
      const detail = (e as any).detail;
      if (detail && detail.dataUrl) {
        setFormTitle(`Android Share ${new Date().toLocaleDateString()}`);
        setFormContent("Shared image received from Android system share sheet.");
        setFormSource("WhatsApp / Shared");
        setFormType("image");
        setFileBase64(detail.dataUrl);
        setFileName(`android_shared_${Date.now()}.jpg`);
        setIsAdding(true);
        setSuccessMsg("Incoming shared image from Android system share sheet loaded successfully. Review and save it below.");
        
        if (typeof window !== 'undefined' && (window as any).AndroidShareHandler?.clearSharedImage) {
          try {
            (window as any).AndroidShareHandler.clearSharedImage();
          } catch (err) {
            console.error("Error clearing Android shared image bridge:", err);
          }
        }
      }
    };

    window.addEventListener('androidSharedImage', handleAndroidShareEvent);

    // Synchronously poll / check the Javascript bridge for immediate launch data
    if (typeof window !== 'undefined' && (window as any).AndroidShareHandler?.getSharedImage) {
      try {
        const sharedImage = (window as any).AndroidShareHandler.getSharedImage();
        if (sharedImage) {
          setFormTitle(`Android Share ${new Date().toLocaleDateString()}`);
          setFormContent("Shared image received from Android system share sheet.");
          setFormSource("WhatsApp / Shared");
          setFormType("image");
          setFileBase64(sharedImage);
          setFileName(`android_shared_${Date.now()}.jpg`);
          setIsAdding(true);
          setSuccessMsg("Incoming shared image from Android system share sheet loaded successfully. Review and save it below.");
          
          (window as any).AndroidShareHandler.clearSharedImage();
        }
      } catch (err) {
        console.error("Error querying Android share handler bridge:", err);
      }
    }

    return () => {
      window.removeEventListener('androidSharedImage', handleAndroidShareEvent);
    };
  }, [user]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const vaultItems = await VaultService.getItems(user?.uid || null);
      setItems(vaultItems);
    } catch (e: any) {
      setError("Failed to load vault items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Checks caches or server for incoming PWA share
  const checkForIncomingShare = async () => {
    if (typeof window === 'undefined') return;
    
    // Check if redirect query param exists
    const urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.has('incoming_share')) return;

    try {
      let data: any = null;
      let fileUrl = '';

      // 1. Try Cache API first (Service Worker path)
      if (window.caches) {
        try {
          const cache = await window.caches.open('qrs-spectra-shared');
          const dataResponse = await cache.match('/shared-data.json');
          if (dataResponse) {
            data = await dataResponse.json();
            
            if (data.hasFile) {
              const mediaResponse = await cache.match('/shared-media');
              if (mediaResponse) {
                const blob = await mediaResponse.blob();
                const reader = new FileReader();
                fileUrl = await new Promise((resolve) => {
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.readAsDataURL(blob);
                });
                setFileName((blob as any).name || `shared_image_${Date.now()}.jpg`);
              }
            }
            
            // Clear cache so it doesn't trigger on every reload
            await cache.delete('/shared-data.json');
            await cache.delete('/shared-media');
          }
        } catch (cacheErr) {
          console.error("Cache retrieval failed, will try server fallback:", cacheErr);
        }
      }

      // 2. Fallback to Server API if not in Cache or if bypassed
      if (!data) {
        try {
          const response = await fetch('/api/server-shared-data');
          if (response.ok) {
            const serverData = await response.json();
            data = {
              title: serverData.title,
              text: serverData.text,
              url: serverData.url,
              hasFile: serverData.hasFile,
            };
            fileUrl = serverData.fileDataUrl || '';
            if (data.hasFile) {
              setFileName(`shared_image_${Date.now()}.jpg`);
            }
          }
        } catch (serverErr) {
          console.error("Server shared-data retrieval failed:", serverErr);
        }
      }

      if (data) {
        // Auto prepopulate the addition form
        setFormTitle(data.title || `Shared content ${new Date().toLocaleDateString()}`);
        setFormContent(data.text || data.url || '');
        setFormSource('WhatsApp / Shared');
        if (data.hasFile && fileUrl) {
          setFormType('image');
          setFileBase64(fileUrl);
        } else if (data.url) {
          setFormType('link');
        } else {
          setFormType('discussion');
        }

        setIncomingShare(data);
        setIsAdding(true);
        setSuccessMsg("Incoming shared item loaded successfully. Review and save it below.");
      }
      
      // Clean URL query params without reloading the page
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    } catch (err) {
      console.error("Error retrieving incoming share:", err);
    }
  };

  // File Selector Handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    
    setFileName(file.name);
    setUploadingFile(true);
    
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      setFileBase64(base64);
    } catch (e) {
      setError("Failed to read file.");
    } finally {
      setUploadingFile(false);
    }
  };

  // Form Submit (Save Item)
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setError("Please specify a title for this vault item.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let finalMediaUrl = '';

      // If we have an image/file base64, upload it to the server's GCS/local fallback upload endpoint
      if (fileBase64) {
        setUploadingFile(true);
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              dataUrl: fileBase64,
              filename: fileName || `vault_${Date.now()}.jpg`
            })
          });
          if (res.ok) {
            const data = await res.json();
            finalMediaUrl = data.url;
          } else {
            console.warn("Server upload failed, using local base64 fallback");
            finalMediaUrl = fileBase64;
          }
        } catch (uploadErr) {
          console.warn("Upload error, using local base64 fallback:", uploadErr);
          finalMediaUrl = fileBase64;
        } finally {
          setUploadingFile(false);
        }
      }

      const itemData = {
        id: `vault_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
        title: formTitle,
        type: formType,
        content: formContent,
        mediaUrl: finalMediaUrl || undefined,
        source: formSource,
        mimeType: fileBase64 ? fileBase64.match(/^data:(.*?);base64/)?.[1] : undefined
      };

      const result = await VaultService.saveItem(user?.uid || null, itemData);
      
      if (result.success) {
        setSuccessMsg("Item successfully added to your Personal Vault!");
        // Reset Form
        setFormTitle('');
        setFormContent('');
        setFormSource('Manual');
        setFileBase64(null);
        setFileName('');
        setIsAdding(false);
        setIncomingShare(null);
        // Refresh List
        await loadItems();
      } else {
        setError(result.error || "Failed to save item.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Delete Item
  const handleDeleteItem = async (itemId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to permanently remove this item from your Personal Vault?")) return;

    try {
      await VaultService.deleteItem(user?.uid || null, itemId);
      setSuccessMsg("Item deleted successfully.");
      if (activeItem && activeItem.id === itemId) {
        setActiveItem(null);
      }
      loadItems();
    } catch (err) {
      setError("Could not delete item.");
    }
  };

  // AI Diagnostic Analyzer (User-initiated Click)
  const handleAIAnalyze = async (item: VaultItem) => {
    setAnalyzingItem(item.id);
    setError(null);
    try {
      const response = await GeminiService.analyzeVaultItem(
        item.type,
        item.title,
        item.content,
        item.mediaUrl?.startsWith('data:') ? item.mediaUrl : undefined
      );

      // Save analysis directly to Firestore/localStorage
      const updatedItem = {
        ...item,
        smartAnalysis: response
      };
      
      const result = await VaultService.saveItem(user?.uid || null, updatedItem);
      if (result.success) {
        setItems(prev => prev.map(i => i.id === item.id ? updatedItem : i));
        if (activeItem && activeItem.id === item.id) {
          setActiveItem(updatedItem);
        }
        setSuccessMsg("Smart AI Analysis completed and saved to your vault!");
      } else {
        setError("Analysis completed but failed to update item registry.");
      }
    } catch (err: any) {
      setError(err.message || "Gemini analysis failed. Please try again.");
    } finally {
      setAnalyzingItem(null);
    }
  };

  // Filter and Search logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (item.source && item.source.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesFilter = filterType === 'all' || item.type === filterType;
      return matchesSearch && matchesFilter;
    });
  }, [items, searchQuery, filterType]);

  const slotsUsed = items.length;
  const slotsLimit = 35;
  const progressPercent = Math.min((slotsUsed / slotsLimit) * 100, 100);

  return (
    <div className="min-h-screen bg-[#0e0e10] text-slate-100 p-4 md:p-8 font-sans relative">
      {/* Decorative background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-gradient-to-b from-brand-teal/5 to-transparent pointer-events-none blur-[120px] rounded-full" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-brand-teal/10 rounded-xl text-brand-teal">
                <Vault className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white">
                  Clinical Personal Vault
                </h1>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">
                  Secure local & cloud repository for shared clinical materials
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Back to Lab
            </button>
            <button 
              disabled={slotsUsed >= slotsLimit}
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-teal text-black text-xs font-black uppercase tracking-widest hover:scale-[1.03] transition-transform disabled:opacity-50 disabled:scale-100"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </button>
          </div>
        </div>

        {/* Cloud Status / Sync Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 bg-[#151518] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-brand-teal" />
                  Vault Storage Limit
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Optimize your workspace. High-yield storage is limited to 35 files at once to maintain extreme review density.
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-white/5 px-2.5 py-1 rounded-md text-slate-300">
                {slotsUsed} / {slotsLimit} Slots
              </span>
            </div>
            
            <div>
              <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    progressPercent > 90 ? 'bg-red-500' : progressPercent > 70 ? 'bg-amber-500' : 'bg-brand-teal'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-2 text-[10px] font-mono text-slate-500">
                <span>0 Used</span>
                <span>{slotsLimit} Slots Available</span>
              </div>
            </div>
          </div>

          <div className="bg-[#151518] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                <CheckCircle className={`w-4 h-4 ${user ? 'text-green-500' : 'text-amber-500'}`} />
                Cloud Backup Status
              </h2>
              <p className="text-xs text-slate-400 mt-1.5">
                {user ? (
                  <>Logged in as <span className="text-brand-teal font-mono">{user.email}</span>. Your vault is fully synced with Firebase cloud database.</>
                ) : (
                  <>Using <span className="text-amber-400 font-mono">Local Browser Cache</span>. Items will be lost if browser storage is cleared. Please sign in to sync.</>
                )}
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
              <span className="text-[10px] font-mono text-slate-500 uppercase">
                {user ? 'Cloud Sync Active' : 'Offline Mode'}
              </span>
              <button 
                onClick={loadItems}
                className="p-1.5 hover:bg-white/5 rounded-md text-slate-400 hover:text-white transition-colors"
                title="Refresh Vault Items"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Global Feedback Notifications */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center gap-3 text-xs"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div className="flex-1">{error}</div>
              <button onClick={() => setError(null)} className="p-1 hover:bg-white/5 rounded">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center gap-3 text-xs"
            >
              <CheckCircle className="w-5 h-5 shrink-0" />
              <div className="flex-1">{successMsg}</div>
              <button onClick={() => setSuccessMsg(null)} className="p-1 hover:bg-white/5 rounded">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Item Form Collapse */}
        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="bg-[#151518] border border-brand-teal/20 rounded-2xl p-6 relative">
                {incomingShare && (
                  <div className="absolute top-4 right-14 bg-brand-teal/10 border border-brand-teal/20 px-3 py-1 rounded-full text-[10px] font-black uppercase text-brand-teal flex items-center gap-1">
                    <Share2 className="w-3 h-3" />
                    PWA Share Detected
                  </div>
                )}
                
                <button 
                  onClick={() => {
                    setIsAdding(false);
                    setIncomingShare(null);
                    setFileBase64(null);
                    setFileName('');
                  }}
                  className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="text-base font-black uppercase tracking-wider text-white mb-6">
                  {incomingShare ? "Confirm Incoming Shared Material" : "Deposit New Material in Vault"}
                </h3>

                <form onSubmit={handleSaveItem} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Title / Descriptor *
                      </label>
                      <input 
                        type="text" 
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="e.g. Posterior STEMI on WhatsApp, High Lateral TWI"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-teal"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Classification
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {(['image', 'discussion', 'document', 'link'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setFormType(type)}
                            className={`py-2 px-1 rounded-lg text-[10px] font-black uppercase tracking-wider text-center transition-all border ${
                              formType === type 
                                ? 'bg-brand-teal text-black border-brand-teal' 
                                : 'bg-black/20 text-slate-400 border-white/5 hover:border-white/20'
                            }`}
                          >
                            {type === 'image' && 'ECG/Img'}
                            {type === 'discussion' && 'Note'}
                            {type === 'document' && 'Doc'}
                            {type === 'link' && 'Link'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Notes, URL or Discussion text
                      </label>
                      <textarea
                        value={formContent}
                        onChange={(e) => setFormContent(e.target.value)}
                        placeholder="Describe findings, copy chat discussion transcripts, paste hyperlinks or medical guidelines here..."
                        rows={4}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-teal resize-none font-sans"
                      />
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                          Material Source / Origin
                        </label>
                        <select
                          value={formSource}
                          onChange={(e) => setFormSource(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-teal"
                        >
                          <option value="WhatsApp">WhatsApp Message / Clinical Thread</option>
                          <option value="Google Drive / Photos">Google Drive / Photos</option>
                          <option value="Scientific Journal">Scientific Article or PDF</option>
                          <option value="Manual">Manual Addition</option>
                          <option value="Other">Other Application / Web</option>
                        </select>
                      </div>

                      <div className="mt-4">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                          Upload ECG, Screenshot or PDF
                        </label>
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer hover:bg-white/5 transition-colors ${
                            fileBase64 ? 'border-brand-teal/40 bg-brand-teal/5' : 'border-white/10'
                          }`}
                        >
                          <input 
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*,application/pdf"
                            className="hidden"
                          />
                          <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                          <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block">
                            {uploadingFile ? "Reading asset..." : fileBase64 ? `File Loaded: ${fileName}` : "Click or Drag to Upload"}
                          </span>
                          <span className="text-[9px] text-slate-500 mt-0.5 block">
                            Supports Images & PDF clinical documents
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setIncomingShare(null);
                        setFileBase64(null);
                        setFileName('');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-white/5 text-slate-300 text-xs font-bold uppercase tracking-widest hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading || uploadingFile}
                      className="px-6 py-2.5 rounded-xl bg-brand-teal text-black text-xs font-black uppercase tracking-widest hover:scale-[1.02] transition-transform flex items-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Saving Material...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Save to Vault</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter & Search Bar */}
        <div className="bg-[#151518] border border-white/5 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, clinical text, source..."
              className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-teal"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto scrollbar-none">
            {['all', 'image', 'discussion', 'document', 'link'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  filterType === type 
                    ? 'bg-brand-teal text-black font-black' 
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {type === 'all' && 'All Types'}
                {type === 'image' && 'ECGs / Images'}
                {type === 'discussion' && 'Notes / Chats'}
                {type === 'document' && 'Documents'}
                {type === 'link' && 'Links / Web'}
              </button>
            ))}
          </div>
        </div>

        {/* Items List Grid */}
        {loading && items.length === 0 ? (
          <div className="py-20 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-10 h-10 animate-spin text-brand-teal" />
            <p className="text-xs uppercase tracking-widest font-bold">Unlocking Personal Clinical Vault...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-white/5 rounded-3xl bg-[#151518]/30 flex flex-col items-center justify-center">
            <Vault className="w-12 h-12 text-slate-600 mb-4" />
            <p className="text-sm font-bold text-slate-300">No clinical materials found</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm px-6">
              {searchQuery || filterType !== 'all' 
                ? "No materials matched your search and filter criteria. Clear filters or search term."
                : "Your Clinical Vault is empty. Upload screenshots of ECGs, paste important WhatsApp discussions, or clinical logs."
              }
            </p>
            {!searchQuery && filterType === 'all' && (
              <button
                onClick={() => setIsAdding(true)}
                className="mt-6 px-4 py-2 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 hover:bg-brand-teal hover:text-black rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors"
              >
                Deposit First Item
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div 
                key={item.id}
                onClick={() => setActiveItem(item)}
                className="bg-[#151518] border border-white/5 hover:border-brand-teal/30 hover:shadow-[0_0_20px_rgba(68,227,255,0.05)] rounded-2xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between group h-[360px]"
              >
                <div>
                  {/* Media Preview or Icon Header */}
                  {item.type === 'image' && item.mediaUrl ? (
                    <div className="h-40 w-full bg-black relative overflow-hidden flex items-center justify-center border-b border-white/5">
                      <img 
                        src={item.mediaUrl} 
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          // Fallback icon if URL is broken or blocked
                          (e.currentTarget as any).src = '';
                          (e.currentTarget as any).style.display = 'none';
                        }}
                      />
                      <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-brand-teal">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    </div>
                  ) : (
                    <div className="h-40 w-full bg-gradient-to-br from-black/60 to-white/5 border-b border-white/5 p-6 flex flex-col justify-between relative">
                      <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-white/10 p-1.5 rounded-lg text-slate-400">
                        {item.type === 'discussion' && <MessageSquare className="w-4 h-4 text-emerald-400" />}
                        {item.type === 'document' && <FileText className="w-4 h-4 text-brand-blue" />}
                        {item.type === 'link' && <LinkIcon className="w-4 h-4 text-amber-400" />}
                      </div>

                      <div className="flex-1 flex items-center justify-center">
                        {item.type === 'discussion' && <MessageSquare className="w-12 h-12 text-emerald-400/20" />}
                        {item.type === 'document' && <FileText className="w-12 h-12 text-brand-blue/20" />}
                        {item.type === 'link' && <LinkIcon className="w-12 h-12 text-amber-400/20" />}
                      </div>
                    </div>
                  )}

                  {/* Info */}
                  <div className="p-5">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                      {item.source && (
                        <span className="text-[9px] font-mono font-black text-brand-teal bg-brand-teal/5 border border-brand-teal/10 px-2 py-0.5 rounded-md uppercase">
                          {item.source}
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-sm font-black text-white uppercase tracking-wide line-clamp-1 group-hover:text-brand-teal transition-colors mb-2">
                      {item.title}
                    </h3>
                    
                    <p className="text-xs text-slate-400 font-medium line-clamp-3 leading-relaxed">
                      {item.content || "No text description provided."}
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-5 pt-0 border-t border-white/5 flex items-center justify-between mt-auto">
                  {item.smartAnalysis ? (
                    <span className="text-[9px] font-mono font-black uppercase text-brand-teal flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Analyzed
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAIAnalyze(item);
                      }}
                      disabled={analyzingItem === item.id}
                      className="text-[9px] font-mono font-black uppercase text-slate-400 hover:text-brand-teal flex items-center gap-1.5 py-1 px-2.5 rounded-md hover:bg-brand-teal/5 border border-transparent hover:border-brand-teal/10 transition-all disabled:opacity-50"
                    >
                      {analyzingItem === item.id ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-teal" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Gemini Analyze</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={(e) => handleDeleteItem(item.id, e)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/5 rounded-md transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal (Active Item & Gemini Analysis) */}
        <AnimatePresence>
          {activeItem && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#151518] border border-white/10 rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-white/5 p-6 md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 bg-brand-teal/10 rounded-xl text-brand-teal">
                      {activeItem.type === 'image' && <ImageIcon className="w-5 h-5" />}
                      {activeItem.type === 'discussion' && <MessageSquare className="w-5 h-5" />}
                      {activeItem.type === 'document' && <FileText className="w-5 h-5" />}
                      {activeItem.type === 'link' && <LinkIcon className="w-5 h-5" />}
                    </span>
                    <div>
                      <h2 className="text-base md:text-lg font-black text-white uppercase tracking-wider">{activeItem.title}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-mono text-slate-500">
                          Deposited: {new Date(activeItem.createdAt).toLocaleString()}
                        </span>
                        {activeItem.source && (
                          <span className="text-[9px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-slate-400">
                            Source: {activeItem.source}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveItem(null)}
                    className="p-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="overflow-y-auto p-6 md:p-8 space-y-8 flex-1">
                  
                  {/* Two Column Layout (Media/Content vs Gemini Analysis) */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Left side: Original Content */}
                    <div className="space-y-6">
                      {activeItem.type === 'image' && activeItem.mediaUrl && (
                        <div className="bg-black rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center p-2">
                          <img 
                            src={activeItem.mediaUrl} 
                            alt={activeItem.title} 
                            referrerPolicy="no-referrer"
                            className="max-h-80 w-auto object-contain rounded-xl"
                          />
                        </div>
                      )}

                      <div className="space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Clinical Data / Description</h4>
                        <div className="bg-black/30 rounded-2xl p-5 border border-white/5 min-h-[120px]">
                          <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                            {activeItem.content || "No description provided."}
                          </p>
                        </div>
                      </div>

                      {activeItem.type === 'link' && activeItem.content.startsWith('http') && (
                        <a 
                          href={activeItem.content} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-4 bg-brand-teal/5 border border-brand-teal/15 hover:bg-brand-teal/10 rounded-xl text-brand-teal text-xs font-bold uppercase tracking-wider transition-all"
                        >
                          <span className="flex items-center gap-2">
                            <LinkIcon className="w-4 h-4" />
                            Open Resource Hyperlink
                          </span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {/* Right side: AI Smart Analysis */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-brand-teal" />
                          Gemini Expert Analysis
                        </h4>
                        
                        {!activeItem.smartAnalysis && (
                          <button
                            onClick={() => handleAIAnalyze(activeItem)}
                            disabled={analyzingItem === activeItem.id}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-teal text-black text-[10px] font-black uppercase tracking-wider hover:scale-[1.02] transition-all disabled:opacity-50"
                          >
                            {analyzingItem === activeItem.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                            <span>Analyze Material</span>
                          </button>
                        )}
                      </div>

                      <div className="bg-[#1c1c21] rounded-3xl p-6 border border-white/5 min-h-[300px] overflow-y-auto">
                        {analyzingItem === activeItem.id ? (
                          <div className="h-48 flex flex-col items-center justify-center text-slate-400 gap-3">
                            <RefreshCw className="w-8 h-8 animate-spin text-brand-teal" />
                            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-teal animate-pulse">
                              Consulting Cardinal Intelligence...
                            </p>
                          </div>
                        ) : activeItem.smartAnalysis ? (
                          <div className="text-xs text-slate-300 space-y-4 font-sans leading-relaxed prose prose-invert prose-xs max-w-none">
                            {/* Simple inline markdown renderer parser */}
                            {activeItem.smartAnalysis.split('\n\n').map((para, i) => {
                              if (para.startsWith('###')) {
                                return (
                                  <h3 key={i} className="text-sm font-black uppercase tracking-wider text-white border-b border-white/5 pb-2 mt-6 mb-3">
                                    {para.replace(/###\s*\**/g, '').replace(/\**/g, '')}
                                  </h3>
                                );
                              }
                              if (para.startsWith('-') || para.startsWith('*')) {
                                return (
                                  <ul key={i} className="list-disc pl-5 space-y-2 mt-2">
                                    {para.split('\n').map((item, j) => (
                                      <li key={j}>{item.replace(/^-\s*/, '').replace(/^\*\s*/, '').replace(/\*\*/g, '')}</li>
                                    ))}
                                  </ul>
                                );
                              }
                              return <p key={i} className="mb-3">{para.replace(/\*\*/g, '')}</p>;
                            })}
                          </div>
                        ) : (
                          <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-center">
                            <Sparkles className="w-8 h-8 mb-2 text-slate-600" />
                            <p className="text-xs font-bold text-slate-400">Clinical Analysis Not Generated</p>
                            <p className="text-[10px] text-slate-600 mt-1 max-w-xs leading-relaxed">
                              Trigger Gemini to generate high-yield cardiology descriptions, societal guidelines, and board clinical pearls.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                </div>

                {/* Modal Footer */}
                <div className="border-t border-white/5 p-6 md:p-8 bg-[#0e0e10]/40 flex items-center justify-between">
                  <button
                    onClick={() => handleDeleteItem(activeItem.id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/5 hover:text-red-300 text-[10px] font-black uppercase tracking-wider transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Material</span>
                  </button>

                  <button
                    onClick={() => setActiveItem(null)}
                    className="px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold uppercase tracking-widest"
                  >
                    Close View
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
