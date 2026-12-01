import { useState, useMemo, useEffect } from 'react';
import { Layers, ChevronRight, ChevronLeft, Check, X, RefreshCw, Users, Search, ShieldAlert, ExternalLink, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, getProxyUrl, getRobustImageUrl } from '../lib/utils';
import { MOCK_QUESTIONS, CLUSTERS } from '../data';
import { GeminiService } from '../services/geminiService';
import { BookmarkService } from '../services/BookmarkService';
import { RepositoryService } from '../services/repositoryService';
import { ClinicalAssetService } from '../services/clinicalAssetService';
import { useUsageLimit } from '../hooks/useUsageLimit';
import { auth } from '../lib/firebase';

export function FlashcardsView({ missedTopics, onBack }: { missedTopics: string[], onBack: () => void }) {
  const { incrementUsage } = useUsageLimit();
  const [flashcardUsageCounter, setFlashcardUsageCounter] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [imageRevealed, setImageRevealed] = useState(false);
  const [fetchedImage, setFetchedImage] = useState<string | null>(null);
  const [hasImageError, setHasImageError] = useState(false);
  const [isFetchingImage, setIsFetchingImage] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [mastered, setMastered] = useState<number[]>([]);

  const saveToLibrary = async (card: any) => {
    if (!auth.currentUser) return;
    await BookmarkService.bookmarkItem(auth.currentUser.uid, {
        userId: auth.currentUser.uid,
        itemId: card.id,
        itemType: 'QUESTION',
        title: card.vignette.substring(0, 30) + '...',
        metadata: { card }
    });
    alert('Saved to library!');
  };

  const [communityCards, setCommunityCards] = useState<any[]>([]);

  useEffect(() => {
    RepositoryService.getCommunityCases().then(cases => {
      const mapped = cases.map(c => ({
        id: `community-${c.id}`,
        vignette: c.vignette,
        explanation: c.diagnosis, 
        topic: c.category || 'Cardiology',
        image: (c.imageUrls && c.imageUrls.length > 0) ? c.imageUrls[0] : c.imageUrl,
        correctAnswer: 0,
        options: [c.diagnosis, "Inconclusive Findings", "Physiological Variant", "Technical Artifact"],
        mechanisms: ["Observed in global community pool", `Category: ${c.category}`, `Source: ${c.source}`],
        isCommunity: true
      }));
      setCommunityCards(mapped);
    });
  }, []);

  // Generate flashcards from missed topics
  const flashcards = useMemo(() => {
    // Collect questions matching missed topics
    const cards = MOCK_QUESTIONS.filter(q => missedTopics.includes(q.cluster || q.topic));
    
    // Filter community cards
    const matchingCommunity = communityCards.filter(c => missedTopics.length === 0 || missedTopics.includes(c.topic) || missedTopics.some(mt => c.vignette.toLowerCase().includes(mt.toLowerCase())));

    const merged = [...cards, ...matchingCommunity];
    // Provide some default if none
    if (merged.length === 0) return [...MOCK_QUESTIONS.slice(0, 5), ...communityCards.slice(0, 5)]; 
    return merged;
  }, [missedTopics, communityCards]);

  const activeCards = flashcards.filter((_, idx) => !mastered.includes(idx));
  const currentCard = activeCards.length > 0 ? activeCards[currentIndex % activeCards.length] : null;

  // Reset imageRevealed and analyzed when currentIndex changes
  useEffect(() => {
    setIsFlipped(false);
    setImageRevealed(false);
    setFetchedImage(null);
    setAnalysis(null);
    setAnalyzing(false);
  }, [currentIndex, currentCard]);

  const handleRequestAnalysis = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentCard && currentCard.vignette) {
      setAnalyzing(true);
      GeminiService.groundedAnalysis(currentCard.vignette, currentCard.topic || 'Cardiology')
        .then(async (res) => {
          setAnalysis(res);
          const newCount = flashcardUsageCounter + 1;
          if (newCount >= 3) {
            await incrementUsage(1);
            setFlashcardUsageCounter(0);
          } else {
            setFlashcardUsageCounter(newCount);
          }
        })
        .catch(err => {
          console.error(err);
          setAnalysis("Analysis failed.");
        })
        .finally(() => setAnalyzing(false));
    }
  };



  // Auto-fetch from community repository
  useEffect(() => {
    const loadStoredAsset = async () => {
      if (currentCard && (!currentCard.image || currentCard.image === '')) {
        const storedUrl = await ClinicalAssetService.getAsset(currentCard.id);
        if (storedUrl) {
          setFetchedImage(storedUrl);
          setImageRevealed(true);
        } else {
          setFetchedImage(null);
          setImageRevealed(false);
        }
      } else {
        setFetchedImage(null);
        setImageRevealed(false);
      }
    };
    
    loadStoredAsset();
  }, [currentCard?.id]);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % activeCards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev - 1 + activeCards.length) % activeCards.length);
    }, 150);
  };

  const handleMastered = (e: React.MouseEvent) => {
    e.stopPropagation();
    const globalIdx = flashcards.findIndex(f => f.id === currentCard?.id);
    if(globalIdx !== -1) {
      setMastered(prev => [...prev, globalIdx]);
    }
  };

  const handleNeedsReview = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleNext(); // Simply move to the next card
  };

  if (activeCards.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-6">
        <div className="w-24 h-24 bg-brand-teal/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-brand-teal/20">
          <Check className="w-10 h-10 text-brand-teal" />
        </div>
        <h2 className="text-3xl font-black uppercase tracking-widest">Mastery Achieved</h2>
        <p className="text-slate-400 max-w-lg mx-auto">
          The AI Adaptive Monitor has determined you have successfully closed current knowledge gaps. New flashcards will generate if further discrepancies in reasoning are detected.
        </p>
        <button onClick={onBack} className="mt-8 px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-end justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-6 h-6 text-brand-teal" />
            <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-white">Adaptive Flashcards</h1>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-widest uppercase ml-9">AI-Targeted Gap Remediation</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Cards Mastered</div>
          <div className="text-xl font-bold text-brand-light font-mono">{mastered.length} / {flashcards.length}</div>
        </div>
      </div>

      <div className="relative h-96 w-full max-w-2xl mx-auto perspective-1000">
         <AnimatePresence mode="wait">
            {currentCard && (
               <motion.div
                 key={`${currentCard.id}-${isFlipped ? 'back' : 'front'}`}
                 initial={{ rotateX: isFlipped ? -90 : 90, opacity: 0 }}
                 animate={{ rotateX: 0, opacity: 1 }}
                 exit={{ rotateX: isFlipped ? 90 : -90, opacity: 0 }}
                 transition={{ duration: 0.3 }}
                 onClick={() => setIsFlipped(!isFlipped)}
                 className="absolute inset-0 cursor-pointer"
               >
                 <div className={cn(
                   "w-full h-full rounded-3xl border p-10 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden group",
                   isFlipped 
                    ? "bg-brand-blue border-brand-light/30" 
                    : "bg-[#0f0f12] border-white/10 hover:border-brand-teal/50"
                 )}>
                    {/* Background decor */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                       <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/20 blur-[100px] rounded-full mix-blend-screen" />
                    </div>

                    {!isFlipped ? (
                      // FRONT
                      <div className="space-y-6 z-10 w-full">
                         <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-md text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
                           {(currentCard as any).isCommunity && <Users className="w-2.5 h-2.5 text-brand-teal" />}
                           {CLUSTERS.find(c => c.id === (currentCard.cluster || currentCard.topic))?.title || currentCard.topic || 'Cardiology Core'}
                           {(currentCard as any).isCommunity && <span className="text-brand-teal ml-1">Community Asset</span>}
                         </span>
                         <button 
                            onClick={e => { e.stopPropagation(); saveToLibrary(currentCard); }}
                            className="absolute top-4 right-4 text-slate-500 hover:text-brand-teal"
                         >
                            <Bookmark className="w-5 h-5" />
                         </button>
                         <h3 className="text-xl md:text-2xl font-serif leading-relaxed text-slate-100">{currentCard.vignette}</h3>
                         
                         <div className="flex flex-col items-center gap-4 mt-6">
                            {currentCard.imageDescription && (
                               <div className="bg-white/5 border border-white/10 p-5 rounded-2xl text-[10px] text-slate-400 italic font-medium leading-relaxed max-w-md">
                                  <span className="text-brand-teal font-black uppercase tracking-widest block mb-2 text-[9px]">Clinical Core Visual</span>
                                  {currentCard.imageDescription}
                               </div>
                            )}
                            
                            {!analysis && !analyzing && (
                               <button 
                                 onClick={handleRequestAnalysis} 
                                 className="px-4 py-2 mt-2 border border-brand-teal/30 hover:bg-brand-teal/20 text-brand-teal text-[10px] font-bold uppercase tracking-widest rounded-xl transition"
                               >
                                 Request AI Analysis
                               </button>
                            )}
                         </div>
                         {analysis && !imageRevealed && <div className="text-xs text-slate-400 italic mt-2 animate-pulse">AI Analysis: {analysis}</div>}

                         <div className="absolute bottom-6 left-0 right-0 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-teal animate-pulse">Click to flip</span>
                         </div>
                      </div>
                    ) : (
                      // BACK
                      <div className="space-y-6 z-10 w-full max-h-full overflow-y-auto custom-scrollbar px-4">
                        <h4 className="text-sm font-black uppercase tracking-widest text-brand-light mb-4">Correct Answer</h4>
                        <div className="text-lg md:text-xl font-medium text-white mb-6 p-4 bg-white/10 rounded-xl border border-white/10">
                           {currentCard.options?.find((_, idx) => idx === currentCard.correctAnswer) || "Answer hidden"}
                        </div>
                        {currentCard.mechanisms && (
                          <div className="mt-6 text-left space-y-4">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-teal mb-2 border-b border-white/10 pb-2">Clinical Logic</h4>
                            <ul className="space-y-2">
                              {currentCard.mechanisms.map((mech, i) => (
                                <li key={i} className="text-sm text-slate-200 flex items-start gap-2">
                                  <span className="text-brand-light mt-0.5">•</span> {mech}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className="flex items-center justify-center gap-4 mt-8 pt-4 border-t border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={handleNeedsReview} className="px-6 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-red-500/30 transition-colors">
                              Needs Review
                           </button>
                           <button onClick={handleMastered} className="px-6 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-emerald-500/30 transition-colors">
                              Got It
                           </button>
                        </div>
                      </div>
                    )}
                 </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-6 pt-8">
        <button onClick={handlePrev} className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:border-brand-teal hover:text-brand-teal transition-all group">
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <span className="text-xs font-mono font-medium text-slate-500">
           {currentIndex + 1} / {activeCards.length}
        </span>
        <button onClick={handleNext} className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:border-brand-teal hover:text-brand-teal transition-all group">
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
