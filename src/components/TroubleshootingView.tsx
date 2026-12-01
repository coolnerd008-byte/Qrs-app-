import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, Send, Activity, Brain, Mic, MicOff, Volume2, VolumeX, Loader2, AlertTriangle, Bookmark as BookmarkIcon } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { BookmarkService } from '../services/BookmarkService';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useUsageLimit } from '../hooks/useUsageLimit';

interface TroubleshootMessage {
  role: 'user' | 'ai';
  content: string;
}

export function TroubleshootingView({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<TroubleshootMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAmbientMode, setIsAmbientMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const { usageCount, isLimitReached, incrementUsage, limit, isPremium } = useUsageLimit();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const [language, setLanguage] = useState("en-US");

  // STT Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && recognitionRef.current) {
      recognitionRef.current.lang = language;
    }
  }, [language]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language;
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const speakResponse = (text: string) => {
    if (!isAmbientMode) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!userInput) return;
    if (isLimitReached) return;

    const userMsg: TroubleshootMessage = { role: 'user', content: userInput };
    setMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setLoading(true);

    try {
      const historyStr = messages.map(m => `${m.role === 'user' ? 'Operator' : 'AI Assistant'}: ${m.content}`).join('\n');
      const response = await GeminiService.analyzeTroubleshooting(userMsg.content, historyStr);
      
      const aiMsg: TroubleshootMessage = { role: 'ai', content: response };
      setMessages(prev => [...prev, aiMsg]);
      
      // Increment usage count
      await incrementUsage();

      if (isAmbientMode) {
        speakResponse(response);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const bookmarkResponse = async () => {
      const aiMsgs = messages.filter(m => m.role === 'ai');
      const lastAiMsg = aiMsgs[aiMsgs.length - 1];
      if (!lastAiMsg || !auth.currentUser) return;
      
      await BookmarkService.bookmarkItem(auth.currentUser.uid, {
        userId: auth.currentUser.uid,
        itemId: 'troubleshoot-' + Date.now(),
        itemType: 'TROUBLESHOOTING',
        title: lastAiMsg.content.substring(0, 30) + '...',
        metadata: { conversation: messages }
      });
      alert('Saved to library!');
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto space-y-6 p-6">
      <div className="flex items-center gap-6 pb-4 border-b border-white/10">
        <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none">Troubleshooting Assistant</h2>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-[10px] font-black text-brand-teal uppercase tracking-[0.4em]">Multilingual • Real-time Decision Support</p>
            <div className="h-1 w-1 rounded-full bg-white/20" />
            <p className={cn(
              "text-[9px] font-bold uppercase tracking-widest",
              isLimitReached ? "text-rose-500" : "text-slate-500"
            )}>
              Usage: {isPremium ? "Paid Tier" : `${usageCount}/${limit} this week`}
            </p>
          </div>
        </div>
        
        {messages.length > 0 && (
           <button onClick={bookmarkResponse} className="p-3 rounded-2xl bg-brand-teal/10 text-brand-teal hover:bg-brand-teal hover:text-black transition-all border border-brand-teal/20">
             <BookmarkIcon className="w-5 h-5" />
           </button>
        )}
        
        {/* Language Selector */}
        <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 shrink-0">
          {[
            { code: 'en-US', label: 'EN' },
            { code: 'ar-SA', label: 'AR' },
            { code: 'ur-PK', label: 'UR' },
            { code: 'bn-IN', label: 'BN' },
            { code: 'es-ES', label: 'ES' },
            { code: 'zh-CN', label: 'ZH' }
          ].map(lang => (
            <button
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              className={cn(
                "px-3 py-1 rounded-lg text-[9px] font-black transition-all",
                language === lang.code ? "bg-brand-teal text-black" : "text-slate-500 hover:text-white"
              )}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {/* Ambient Mode Toggle */}
        <button 
          onClick={() => {
            setIsAmbientMode(!isAmbientMode);
            if (isSpeaking) window.speechSynthesis.cancel();
          }}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl border transition-all font-black text-[10px] uppercase tracking-widest",
            isAmbientMode 
              ? "bg-brand-teal/20 border-brand-teal text-brand-teal" 
              : "bg-white/5 border-white/10 text-slate-500 hover:text-white"
          )}
        >
          {isAmbientMode ? <Volume2 size={14} /> : <VolumeX size={14} />}
          {isAmbientMode ? "Ambient ON" : "Ambient OFF"}
        </button>
      </div>

      <div className="flex-1 bg-card border border-white/10 rounded-[3rem] overflow-hidden flex flex-col shadow-2xl relative">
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
                  To ensure quality for all clinical learners, the Unified Cortex is limited to 10 high-fidelity analyses per week. Your quota resets on Monday.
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

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-8 custom-scrollbar">
          {messages.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <Brain className="w-20 h-20 text-white opacity-20" />
                <p className="text-sm text-slate-500 italic">Example: "Patient with ST-elevation, what are the steps?" or "Calculations for MAP?"</p>
                {isAmbientMode && <p className="text-[10px] text-brand-teal uppercase font-black tracking-widest animate-pulse">Assistant is listening and narrating</p>}
             </div>
          )}
          {messages.map((msg, idx) => (
             <motion.div
               key={idx}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className={cn("flex flex-col gap-4", msg.role === 'user' ? "items-end" : "items-start")}
             >
               <div className={cn(
                 "max-w-[85%] p-6 rounded-3xl text-sm font-medium leading-relaxed font-serif relative",
                 msg.role === 'user' ? "bg-brand-blue text-white rounded-tr-none shadow-xl" : "bg-white/5 text-slate-200 rounded-tl-none"
               )}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  
                  {msg.role === 'ai' && isSpeaking && idx === messages.length - 1 && (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="absolute -right-3 -top-3 p-2 bg-brand-teal rounded-full text-black shadow-lg"
                    >
                      <Volume2 size={12} />
                    </motion.div>
                  )}
               </div>
             </motion.div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 text-slate-500 text-sm italic">
              <Loader2 className="w-4 h-4 animate-spin" />
              Thinking...
            </div>
          )}
        </div>
        <div className="p-8 bg-[#0A0A0A] border-t border-white/10">
           <div className="flex gap-4 items-end">
             <div className="relative flex-1">
               <textarea 
                 value={userInput}
                 onChange={(e) => setUserInput(e.target.value)}
                 disabled={isLimitReached}
                 placeholder={isLimitReached ? "Weekly limit reached..." : "Troubleshoot cardiac procedure or clinical ambiguity..."}
                 className="w-full h-24 bg-black border border-white/10 rounded-[2rem] px-8 py-5 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-brand-teal transition-all resize-none pr-16 disabled:opacity-30"
               />
               <button 
                 onClick={toggleListening}
                 disabled={isLimitReached}
                 className={cn(
                   "absolute right-4 bottom-4 p-3 rounded-full transition-all",
                   isListening ? "bg-rose-500 text-white animate-pulse" : "bg-white/5 text-slate-400 hover:text-white",
                   isLimitReached && "opacity-0 cursor-default"
                 )}
               >
                 {isListening ? <Mic size={20} /> : <MicOff size={20} />}
               </button>
             </div>
             <button 
               onClick={handleSend} 
               disabled={loading || !userInput || isLimitReached}
               className="p-6 bg-brand-teal text-black rounded-3xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
             >
                <Send className="w-6 h-6" />
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}
