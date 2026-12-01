import { useState, useRef } from 'react';
import { Microscope, Upload, Brain, ChevronLeft, Send, Activity, ShieldAlert, History, Search, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GeminiService } from '../services/geminiService';
import { cn, getProxyUrl, getRobustImageUrl } from '../lib/utils';
import { useUsageLimit } from '../hooks/useUsageLimit';

type Section = 'Cath' | 'Echo' | 'CT' | 'Ventilator' | 'ECG' | 'Monitor';
const sections: Section[] = ['Cath', 'Echo', 'CT', 'Ventilator', 'ECG', 'Monitor'];

interface LabMessage {
  role: 'user' | 'ai';
  content: string;
  image?: string;
  analysis?: {
    findings: string[];
    differentials: string[];
    evidenceLearning?: string;
    response: string;
    status: 'stable' | 'critical' | 'improving';
  };
}

const ECGCaliperImage = ({ src }: { src: string }) => {
  const [points, setPoints] = useState<number[]>([]);
  const handleScaleClick = (e: React.MouseEvent<HTMLDivElement>) => {
     const rect = e.currentTarget.getBoundingClientRect();
     const x = e.clientX - rect.left;
     if (points.length === 2) setPoints([x]);
     else setPoints([...points, x]);
  };

  const calipers = [];
  if (points.length === 2) {
     const distance = Math.abs(points[0] - points[1]);
     const startX = Math.min(points[0], points[1]);
     calipers.push(<div key="base" className="absolute top-0 bottom-0 border-l-[1.5px] border-emerald-400 z-10" style={{ left: startX }} />);
     calipers.push(<div key="base2" className="absolute top-0 bottom-0 border-l-[1.5px] border-emerald-400 z-10" style={{ left: startX + distance }} />);
     calipers.push(<div key="line" className="absolute top-1/2 h-[1.5px] bg-emerald-400/80 z-10" style={{ left: startX, width: distance }} />);
  }

  return (
    <div className="relative inline-block cursor-crosshair group/caliper bg-black/40 rounded-xl overflow-hidden" onClick={handleScaleClick}>
       <img src={src} className="max-h-80 w-auto object-contain select-none" draggable={false} referrerPolicy="no-referrer" />
       {calipers}
    </div>
  )
}

export function LaboratoryView({ onBack, visitorId, initialSection = 'Cath' }: { onBack: () => void, visitorId: string, initialSection?: Section }) {
  const [activeSection, setActiveSection] = useState<Section>(initialSection);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [userInput, setUserInput] = useState('');
  const [sessions, setSessions] = useState<Record<Section, LabMessage[]>>({ Cath: [], Echo: [], CT: [], Ventilator: [], ECG: [], Monitor: [] });

  const { usageCount, isLimitReached, incrementUsage, limit, isPremium } = useUsageLimit();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPendingImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };



  const handleSend = async () => {
    if (!userInput && !pendingImage) return;
    if (isLimitReached) return;

    const userMsg: LabMessage = { role: 'user', content: userInput, image: pendingImage || undefined };
    setSessions(prev => ({ ...prev, [activeSection]: [...prev[activeSection], userMsg] }));
    const savedImage = pendingImage; // Keep track for saving to repo
    setUserInput(""); setPendingImage(null); setLoading(true);

    try {
      const base64 = userMsg.image?.startsWith('data:') ? userMsg.image.split(',')[1] : undefined;
      const imageUrl = userMsg.image && !userMsg.image.startsWith('data:') ? userMsg.image : undefined;
      const result = await GeminiService.analyzeCardiacLabSession(activeSection, userMsg.content, base64 || imageUrl, "");
      const aiMsg: LabMessage = { role: 'ai', content: result.response, analysis: result };
      setSessions(prev => ({ ...prev, [activeSection]: [...prev[activeSection], aiMsg] }));

      // Increment usage count
      await incrementUsage();

      // Automatically save to community repository if there is an image, so it appears in Flashcards
      if (savedImage) {
        import('../services/repositoryService').then(({ RepositoryService }) => {
          RepositoryService.saveCommunityCase(
            savedImage,
            `Lab Analysis (${activeSection}): ${userMsg.content || 'Clinical telemetry review'}`,
            result.response.substring(0, 100),
            activeSection,
            visitorId,
            'CARDIAC_LAB'
          );
        });
      }
    } finally { setLoading(false); }
  };

  const currentMessages = sessions[activeSection];

  return (
    <div className="flex flex-col h-[85vh] max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-6 pb-6 border-b border-white/10">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5 mt-1">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">Cardiac Lab</h2>
              <div className="px-2 py-1 bg-brand-teal/20 border border-brand-teal/30 rounded text-[8px] font-black text-brand-teal uppercase tracking-widest">Live Analysis</div>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Direct Telemetry Analysis Subsystem</p>
            <div className="max-w-2xl mt-4 p-4 bg-white/5 border border-white/5 rounded-2xl">
               <p className="text-[10px] text-slate-400 font-serif italic leading-relaxed">
                 <span className="text-brand-teal font-black not-italic">Purpose:</span> This digital suite enables real-time interpretation of invasive and non-invasive cardiac modalities. 
                 <br />
                 <span className="text-brand-teal font-black not-italic">How to use:</span> 1. Select a modality tab (Cath, Echo, ECG, etc.). 2. Upload an image. 3. Input clinical context or queries. 4. The AI Cortex will perform multi-vector analysis of findings and differentials.
               </p>
               <div className="mt-3 flex items-center gap-2">
                 <div className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest", isLimitReached ? "bg-rose-500/20 text-rose-500" : "bg-brand-teal/20 text-brand-teal")}>
                   Cortex Usage: {isPremium ? "Paid Tier" : `${usageCount}/${limit}`}
                 </div>
                 {isLimitReached && <span className="text-[8px] font-black text-rose-500 uppercase animate-pulse">Weekly quota reached</span>}
               </div>
            </div>
          </div>
        </div>
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
          {sections.map(s => (
            <button key={s} onClick={() => setActiveSection(s)} className={cn("px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", activeSection === s ? "bg-brand-teal text-black shadow-lg" : "text-slate-500 hover:text-white")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-8 overflow-hidden">
        <div className="col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
           <div className="bg-card border border-rose-500/20 p-8 rounded-[2.5rem] space-y-6 shadow-sm relative overflow-hidden">
              <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest italic font-serif">Telemetry</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed italic">Synchronized to direct modality feed.</p>
           </div>
           <div className="flex-1 bg-card border border-brand-teal/20 p-8 rounded-[2.5rem] shadow-sm overflow-hidden flex flex-col relative">
              <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-widest italic border-b border-brand-teal/10 pb-4 font-serif">Quick Pearl</h4>
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                 <Microscope className="w-10 h-10 text-slate-800 mb-4" />
                 <p className="text-[10px] text-slate-600 font-medium italic">Diagnostic pearls sync.</p>
              </div>
           </div>
        </div>

        <div className="col-span-9 flex flex-col gap-6 overflow-hidden">
           <div className="flex-1 bg-black border border-white/10 rounded-[3rem] overflow-hidden flex flex-col p-10 space-y-8 overflow-y-auto custom-scrollbar relative">
              <AnimatePresence>
                {isLimitReached && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-10 text-center"
                  >
                    <div className="max-w-sm space-y-6">
                      <div className="inline-flex p-4 rounded-3xl bg-rose-500/20 text-rose-500 border border-rose-500/30">
                        <AlertTriangle size={40} />
                      </div>
                      <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Weekly Quota Reached</h3>
                      <p className="text-slate-400 text-sm leading-relaxed font-serif italic">
                        The AI Lab Cortex is limited to 10 high-fidelity analyses per week. Your quota resets on Monday.
                      </p>
                      <button 
                        onClick={onBack}
                        className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all"
                      >
                        Return to Dashboard
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {currentMessages.length === 0 && (
                 <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-20 py-12">
                    <Activity className="w-20 h-20 text-slate-700" />
                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Initializing Session...</h3>
                 </div>
              )}
              {currentMessages.map((msg, idx) => (
                <div key={idx} className={cn("flex flex-col gap-4", msg.role === 'user' ? "items-end text-right" : "items-start text-left")}>
                  {msg.image && (
                    <div className="max-w-md rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                       {activeSection === 'ECG' ? <ECGCaliperImage src={getProxyUrl(getRobustImageUrl(msg.image))} /> : <img src={getProxyUrl(getRobustImageUrl(msg.image))} className="w-full h-auto" />}
                    </div>
                  )}
                  <div className={cn("max-w-[80%] p-6 rounded-[2rem]", msg.role === 'user' ? "bg-brand-teal text-black font-black text-sm" : "bg-white/5 border border-white/10 text-slate-200 font-serif leading-relaxed text-sm")}>
                    {msg.content}
                  </div>
                  {msg.analysis && (
                    <div className="grid grid-cols-2 gap-4 w-full">
                       <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl space-y-2">
                          <h5 className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Findings</h5>
                          <ul className="text-[10px] text-slate-400 space-y-1">{msg.analysis.findings.slice(0,3).map((f, i) => <li key={i}>• {f}</li>)}</ul>
                       </div>
                       <div className="p-5 bg-brand-teal/5 border border-brand-teal/10 rounded-3xl space-y-2">
                          <h5 className="text-[9px] font-black text-brand-teal uppercase tracking-widest">Differential</h5>
                          <ul className="text-[10px] text-slate-400 space-y-1">{msg.analysis.differentials.slice(0,3).map((f, i) => <li key={i}>• {f}</li>)}</ul>
                       </div>
                    </div>
                  )}
                </div>
              ))}
              {loading && <div className="text-brand-teal text-[10px] font-black uppercase flex items-center gap-2 animate-pulse"><Brain className="w-4 h-4" /> Processor Active...</div>}
           </div>

           <div className="p-8 bg-[#0A0A0A] border border-white/10 rounded-[3rem] space-y-4">
              {pendingImage && (
                <div className="flex items-center gap-4 bg-[#111] p-3 rounded-2xl border border-brand-teal">
                   <div className="h-16 rounded-lg overflow-hidden border border-white/10"><img src={getProxyUrl(getRobustImageUrl(pendingImage))} className="h-full w-auto" /></div>
                   <div className="flex-1"><div className="text-[9px] font-black text-brand-teal uppercase mb-1">Telemetry Ready</div><p className="text-[10px] text-slate-500 italic">Established</p></div>
                   <button onClick={() => setPendingImage(null)} className="p-2 text-rose-500"><ShieldAlert className="w-5 h-5 rotate-45" /></button>
                </div>
              )}
              <div className="flex gap-4">
                 <button onClick={() => fileInputRef.current?.click()} className="p-5 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-brand-teal transition-all flex items-center justify-center shrink-0"><Upload className="w-6 h-6" /></button>
                 <div className="flex-1 relative">
                    <textarea value={userInput} onChange={(e) => setUserInput(e.target.value)} disabled={isLimitReached} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !isLimitReached) { e.preventDefault(); handleSend(); } }} placeholder={isLimitReached ? "Weekly limit reached..." : "Communicate..."} className="w-full h-16 bg-black border border-white/10 rounded-[1.5rem] px-8 py-5 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-brand-teal transition-all resize-none shadow-inner disabled:opacity-30" />
                    <button disabled={loading || (!userInput && !pendingImage) || isLimitReached} onClick={handleSend} className="absolute right-3 bottom-2 p-3 bg-brand-teal text-black rounded-xl hover:scale-105 transition-all shadow-xl shadow-brand-teal/20 disabled:opacity-50 disabled:scale-100"><Send className="w-4 h-4" /></button>
                 </div>
              </div>
           </div>
        </div>
      </div>
      <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
    </div>
  );
}
