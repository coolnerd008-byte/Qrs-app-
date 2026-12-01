import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, ChevronRight, Activity, Eye, Search, Clock, Upload, Save, Brain, X, Plus, HeartPulse, Zap, Trash2, Edit3, ShieldCheck } from 'lucide-react';
import { cn, getProxyUrl, getRobustImageUrl, uploadDataUrlToServer } from '../lib/utils';
import { CropTool } from './CropTool';
import { AnimatedWaveform, WaveformType } from './AnimatedWaveform';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, updateDoc, query, where, serverTimestamp, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { RepositoryService } from '../services/repositoryService';
import { useUsageLimit } from '../hooks/useUsageLimit';

const WAVEFORM_CASES: any[] = [];
let waveformCasesCache: any[] | null = null;

interface WaveformStationProps {
  isAdmin?: boolean;
}

export function WaveformStation({ isAdmin: propIsAdmin }: WaveformStationProps) {
  const { incrementUsage } = useUsageLimit();
  const isDeployed = (import.meta as any).env?.PROD || (
    typeof window !== 'undefined' && 
    window.location && 
    window.location.hostname && 
    !window.location.hostname.includes('ais-dev-') && 
    !window.location.hostname.includes('localhost') && 
    window.location.hostname !== '127.0.0.1'
  );
  const isAdmin = propIsAdmin && !isDeployed;

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [userFindings, setUserFindings] = useState('');
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [selfScores, setSelfScores] = useState<Record<number, boolean>>({});
  const [communityCases, setCommunityCases] = useState<any[]>([]);
  
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isAddingCase, setIsAddingCase] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAiAssessing, setIsAiAssessing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newCase, setNewCase] = useState({
    name: '',
    candidateTask: '',
    mediaUrl: '',
    waveformType: 'ecg_normal' as WaveformType,
    hr: 75,
    bp: '120/80',
    keyPoints: ['', '', '', '']
  });

  const [timeLeft, setTimeLeft] = useState(60);
  const [timerStarted, setTimerStarted] = useState(false);

  const [hasStarted, setHasStarted] = useState(false);

  // Sync with Firestore for EP/Cardiac Tracing community cases
  useEffect(() => {
    RepositoryService.getCommunityCases('WAVEFORM').then((cases) => {
      const formatted = cases.map(data => ({
        id: data.id,
        name: data.name || `Clinical Case: ${data.id.slice(0, 5)}`,
        candidateTask: data.vignette,
        mediaUrl: data.imageUrls?.[0] || data.imageUrl,
        waveformType: data.waveformType || 'ecg_normal',
        vitals: data.vitals || { hr: 75, bp: '120/80' },
        keyPoints: data.keyPoints || (data.diagnosis ? data.diagnosis.split('\n').filter((l: string) => l.trim()) : []),
        isCommunity: true,
        visitorId: data.visitorId
      }));

      waveformCasesCache = formatted;
      setCommunityCases(formatted);
      if (formatted.length > 0 && !selectedCaseId) {
        setSelectedCaseId(formatted[0].id);
      }
    }).catch((error) => {
      console.error("Waveform cases sync error:", error);
    });
  }, [selectedCaseId, refreshTrigger]);


  useEffect(() => {
    let interval: any;
    if (timerStarted && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerStarted(false);
    }
    return () => clearInterval(interval);
  }, [timerStarted, timeLeft]);

  const handleCaseSelect = (caseId: string) => {
    setSelectedCaseId(caseId);
    setUserFindings('');
    setKeyRevealed(false);
    setAiFeedback(null);
    setSelfScores({});
    setTimeLeft(60);
    setTimerStarted(false);
  };

  const allCases = [...WAVEFORM_CASES, ...communityCases];
  const scenario = allCases.find(c => c.id === selectedCaseId) || allCases[0] || null;

  const handleAiAssessment = async () => {
    if (!scenario || !userFindings) return;
    setIsAiAssessing(true);
    try {
      const { generateAIAssessment } = await import('../services/geminiService');
      const assessment = await generateAIAssessment(
        scenario.name,
        scenario.candidateTask,
        `User Findings: ${userFindings}`,
        Object.keys(selfScores).length > 0 ? `Self-Assessed Points: ${Object.keys(selfScores).join(', ')}` : 'No points self-assessed yet',
        scenario.keyPoints?.join(', ') || ''
      );
      await incrementUsage();
      setAiFeedback(assessment);
    } catch (err) {
      console.error(err);
      setAiFeedback("Neural link failed. Please review manually.");
    } finally {
      setIsAiAssessing(false);
    }
  };

  const deleteCase = async (id: string) => {
    try {
      await RepositoryService.deleteCaseDirect(id);
      const newCases = communityCases.filter(s => s.id !== id);
      setCommunityCases(newCases);
      waveformCasesCache = newCases;
      RepositoryService.clearCommunityCasesCache();
    } catch (e) {
      console.error(e);
      alert("Failed to delete case.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCroppingImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCase = async () => {
    if (!newCase.name || !newCase.candidateTask) {
      alert("Please fill in required fields.");
      return;
    }

    setLoading(true);
    try {
      // Compress if it's a data URL
      let finalUrl = newCase.mediaUrl;
      if (finalUrl && finalUrl.startsWith('data:')) {
        const img = new Image();
        img.src = finalUrl;
        await new Promise((resolve) => (img.onload = resolve));
        
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const scaleFactor = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleFactor;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        finalUrl = await uploadDataUrlToServer(compressedDataUrl, `waveform_${Date.now()}_img.jpg`);
      }

      let newId = editingCaseId;

      const caseData: any = {
        name: newCase.name,
        vignette: newCase.candidateTask,
        diagnosis: newCase.keyPoints.filter(k => k.trim()).join('\n'),
        waveformType: newCase.waveformType,
        vitals: { hr: newCase.hr, bp: newCase.bp },
        keyPoints: newCase.keyPoints.filter(k => k.trim()),
        category: 'WAVEFORM',
        status: 'published',
        visitorId: auth.currentUser?.uid || 'anonymous',
        source: 'WaveformStation'
      };

      if (finalUrl) {
        caseData.imageUrls = [finalUrl];
      }

      const saved = await RepositoryService.saveOrUpdateCaseDirect(editingCaseId, caseData);
      newId = saved.id;

      setIsAddingCase(false);
      setEditingCaseId(null);
      setNewCase({ name: '', candidateTask: '', mediaUrl: '', waveformType: 'ecg_normal', hr: 75, bp: '120/80', keyPoints: ['', '', '', ''] });
      RepositoryService.clearCommunityCasesCache();
      setRefreshTrigger(prev => prev + 1);
      if (newId) handleCaseSelect(newId);
    } catch (e) {
      console.error(e);
      alert("Failed to save case.");
    } finally {
      setLoading(false);
    }
  };

  const toggleScore = (index: number) => {
    setSelfScores(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const scoreCount = Object.values(selfScores).filter(Boolean).length;
  const maxScore = scenario?.keyPoints?.length || 0;
  const scorePercentage = maxScore > 0 ? (scoreCount / maxScore) * 100 : 0;
  
  const hasAnimatedWaveform = !!scenario?.waveformType && !scenario?.mediaUrl;

  if (!hasStarted) {
    return (
      <div className="flex flex-col items-center justify-start min-h-[600px] gap-8 p-12 overflow-y-auto">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Cardiac Waveform</h2>
          <p className="text-slate-500 text-lg">Select a waveform scenario to begin self-assessment</p>
          
          {isAdmin && (
            <div className="flex items-center justify-center gap-2 mt-4 text-brand-teal font-black text-[10px] uppercase tracking-widest bg-brand-teal/10 py-2 px-4 rounded-full border border-brand-teal/20">
               <ShieldCheck size={14} /> Admin Mode: Full Privileges Active
            </div>
          )}
        </div>

        {isAdmin && !isAddingCase && (
          <button 
            onClick={() => { setEditingCaseId(null); setNewCase({ name: '', candidateTask: '', mediaUrl: '', waveformType: 'ecg_normal', hr: 75, bp: '120/80', keyPoints: ['', '', '', ''] }); setIsAddingCase(true); }}
            className="flex items-center gap-2 bg-brand-teal/10 border border-brand-teal/30 px-6 py-3 rounded-2xl text-brand-teal text-[10px] font-black uppercase tracking-widest hover:bg-brand-teal/20 transition-all"
          >
            <Plus size={16} /> Create Custom Tracing Case
          </button>
        )}

        {isAddingCase && (
          <div className="w-full max-w-2xl bg-white/5 border border-white/10 p-8 rounded-[2rem] space-y-6">
            {croppingImage && (
              <CropTool 
                image={croppingImage} 
                onCrop={(cropped) => {
                  setNewCase(prev => ({ ...prev, mediaUrl: cropped }));
                  setCroppingImage(null);
                }}
                onCancel={() => setCroppingImage(null)}
              />
            )}
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-white uppercase italic">{editingCaseId ? "Edit Tracing Case" : "New Tracing Case"}</h3>
              <button onClick={() => { setIsAddingCase(false); setEditingCaseId(null); }}><X className="text-slate-500" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-left">
               <div className="space-y-2 col-span-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Scenario Title</label>
                 <input 
                  placeholder="e.g. Unstable VTach"
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white"
                  value={newCase.name}
                  onChange={e => setNewCase({...newCase, name: e.target.value})}
                 />
               </div>
               <div className="space-y-2 col-span-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Clinical Vignette (Patient Presentation)</label>
                 <textarea 
                  placeholder="Describe the clinical state..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white h-24"
                  value={newCase.candidateTask}
                  onChange={e => setNewCase({...newCase, candidateTask: e.target.value})}
                 />
               </div>
                <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Upload Custom Image (Overrides animated waveform)</label>
                 <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="w-full h-[52px] bg-black/40 border border-dashed border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-black/60 transition-all overflow-hidden relative"
                 >
                    {newCase.mediaUrl ? (
                      <div className="flex items-center gap-2 text-brand-teal text-xs font-black uppercase tracking-widest"><CheckCircle2 size={14} /> Image Selected</div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <Upload className="w-4 h-4 text-slate-500" />
                        <span className="text-[10px] text-slate-500 uppercase font-black">Upload Asset</span>
                      </div>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                 </div>
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Initial HR</label>
                 <input type="number" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm" value={isNaN(newCase.hr) ? '' : newCase.hr} onChange={e => setNewCase({...newCase, hr: parseInt(e.target.value) || 0})}/>
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Initial BP</label>
                 <input className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm" value={newCase.bp} onChange={e => setNewCase({...newCase, bp: e.target.value})}/>
               </div>
               <div className="space-y-2 col-span-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Instructor Scheme / Key Tab (Mandatory Steps)</label>
                 <div className="grid grid-cols-2 gap-2">
                   {newCase.keyPoints.map((kp, i) => (
                     <input 
                      key={i}
                      placeholder={`Key Action ${i+1} (e.g. Identity broad complex)`}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2 text-[11px] text-white"
                      value={kp}
                      onChange={e => {
                        const next = [...newCase.keyPoints];
                        next[i] = e.target.value;
                        setNewCase({...newCase, keyPoints: next});
                      }}
                     />
                   ))}
                 </div>
               </div>
            </div>
            
            <button 
              onClick={handleAddCase}
              disabled={loading}
              className="w-full bg-brand-teal text-black py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-brand-teal/20"
            >
              {loading ? <Brain className="animate-pulse" /> : <Save className="w-5 h-5" />}
              {loading ? 'Processing...' : 'Permanently Embed to Waveform Gallery'}
            </button>
          </div>
        )}

        <div className="w-full max-w-4xl space-y-6">
          {(!allCases || allCases.length === 0) && !isAddingCase && (
            <div className="text-center text-slate-500 text-sm italic py-12">No custom cases have been created yet.</div>
          )}

          {allCases.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {allCases.map((scen, idx) => (
                 <div 
                   key={idx}
                   onClick={() => {
                     handleCaseSelect(scen.id);
                     setHasStarted(true);
                   }}
                   className="bg-white/5 border border-white/10 p-6 rounded-2xl cursor-pointer hover:bg-white/10 transition-all flex flex-col group text-left relative overflow-hidden"
                 >
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                     <Activity size={48} className="text-brand-teal" />
                   </div>
                   <div className="flex justify-between items-start mb-4">
                     <h4 className="text-xl font-black text-brand-teal uppercase tracking-tight">{scen.name}</h4>
                     <div className="flex items-center gap-2">
                       {scen.isCommunity && <span className="bg-brand-teal/20 text-brand-teal text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">Community</span>}
                        {(isAdmin || scen.visitorId === auth.currentUser?.uid || !scen.visitorId) && (
                          <div className="flex gap-2 z-20">
                            {confirmDeleteId === scen.id ? (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); deleteCase(scen.id); }}
                                  className="px-4 py-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg"
                                >
                                  <Trash2 size={12} />
                                  <span>Confirm Delete</span>
                                </button>
                            ) : (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(scen.id); }}
                                  className="px-4 py-2 bg-white/10 text-slate-400 rounded-xl hover:bg-rose-600 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg"
                                >
                                  <Trash2 size={12} />
                                  <span>Delete Case</span>
                                </button>
                            )}
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setEditingCaseId(scen.id);
                                setNewCase({
                                  name: scen.name,
                                  candidateTask: scen.vignette || scen.candidateTask || "",
                                  mediaUrl: scen.imageUrls?.[0] || scen.mediaUrl || "",
                                  waveformType: scen.waveformType || "ecg_normal",
                                  hr: scen.vitals?.hr || scen.hr || 75,
                                  bp: scen.vitals?.bp || scen.bp || "120/80",
                                  keyPoints: scen.keyPoints?.concat(["", "", "", ""]).slice(0, 4) || ["", "", "", ""]
                                });
                                setIsAddingCase(true);
                              }}
                              className="px-4 py-2 bg-brand-teal text-black rounded-xl hover:bg-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg"
                            >
                              <Edit3 size={12} />
                              <span>Edit Case</span>
                            </button>
                          </div>
                        )}
                     </div>
                   </div>
                   <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4 flex-1">"{scen.candidateTask}"</p>
                   {scen.waveformType && (
                     <div className="bg-black/40 border border-white/5 rounded-lg py-2 px-3 self-start text-[10px] font-black uppercase text-slate-300 tracking-widest">
                       {scen.waveformType.split('_')[1] || scen.waveformType}
                     </div>
                   )}
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black/50 p-6 rounded-[3rem] border border-white/10 mt-8 w-full max-w-6xl mx-auto">
      <div className="mb-6 flex justify-between items-center px-4">
        <div className="flex items-center gap-3">
          <Activity className="text-brand-teal w-5 h-5" />
          <h3 className="text-xl font-black text-white uppercase italic tracking-tight">{scenario?.name || "Cardiac Waveform Analysis"}</h3>
        </div>
        <button 
          onClick={() => setHasStarted(false)}
          className="text-[10px] font-black text-slate-500 uppercase hover:text-white transition-colors border border-white/10 px-4 py-2 rounded-xl"
        >
          Back to List
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Menu, Vignette Text, Timer */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white/5 p-6 rounded-3xl border border-white/5 relative z-20 space-y-6">
            <div className="p-4 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-brand-teal" />
                <span className="text-sm font-black text-white uppercase tracking-widest">Time Remaining</span>
              </div>
              <div className={cn(
                "text-xl font-black font-mono px-3 py-1 rounded-lg",
                timeLeft <= 10 ? "text-rose-400 bg-rose-500/10" : "text-brand-teal bg-brand-teal/10",
                !timerStarted && timeLeft === 60 ? "opacity-50" : "opacity-100"
              )}>
                0:{timeLeft.toString().padStart(2, '0')}
              </div>
            </div>

            {scenario && (
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div>
                  <h4 className="text-xs font-black text-brand-teal uppercase tracking-widest mb-3">Vignette Text</h4>
                  <p className="text-sm text-slate-300 leading-relaxed italic pr-2">"{scenario.candidateTask}"</p>
                </div>
                
                {scenario.vitals && (
                  <div className="bg-black/40 border border-white/5 rounded-2xl p-4 grid grid-cols-2 gap-4">
                     <div className="space-y-1">
                       <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">HR (bpm)</span>
                       <div className="text-xl font-bold text-brand-teal">{scenario.vitals.hr}</div>
                     </div>
                     <div className="space-y-1">
                       <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">BP (mmHg)</span>
                       <div className="text-xl font-bold text-white">{scenario.vitals.bp}</div>
                     </div>
                  </div>
                )}
              </div>
            )}

            {!timerStarted && timeLeft === 60 && (
              <button 
                onClick={() => setTimerStarted(true)}
                className="w-full bg-white text-black font-black uppercase tracking-widest text-xs py-3 rounded-xl hover:bg-slate-200 transition-colors"
              >
                Start Timer
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Waveform, Answer Box, Key */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Waveform Display */}
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden p-2 relative group w-full">
            <div className="absolute top-6 left-6 z-10 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-teal" />
              <span className="text-[10px] uppercase font-black tracking-widest text-white">Waveform Tracing</span>
            </div>
            
            <div className="bg-black rounded-[2rem] overflow-hidden aspect-[21/9] relative flex items-center justify-center group-hover:bg-black/80 transition-colors">
              {scenario ? (
                <>
                  {hasAnimatedWaveform ? (
                    <AnimatedWaveform type={scenario.waveformType as WaveformType} color={scenario.waveformType.includes('arterial') ? '#ff3b3b' : scenario.waveformType.includes('ecg') ? '#10b981' : '#00e5ff'} />
                  ) : (
                    <img 
                      src={getProxyUrl(getRobustImageUrl(scenario.mediaUrl))} 
                      alt="Waveform Vignette" 
                      className="w-full h-full object-contain mix-blend-screen opacity-90"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-500">
                  <Activity className="w-12 h-12 opacity-20 animate-pulse" />
                  <p className="text-[10px] font-black uppercase tracking-[0.2em]">Select or Create a Tracing Case</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* User Findings Box (Added) */}
            {scenario && (
               <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Candidate Findings</h4>
                  <textarea 
                    placeholder="Write your findings here..."
                    className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-xs text-slate-300 outline-none focus:border-brand-teal transition-all resize-none h-24"
                  />
               </div>
            )}

            {/* Assessment Key Section */}
            <div className={cn(
              "bg-white/5 border border-white/10 rounded-[2rem] p-6 transition-all duration-500 flex flex-col",
              (!keyRevealed || !scenario) ? "opacity-30 blur-sm pointer-events-none filter select-none max-h-[300px] overflow-hidden" : "opacity-100 blur-none h-full"
            )}>
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Instructor Key
                </h4>
                
                {!keyRevealed ? (
                   <button 
                     onClick={() => {
                        setKeyRevealed(true);
                        setTimerStarted(false);
                      }}
                     className="text-[10px] font-black text-brand-teal uppercase hover:text-white"
                   >
                     Reveal Key
                   </button>
                ) : (
                  <button 
                    onClick={() => setKeyRevealed(false)}
                    className="text-[9px] font-black text-slate-500 uppercase hover:text-white"
                  >
                    Hide Key
                  </button>
                )}
              </div>

              <div className="space-y-3">
                 <p className="text-xs text-slate-400 font-medium mb-4">Compare the tracing with the instructor findings below.</p>
                 {scenario?.keyPoints?.map((point: string, idx: number) => (
                    <div 
                      key={idx}
                      className={cn(
                        "p-3 rounded-xl border flex items-start gap-4 transition-all",
                        "bg-black/40 border-white/5 hover:border-white/20 hover:bg-white/5"
                      )}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 transition-colors",
                         "border-emerald-500 bg-emerald-500"
                      )}>
                         <CheckCircle2 className="w-3 h-3 text-black" />
                      </div>
                      <span className={cn(
                        "text-xs leading-snug transition-colors",
                        "text-emerald-100"
                      )}>
                        {point}
                      </span>
                    </div>
                 ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
