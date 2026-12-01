import { safeGetStorage, safeSetStorage, safeRemoveStorage } from './lib/storage';

import 'react-easy-crop/react-easy-crop.css';
import { useState, useEffect, useRef, useMemo } from 'react';
import ReactPlayer from 'react-player';
import { 
  Heart, 
  BookOpen, 
  Image as ImageIcon, 
  Stethoscope, 
  Zap, 
  Brain, 
  Vault,
  Lightbulb, 
  ChevronRight,
  Menu,
  X,
  Timer,
  CheckCircle2,
  AlertCircle,
  FileText,
  TrendingUp,
  Cpu,
  History,
  RefreshCw,
  Upload,
  ChevronLeft,
  LayoutDashboard,
  Microscope,
  ShieldAlert,
  ArrowRight,
  Activity,
  ShieldCheck,
  Database,
  Compass,
  Layers,
  Trophy,
  GraduationCap,
  Video,
  Camera,
  Calendar,
  Folder,
  Monitor,
  HeartPulse,
  Wind,
  Search,
  Fingerprint,
  Flame,
  Settings,
  ExternalLink,
  FileX,
  Users,
  HelpCircle,
  XCircle,
  Calculator,
  ChevronUp,
  ChevronDown,
  Edit3,
  Eye,
  Mail,
  Lock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  MOCK_QUESTIONS, 
  LANDMARK_TRIALS, 
  GUIDELINE_DELTAS, 
  DIAGNOSTIC_CASES, 
  REASONING_SCENARIOS, 
  TOACS_SCENARIOS, 
  CLUSTERS,
  MOCK_SIMULATIONS,
  CONFERENCES,
  CARDIOLOGY_NEWS,
  CLINICAL_REFERENCES,
  ACADEMIA_PATHWAYS,
  type Question, 
  type LandmarkTrial, 
  type GuidelineDelta,
  type ClusterId,
  type ClinicalSimulation,
  type Conference,
  type ConferenceUpdate,
  type ClinicalReference,
  type AcademiaPathway,
  type NewsItem
} from './data';
import { db } from './lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, getDocs, onSnapshot } from 'firebase/firestore';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, browserPopupRedirectResolver } from 'firebase/auth';
import { handleFirestoreError, OperationType, isQuotaExceeded } from './lib/firestoreErrorHandler';
import { cn, getProxyUrl, getRobustImageUrl, uploadDataUrlToServer } from './lib/utils';
import { ReliableImage } from './components/ReliableImage';
import { LaboratoryView } from './components/LaboratoryView';
import { TroubleshootingView } from './components/TroubleshootingView';
import { FlashcardsView } from './components/FlashcardView';
import { ScenarioLabView } from './components/ScenarioLabView';
import { GeminiService } from './services/geminiService';
import { RepositoryService } from './services/repositoryService';
import { useFingerprint } from './hooks/useFingerprint';
import { ClinicalAssetService } from './services/clinicalAssetService';
import { SplashScreen } from './components/SplashScreen';
import { Logo } from './components/Logo';
import { CardiacCalculatorsView } from './components/CardiacCalculators';
import { MyAccountView } from './components/MyAccountView';
import { EditablePageView } from './components/EditablePageView';
import { InteractiveMannequin } from './components/InteractiveMannequin';
import { RespiratoryMannequin } from './components/RespiratoryMannequin';
import { WaveformStation } from './components/WaveformStation';
import { BlsAclsStation } from './components/BlsAclsStation';
import { VaultView } from './components/VaultView';
import ReactMarkdown from 'react-markdown';
import { AuthModal } from './components/AuthModal';

import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

type Tab = 'BOARD' | 'DIAGNOSTICS' | 'AI_DIAGNOSTIC' | 'LIBRARY' | 'ACADEMIA_NOTES' | 'REASONING' | 'EMERGENCY' | 'IDEALAB' | 'TOACS' | 'DASHBOARD' | 'LATEST' | 'CONFERENCE_STREAM' | 'LABORATORY' | 'CATH' | 'ECHO' | 'ECG' | 'VENTILATOR' | 'CARDIAC_MONITORING' | 'TROUBLESHOOTING' | 'FLASHCARDS' | 'CALCULATORS' | 'ACCOUNT' | 'PRIVACY' | 'PRICING' | 'VAULT';

import { useUsageLimit } from './hooks/useUsageLimit';

export default function App() {
  return (
    <AppContent />
  );
}

function ClipboardCheck({ className, size }: { className?: string; size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
      <path d="m9 14 2 2 4-4"/>
    </svg>
  );
}

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const widthCheck = window.innerWidth < 768;
      const uaCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      setIsMobile(widthCheck || uaCheck);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const visitorId = useFingerprint();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  const { usageCount, limit, isLimitReached, incrementUsage, isPremium } = useUsageLimit();
  const [activeTab, setActiveTab] = useState<Tab>('DASHBOARD');
  
  // Sync tab state with URL
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') setActiveTab('DASHBOARD');
    else if (path === '/privacypolicy') setActiveTab('PRIVACY');
    else if (path === '/practical') setActiveTab('TOACS');
    else if (path === '/board') setActiveTab('BOARD');
    else if (path === '/diagnostics') setActiveTab('DIAGNOSTICS');
    else if (path === '/ai-diagnostic') setActiveTab('AI_DIAGNOSTIC');
    else if (path === '/library') setActiveTab('LIBRARY');
    else if (path === '/notes') setActiveTab('ACADEMIA_NOTES');
    else if (path === '/reasoning') setActiveTab('REASONING');
    else if (path === '/emergency') setActiveTab('EMERGENCY');
    else if (path === '/idealab') setActiveTab('IDEALAB');
    else if (path === '/laboratory') setActiveTab('LABORATORY');
    else if (path === '/calculators') setActiveTab('CALCULATORS');
    else if (path === '/account') setActiveTab('ACCOUNT');
    else if (path === '/pricing') setActiveTab('PRICING');
    else if (path === '/flashcards') setActiveTab('FLASHCARDS');
    else if (path === '/vault' || location.search.includes('incoming_share')) setActiveTab('VAULT');
  }, [location.pathname, location.search]);

  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const isDeployedForEdits = (import.meta as any).env?.PROD || (
    typeof window !== 'undefined' && 
    window.location && 
    window.location.hostname && 
    !window.location.hostname.includes('ais-dev-') && 
    !window.location.hostname.includes('localhost') && 
    window.location.hostname !== '127.0.0.1'
  );
  const isUserAdmin = !isDeployedForEdits && (user?.email === 'dowites.msf@gmail.com' || user?.email === 'coolnerd008@gmail.com');

  useEffect(() => {
    const auth = getAuth();
    let unsubscribeProfile: (() => void) | undefined;
    
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        
        unsubscribeProfile = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setUserProfile(docSnap.data());
          } else {
            const initialProfile = {
              name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Member',
              email: currentUser.email || '',
              role: 'practitioner',
              createdAt: new Date().toISOString()
            };
            setDoc(doc(db, 'users', currentUser.uid), initialProfile).catch(console.error);
            setUserProfile(initialProfile);
          }
        });
      } else {
        setUser(null);
        setUserProfile(null);
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = undefined;
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  useEffect(() => {
    const savedTab = safeGetStorage('cardio_active_tab') as Tab;
    if (savedTab) setActiveTab(savedTab);
  }, []);

  useEffect(() => {
    safeSetStorage('cardio_active_tab', activeTab);
  }, [activeTab]);

  const [modalContent, setModalContent] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
        e.preventDefault();
        setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleDownload = () => {
      if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then((choiceResult: any) => {
              if (choiceResult.outcome === 'accepted') {
                  setDeferredPrompt(null);
              }
          });
      } else {
          alert("To install, use your browser's 'Add to Home Screen' option.");
      }
  };
  const [isSubHeaderOpen, setIsSubHeaderOpen] = useState(true);
  const [hoveredItem, setHoveredItem] = useState<{top: number, label: string} | null>(null);
  
  // Logo Logic
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [tempLogoUrl, setTempLogoUrl] = useState<string | null>(null);
  const [isSavingLogo, setIsSavingLogo] = useState(false);
  const [isAiMonitorExpanded, setIsAiMonitorExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);

  useEffect(() => {
    if (logoLoadFailed || isQuotaExceeded()) return;
    const loadLogo = async () => {
      // Priority 1: Local Storage (Fast)
      const savedLocal = safeGetStorage('cardio_logo_permanent_v4');
      const savedTime = safeGetStorage('cardio_logo_timestamp');
      
      if (savedLocal) setLogoUrl(savedLocal);

      // Only check Firebase if we haven't checked in the last 24 hours
      const now = Date.now();
      if (savedTime && now - parseInt(savedTime) < 86400000) {
        return;
      }

      // Priority 2: Firebase (Cloud Backup)
      try {
        const docRef = doc(db, 'settings', 'global_app_logo');
        try {
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.logoUrl && data.logoUrl !== savedLocal) {
              setLogoUrl(data.logoUrl);
              try {
                safeSetStorage('cardio_logo_permanent_v4', data.logoUrl);
                safeSetStorage('cardio_logo_timestamp', now.toString());
              } catch (e) {
                console.warn("Could not cache logo: Quota exceeded", e);
              }
            }
          }
          // Update timestamp even if no change
          try {
            safeSetStorage('cardio_logo_timestamp', now.toString());
          } catch (e) {
             // Ignore
          }
        } catch (e: any) {
             if (e.message?.includes('Quota')) {
                setLogoLoadFailed(true);
             }
             console.error("Error loading logo from cloud:", e);
        }
      } catch (e) {
        console.error("Error setting up logo ref:", e);
      }
    };
    loadLogo();
  }, [visitorId, logoLoadFailed]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions for keeping a crisp logo while fitting quota
          const MAX_SIZE = 1000; 
          
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            
            // Compress as JPEG with 0.8 quality to ensure it's well under localStorage limits
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            setTempLogoUrl(dataUrl);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const saveLogo = async () => {
    if (tempLogoUrl) {
      setIsSavingLogo(true);
      try {
        setLogoUrl(tempLogoUrl);
        
        let finalUrl = tempLogoUrl;
        
        try {
          safeSetStorage('cardio_logo_permanent_v4', finalUrl);
        } catch (e) {
          console.warn("Could not save permanent logo: Quota exceeded", e);
        }
        
        // Save to Firebase for multi-device persistence
        try {
          await setDoc(doc(db, 'settings', 'global_app_logo'), {
            logoUrl: finalUrl,
            updatedAt: serverTimestamp()
          });
        } catch(e) {
          console.error("Failed to save global logo:", e);
        }
        
        setTempLogoUrl(null);
        alert('Identity secured. Your logo is now saved permanently in the cloud and synced.');
      } catch (e) {
        console.error('Failed to save logo:', e);
        alert('Storage error: There was a connection issue. Please try again.');
      } finally {
        setIsSavingLogo(false);
      }
    }
  };

  const clearLogo = () => {
    if (confirm('Are you sure you want to remove your custom branding?')) {
      setLogoUrl(null);
      safeRemoveStorage('cardio_logo_permanent_v4');
    }
  };

  const onNavigate = (tab: Tab) => {
    const pathMap: Record<Tab, string> = {
      'DASHBOARD': '/',
      'PRIVACY': '/privacypolicy',
      'TOACS': '/practical',
      'BOARD': '/board',
      'DIAGNOSTICS': '/diagnostics',
      'AI_DIAGNOSTIC': '/ai-diagnostic',
      'LIBRARY': '/library',
      'ACADEMIA_NOTES': '/notes',
      'REASONING': '/reasoning',
      'EMERGENCY': '/emergency',
      'IDEALAB': '/idealab',
      'LABORATORY': '/laboratory',
      'CALCULATORS': '/calculators',
      'ACCOUNT': '/account',
      'PRICING': '/pricing',
      'FLASHCARDS': '/flashcards',
      'LATEST': '/latest',
      'CONFERENCE_STREAM': '/conference',
      'CATH': '/cath',
      'ECHO': '/echo',
      'ECG': '/ecg',
      'VENTILATOR': '/ventilator',
      'CARDIAC_MONITORING': '/monitoring',
      'TROUBLESHOOTING': '/troubleshooting',
      'VAULT': '/vault'
    };

    if (tab === 'DASHBOARD' || tab === 'PRIVACY' || tab === 'PRICING' || tab === 'VAULT') {
      setActiveTab(tab);
      navigate(pathMap[tab]);
      return;
    }
    
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    
    setActiveTab(tab);
    navigate(pathMap[tab]);
  };


  const sidebarLogoSize = 280; 
  const headerLogoWidth = 180;
  const headerLogoHeight = 60;
  
  // Adaptive Learning Tracker
  const [analytics, setAnalytics] = useState({
    missedTopics: [] as string[],
    strengths: [] as string[],
    clusterScores: {
      GEN_FUND: 0,
      IHD: 0,
      HF: 0,
      EP: 0,
      VALVE: 0,
      HTN: 0,
      MYO: 0,
      PERI: 0,
      CONG: 0,
      IMAGE: 0,
      INTERV: 0
    } as Record<string, number>,
    points: 0,
    weakArea: "Unassessed"
  });
  const [analyticsLoadFailed, setAnalyticsLoadFailed] = useState(false);

  // Analytics Cloud Sync
  useEffect(() => {
    if (analyticsLoadFailed || isQuotaExceeded()) return;
    const loadAnalytics = async () => {
      if (visitorId) {
        try {
          const docRef = doc(db, 'userProgress', visitorId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setAnalytics(prev => ({
              ...prev,
              ...data,
              clusterScores: data.clusterScores || prev.clusterScores,
              points: data.points || 0
            }));
          }
        } catch (e: any) {
          if (e.message?.includes('Quota')) {
             setAnalyticsLoadFailed(true);
          }
          console.error("Error loading analytics:", e);
        }
      }
    };
    loadAnalytics();
  }, [visitorId, analyticsLoadFailed]);

  useEffect(() => {
    const saveAnalytics = async () => {
      if (isQuotaExceeded()) return;
      if (visitorId && (analytics.points > 0 || analytics.weakArea !== "Unassessed")) {
        try {
          await setDoc(doc(db, 'userProgress', visitorId), {
            ...analytics,
            updatedAt: serverTimestamp()
          }, { merge: true });
        } catch (e) {
          console.error("Error saving analytics:", e);
        }
      }
    };
    const timeoutId = setTimeout(saveAnalytics, 2000); // Debounce saves
    return () => clearTimeout(timeoutId);
  }, [analytics, visitorId]);

  const recordPerformance = (topic: string, isCorrect: boolean) => {
    setAnalytics(prev => {
      const newScore = isCorrect 
        ? Math.min(100, (prev.clusterScores[topic] || 0) + 5)
        : Math.max(0, (prev.clusterScores[topic] || 0) - 10);
        
      let newMissedTopics = [...prev.missedTopics];
      if (!isCorrect && !newMissedTopics.includes(topic)) {
        newMissedTopics.push(topic);
      } else if (isCorrect && newScore > 60) {
        newMissedTopics = newMissedTopics.filter(t => t !== topic);
      }

      return { 
        ...prev,
        missedTopics: newMissedTopics,
        clusterScores: {
          ...prev.clusterScores,
          [topic]: newScore
        },
        points: isCorrect ? prev.points + 10 : prev.points,
        weakArea: !isCorrect ? topic : prev.weakArea
      };
    });
  };



  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    'Academia': false,
    'Clinical Objectives': false,
    'Evidence Based Learning': false,
    'Real-Time Digital Cardiac Lab': false,
  });

  const toggleMenu = (title: string) => {
    setOpenMenus(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const [isAIAdaptiveMonitorOn, setIsAIAdaptiveMonitorOn] = useState(true);
  const [showAIDisclaimer, setShowAIDisclaimer] = useState(false);
  const [selectedClusterId, setSelectedClusterId] = useState<ClusterId | null>(null);

  const handleAIToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAIAdaptiveMonitorOn) {
      setShowAIDisclaimer(true);
    } else {
      setIsAIAdaptiveMonitorOn(false);
    }
  };

  const navModules = [
    {
      title: 'Academia',
      icon: BookOpen,
      items: [
        { id: 'BOARD', label: 'Board Exam Quest', icon: Layers },
        { id: 'REASONING', label: 'Clinical Reasoning', icon: Brain },
        { id: 'CALCULATORS', label: 'Clinical Calc Hub', icon: Calculator },
        { id: 'ACADEMIA_NOTES', label: 'Notes to Decision Pathway', icon: FileText },
      ]
    },
    {
      title: 'Clinical Objectives',
      icon: Stethoscope,
      items: [
        { id: 'EMERGENCY', label: 'Emergency Sim', icon: Zap },
        { id: 'AI_DIAGNOSTIC', label: 'Self Assessment', icon: ShieldCheck },
        { id: 'DIAGNOSTICS', label: 'Image Based Scenario', icon: ImageIcon },
        { id: 'TOACS', label: 'Practical Station', icon: Timer },
      ]
    },
    {
      title: 'Evidence Based Learning',
      icon: Database,
      items: [
        { id: 'LIBRARY', label: 'Landmark Evidence', icon: GraduationCap },
        { id: 'CONFERENCE_STREAM', label: 'Conference Stream', icon: Video },
        { id: 'IDEALAB', label: 'Research Catalyst', icon: Lightbulb },
      ]
    },
    {
      title: 'Real-Time Digital Cardiac Lab',
      icon: Activity,
      items: [
        { id: 'CATH', label: 'Cath Lab Simulator', icon: Activity },
        { id: 'ECHO', label: 'Echocardiography', icon: Monitor },
        { id: 'ECG', label: 'ECG Analysis', icon: Activity },
        { id: 'VENTILATOR', label: 'Ventilator Management', icon: Wind },
        { id: 'CARDIAC_MONITORING', label: 'Cardiac Monitoring', icon: HeartPulse },
      ]
    },
    {
      title: 'Troubleshooting Assistant',
      icon: Activity,
      items: [
        { id: 'TROUBLESHOOTING', label: 'Troubleshooting', icon: Brain },
      ]
    },
    {
      title: 'Support',
      icon: HelpCircle,
      items: [
         { id: 'PRIVACY', label: 'Privacy Policy', icon: FileText },
         { id: 'PRICING', label: 'Pricing', icon: Trophy },
      ]
    }
  ];

  return (
    <div 
      className="flex bg-brand-bg text-slate-100 font-sans overflow-hidden relative h-screen w-screen"
      style={isMobile ? {
        zoom: 0.67,
        width: '149.2537vw',
        height: '149.2537vh',
        transformOrigin: 'top left'
      } : undefined}
    >
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      {/* Sidebar Overlay */}
      <AnimatePresence>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} logoUrl={logoUrl} />
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 transition-all cursor-pointer"
              />
            )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-[#0A0A0A] border-r border-white/10 transition-all duration-500 z-50 flex flex-col shadow-2xl relative h-full flex-shrink-0",
          isSidebarOpen ? "w-64" : "w-[68px] md:w-20"
        )}
      >
        {/* Glow hue from left side */}
        <div className="absolute top-0 left-0 w-[150px] h-full bg-[#40E0D0] opacity-[0.15] blur-[100px] pointer-events-none mix-blend-screen z-0" />
        
        {/* Logo Section */}
        <div className={cn(
          "flex flex-col items-center border-b border-white/5 relative transition-all duration-500",
          isSidebarOpen ? "p-8 gap-6" : "px-0 py-8 gap-4"
        )}>
          {/* Styleized Floating Toggle: Prominent and Tactical */}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="absolute -right-5 top-12 w-10 h-10 bg-brand-teal text-black rounded-xl flex items-center justify-center shadow-lg shadow-brand-teal/30 hover:bg-white hover:text-black transition-all z-50 border-2 border-black cursor-pointer group"
          >
            {isSidebarOpen ? (
              <X className="w-5 h-5 transition-all duration-500" />
            ) : (
              <Menu className="w-5 h-5 transition-all duration-500" />
            )}
          </button>

          <div 
            className={cn(
              "relative group transition-all flex flex-col items-center justify-center rounded-[2rem] bg-white/[0.05] border border-white/10 shadow-inner",
              isSidebarOpen ? "w-full min-h-[120px] p-4" : "w-14 h-14 p-2"
            )}
            style={isSidebarOpen ? { width: `${sidebarLogoSize}px` } : {}}
          >
            {isSidebarOpen ? (
              <div className="flex flex-col items-center gap-4 w-full">
                {(tempLogoUrl || logoUrl) ? (
                   <div className="relative group/logo-img w-full flex flex-col items-center gap-4">
                      <Logo 
                        src={tempLogoUrl || logoUrl} 
                        showText={false} 
                        className="w-full transition-all duration-500" 
                      />
                      
                      {/* Hover overlay to change logo */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo-img:opacity-100 transition-opacity flex items-center justify-center rounded-2xl cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                         <div className="flex gap-2">
                           <div className="p-3 bg-white/20 hover:bg-white/40 rounded-xl transition-all" title="Update Logo">
                             <Upload className="w-5 h-5 text-white" />
                           </div>
                           {logoUrl && !tempLogoUrl && (
                             <div 
                               className="p-3 bg-rose-500/20 hover:bg-rose-500/40 rounded-xl transition-all" 
                               title="Clear Logo"
                               onClick={(e) => { e.stopPropagation(); clearLogo(); }}
                             >
                               <X className="w-5 h-5 text-white" />
                             </div>
                           )}
                         </div>
                      </div>

                      {tempLogoUrl && (
                         <div className="flex flex-col gap-2 w-full mt-2">
                           <motion.button 
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             onClick={(e) => { e.stopPropagation(); saveLogo(); }}
                             className="w-full py-2.5 bg-brand-teal text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-teal/40 hover:scale-105 transition-transform z-10"
                           >
                             Save Permanently
                           </motion.button>
                           <button 
                             onClick={(e) => { e.stopPropagation(); setTempLogoUrl(null); }}
                             className="w-full py-2 text-white/40 hover:text-white rounded-xl text-[8px] font-bold uppercase tracking-widest transition-colors"
                           >
                             Cancel
                           </button>
                         </div>
                      )}
                   </div>
                ) : (
                   <button 
                     onClick={() => fileInputRef.current?.click()}
                     className="w-full flex flex-col items-center gap-4 p-8 border-2 border-dashed border-white/10 rounded-[2.5rem] hover:border-brand-teal/50 hover:bg-white/5 transition-all text-slate-500 hover:text-brand-teal group/upload"
                   >
                      <div className="p-4 bg-white/5 rounded-2xl group-hover/upload:bg-brand-teal/10 transition-colors">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] block mb-1">Identity Lock</span>
                        <span className="text-[8px] font-bold uppercase opacity-60">Upload Your Logo</span>
                      </div>
                   </button>
                )}
              </div>
            ) : (
              <Logo src={logoUrl} showText={false} className="w-10 h-10" />
            )}
            <input 
              ref={fileInputRef} 
              type="file" 
              className="hidden" 
              accept="image/*" 
              onChange={handleLogoUpload} 
            />
          </div>
          
          {isSidebarOpen && (
            <div className="text-center w-full space-y-4">
              <div className="p-4 rounded-2xl border-b-4 border-brand-blue bg-white/5 shadow-inner">
                <h2 className="text-[10px] font-black tracking-widest text-white uppercase italic leading-relaxed">
                  Decoding The Cardiac Spectra Quiescently
                </h2>
              </div>
            </div>
          )}
        </div>

        <nav className={cn(
          "mt-6 space-y-1.5 flex-1 overflow-y-auto overflow-x-visible custom-scrollbar relative",
          isSidebarOpen ? "px-3" : "px-2"
        )}>
          <button
            onClick={() => {
              onNavigate('DASHBOARD');
            }}
            onMouseEnter={(e) => {
              if (!isSidebarOpen) {
                const rect = e.currentTarget.getBoundingClientRect();
                setHoveredItem({ top: rect.top, label: 'Dashboard' });
              }
            }}
            onMouseLeave={() => setHoveredItem(null)}
            className={cn(
              "w-full flex items-center text-sm group mb-1 relative overflow-hidden py-2.5 rounded-xl whitespace-nowrap",
              isSidebarOpen ? "justify-start gap-3 px-4" : "justify-center px-0",
              activeTab === 'DASHBOARD'
                ? "bg-brand-teal/20 text-brand-teal font-black shadow-[0_0_20px_rgba(68,227,255,0.1)] ring-1 ring-brand-teal/30"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            {isSidebarOpen && activeTab === 'DASHBOARD' && (
              <>
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-0 bg-brand-teal/10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
                <motion.div 
                  layoutId="active-bar"
                  className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-teal rounded-r-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              </>
            )}
            <div className={cn("flex items-center justify-center shrink-0", isSidebarOpen ? "w-5 h-5" : "w-8 h-8")}>
              <LayoutDashboard className={cn(
                isSidebarOpen ? "w-5 h-5" : "w-6 h-6 text-brand-teal drop-shadow-[0_0_12px_rgba(68,227,255,0.8)]",
                "relative z-10", 
                isSidebarOpen ? (activeTab === 'DASHBOARD' ? "text-brand-teal" : "text-slate-500 group-hover:text-brand-teal") : ""
              )} />
            </div>
            {isSidebarOpen && <span className="tracking-tight text-xs uppercase font-bold relative z-10">Dashboard</span>}
          </button>

          {navModules?.map((module, mIdx) => (
            <div key={module.title} className={cn("w-full space-y-1", !isSidebarOpen && mIdx > 0 && "pt-1.5 border-t border-white/5 mt-1.5")}>
              {isSidebarOpen ? (
                <>
                  <button
                    onClick={() => toggleMenu(module.title)}
                    className="w-full flex items-center justify-between px-4 py-3 text-white hover:text-brand-teal transition-all group border-l-2 border-brand-teal bg-white/5 rounded-r-lg mb-1 shadow-[inset_0_0_20px_rgba(68,227,255,0.05)]"
                  >
                    <div className="flex items-center gap-3">
                      <module.icon className="w-5 h-5 text-brand-teal drop-shadow-[0_0_8px_rgba(68,227,255,0.4)]" />
                      <span className="text-[11px] font-black uppercase tracking-[0.2em]">{module.title}</span>
                    </div>
                    <ChevronRight className={cn("w-4 h-4 transition-transform text-brand-teal", openMenus[module.title] ? "rotate-90" : "rotate-0")} />
                  </button>

                  <AnimatePresence>
                    {openMenus[module.title] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="space-y-1"
                      >
                        {module.items?.map((item) => (
                          <div key={item.id}>
                            <button
                              onClick={() => {
                                onNavigate(item.id as Tab);
                              }}
                              className={cn(
                                "w-full flex items-center text-sm group relative overflow-hidden py-2.5 rounded-xl whitespace-nowrap gap-3 px-4 pl-8 justify-start",
                                activeTab === item.id 
                                  ? "bg-brand-teal/10 text-brand-teal font-black ring-1 ring-brand-teal/20" 
                                  : "text-slate-400 hover:bg-white/5 hover:text-white"
                              )}
                            >
                              {activeTab === item.id && (
                                <>
                                  <motion.div 
                                    layoutId="active-sub-pill"
                                    className="absolute inset-0 bg-brand-teal/5"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                  />
                                  <motion.div 
                                    layoutId="active-bar"
                                    className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-teal rounded-r-full"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                  />
                                </>
                              )}
                              <div className="flex items-center justify-center shrink-0 w-4 h-4">
                                <item.icon className={cn(
                                  "w-4 h-4 relative z-10",
                                  activeTab === item.id ? "text-brand-teal" : "text-slate-500 group-hover:text-brand-teal"
                                )} />
                              </div>
                              <span className="tracking-[0.1em] text-[10px] uppercase font-bold relative z-10">{item.label}</span>
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="space-y-1.5 flex flex-col items-center justify-center w-full">
                  {module.items?.map((item) => (
                    <div key={item.id} className="w-full flex justify-center">
                      <button
                        onClick={() => {
                          onNavigate(item.id as Tab);
                        }}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredItem({ top: rect.top, label: item.label });
                        }}
                        onMouseLeave={() => setHoveredItem(null)}
                        className={cn(
                          "w-12 h-12 flex items-center justify-center rounded-xl transition-all relative group mx-auto cursor-pointer",
                          activeTab === item.id 
                            ? "bg-brand-teal/20 text-brand-teal ring-1 ring-brand-teal/30 shadow-[0_0_12px_rgba(68,227,255,0.15)]" 
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        {activeTab === item.id && (
                          <motion.div 
                            layoutId="active-dot"
                            className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-brand-teal rounded-full"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        <item.icon className={cn(
                          "w-6 h-6 transition-all group-hover:scale-110 relative z-10",
                          activeTab === item.id 
                            ? "text-brand-teal drop-shadow-[0_0_15px_rgba(68,227,255,0.95)]" 
                            : "text-brand-teal/80 group-hover:text-brand-teal drop-shadow-[0_0_10px_rgba(68,227,255,0.5)] group-hover:drop-shadow-[0_0_15px_rgba(68,227,255,0.95)]"
                        )} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          <div className={cn("mt-8 mb-4", isSidebarOpen ? "px-4" : "px-0")}>
             <div className={cn(
               "bg-white/5 border border-white/10 rounded-2xl group/ai relative space-y-0",
               isSidebarOpen ? "p-4" : "p-3 flex justify-center"
             )}>
                <div 
                   className="flex items-center justify-between cursor-pointer w-full"
                   onClick={() => isSidebarOpen && setIsAiMonitorExpanded(!isAiMonitorExpanded)}
                >
                   <div className={cn("flex items-center", isSidebarOpen ? "gap-3" : "justify-center h-8")}>
                     <Brain className={cn(
                       "transition-colors",
                       isSidebarOpen ? "w-5 h-5" : "w-6 h-6 text-brand-teal drop-shadow-[0_0_12px_rgba(68,227,255,0.8)]",
                       isSidebarOpen ? (isAIAdaptiveMonitorOn ? "text-brand-teal" : "text-slate-500") : ""
                     )} />
                     {isSidebarOpen && (
                       <span className={cn("text-[10px] font-black uppercase tracking-widest transition-colors", isAIAdaptiveMonitorOn ? "text-brand-teal" : "text-slate-500")}>
                          AI Monitor
                       </span>
                     )}
                   </div>
                   {isSidebarOpen && (
                       <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => {
                                handleAIToggleClick(e);
                            }}
                            className={cn(
                              "w-10 h-5 rounded-full relative transition-colors duration-300 shadow-inner",
                              isAIAdaptiveMonitorOn ? "bg-brand-teal" : "bg-slate-700"
                            )}
                          >
                             <motion.div 
                                animate={{ x: isAIAdaptiveMonitorOn ? 22 : 2 }}
                                className="absolute top-0.5 left-0 w-4 h-4 bg-white rounded-full shadow-md"
                             />
                          </button>
                          <ChevronRight className={cn("w-4 h-4 text-slate-500 transition-transform ml-1", isAiMonitorExpanded ? "rotate-90" : "")} />
                       </div>
                   )}
                </div>
                
                <AnimatePresence>
                   {isSidebarOpen && isAiMonitorExpanded && (
                     <motion.div 
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        className="overflow-hidden"
                     >
                       <p className="text-[9px] text-slate-400 leading-relaxed font-medium">
                         Subconsciously judges logic across Board Exam Quest, Clinical Reasoning, ER, & Image Based Scenario.
                       </p>
                       <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/10">
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Weekly Report</span>
                          <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md", isAIAdaptiveMonitorOn ? "bg-brand-teal/20 text-brand-teal" : "bg-white/5 text-slate-500")}>
                            {isAIAdaptiveMonitorOn ? "Active" : "Paused"}
                          </span>
                       </div>
                     </motion.div>
                   )}
                </AnimatePresence>
                
                {!isSidebarOpen && (
                  <div className="absolute left-full ml-4 top-0 w-64 bg-[#1e1e20] border border-brand-teal/20 p-4 rounded-xl shadow-2xl opacity-0 invisible group-hover/ai:opacity-100 group-hover/ai:visible transition-all z-50">
                     <p className="text-[9px] font-medium text-slate-300 uppercase leading-relaxed tracking-wider">
                       <span className="text-brand-teal font-black block mb-1">AI Adaptive Monitor:</span>
                       Subconsciously judges logic across Board Exam Quest, Clinical Reasoning, ER, & Image Based Scenario. Generates weekly report.
                     </p>
                     <button 
                         onClick={handleAIToggleClick}
                         className={cn(
                           "mt-3 w-full py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                           isAIAdaptiveMonitorOn ? "bg-brand-teal text-black" : "bg-white/10 text-white"
                         )}
                     >
                        {isAIAdaptiveMonitorOn ? "Turn Off" : "Turn On"}
                     </button>
                  </div>
                )}
             </div>

             {/* Flashcards Link */}
             <button
                onClick={() => onNavigate('FLASHCARDS')}
                className={cn(
                  "w-full flex items-center group rounded-xl shadow-inner border border-white/5 whitespace-nowrap overflow-hidden",
                  isSidebarOpen ? "gap-3 px-4 py-3 justify-start" : "justify-center px-0 py-2.5",
                  activeTab === 'FLASHCARDS' ? "bg-brand-teal/20 border-brand-teal/50" : "bg-white/5"
                )}
             >
               <div className="flex items-center gap-3 shrink-0">
                 <div className={cn("relative shrink-0 flex items-center justify-center", isSidebarOpen ? "w-5 h-5" : "w-8 h-8")}>
                   <Layers className={cn(
                     isSidebarOpen ? "w-5 h-5" : "w-6 h-6 text-brand-teal drop-shadow-[0_0_12px_rgba(68,227,255,0.8)]",
                     "relative z-10",
                     isSidebarOpen ? (activeTab === 'FLASHCARDS' ? "text-brand-teal" : "text-slate-500 group-hover:text-brand-teal") : ""
                   )} />
                   {isAIAdaptiveMonitorOn && analytics.missedTopics.length > 0 && (
                     <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-brand-light rounded-full border border-black animate-pulse z-20" />
                   )}
                 </div>
                 {isSidebarOpen && (
                   <span className={cn(
                     "text-[10px] font-black uppercase tracking-widest transition-colors",
                     activeTab === 'FLASHCARDS' ? "text-brand-teal" : "text-slate-400"
                   )}>
                     Adaptive Cards
                   </span>
                 )}
               </div>
             </button>
             
             {isSidebarOpen && (
               <div className="mt-4 flex flex-col items-center justify-center gap-2 group cursor-help relative">
                  <div className="flex items-center gap-2 text-slate-500 group-hover:text-brand-teal transition-colors">
                    <Fingerprint className="w-3 h-3" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em]">
                      Device Authenticated
                    </span>
                  </div>
                  
                  <div className="absolute left-0 bottom-full mb-2 w-full bg-[#1e1e20] border border-brand-teal/20 p-3 rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                     <p className="text-[9px] font-medium text-slate-400 uppercase leading-relaxed tracking-wider text-center">
                       Device Fingerprinting Active
                       <br />
                       <span className="text-[8px] opacity-60 normal-case block mt-1 font-mono text-brand-teal">
                         {visitorId ? `ID: ${visitorId}` : 'Authenticating...'}
                       </span>
                     </p>
                  </div>
               </div>
             )}
          </div>

          <div className={cn("pb-6 mt-4", isSidebarOpen ? "px-2 md:px-4" : "px-0")}>
             <div className={cn(
               "bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center gap-2",
               isSidebarOpen ? "p-2 md:p-4" : "p-2"
             )}>
                <div className={cn(
                  "text-[8px] md:text-[9px] font-black uppercase tracking-widest text-center",
                  isLimitReached ? "text-rose-500" : "text-brand-teal"
                )}>
                  {isPremium ? (
                     isSidebarOpen ? `Cortex Usage: Paid Tier` : `PAID`
                  ) : (
                     isSidebarOpen ? `Cortex Usage: ${usageCount}/${limit}` : `${usageCount}/${limit}`
                  )}
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, ( (usageCount || 0) / (limit || 1) ) * 100)}%` }}
                    className={cn("h-full", isLimitReached ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" : "bg-brand-teal")}
                  />
                </div>
             </div>
          </div>
        </nav>
        
        {hoveredItem && (
          <div 
            className="fixed left-20 bg-[#1e1e20] border border-brand-teal/20 px-3 py-2 rounded-lg shadow-2xl z-[100] whitespace-nowrap pointer-events-none"
            style={{ top: hoveredItem.top }}
          >
            <span className="text-[10px] font-black uppercase tracking-wider text-white">
              {hoveredItem.label}
            </span>
          </div>
        )}


      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 min-w-0 overflow-x-hidden overflow-y-auto relative pt-6 md:pt-12 px-4 md:px-12 bg-brand-bg transition-all duration-500",
        isSidebarOpen && "pointer-events-none md:pointer-events-auto",
        "h-full"
      )}>
        {/* Mint turquoise hue blur */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#40E0D0] opacity-[0.05] blur-[150px] rounded-full pointer-events-none -translate-y-40 translate-x-40 z-0 mix-blend-screen" />
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-brand-teal/5 to-transparent pointer-events-none z-0" />
        
        <header className={cn(
          "mb-6 md:mb-10 border-b-[3px] md:border-b-[4px] border-[#40E0D0] bg-[#0A0A0A] p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] relative shadow-[0_15px_60px_-15px_rgba(64,224,208,0.3)] overflow-hidden z-10"
        )}>
           {/* Subtle Sparkle Background Decoration */}
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05)_0,transparent_100%)] opacity-50" />
           
           <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-end w-full">
             {/* Left Column: Download and QRS / ECG Line and App name */}
             <div className="flex flex-col items-start gap-4">
               <button 
                 onClick={handleDownload}
                 className="px-4 py-2 bg-[#40C0E0] text-black rounded-full font-black uppercase text-[10px] md:text-xs tracking-widest transition-all hover:bg-[#30B0D0] hover:shadow-[0_0_20px_rgba(64,192,224,0.5)] active:scale-95 border border-[#40C0E0]"
               >
                 Download QrS Now
               </button>

               <div className="flex flex-col items-start gap-1">
                 <div className="flex items-baseline gap-4">
                   <h1 className="font-black text-white tracking-widest italic drop-shadow-[0_0_20px_rgba(255,255,255,0.6)] text-4xl md:text-5xl leading-none">QRS</h1>
                   {/* EKG Pulse Line Below */}
                   <div className="relative overflow-visible w-[140px] md:w-[180px] h-[30px]">
                     <svg className="w-full h-full overflow-visible pointer-events-none" viewBox="0 0 180 30">
                        <motion.path 
                          d="M0,15 L30,15 L35,3 L42,27 L50,15 L70,15 L75,3 L82,27 L90,15 L110,15 L115,3 L122,27 L130,15 L180,15"
                          fill="none"
                          stroke="#40E0D0"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 1.8, repeat: Infinity, repeatType: "loop", ease: "linear" }}
                          className="drop-shadow-[0_0_10px_rgba(64,224,208,0.9)]"
                        />
                     </svg>
                   </div>
                 </div>

                 <h2 className="font-black text-white tracking-tight uppercase leading-none text-lg md:text-xl mt-1 pb-2 md:pb-4">
                   <span className="text-white">Quiescent</span> <span className="text-brand-light">Rhythm Spectra</span>
                 </h2>
               </div>
             </div>

             {/* Right Column: Account/Get Started, Tagline, AI Monitor button */}
             <div className="flex flex-col items-start md:items-end gap-4">
               <div className="flex flex-col items-start md:items-end gap-1.5 self-stretch md:self-auto">
                 <button 
                   onClick={() => {
                      if (!user) {
                         setIsAuthModalOpen(true);
                      } else {
                         setActiveTab('ACCOUNT');
                      }
                   }}
                   className="px-4 py-2 bg-[#40E0D0] text-black hover:bg-white hover:text-black rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest transition-all shadow-[0_0_15px_rgba(64,224,208,0.3)] self-stretch md:self-auto text-center"
                 >
                   {user ? 'My Account' : 'Get Started'}
                 </button>
                 {userProfile?.name && (
                   <div className="text-[9px] md:text-[10px] font-bold text-white uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md self-start md:self-auto">
                     Hello {userProfile.name}
                   </div>
                 )}
               </div>

               <div className="flex flex-col items-start md:items-end w-full">
                 <p className="text-xs md:text-sm font-black text-brand-light uppercase tracking-widest italic text-left md:text-right drop-shadow-[0_0_8px_rgba(64,224,208,0.3)]">
                   AI-Augmented Cardiology Learning
                 </p>

                 {/* AI Monitor Action Button */}
                 <div className="mt-3">
                   <button
                     onClick={() => setIsAIAdaptiveMonitorOn(!isAIAdaptiveMonitorOn)}
                     className={cn(
                       "flex items-center gap-3 px-3.5 py-1.5 rounded-xl transition-all duration-300 border backdrop-blur-md active:scale-95 shadow-md",
                       isAIAdaptiveMonitorOn 
                         ? "bg-brand-teal/10 border-brand-teal/30 hover:bg-brand-teal/20 hover:border-brand-teal/50 text-white" 
                         : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-400"
                     )}
                   >
                     <div className="relative">
                       <Brain className={cn("w-3.5 h-3.5 transition-colors", isAIAdaptiveMonitorOn ? "text-brand-teal" : "text-slate-500")} />
                       {isAIAdaptiveMonitorOn && (
                         <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                       )}
                     </div>
                     <div className="text-left leading-none">
                       <span className="block text-[8px] font-black uppercase tracking-wider">
                         AI MONITOR: {isAIAdaptiveMonitorOn ? "ACTIVE" : "PAUSED"}
                       </span>
                       <span className="block text-[7px] text-slate-500 font-bold tracking-tight uppercase mt-0.5">
                         {isAIAdaptiveMonitorOn ? "Click to Pause" : "Click to Resume"}
                       </span>
                     </div>
                   </button>
                 </div>
               </div>
             </div>
           </div>
        </header>

        <AnimatePresence mode="wait">
          {isLimitReached && activeTab !== 'ACCOUNT' ? (
            <motion.div
              key="quota-limit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex justify-center py-20 px-4"
            >
              <div className="bg-[#101012] border border-rose-500/30 p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] max-w-xl w-full text-center shadow-2xl relative overflow-hidden">
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[200px] bg-rose-500/10 blur-[60px] rounded-full pointer-events-none"></div>
                 <ShieldAlert className="w-16 h-16 md:w-20 md:h-20 text-rose-500 mx-auto mb-6 relative z-10" />
                 <h2 className="text-2xl md:text-4xl font-black text-white italic tracking-tighter uppercase mb-4 relative z-10">
                   Cortex Limit Reached
                 </h2>
                 <p className="text-slate-400 font-bold mb-8 text-xs md:text-sm leading-relaxed relative z-10">
                   You have exhausted your available generation limits ({limit}/{limit}). 
                   Please subscribe or upgrade to continue using Quiescent Rhythm Spectra without interruption.
                 </p>
                 <button 
                   onClick={() => setActiveTab('ACCOUNT')}
                   className="w-full py-4 md:py-5 bg-brand-teal text-black rounded-2xl font-black uppercase tracking-widest hover:bg-white transition-all shadow-[0_0_20px_rgba(64,224,208,0.2)] text-xs md:text-sm relative z-10"
                 >
                   View My Account
                 </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'DASHBOARD' && (
                <DashboardView 
                  onNavigate={onNavigate} 
                  analytics={analytics}
                  selectedClusterId={selectedClusterId}
                  setSelectedClusterId={setSelectedClusterId}
                  isAIAdaptiveMonitorOn={isAIAdaptiveMonitorOn}
                  setIsAIAdaptiveMonitorOn={setIsAIAdaptiveMonitorOn}
                />
              )}
            {activeTab === 'LATEST' && (
              <ClinicalUpdatesView 
                onBack={() => onNavigate('DASHBOARD')}
                onShowDetails={(title, content) => setModalContent({ title, content })} 
              />
            )}
            {activeTab === 'CONFERENCE_STREAM' && <ConferenceStreamView onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'BOARD' && <BoardExamView recordPerformance={recordPerformance} initialCluster={selectedClusterId} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'DIAGNOSTICS' && <ScenarioLabView onBack={() => onNavigate('DASHBOARD')} isAdmin={isUserAdmin} />}
            {activeTab === 'AI_DIAGNOSTIC' && <SelfAssessmentAIDiagnosticView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'LIBRARY' && <LibraryView initialMode="TRIALS" onBack={() => onNavigate('DASHBOARD')} onShowDetails={(title, content) => setModalContent({ title, content })} />}
            {activeTab === 'ACADEMIA_NOTES' && <LibraryView initialMode="ACADEMIA" onBack={() => onNavigate('DASHBOARD')} onShowDetails={(title, content) => setModalContent({ title, content })} />}
            {activeTab === 'REASONING' && <AIReasoningView onBack={() => onNavigate('DASHBOARD')} initialCluster={selectedClusterId} />}
            {activeTab === 'IDEALAB' && <IdeaLabView onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'EMERGENCY' && <EmergencyView onBack={() => onNavigate('DASHBOARD')} isAdmin={isUserAdmin} />}
            {activeTab === 'TOACS' && <TOACSView onBack={() => onNavigate('DASHBOARD')} isAdmin={isUserAdmin} />}
            {activeTab === 'LABORATORY' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'TROUBLESHOOTING' && <TroubleshootingView onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'VAULT' && <VaultView user={user} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'FLASHCARDS' && <FlashcardsView missedTopics={analytics.missedTopics} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'CALCULATORS' && <CardiacCalculatorsView onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'ACCOUNT' && <MyAccountView user={user} onBack={() => onNavigate('DASHBOARD')} />}
            {activeTab === 'PRIVACY' && <EditablePageView title="Privacy Policy" pageId="privacy" onBack={() => onNavigate('DASHBOARD')} isAdmin={isUserAdmin} />}
            {activeTab === 'PRICING' && <EditablePageView title="Pricing" pageId="pricing" onBack={() => onNavigate('DASHBOARD')} isAdmin={isUserAdmin} />}
            {activeTab === 'CATH' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} initialSection="Cath" />}
            {activeTab === 'ECHO' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} initialSection="Echo" />}
            {activeTab === 'ECG' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} initialSection="ECG" />}
            {activeTab === 'VENTILATOR' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} initialSection="Ventilator" />}
            {activeTab === 'CARDIAC_MONITORING' && <LaboratoryView visitorId={visitorId} onBack={() => onNavigate('DASHBOARD')} initialSection="Monitor" />}
          </motion.div>
          )}
        </AnimatePresence>

        <Modal 
          isOpen={!!modalContent} 
          onClose={() => setModalContent(null)} 
          title={modalContent?.title || ''}
        >
          {modalContent?.content}
        </Modal>

        <Modal
          isOpen={showAIDisclaimer}
          onClose={() => setShowAIDisclaimer(false)}
          title="AI Adaptive Monitor Mode"
        >
          <div className="space-y-6">
            <div className="p-4 bg-brand-teal/10 border border-brand-teal/20 rounded-xl">
              <p className="text-sm text-brand-light font-medium leading-relaxed">
                By enabling the AI Adaptive Monitor, you understand that this system will subconsciously track, analyze, and judge your clinical logic across Board Exam Quest, Clinical Reasoning, Cardiac Simulation & Decision Support, and Image-based scenarios.
              </p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-serif">
              The AI maintains a strict threshold for diagnostic accuracy. It identifies cognitive biases, evidence gaps, and logic flaws, culminating in a detailed weekly telemetry report. This performance log is securely tied to your authenticated device profile.
            </p>
            <div className="flex items-center gap-4 pt-4 border-t border-white/10">
               <button 
                 onClick={() => {
                   setIsAIAdaptiveMonitorOn(true);
                   setShowAIDisclaimer(false);
                 }}
                 className="px-6 py-3 bg-brand-teal text-black rounded-lg font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-transform"
               >
                 I Understand & Enable
               </button>
               <button 
                 onClick={() => setShowAIDisclaimer(false)}
                 className="px-6 py-3 bg-white/5 text-slate-300 rounded-lg font-black uppercase tracking-widest text-[10px] hover:bg-white/10 transition-colors"
               >
                 Cancel
               </button>
            </div>
          </div>
        </Modal>

        {/* Global Footer */}
        {(activeTab === 'DASHBOARD' && !showSplash) && (
          <footer className="mt-12 py-8 px-6 border-t border-slate-700 bg-slate-900 flex flex-col items-center justify-center text-center gap-3 relative z-[9999] w-full shrink-0">
            <p className="text-sm sm:text-base font-black uppercase tracking-widest text-brand-teal italic">
              An App by Synapti-Flash Co AI
            </p>
            <p className="text-sm text-slate-300 font-medium max-w-xl">
              (AI Medical Learning and Practicing Ecosystems)
            </p>
            <p className="text-xs sm:text-sm text-slate-400 font-serif leading-relaxed line-height-[1.6] max-w-3xl mt-2 bg-black p-4 rounded-xl border border-slate-700">
              Disclaimer: The information provided in this application is for educational and simulation purposes only. It is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider with any questions you may have regarding a medical condition. Copyright © {new Date().getFullYear()} Synapti-Flash Co AI. All rights reserved.
            </p>
            <p className="text-xs sm:text-sm text-slate-400 font-serif leading-relaxed line-height-[1.6] max-w-3xl mt-2">
              <a href="https://qrs-quiescentrhythmspectra.online/privacypolicy" target="_blank" rel="noopener noreferrer" className="text-brand-teal underline">Privacy Policy available in the sidebar menu</a>
            </p>
          </footer>
        )}
      </main>
    </div>
  );
}

function Modal({ isOpen, onClose, title, children }: any) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-olive/80 backdrop-blur-md"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="bg-card rounded-[3rem] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.4)] relative z-10 border border-white/10"
          >
            <div className="px-10 py-8 border-b border-white/5 flex justify-between items-center bg-white/5">
              <div className="flex items-center gap-3">
                 <ShieldAlert className="w-5 h-5 text-brand-teal" />
                 <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 italic leading-none">{title}</h3>
              </div>
              <button 
                onClick={onClose} 
                className="p-3 hover:bg-white/5 hover:shadow-sm rounded-2xl transition-all group"
              >
                <X className="w-5 h-5 text-slate-500 group-hover:text-rose-500 transition-colors" />
              </button>
            </div>
            <div className="p-10 overflow-y-auto custom-scrollbar flex-1 bg-card">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SpectrumVisual() {
  const data = [
    { label: 'HF', val: 0.8 },
    { label: 'CAD', val: 0.3 },
    { label: 'EP', val: 0.6 },
    { label: 'IMG', val: 0.2 },
    { label: 'VALV', val: 0.5 }
  ];

  return (
    <svg viewBox="0 0 400 200" className="w-full h-auto">
      {data?.map((d, i) => (
        <g key={i} transform={`translate(${i * 80 + 40}, 0)`}>
          <motion.rect 
            initial={{ height: 0, y: 150 }}
            animate={{ height: d.val * 120, y: 150 - d.val * 120 }}
            transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', delay: i * 0.2 }}
            width="12" 
            rx="6" 
            className={cn("fill-current", d.val > 0.5 ? "text-brand-teal" : "text-brand-medium")} 
          />
          <text x="6" y="175" textAnchor="middle" className="text-[10px] font-black fill-slate-500 tracking-widest">{d.label}</text>
          <circle cx="6" cy="150" r="2" fill="white" opacity="0.1" />
        </g>
      ))}
      <line x1="20" y1="150" x2="380" y2="150" stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
    </svg>
  );
}

function DashboardView({ 
  onNavigate, 
  analytics, 
  selectedClusterId, 
  setSelectedClusterId,
  isAIAdaptiveMonitorOn,
  setIsAIAdaptiveMonitorOn
}: { 
  onNavigate: (t: Tab) => void; 
  analytics: any;
  selectedClusterId: ClusterId | null;
  setSelectedClusterId: (id: ClusterId | null) => void;
  isAIAdaptiveMonitorOn: boolean;
  setIsAIAdaptiveMonitorOn: (val: boolean) => void;
}) {
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [mysteryMode, setMysteryMode] = useState<'BOARD' | 'REASONING'>('REASONING');
  const [isClustersFolderOpen, setIsClustersFolderOpen] = useState(false);
  const [isHeroOpen, setIsHeroOpen] = useState(false);

  return (
    <div className="space-y-8 pb-32 relative">
      <section className="bg-[#0A0A0A] rounded-[3.5rem] p-10 text-white relative overflow-hidden shadow-2xl border border-white/10 transition-all duration-300">
         <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-teal opacity-[0.1] blur-[150px] rounded-full pointer-events-none -translate-x-40 -translate-y-40 z-0 mix-blend-screen" />
         <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/10 via-transparent to-transparent pointer-events-none" />
         
         <div className="relative z-10 flex flex-col gap-8">
           <div className="flex justify-between items-center w-full">
               <div className="flex items-center gap-5 bg-brand-teal text-black px-5 py-2 rounded-full shadow-[0_0_30px_rgba(68,227,255,0.5)] w-max">
                 <Cpu className="w-4 h-4 animate-spin-slow" />
                 <span className="text-[11px] font-black uppercase tracking-widest leading-none">Core Cardiac Protocol</span>
               </div>
               <button onClick={() => setIsHeroOpen(!isHeroOpen)} className="flex items-center justify-center w-8 h-8 text-brand-teal hover:text-white transition-all bg-white/5 rounded-xl border border-white/10 hover:bg-white/10">
                   {isHeroOpen ? (
                      <ChevronUp className="w-4 h-4" />
                   ) : (
                      <ChevronDown className="w-4 h-4" />
                   )}
               </button>
           </div>

           {isHeroOpen && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="col-span-1 lg:col-span-6 space-y-8">
                 <div className="space-y-6">
                   <h2 className="font-black italic tracking-tighter uppercase leading-[0.8] text-white text-5xl md:text-7xl">
                      Master Cardiology with <br /> 
                      <span className="text-brand-light drop-shadow-[0_0_40px_rgba(68,227,255,0.4)]">Adaptive Intelligence</span>
                   </h2>
                   <p className="text-[12px] pl-6 text-slate-400 font-bold max-w-lg leading-relaxed uppercase tracking-widest border-l-4 border-brand-teal">
                      Real-time clinical reasoning engine. Precision via Reasoning Spectra.
                   </p>
                 </div>
              </div>

            <div className="col-span-1 lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-4 lg:pl-12 lg:border-l lg:border-white/10">
               <div className="col-span-full mb-1">
                  <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-[0.6em] mb-4 flex items-center gap-3">
                     <Zap className="w-3.5 h-3.5" />
                     Key Features
                  </h4>
               </div>
               {[
                  { label: "AI Diagnostic", id: "AI_DIAGNOSTIC", icon: Cpu, color: "bg-brand-teal text-black shadow-[0_0_20px_rgba(64,224,208,0.5)]", desc: "Upload & analyze images." },
                  { label: "Cardiac Lab", id: "CATH", icon: Activity, color: "bg-rose-500/20 text-rose-500", desc: "Digital procedure sim." },
                  { label: "Evidence Lib", id: "LIBRARY", icon: Database, color: "bg-brand-blue/20 text-brand-blue", desc: "Evidence-based trials." },
                   { label: "Board Quest", id: "BOARD", icon: GraduationCap, color: "bg-brand-light/20 text-brand-light", desc: "Adaptive prep." },
               ].map((feature, i) => (
                  <button 
                     key={i}
                     onClick={() => onNavigate(feature.id as Tab)}
                     className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white/10 transition-all text-left group hover:border-brand-teal/40"
                  >
                     <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110 shadow-lg", feature.color)}>
                        <feature.icon className="w-6 h-6" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-black uppercase tracking-widest text-white block mb-0.5">{feature.label}</span>
                        <span className="text-[9px] font-medium text-slate-500 uppercase tracking-tighter block leading-tight">{feature.desc}</span>
                     </div>
                  </button>
               ))}
            </div>
          </div>
         )}
         </div>
      </section>

      {/* Module 1: Academia */}
      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group",
          expandedSection === 1 ? "border-brand-teal/50 p-10 ring-1 ring-brand-teal/20 shadow-[0_0_50px_rgba(68,227,255,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(68,227,255,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 1 ? null : 1)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#40E0D0] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 1 ? "bg-brand-teal text-black scale-110 shadow-[0_0_30px_rgba(68,227,255,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <BookOpen className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Academia</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Board Exams, Clinical Reasoning, & Notes to Decision Pathway</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 1 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

        <AnimatePresence>
           {expandedSection === 1 && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="pt-10 space-y-10"
             >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <DashboardCard 
                       title="Board Exam Quest" 
                       desc="Master your exams with high-yield questions." 
                       icon={Layers} count="NEW" color="bg-brand-teal" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('BOARD'); }}
                    />
                    <DashboardCard 
                       title="Clinical Reasoning" 
                       desc="Interactive diagnostic logic and synthesis scenarios." 
                       icon={Brain} count="NEW" color="bg-brand-teal" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('REASONING'); }}
                    />
                    <DashboardCard 
                       title="Notes to Decision Pathway" 
                       desc="Actionable clinical clusters from Mayo Clinic & Braunwald." 
                       icon={Zap} count="NOTES" color="bg-brand-teal" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('ACADEMIA_NOTES'); }}
                    />
                  </div>

                  <div className="space-y-6">
                     <div className="pt-4 pb-6">
                      <div className="relative">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setIsClustersFolderOpen(!isClustersFolderOpen); }}
                          className="w-full flex items-center justify-between p-5 bg-brand-blue border-t-2 border-brand-teal/30 rounded-2xl hover:bg-brand-teal/80 transition-all group/drop shadow-lg"
                         >
                           <div className="flex items-center gap-4">
                             <div className="p-2 bg-white/10 rounded-lg">
                               <Folder className="w-4 h-4 text-white" />
                             </div>
                             <h4 className="text-[11px] font-black text-white uppercase tracking-widest italic">
                               {selectedClusterId ? CLUSTERS.find(c => c.id === selectedClusterId)?.title : "Select Knowledge Cluster"}
                             </h4>
                           </div>
                           <ChevronRight className={cn("w-5 h-5 text-white transition-transform duration-300", isClustersFolderOpen ? "rotate-90" : "")} />
                         </button>

                         <AnimatePresence>
                           {isClustersFolderOpen && (
                             <motion.div 
                               initial={{ height: 0, opacity: 0 }}
                               animate={{ height: "auto", opacity: 1 }}
                               exit={{ height: 0, opacity: 0 }}
                               className="overflow-hidden mt-2 bg-surface border border-white/10 rounded-2xl z-40 relative"
                             >
                               <div className="p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                 {CLUSTERS?.map((cluster) => {
                                   const IconComponent = cluster.id === 'IHD' ? Zap : cluster.id === 'EP' ? Activity : cluster.id === 'HF' ? Heart : Stethoscope;
                                   const isSelected = selectedClusterId === cluster.id;
                                   return (
                                     <button 
                                       key={cluster.id}
                                       onClick={(e) => { 
                                          e.stopPropagation(); 
                                          setSelectedClusterId(cluster.id);
                                          setIsClustersFolderOpen(false);
                                          onNavigate(mysteryMode || 'REASONING'); 
                                       }}
                                       className={cn(
                                         "flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                                         isSelected ? "bg-brand-blue text-white shadow-inner" : "text-slate-400 hover:bg-white/5 hover:text-white"
                                       )}
                                     >
                                        <div className="p-2 bg-white/10 rounded-lg">
                                          <IconComponent className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="flex-1">
                                          <h4 className="text-[10px] font-black uppercase tracking-wider">{cluster.title}</h4>
                                          <span className="text-[8px] font-bold uppercase opacity-60">S-0{cluster.priority}</span>
                                        </div>
                                     </button>
                                   );
                                 })}
                               </div>
                             </motion.div>
                           )}
                         </AnimatePresence>
                       </div>
                    </div>
                 </div>
             </motion.div>
           )}
        </AnimatePresence>
      </section>

      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group",
          expandedSection === 2 ? "border-brand-teal/50 p-10 ring-1 ring-brand-teal/20 shadow-[0_0_50px_rgba(68,227,255,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(68,227,255,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 2 ? null : 2)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#40E0D0] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 via-transparent to-transparent pointer-events-none opacity-50" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 2 ? "bg-brand-teal text-black scale-110 shadow-[0_0_30px_rgba(68,227,255,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <Stethoscope className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Clinical Objectives</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Interactive Simulations & Skills</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 2 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

        <AnimatePresence>
           {expandedSection === 2 && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="pt-10 grid grid-cols-1 gap-6 max-w-2xl mx-auto"
             >
                <DashboardCard 
                   title="Cardiac ER Simulation" 
                   desc="Cardiac ER Simulation & Decision Support for real-time scenarios." 
                   icon={Zap} count="PRIORITY" color="bg-rose-600" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('EMERGENCY'); }}
                />
                <DashboardCard 
                   title="Image Based Vignettes" 
                   desc="Pattern recognition for EKG, Echo, and Multimodality Imaging." 
                   icon={ImageIcon} count="IMAGES" color="bg-brand-blue" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('DIAGNOSTICS'); }}
                />
                <DashboardCard 
                   title="Practical Station" 
                   desc="TOACS and structural precision drills for high-stakes exams." 
                   icon={Timer} count="ACTIVE" color="bg-brand-teal" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('TOACS'); }}
                />
             </motion.div>
           )}
        </AnimatePresence>
      </section>

      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group",
          expandedSection === 3 ? "border-brand-teal/50 p-10 ring-1 ring-brand-teal/20 shadow-[0_0_50px_rgba(68,227,255,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(68,227,255,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 3 ? null : 3)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#40E0D0] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 via-transparent to-transparent pointer-events-none opacity-50" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 3 ? "bg-brand-teal text-black scale-110 shadow-[0_0_30px_rgba(68,227,255,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <Database className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Evidence Based Learning</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Landmark Library & Real-Time Congresses</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 3 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

        <AnimatePresence>
           {expandedSection === 3 && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="pt-10 grid grid-cols-1 gap-6 max-w-2xl mx-auto"
             >
                <DashboardCard 
                   title="Landmark Library" 
                   desc="Access clinical trials mapped to current guidelines." 
                   icon={Database} count="TRIALS" color="bg-brand-blue" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('LIBRARY'); }}
                />
                <DashboardCard 
                   title="Conference Stream" 
                   desc="Real-time insights from global cardiac congresses." 
                   icon={Video} count="LIVE" color="bg-rose-600" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('CONFERENCE_STREAM'); }}
                />
                <DashboardCard 
                   title="Research Catalyst" 
                   desc="AI-driven hypothesis generation for cardiology research." 
                   icon={Lightbulb} count="BETA" color="bg-brand-light text-brand-olive" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('IDEALAB'); }}
                />
             </motion.div>
           )}
        </AnimatePresence>
      </section>

      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group",
          expandedSection === 4 ? "border-brand-blue/50 p-10 ring-1 ring-brand-blue/20 shadow-[0_0_50px_rgba(59,130,246,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-blue/30 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 4 ? null : 4)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#40E0D0] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/5 via-transparent to-transparent pointer-events-none opacity-50" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 4 ? "bg-brand-blue text-white scale-110 shadow-[0_0_30px_rgba(59,130,246,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <Activity className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Real-Time Digital Cardiac Lab</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Real-Time Modalities & Analysis</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 4 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

         <AnimatePresence>
            {expandedSection === 4 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-10 space-y-8"
              >
                  <div className="flex flex-col md:flex-row gap-4 items-center justify-center p-6 bg-white/5 rounded-[2rem] border border-white/10 mx-auto max-w-2xl">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onNavigate('CATH'); }}
                      className="flex-1 w-full flex items-center gap-4 p-5 bg-brand-teal text-black rounded-2xl font-black uppercase tracking-widest text-[10px] hover:scale-[1.02] transition-transform shadow-xl shadow-brand-teal/20"
                    >
                      <Upload className="w-5 h-5" />
                      <span>Upload Medical Clip</span>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onNavigate('CATH'); }}
                      className="flex-1 w-full flex items-center gap-4 p-5 bg-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:scale-[1.02] transition-transform border border-white/10"
                    >
                      <Camera className="w-5 h-5" />
                      <span>Capture Analysis</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    <DashboardCard 
                       title="Cath Lab Simulator" 
                       desc="Upload clips for instant Cath analysis." 
                       icon={Activity} count="NEW" color="bg-brand-blue" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('CATH'); }}
                    />
                    <DashboardCard 
                       title="Echocardiography" 
                       desc="Upload images/clips for instant Echo analysis." 
                       icon={Monitor} count="NEW" color="bg-brand-blue" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('ECHO'); }}
                    />
                    <DashboardCard 
                       title="ECG Analysis" 
                       desc="Upload images/clips for instant ECG analysis." 
                       icon={Activity} count="NEW" color="bg-brand-blue" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('ECG'); }}
                    />
                    <DashboardCard 
                       title="Ventilator Management" 
                       desc="Upload images/clips for ventilator analysis." 
                       icon={Wind} count="NEW" color="bg-brand-blue" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('VENTILATOR'); }}
                    />
                    <DashboardCard 
                       title="Cardiac Monitoring" 
                       desc="Upload images/clips for cardiac monitoring." 
                       icon={HeartPulse} count="NEW" color="bg-brand-blue" 
                       onClick={(e) => { e.stopPropagation(); onNavigate('CARDIAC_MONITORING'); }}
                    />
                 </div>
              </motion.div>
            )}
         </AnimatePresence>
      </section>

      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group",
          expandedSection === 5 ? "border-brand-teal/50 p-10 ring-1 ring-brand-teal/20 shadow-[0_0_50px_rgba(68,227,255,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(68,227,255,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 5 ? null : 5)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#40E0D0] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 via-transparent to-transparent pointer-events-none opacity-50" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 5 ? "bg-brand-teal text-black scale-110 shadow-[0_0_30px_rgba(68,227,255,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <Brain className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Troubleshooting Assistant</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">High-yield procedural and clinical guidance</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 5 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

        <AnimatePresence>
           {expandedSection === 5 && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="pt-10 grid grid-cols-1 gap-6 max-w-2xl mx-auto"
             >
                <DashboardCard 
                   title="Procedural Guidance" 
                   desc="Expert-level troubleshooting for high-stakes cardiac procedures." 
                   icon={Brain} count="ACTIONABLE" color="bg-brand-teal" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('TROUBLESHOOTING'); }}
                />
             </motion.div>
           )}
        </AnimatePresence>
      </section>

      <section 
        className={cn(
          "bg-[#151518] border rounded-[3rem] shadow-2xl relative overflow-hidden transition-all duration-500 group mt-6",
          expandedSection === 6 ? "border-brand-teal/50 p-10 ring-1 ring-brand-teal/20 shadow-[0_0_50px_rgba(68,227,255,0.15)]" : "border-white/10 p-5 cursor-pointer hover:bg-black hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(68,227,255,0.1)] shadow-lg"
        )}
        onClick={() => setExpandedSection(expandedSection === 6 ? null : 6)}
      >
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[#44E3FF] opacity-[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-32 -translate-y-32 z-0 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 via-transparent to-transparent pointer-events-none opacity-50" />
        <div className="flex items-center justify-between pointer-events-none relative z-10">
           <div className="flex items-center gap-6">
              <div className={cn(
                "p-5 rounded-2xl transition-all duration-500",
                expandedSection === 6 ? "bg-brand-teal text-black scale-110 shadow-[0_0_30px_rgba(68,227,255,0.4)]" : "bg-white/5 text-slate-500"
              )}>
                 <Vault className="w-8 h-8" />
              </div>
              <div>
                 <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white">Clinical Personal Vault</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Deposit screenshots, discussions, and guidelines from WhatsApp / Web</p>
              </div>
           </div>
           <div className={cn("w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border", expandedSection === 6 ? "bg-brand-blue border-brand-blue text-white rotate-90" : "bg-white/5 border-white/10 text-slate-400")}>
              <ChevronRight className="w-6 h-6" />
           </div>
        </div>

        <AnimatePresence>
           {expandedSection === 6 && (
             <motion.div 
               initial={{ height: 0, opacity: 0 }}
               animate={{ height: "auto", opacity: 1 }}
               exit={{ height: 0, opacity: 0 }}
               className="pt-10 grid grid-cols-1 gap-6 max-w-2xl mx-auto"
             >
                <DashboardCard 
                   title="Open Personal Vault" 
                   desc="View and manage your deposited clinical images, ECGs, chat transcripts, and society guidelines. Analyze items instantly with Gemini." 
                   icon={Vault} count="SECURE DEPOT" color="bg-brand-teal" 
                   onClick={(e) => { e.stopPropagation(); onNavigate('VAULT'); }}
                />
             </motion.div>
           )}
        </AnimatePresence>
      </section>
    </div>
  );
}

function DashboardCard({ title, desc, icon: Icon, count, color, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="bg-card border border-white/10 p-6 md:p-8 rounded-2xl md:rounded-3xl text-left hover:border-brand-teal hover:shadow-xl hover:shadow-black/20 transition-all group flex flex-col h-full relative overflow-hidden shadow-sm"
    >
      <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
         <Icon className="w-24 md:w-32 h-24 md:h-32" />
      </div>
      <div className={cn("w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center text-white mb-6 md:mb-8 shadow-lg transition-transform group-hover:scale-110", color)}>
        <Icon className="w-4 md:w-5 h-4 md:h-5" />
      </div>
      <h3 className="text-base md:text-lg font-black text-white mb-2 uppercase italic tracking-tight">{title}</h3>
      <p className="text-[10px] md:text-xs text-slate-400 leading-relaxed mb-6 md:mb-8 flex-1 font-medium">{desc}</p>
      <div className="flex justify-between items-center border-t border-white/10 pt-4 md:pt-6 font-mono">
         <span className="text-[9px] md:text-[10px] text-brand-teal font-bold uppercase tracking-widest">{count}</span>
         <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-teal transition-colors" />
      </div>
    </button>
  );
}

function ConferenceStreamView({ onBack }: { onBack: () => void }) {
  const { incrementUsage } = useUsageLimit();
  const [selectedConf, setSelectedConf] = useState<Conference | null>(CONFERENCES.find(c => c.status === 'LIVE') || CONFERENCES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedUpdateId, setExpandedUpdateId] = useState<string | null>(null);
  const [activeOrg, setActiveOrg] = useState<'ALL' | 'ACC' | 'ESC' | 'PCR' | 'AHA'>('ALL');
  const [generatedUpdates, setGeneratedUpdates] = useState<Record<string, ConferenceUpdate[]>>({});
  const [viewMode, setViewMode] = useState<'STREAM' | 'NEWSLETTER'>(() => {
    return (safeGetStorage('cardio_stream_view_mode') as 'STREAM' | 'NEWSLETTER') || 'NEWSLETTER';
  });

  useEffect(() => {
    try {
      safeSetStorage('cardio_stream_view_mode', viewMode);
    } catch (e) {
      console.warn("Could not save viewMode to localStorage", e);
    }
  }, [viewMode]);

  const filteredConferences = CONFERENCES.filter(c => {
    if (activeOrg === 'ALL') return true;
    return c.name.toUpperCase().includes(activeOrg);
  });

  const handleGenerateReport = async () => {
    if (!selectedConf) return;
    setIsGenerating(true);
    try {
      const reports = await GeminiService.generateConferenceReport(selectedConf.name, selectedConf.location);
      await incrementUsage();
      setGeneratedUpdates(prev => ({
        ...prev,
        [selectedConf.id]: reports
      }));
    } catch (error) {
      console.error("Failed to generate report:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentUpdates = generatedUpdates[selectedConf?.id || ''] || selectedConf?.updates || [];

  const filteredNews = CARDIOLOGY_NEWS.filter(news => {
    if (activeOrg === 'ALL') return true;
    return news.org === activeOrg || (news.title.toUpperCase().includes(activeOrg as string));
  });

  return (
    <div id="conference-stream-view" className="space-y-6 md:space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6">
        <div className="flex items-center gap-4 md:gap-6">
          <button onClick={onBack} className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5 hover:border-brand-teal/30">
             <ChevronLeft className="w-5 md:w-6 h-5 md:h-6" />
          </button>
          <div>
            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter uppercase text-white">Streamline Room</h2>
            <p className="hidden md:block text-[10px] text-slate-400 font-medium leading-tight">Editorial insights from global cardiac congresses.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 flex-wrap pb-2 md:pb-0">
              {['ALL', 'PCR', 'ACC', 'ESC', 'AHA'].map((org) => (
                <button
                  key={org}
                  onClick={() => {
                    setActiveOrg(org as any);
                    if (org !== 'ALL') {
                      const relevant = CONFERENCES.find(c => c.name.toUpperCase().includes(org));
                      if (relevant) setSelectedConf(relevant);
                    }
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all shrink-0",
                    activeOrg === org 
                      ? "bg-brand-teal/10 border-brand-teal text-brand-teal" 
                      : "bg-white/5 border-white/10 text-slate-500 hover:text-white hover:border-white/20"
                  )}
                >
                  {org}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
              <button 
                onClick={() => setViewMode('NEWSLETTER')}
                className={cn(
                  "px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  viewMode === 'NEWSLETTER' ? "bg-brand-teal text-black shadow-lg shadow-brand-teal/20" : "text-slate-400 hover:text-white"
                )}
              >Newsletter</button>
              <button 
                onClick={() => setViewMode('STREAM')}
                className={cn(
                  "px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  viewMode === 'STREAM' ? "bg-brand-teal text-black shadow-lg shadow-brand-teal/20" : "text-slate-400 hover:text-white"
                )}
              >Conference Hub</button>
            </div>
        </div>
      </div>

      {viewMode === 'NEWSLETTER' ? (
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Newsletter Header */}
          <div className="text-center py-12 border-y border-white/5 space-y-4">
             <div className="flex items-center justify-center gap-2 mb-2">
                <span className="px-3 py-1 bg-brand-teal/10 border border-brand-teal/20 text-brand-teal text-[10px] font-black uppercase tracking-tighter rounded-full">
                   {activeOrg === 'ALL' ? 'Global Edition' : `${activeOrg} Specialized Digest`}
                </span>
             </div>
             <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase text-white leading-none">The Cardio Dispatch</h1>
             <p className="text-sm md:text-lg text-slate-400 font-serif italic max-w-2xl mx-auto">
               {activeOrg === 'ALL' 
                 ? "Precision summaries of late-breaking trials, clinical innovation, and global guidelines curated for the modern cardiologist."
                 : `Curated high-yield updates and breaking logic from major ${activeOrg} clinical events and sessions.`}
             </p>
             <div className="flex items-center justify-center gap-6 pt-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <span>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span className="w-1 h-1 bg-white/20 rounded-full" />
                <span>{activeOrg === 'ALL' ? 'Global Circulation' : `${activeOrg} Network`}</span>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
             {/* Left Column: Top News */}
             <div className="md:col-span-2 space-y-12">
                <section className="space-y-8">
                   <div className="flex items-center gap-4">
                      <div className="h-0.5 flex-1 bg-white/5" />
                      <h3 className="text-xs font-black uppercase tracking-widest text-brand-teal">
                        {activeOrg === 'ALL' ? "Front Page: Latest Research" : `${activeOrg} Clinical Front`}
                      </h3>
                      <div className="h-0.5 flex-1 bg-white/5" />
                   </div>

                   {filteredNews.length > 0 ? (
                    filteredNews.map((news, idx) => (
                      <article key={news.id} className={cn("group cursor-pointer", idx === 0 ? "space-y-6" : "grid grid-cols-1 md:grid-cols-4 gap-6 pt-8 border-t border-white/5")}>
                         {idx === 0 ? (
                            <>
                               <div className="aspect-[21/9] bg-white/5 rounded-[2rem] overflow-hidden relative group">
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                                  <div className="absolute bottom-0 left-0 p-8 z-20">
                                     <span className="px-3 py-1.5 bg-brand-teal text-black text-[10px] font-black uppercase tracking-widest rounded-lg mb-4 inline-block">{news.category}</span>
                                     <h2 className="text-3xl font-black text-white italic uppercase tracking-tight group-hover:text-brand-teal transition-colors">{news.title}</h2>
                                  </div>
                               </div>
                               <div className="space-y-2">
                                  <p className="text-lg text-slate-300 font-serif leading-relaxed italic">{news.summary}</p>
                                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest pt-4">
                                     <span>Source: {news.source}</span>
                                     <span>•</span>
                                     <span>{news.readTime} read</span>
                                  </div>
                               </div>
                            </>
                         ) : (
                            <>
                               <div className="md:col-span-3 space-y-2">
                                  <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">{news.category}</span>
                                  <h3 className="text-xl font-black text-white italic uppercase tracking-tight group-hover:text-brand-teal transition-colors leading-tight">{news.title}</h3>
                                  <p className="text-sm text-slate-400 font-medium line-clamp-2 leading-relaxed">{news.summary}</p>
                                  <div className="flex items-center gap-4 text-[9px] font-black text-slate-500 uppercase tracking-widest pt-2">
                                     <span>{news.date}</span>
                                     <span>•</span>
                                     <span>{news.source}</span>
                                  </div>
                               </div>
                               <div className="hidden md:block bg-white/5 rounded-2xl h-full border border-white/5" />
                            </>
                         )}
                      </article>
                    ))
                   ) : (
                    <div className="py-20 text-center bg-white/5 rounded-[2.5rem] border border-white/5 border-dashed">
                       <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">No {activeOrg} dispatches found today.</p>
                       <button onClick={() => setActiveOrg('ALL')} className="mt-4 text-[10px] font-black text-brand-teal uppercase tracking-widest hover:underline">View Global Digest</button>
                    </div>
                   )}
                </section>
             </div>

             {/* Right Column: Briefs & Sidebar */}
             <div className="space-y-12">
                <section className="bg-brand-olive/10 border border-brand-teal/20 rounded-[2.5rem] p-8 space-y-6">
                   <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-brand-teal" />
                      <h3 className="text-xs font-black uppercase tracking-widest text-white">Conference Wire</h3>
                   </div>
                   
                   <div className="space-y-6">
                      {selectedConf?.updates?.slice(0, 3).map((update) => (
                         <div key={update.id} className="space-y-2 group cursor-pointer">
                            <div className="flex justify-between items-center">
                               <span className="text-[9px] font-black text-brand-teal uppercase">{update.type}</span>
                               <span className="text-[9px] font-bold text-slate-500">{update.timestamp}</span>
                            </div>
                            <h4 className="text-xs font-black text-white uppercase tracking-tight group-hover:text-brand-teal transition-colors">{update.title}</h4>
                            <p className="text-[10px] text-slate-400 font-medium leading-normal line-clamp-2">{update.content}</p>
                         </div>
                      ))}
                      <button 
                        onClick={() => setViewMode('STREAM')}
                        className="w-full py-4 border border-brand-teal/30 rounded-2xl text-[10px] font-black uppercase tracking-widest text-brand-teal hover:bg-brand-teal/10 transition-all"
                      >
                         View Full Report
                      </button>
                   </div>
                </section>

                


             </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Conference Sidebar with Org Filtering */}
          <div className="lg:col-span-1 space-y-4 md:space-y-6">
            <div className="bg-[#151518] border border-white/10 rounded-[2rem] p-4 space-y-4 shadow-xl">
                <div className="flex lg:flex-col flex-wrap lg:flex-nowrap gap-2 pb-2 lg:pb-0">
                  {filteredConferences?.map((conf) => (
                    <button 
                      key={conf.id}
                      onClick={() => setSelectedConf(conf)}
                      className={cn(
                        "w-full text-left p-4 rounded-2xl border transition-all group shrink-0 lg:shrink",
                        selectedConf?.id === conf.id 
                          ? "bg-brand-teal/20 border-brand-teal/50 text-white shadow-xl shadow-brand-teal/20" 
                          : "bg-white/5 border-white/10 text-slate-400 hover:border-brand-teal/30 hover:bg-white/10"
                      )}
                    >
                      <div className="flex justify-between items-center mb-2">
                         <span className={cn(
                           "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full",
                           conf.status === 'LIVE' ? "bg-rose-500 text-white animate-pulse" : "bg-white/5 text-slate-400 group-hover:bg-brand-teal/10 group-hover:text-brand-teal"
                         )}>
                           {conf.status}
                         </span>
                         <span className="text-[8px] font-bold text-slate-400">{conf.date}</span>
                      </div>
                      <h4 className="text-xs font-black uppercase tracking-wider">{conf.name}</h4>
                      <p className="text-[10px] font-medium opacity-60 mt-1">{conf.location}</p>
                    </button>
                  ))}
                </div>
            </div>
          </div>

        {/* Stream Content */}
        <div className="lg:col-span-3 space-y-6">
          {selectedConf ? (
            <div className="space-y-6">
              {/* Conf Header */}
              <div className="bg-[#1C2632] rounded-[2.5rem] p-8 text-white relative overflow-hidden border border-[#2D3A4D]">
                 <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/10 via-transparent to-transparent opacity-30" />
                 <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div className="space-y-4">
                       <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center overflow-hidden p-2">
                             <ReliableImage src={selectedConf.logo} alt="Conference Logo" className="max-w-full max-h-full object-contain" fallbackQuery={selectedConf.name} />
                          </div>
                          <div>
                             <h3 className="text-2xl font-black italic tracking-tight uppercase text-white">{selectedConf.name} Insights</h3>
                             <p className="text-slate-400 text-[10px] font-medium tracking-wide uppercase">{selectedConf.location} • {selectedConf.date}</p>
                          </div>
                       </div>
                    </div>
                    
                    <button
                      onClick={handleGenerateReport}
                      disabled={isGenerating}
                      className="px-5 py-3 md:px-6 md:py-3.5 bg-brand-teal text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:scale-105 hover:shadow-[0_0_20px_rgba(68,227,255,0.4)] transition-all flex items-center gap-2 shrink-0 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
                    >
                      {isGenerating ? (
                        <>
                           <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                           Synthesizing AI Report...
                        </>
                      ) : (
                        <>
                           <Brain className="w-3.5 h-3.5" />
                           Generate AI Synthesis
                        </>
                      )}
                    </button>
                 </div>
              </div>
              
              {/* Highlights Feed */}
              {currentUpdates.length > 0 ? (
                <div className="space-y-4">
                   {currentUpdates?.map((update, idx) => (
                     <motion.div 
                        key={update.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={cn(
                          "bg-[#151518] border rounded-3xl transition-all overflow-hidden group",
                          expandedUpdateId === update.id ? "border-brand-teal/50 shadow-2xl shadow-brand-teal/10" : "border-white/10 hover:border-brand-teal/30"
                        )}
                     >
                        <div 
                          className="p-6 md:p-8 cursor-pointer"
                          onClick={() => setExpandedUpdateId(expandedUpdateId === update.id ? null : update.id)}
                        >
                           <div className="flex justify-between items-center mb-4">
                             <div className="flex items-center gap-3">
                                <span className={cn(
                                  "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest",
                                  update.type === 'TRIAL' ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : 
                                  update.type === 'GUIDELINE' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                  update.type === 'TAKEAWAY' ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "bg-white/5 text-slate-400 border border-white/10"
                                )}>
                                  {update.type}
                                </span>
                                <span className="text-[10px] font-bold text-slate-500 tracking-wider font-mono">{update.timestamp}</span>
                             </div>
                             <div className={cn(
                               "w-8 h-8 rounded-full border border-white/10 flex items-center justify-center transition-all",
                               expandedUpdateId === update.id ? "bg-brand-teal border-brand-teal text-black rotate-180" : "bg-white/5 text-slate-500 group-hover:text-brand-teal"
                             )}>
                                <ChevronDown className="w-4 h-4" />
                             </div>
                           </div>

                           <h4 className="text-lg md:text-xl font-black text-white uppercase tracking-tight group-hover:text-brand-teal transition-colors leading-tight">{update.title}</h4>
                           
                           <AnimatePresence>
                              {expandedUpdateId === update.id ? (
                                <motion.div 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-6 space-y-6">
                                     <div className="h-0.5 w-12 bg-brand-teal/30" />
                                     <p className="text-slate-300 text-sm md:text-base leading-relaxed font-medium">{update.content}</p>
                                     
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {update.comparison && (
                                          <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block border-b border-white/5 pb-2">Clinical Context</span>
                                             <p className="text-xs text-slate-300 leading-relaxed italic">"{update.comparison}"</p>
                                          </div>
                                        )}
                                        {update.effect && (
                                          <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                                             <div className="flex items-center gap-2 mb-3">
                                                <Zap className="w-4 h-4 text-emerald-400" />
                                                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Impact Factor</span>
                                             </div>
                                             <p className="text-xs text-emerald-100 font-medium leading-relaxed">{update.effect}</p>
                                          </div>
                                        )}
                                     </div>

                                     {update.url && (
                                       <a 
                                         href={update.url} 
                                         target="_blank" 
                                         rel="noopener noreferrer"
                                         className="inline-flex items-center gap-2 px-4 py-2 bg-brand-teal text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform"
                                       >
                                         <Database className="w-4 h-4" />
                                         Access Primary Source
                                       </a>
                                     )}
                                  </div>
                                </motion.div>
                              ) : (
                                <p className="text-sm text-slate-400 line-clamp-1 mt-2 font-medium opacity-60">Click to expand clinical synthesis...</p>
                              )}
                           </AnimatePresence>
                        </div>
                     </motion.div>
                   ))}
                </div>
              ) : (
                <div className="bg-[#151518] border border-white/5 rounded-[2.5rem] p-16 text-center space-y-4">
                    <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No insights available for this filters.</p>
                </div>
              )}
            </div>
          ) : (
             <div className="flex items-center justify-center h-full border-2 border-dashed border-white/5 rounded-[2.5rem] min-h-[300px]">
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Select a congress to view stream</p>
             </div>
          )}
        </div>
      </div>
    )}
    </div>
  );
}

function ClinicalUpdatesView({ onShowDetails, onBack }: { onShowDetails: (title: string, content: React.ReactNode) => void; onBack: () => void }) {
  const latestTrials = [...LANDMARK_TRIALS].sort((a, b) => b.year - a.year).slice(0, 3);
  const latestDeltas = [...GUIDELINE_DELTAS].slice(0, 2);

  const items = [
    ...(latestTrials || []).map(t => ({ title: t.name, type: "TRIAL", date: t.year.toString(), summary: t.implications, full: t.executiveSummary || t.objective, results: t.results, icon: Zap })),
    ...(latestDeltas || []).map(d => ({ title: d.title, type: "GUIDELINE", date: "2023/24", summary: d.clinicalImpact, full: d.newVersion, icon: FileText, changes: d.keyChanges }))
  ];

  return (
    <div className="space-y-12">
      <div className="flex items-center gap-6">
        <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
           <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-black text-brand-teal uppercase tracking-[0.6em]">Clinical Updates</h2>
          <p className="text-xs text-brand-olive/60 uppercase tracking-widest">Real-time integration of medical evolution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
        {items?.map((item, i) => (
          <div key={i} className="bg-white border border-slate-200 p-10 rounded-3xl relative overflow-hidden group shadow-sm transition-all hover:border-brand-teal/50">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
              <item.icon className="w-32 h-32 text-slate-900" />
            </div>
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-center">
                <span className={cn(
                  "text-[10px] font-black px-2 py-0.5 rounded tracking-widest",
                  item.type === 'TRIAL' ? "bg-brand-blue text-white" : "bg-brand-bg text-white border border-white/10"
                )}>{item.type}</span>
                <span className="text-[10px] text-slate-400 font-mono tracking-widest">{item.date}</span>
              </div>
              <h3 className="text-2xl font-black text-brand-olive italic tracking-tighter uppercase">{item.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed border-l-4 border-slate-100 pl-6 italic">
                "{item.summary}"
              </p>
              <button 
                onClick={() => onShowDetails(item.title, (
                  <div className="space-y-8">
                     <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
                        <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest block mb-4">Executive Briefing</span>
                        <p className="text-lg text-slate-800 font-serif leading-relaxed italic">"{item.full}"</p>
                     </div>
                     {'results' in item && (
                       <div className="p-8 bg-brand-olive rounded-3xl text-white">
                          <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest block mb-4">Clinical Data Output</span>
                          <p className="text-sm font-mono leading-relaxed">{item.results}</p>
                       </div>
                     )}
                     {'changes' in item && (
                       <div className="space-y-4">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Key Structural Shifts</span>
                          <div className="grid grid-cols-1 gap-2">
                             {item.changes?.map((c, idx) => (
                               <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-xl text-xs font-medium flex gap-3 text-slate-400">
                                  <span className="text-brand-teal font-black">0{idx+1}</span>
                                  {c}
                               </div>
                             ))}
                          </div>
                       </div>
                     )}
                  </div>
                ))}
                className="flex items-center gap-2 text-[9px] font-black uppercase text-brand-teal hover:text-brand-white transition-colors tracking-widest pt-4"
              >
                Access Full Directive <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BoardExamView({ recordPerformance, initialCluster, onBack }: { recordPerformance: (t: string, c: boolean) => void, initialCluster?: ClusterId | null; onBack: () => void }) {
  const { incrementUsage, isPremium } = useUsageLimit();
  const [sessionState, setSessionState] = useState<'SELECT' | 'TEST' | 'RESULTS'>(initialCluster ? 'TEST' : 'SELECT');
  const [clusterDetailView, setClusterDetailView] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>(() => {
    if (initialCluster) return MOCK_QUESTIONS.filter(q => q.cluster === initialCluster);
    return [];
  });
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isMockEnv, setIsMockEnv] = useState<boolean>(false);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(() => {
    if (initialCluster) return new Array(MOCK_QUESTIONS.filter(q => q.cluster === initialCluster).length).fill(null);
    return [];
  });
  const [timeLeft, setTimeLeft] = useState(() => {
    if (initialCluster) return MOCK_QUESTIONS.filter(q => q.cluster === initialCluster).length * 90;
    return 0;
  });

  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    let timer: any;
    if (timerActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setSessionState('RESULTS');
      setTimerActive(false);
    }
    return () => clearInterval(timer);
  }, [timerActive, timeLeft]);

  const [visualReconstruction, setVisualReconstruction] = useState<string | null>(null);
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  useEffect(() => {
    setVisualReconstruction(null);
  }, [currentIdx, sessionState]);

  const handleVisualReconstruction = async (vignette: string, topic: string) => {
    setIsReconstructing(true);
    try {
      const result = await GeminiService.describeClinicalVisual(vignette, topic);
      await incrementUsage();
      setVisualReconstruction(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsReconstructing(false);
    }
  };

  // Use a ref to track if we've already initialized the session from the prop
  const hasInitialized = useRef(!!initialCluster);

  useEffect(() => {
    if (initialCluster && !hasInitialized.current) {
        startSession(initialCluster, null);
        hasInitialized.current = true;
    }
  }, [initialCluster]);

  const triggerSynthesis = async () => {
    setIsSynthesizing(true);
    try {
      const { synthesizeBoardQuestions } = await import('./services/geminiService');
      const aiQuestions = await synthesizeBoardQuestions(50); 
      
      await incrementUsage(Math.ceil((aiQuestions?.length || 0) / 5));

      if (!aiQuestions || aiQuestions.length === 0) {
        alert('Neural link returned no data. Reverting to archived protocols.');
        startSession('HF', null); // Fallback to a known cluster
        return;
      }

      setQuestions(aiQuestions);
      setUserAnswers(new Array(aiQuestions.length).fill(null));
      setSessionState('TEST');
      setCurrentIdx(0);
      setTimeLeft(aiQuestions.length * 90);
      setTimerActive(true);
    } catch (err) {
      alert('Neural link failed. Reverting to static protocol.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  const startSession = (cluster: string | null, mock: number | null, mode: 'STATIC' | 'AI' = 'STATIC', startQuestionId?: string) => {
    if (mode === 'AI') {
      triggerSynthesis();
      return;
    }
    
    let filtered = MOCK_QUESTIONS;
    
    if (mock) {
      if (!isPremium) {
        // Limit free users to a very small pool of static mock questions
        filtered = MOCK_QUESTIONS.slice(0, 10);
      }
      // Shuffle reliably
      filtered = [...filtered].sort(() => 0.5 - Math.random());
      
      const requestedCount = mock > 10 ? mock : 10;
      // If we don't have enough mock questions, just give them whatever we have up to requestedCount
      filtered = filtered.slice(0, Math.min(requestedCount, filtered.length));
      
      setIsMockEnv(true);
      setTimeLeft(filtered.length * 60); // 1 minute per question
    } else if (cluster) {
      filtered = MOCK_QUESTIONS.filter(q => q.cluster === cluster);
      if (isPremium) {
        // Do not shuffle if they pick a cluster so they can go sequentially without repeating
        filtered = [...filtered];
      } else {
        filtered = filtered.slice(0, 3);
      }
      setIsMockEnv(false);
      setTimeLeft(filtered.length * 60); // 60s per question
    }
    
    if (filtered.length === 0) {
      alert(`No active q-bank entries identified for ${cluster || 'this sector'}. Initializing synthetic data...`);
      filtered = [...MOCK_QUESTIONS].sort(() => 0.5 - Math.random()).slice(0, 10);
    }
    
    setQuestions(filtered);
    setUserAnswers(new Array(filtered.length).fill(null));
    setSessionState('TEST');
    
    let initialIdx = 0;
    if (startQuestionId) {
      const foundIdx = filtered.findIndex(q => q.id === startQuestionId);
      if (foundIdx !== -1) initialIdx = foundIdx;
    }
    setCurrentIdx(initialIdx);
    setTimerActive(true);
  };

  if (sessionState === 'SELECT') {
    return (
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
          <div className="bg-surface border border-white/10 p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] space-y-8 md:space-y-10 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 md:p-8 opacity-[0.03]">
                <LayoutDashboard className="w-16 md:w-24 h-16 md:h-24 text-white" />
             </div>
             <div className="space-y-4">
                <div className="flex items-center gap-4 mb-2">
                   <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-lg transition-all text-slate-500">
                      <ChevronLeft className="w-5 h-5" />
                   </button>
                   <div className="flex items-center gap-2 text-brand-teal">
                      <Microscope className="w-4 h-4" />
                      <h3 className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] italic">Clinical Clusters</h3>
                   </div>
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter">Board Exam Quest</h2>
                <p className="text-[10px] md:text-xs text-slate-400 font-medium leading-relaxed max-w-xs">Master Cardiology through strategically clustered high-yield scenarios.</p>
             </div>
             <div className="grid grid-cols-1 gap-2 md:gap-3">
                {CLUSTERS.map(c => (
                  <button 
                    key={c.id}
                    onClick={() => setClusterDetailView(c.id)}
                    className={cn(
                      "p-5 font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-between rounded-2xl group border",
                      clusterDetailView === c.id 
                        ? "bg-brand-teal text-black border-brand-teal shadow-lg shadow-brand-teal/20" 
                        : "bg-white/5 border-white/10 text-slate-300 hover:border-brand-teal hover:bg-brand-teal/5 hover:text-brand-teal"
                    )}
                  >
                    <div className="flex items-center gap-3">
                       <span className={cn(
                         "w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform font-bold border",
                         clusterDetailView === c.id ? "bg-black/20 border-white/20 text-black" : "bg-white/5 border-white/10 text-white"
                       )}>0{c.priority}</span>
                       {c.title}
                    </div>
                    <ChevronRight className={cn("w-4 h-4 transition-all", clusterDetailView === c.id ? "opacity-100" : "opacity-30 group-hover:opacity-100")} />
                  </button>
                ))}
             </div>
          </div>
          {clusterDetailView ? (() => {
            const clusterQuestions = MOCK_QUESTIONS.filter(q => q.cluster === clusterDetailView);
            const displayQuestions = isPremium ? clusterQuestions : clusterQuestions.slice(0, 3);
            return (
              <div className="bg-brand-olive border border-brand-teal/30 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col h-full max-h-[800px]">
                 <div className="absolute -right-10 -top-10 opacity-[0.05] pointer-events-none">
                    <Microscope className="w-48 h-48 text-brand-teal" />
                 </div>
                 <div className="space-y-2 relative z-10 shrink-0">
                    <div className="flex items-center gap-2 text-brand-teal">
                       <Zap className="w-4 h-4" />
                       <h3 className="text-xs font-black uppercase tracking-widest">{CLUSTERS.find(c => c.id === clusterDetailView)?.title} Bank</h3>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-300 italic uppercase leading-relaxed">{clusterQuestions.length} Formulated Queries</p>
                      {!isPremium && <span className="text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20">Free Preview</span>}
                    </div>
                 </div>
                 <div className="mt-6 flex-1 overflow-y-auto space-y-3 relative z-10 pr-2 pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    {displayQuestions.map((q, idx) => (
                      <div 
                        key={q.id} 
                        onClick={() => startSession(clusterDetailView, null, 'STATIC', q.id)}
                        className="p-4 bg-white/5 border border-white/10 rounded-xl hover:border-brand-teal/50 transition-colors cursor-pointer group"
                      >
                         <div className="flex items-center justify-between mb-2">
                           <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Query {String(idx + 1).padStart(2, '0')}</span>
                           <span className="text-[8px] font-black uppercase tracking-widest text-white/40 bg-white/5 px-2 py-0.5 rounded group-hover:bg-brand-teal/20 group-hover:text-brand-teal transition-colors">START <ChevronRight className="inline w-3 h-3" /></span>
                         </div>
                         <p className="text-xs text-slate-300 font-medium leading-relaxed line-clamp-2 italic group-hover:text-white transition-colors">"{q.vignette}"</p>
                      </div>
                    ))}
                    {!isPremium && clusterQuestions.length > 3 && (
                      <div className="p-6 border border-dashed border-white/10 rounded-xl text-center space-y-2 flex flex-col items-center justify-center bg-black/20">
                         <Lock className="w-5 h-5 text-slate-500 mb-1" />
                         <span className="text-[10px] font-black text-white uppercase tracking-widest">+{clusterQuestions.length - 3} Questions Locked</span>
                         <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Upgrade to Paid Tier for Unlimited Access</span>
                      </div>
                    )}
                 </div>
                 <div className="shrink-0 mt-6 pt-6 border-t border-white/10 relative z-10">
                   <button 
                     onClick={() => startSession(clusterDetailView, null)}
                     className="w-full py-4 bg-brand-teal text-black rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:brightness-110 shadow-lg shadow-brand-teal/20 transition-all flex items-center justify-center gap-2"
                   >
                     Initialize Module <ChevronRight className="w-4 h-4" />
                   </button>
                 </div>
              </div>
            );
          })() : (
            <div className="bg-brand-olive border border-brand-teal/30 p-10 rounded-[2.5rem] flex flex-col justify-between shadow-2xl relative overflow-hidden">
               <div className="absolute -right-10 -top-10 opacity-[0.05]">
                  <ShieldAlert className="w-48 h-48 text-rose-500" />
               </div>
               <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 text-rose-500">
                     <Zap className="w-4 h-4" />
                     <h3 className="text-xs font-black uppercase tracking-widest">Protocol Simulation</h3>
                  </div>
                  <p className="text-xs text-slate-300 italic uppercase leading-relaxed max-w-[200px]">Synchronized mock examinations. Integrated performance telemetry.</p>
               </div>
               <div className="space-y-3 mt-10 relative z-10">
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2, 3, 4].map(m => (
                      <button key={m} onClick={() => startSession(null, m)} className="w-full py-3 bg-white/5 border border-white/10 text-white text-[8px] font-black uppercase tracking-[0.2em] hover:bg-brand-blue transition-all rounded-xl">
                        MOCK 0{m}
                      </button>
                    ))}
                  </div>
                  
                  <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
                     <button 
                      onClick={() => startSession(null, 100)} 
                      className="w-full py-5 bg-brand-teal text-black rounded-xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-brand-teal/20 hover:bg-cyan-400 font-black"
                     >
                       <Layers className="w-5 h-5 font-black" />
                       <span className="text-[11px] font-black uppercase tracking-[0.2em]">Launch Comprehensive Marathon</span>
                       <span className="text-[7px] font-bold opacity-70 uppercase tracking-widest">(100 Q-Decision Logic System)</span>
                     </button>

                     {isPremium ? (
                       <button
                         onClick={() => startSession(null, null, 'AI')}
                         disabled={isSynthesizing}
                         className="w-full py-5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 hover:bg-amber-500 hover:text-black font-black"
                       >
                         <Zap className="w-5 h-5 font-black" />
                         <span className="text-[11px] font-black uppercase tracking-[0.2em]">{isSynthesizing ? 'Synthesizing...' : 'AI Infinite Mode'}</span>
                         <span className="text-[7px] font-bold opacity-70 uppercase tracking-widest">(Paid Component - Endless Novel Queries)</span>
                       </button>
                     ) : (
                       <div className="w-full py-4 bg-white/5 border border-white/5 rounded-xl flex flex-col items-center justify-center gap-1 opacity-50 cursor-not-allowed">
                         <span className="text-[10px] font-black text-white uppercase tracking-widest text-center">AI Infinite Mode Locked</span>
                         <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Upgrade to Paid Tier</span>
                       </div>
                     )}
                  </div>
               </div>
            </div>
          )}
       </div>
    );
  }

   if (sessionState === 'RESULTS') {
     const score = userAnswers.filter((a, i) => a === questions[i].correctAnswer).length;
     return (
       <div className={cn("mx-auto space-y-10 text-center", isMockEnv ? "max-w-4xl" : "max-w-2xl")}>
          <div className="bg-brand-bg border border-white/10 rounded-[4rem] p-16 text-white shadow-2xl relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/20 to-transparent" />
             <div className="relative z-10 space-y-8">
                <div className="w-24 h-24 rounded-full bg-brand-blue/20 border border-brand-blue/40 flex items-center justify-center mx-auto shadow-2xl">
                   <Trophy className="w-10 h-10 text-brand-light" />
                </div>
                <div className="space-y-4">
                   <h2 className="text-sm font-black uppercase tracking-[0.5em] text-slate-400">Analysis Protocol Complete</h2>
                   <div className="text-7xl font-black italic tracking-tighter uppercase leading-none">
                      {Math.round((score / questions.length) * 100)}% <br/>
                      <span className="text-2xl text-brand-light block mt-4 tracking-widest font-mono">Precision Sync</span>
                   </div>
                </div>
                <div className="pt-8 border-t border-white/10 grid grid-cols-2 gap-4">
                   <div className="p-4 bg-white/5 rounded-2xl">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Correct Decisions</div>
                      <div className="text-xl font-bold">{score} / {questions.length}</div>
                   </div>
                   <div className="p-4 bg-white/5 rounded-2xl">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Rank Status</div>
                      <div className="text-xl font-bold uppercase italic text-brand-light">Veridical</div>
                   </div>
                </div>
             </div>
          </div>
          
          {isMockEnv && (
             <div className="mt-12 space-y-8 text-left">
               <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Mock Exam Essential Review</h3>
               <div className="space-y-6">
                 {questions?.map((q, i) => (
                    <div key={i} className="p-8 bg-surface border border-white/10 rounded-3xl space-y-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-black uppercase tracking-widest text-slate-500">Question {i + 1}</span>
                        {userAnswers[i] === q.correctAnswer ? 
                          <span className="text-emerald-500 font-black">CORRECT</span> : 
                          <span className="text-rose-500 font-black">INCORRECT</span>}
                      </div>
                      <h4 className="text-base text-slate-300 font-serif italic mb-4">"{q.vignette}"</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] font-black uppercase tracking-widest">
                         <div className="border border-white/5 p-4 rounded-xl bg-white/5">
                            <span className="text-slate-500 block mb-2 opacity-60">Your Answer</span>
                            {userAnswers[i] !== null ? q.options[userAnswers[i] as number] : 'Skipped'}
                         </div>
                         <div className="border border-brand-teal/20 p-4 rounded-xl bg-brand-teal/5 text-brand-teal">
                            <span className="opacity-50 block mb-2 text-brand-teal/60">Correct Answer</span>
                            {q.options[q.correctAnswer]}
                         </div>
                      </div>
                      <div className="text-sm text-slate-400 font-medium pt-4 border-t border-white/10">
                         <span className="text-brand-light font-black mb-2 block text-[10px] uppercase tracking-widest">Essential Explanation</span>
                         <span className="leading-relaxed font-serif italic text-slate-300">"{q.explanation}"</span>
                      </div>
                    </div>
                 ))}
               </div>
             </div>
          )}

          <button 
           onClick={() => setSessionState('SELECT')}
           className="w-full py-6 bg-brand-blue border border-brand-teal/20 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.5em] hover:brightness-110 transition-all shadow-xl"
          >
             Re-Enter Calibration Chamber
          </button>
       </div>
     );
   }

  const currentQuestion = questions[currentIdx];

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    setUserAnswers(prev => {
      const newAnswers = [...prev];
      newAnswers[currentIdx] = selectedOption;
      return newAnswers;
    });

    if (isMockEnv) {
      if (currentIdx === questions.length - 1) {
        setSessionState('RESULTS');
      } else {
        setCurrentIdx(prev => prev + 1);
        setSelectedOption(null);
      }
    } else {
      setShowExplanation(true);
      const isCorrect = selectedOption === currentQuestion.correctAnswer;
      recordPerformance(currentQuestion.cluster || currentQuestion.topic, isCorrect);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
       <div className={cn(
         "bg-card border rounded-[3.5rem] p-12 transition-all duration-700 shadow-2xl relative overflow-hidden",
         showExplanation ? (selectedOption === currentQuestion.correctAnswer ? "border-emerald-500/40" : "border-rose-500/40") : "border-white/10"
       )}>
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-4">
               <button onClick={() => { setSessionState('SELECT'); setTimerActive(false); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-slate-500 hover:text-white shrink-0">
                  <ChevronLeft className="w-5 h-5" />
               </button>
               <div className="flex flex-col">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1">{isMockEnv ? 'Mock Exam Protocol' : 'Sector // ' + currentQuestion.topic}</div>
                  <div className="text-[12px] font-black text-white uppercase tracking-widest font-mono">Analysis Stage {currentIdx + 1} of {questions.length}</div>
               </div>
            </div>
            <div className="flex items-center gap-3">
                <div className={cn(
                  "flex items-center gap-2 px-4 py-2 bg-black/20 rounded-xl border border-white/10",
                  timeLeft < 60 ? "text-rose-500 animate-pulse border-rose-500/30" : "text-brand-teal"
                )}>
                   <Timer className="w-4 h-4" />
                   <span className="text-xs font-mono font-black">
                     {Math.floor(timeLeft / 60)}:{String(Math.floor(timeLeft % 60)).padStart(2, '0')}
                   </span>
                </div>
               {currentQuestion.urgencyLevel && !isMockEnv && (
                 <span className={cn(
                   "text-[9px] px-3 py-1.5 rounded-lg uppercase font-black tracking-widest shadow-lg",
                   currentQuestion.urgencyLevel === 'CRITICAL' ? "bg-rose-500 text-white shadow-rose-200" : "bg-white/10 text-white"
                 )}>
                   {currentQuestion.urgencyLevel}
                 </span>
               )}
            </div>
          </div>
          
          <div className="space-y-12">
            <div className="relative">
               <div className="absolute -left-6 top-0 bottom-0 w-1 bg-brand-teal opacity-60" />
               <h2 className="text-3xl font-normal text-slate-100 leading-tight italic font-serif">"{currentQuestion.vignette}"</h2>
               {(currentQuestion.imageDescription || currentQuestion.type === 'IMAGE') && (
                 <div className="mt-8 flex flex-col gap-4">
                    {true && (
                      <div className="bg-brand-blue/5 border border-brand-blue/20 p-8 rounded-[2rem]">
                          <div className="flex items-center gap-3 text-brand-blue mb-4">
                             <ImageIcon className="w-5 h-5" />
                             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Imaging Scenario Description</span>
                          </div>
                          <p className="text-sm text-slate-300 font-serif leading-relaxed italic border-l-2 border-brand-blue/30 pl-4">{currentQuestion.imageDescription}</p>
                      </div>
                    )}
                    
                    {false ? (
                      <button 
                        onClick={() => handleVisualReconstruction(currentQuestion.vignette, currentQuestion.topic)}
                        disabled={isReconstructing}
                        className="bg-white/5 border border-white/10 hover:border-brand-teal transition-all p-8 rounded-[2rem] flex flex-col items-center justify-center gap-4 group"
                      >
                         <Brain className={cn("w-8 h-8 text-slate-600 group-hover:text-brand-teal transition-colors", isReconstructing && "animate-pulse")} />
                         <div className="text-center">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-white">AI Visual Reconstruction</span>
                            <p className="text-[9px] text-slate-600 font-medium mt-1 uppercase tracking-widest italic group-hover:text-brand-teal/60">Generate high-fidelity description for clinical guidance and deep pattern extraction</p>
                         </div>
                      </button>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-brand-teal/5 border border-brand-teal/20 p-8 rounded-[2rem] space-y-4"
                      >
                         <div className="flex items-center gap-3 text-brand-teal mb-2">
                            <Microscope className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Diagnostic Reconstruction</span>
                         </div>
                         <div className="text-sm text-slate-300 font-serif italic leading-relaxed whitespace-pre-wrap pl-4 border-l border-brand-teal/30">
                            {visualReconstruction}
                         </div>
                      </motion.div>
                    )}
                 </div>
               )}
            </div>
            
            <div className="grid grid-cols-1 gap-3">
               {currentQuestion?.options?.map((opt, i) => (
                 <button 
                  key={i} 
                  disabled={showExplanation}
                  onClick={() => setSelectedOption(i)}
                  className={cn(
                   "w-full text-left p-6 rounded-2xl border text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center justify-between group",
                   selectedOption === i 
                    ? (showExplanation ? (i === currentQuestion.correctAnswer ? "bg-emerald-500 text-white border-emerald-500" : "bg-rose-500 text-white border-rose-500") : "bg-brand-blue text-white border-brand-blue shadow-xl")
                    : (showExplanation && i === currentQuestion.correctAnswer ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-white/5 border-white/5 text-slate-400 hover:border-brand-teal")
                  )}
                 >
                   <span className="flex-1">
                      <span className="opacity-40 mr-4 font-mono">[{String.fromCharCode(65 + i)}]</span> 
                      {opt}
                   </span>
                   {selectedOption === i && <ArrowRight className="w-4 h-4 ml-4" />}
                 </button>
               ))}
            </div>

            <div className="flex gap-4 mt-8">
               {!showExplanation && (
                 <button 
                   onClick={() => { 
                     setSelectedOption(null); 
                     if(currentIdx < questions.length - 1) {
                        setCurrentIdx(prev => prev + 1);
                     } else {
                        setSessionState('RESULTS');
                     }
                   }} 
                   className="w-1/3 py-6 bg-white/5 text-slate-300 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 hover:text-white transition-all shadow-xl shadow-black/10 shrink-0"
                 >
                   Skip/Next
                 </button>
               )}
               {!showExplanation && (
                 <button 
                   onClick={handleSubmit} 
                   disabled={selectedOption === null} 
                   className="w-full py-6 bg-brand-blue text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.5em] disabled:opacity-10 hover:shadow-2xl transition-all shadow-xl shadow-brand-blue/10"
                 >
                   {isMockEnv ? (currentIdx === questions.length - 1 ? 'Finalize Exam' : 'Record Decision & Proceed') : 'Synthesize Clinical Decision'}
                 </button>
               )}
               {showExplanation && (
                 <button 
                   onClick={() => { 
                     setSelectedOption(null); 
                     setShowExplanation(false);
                     if(currentIdx < questions.length - 1) {
                        setCurrentIdx(prev => prev + 1);
                     } else {
                        setSessionState('RESULTS');
                     }
                   }} 
                   className="w-full py-6 bg-brand-teal text-black rounded-[2rem] text-[10px] font-black uppercase tracking-[0.5em] hover:shadow-2xl transition-all shadow-xl shadow-brand-teal/20"
                 >
                   Next Question
                 </button>
               )}
            </div>
            
            {showExplanation && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white/5 p-10 rounded-[2.5rem] border border-white/10 space-y-8">
                       <div className="flex items-center gap-3">
                          <Brain className="w-5 h-5 text-brand-teal" />
                          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cognitive Audit</h4>
                       </div>
                       
                       <div className="space-y-6">
                          <p className="text-base text-slate-300 italic leading-relaxed font-serif">"{currentQuestion.explanation}"</p>
                          
                          <div className="space-y-4">
                             <h5 className="text-[9px] font-black text-brand-teal uppercase tracking-widest">Step-by-Step Logic Path</h5>
                             <div className="space-y-3">
                                {currentQuestion.mechanisms?.map((step, idx) => (
                                  <div key={idx} className="flex gap-4 p-4 bg-white/5 border border-white/5 rounded-xl text-[11px] font-medium text-slate-300 shadow-sm">
                                     <span className="text-brand-teal font-black">0{idx+1}</span>
                                     {step}
                                  </div>
                                ))}
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8">
                       <div className="p-10 bg-brand-blue rounded-[2.5rem] text-white space-y-6 shadow-2xl relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-8 opacity-10">
                             <ShieldCheck className="w-16 h-16" />
                          </div>
                          <div className="flex items-center gap-3 text-brand-teal">
                             <FileText className="w-5 h-5" />
                             <h4 className="text-[10px] font-black uppercase tracking-widest">Authority Check</h4>
                          </div>
                          <div className="space-y-4">
                             <div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Guideline Lock</span>
                                <p className="text-sm font-black italic text-white uppercase tracking-tight">{currentQuestion.guidelineTag || 'N/A'}</p>
                             </div>
                             <div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Veridical Evidence</span>
                                <p className="text-sm font-black italic text-brand-teal uppercase tracking-tight">{currentQuestion.trialReference || 'N/A'}</p>
                             </div>
                          </div>
                       </div>

                       <div className="p-10 bg-emerald-500/10 rounded-[2.5rem] border border-emerald-500/20 space-y-4">
                          <div className="flex items-center gap-3 text-emerald-400">
                             <ArrowRight className="w-5 h-5" />
                             <h4 className="text-[10px] font-black uppercase tracking-widest">The Next Directive</h4>
                          </div>
                          <p className="text-base text-emerald-100 font-black italic uppercase leading-tight tracking-tight">{currentQuestion.nextStep}</p>
                       </div>
                    </div>
                 </div>

                 <div className="bg-white border border-black/5 p-8 rounded-[2rem] space-y-6">
                    <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4 text-center">Discriminatory Analysis (Why not others?)</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {currentQuestion.optionRationales?.map((rat, i) => (
                         <div key={i} className={cn(
                           "p-5 rounded-2xl text-[10px] font-bold tracking-tight border transition-all flex items-start gap-4", 
                           i === currentQuestion.correctAnswer 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-black" 
                            : "bg-slate-50 border-black/5 text-slate-600"
                         )}>
                           <span className="w-8 h-8 rounded-lg bg-white border border-black/10 flex items-center justify-center shrink-0">[{String.fromCharCode(65+i)}]</span>
                           <span className="pt-2">{rat}</span>
                         </div>
                       ))}
                    </div>
                 </div>

                 <button 
                  onClick={() => { 
                    setCurrentIdx(prev => prev + 1); 
                    setSelectedOption(null); 
                    setShowExplanation(false); 
                    if(currentIdx === questions.length-1) setSessionState('RESULTS'); 
                  }} 
                  className="w-full py-6 bg-brand-olive text-white border border-white/10 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.5em] hover:bg-brand-blue transition-all shadow-2xl"
                 >
                    Next Logic Gate <ChevronRight className="w-3 h-3 inline ml-2" />
                 </button>
              </motion.div>
            )}
          </div>
       </div>
    </div>
  );
}

function SelfAssessmentAIDiagnosticView({ onBack, visitorId }: { onBack: () => void, visitorId: string }) {
  const { incrementUsage } = useUsageLimit();
  const [userQuestFindings, setUserQuestFindings] = useState('');
  const [aiAssessment, setAiAssessment] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [savingToPool, setSavingToPool] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [diagnosticImage, setDiagnosticImage] = useState<string | null>(null);

  const handleSaveToPool = async () => {
    if (!diagnosticImage || !aiAssessment) return;
    setSavingToPool(true);
    try {
      const diagnosis = aiAssessment.diagnosis || (aiAssessment.reportMarkdown?.split('Diagnosis:')[1]?.split('\n')[0]?.trim()) || "Community Diagnostic";
      const success = await RepositoryService.saveCommunityCase(
        diagnosticImage,
        userQuestFindings,
        diagnosis,
        "Assessment",
        visitorId,
        'SELF_ASSESSMENT'
      );
      await incrementUsage();
      if (success) {
        alert("Case successfully contributed to the Adaptive Development pool.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingToPool(false);
    }
  };

  const handleAnalyze = async () => {
    if (!diagnosticImage || !userQuestFindings) return;
    setIsAnalyzing(true);
    try {
      const base64 = diagnosticImage.split(',')[1];
      const result = await GeminiService.analyzeDiagnosticImage(
        `User Assessment: ${userQuestFindings}. Analyze the image and provide clinical feedback on this specific assessment.`,
        base64,
        "Self Assessment Upload"
      );
      await incrementUsage();
      setAiAssessment(result);
    } catch (e) {
      console.error(e);
      alert("Encryption failure in Neural Link. Attempting reconnect...");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDiagnosticImage(reader.result as string);
        setAiAssessment(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-32">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="p-4 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="space-y-1">
              <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white">Self-Assessment with AI Diagnostics</h2>
              <div className="flex items-center gap-3">
                 <div className="px-3 py-1 bg-brand-teal/20 border border-brand-teal/30 rounded-lg">
                    <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">AI Diagnostic Section</span>
                 </div>
                 <div className="h-px w-12 bg-white/10" />
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Neural Intelligence Subsystem</span>
              </div>
            </div>
          </div>
       </div>

       <div className="bg-[#0A0A0A] border-4 border-brand-teal rounded-[3rem] p-10 md:p-16 relative overflow-hidden shadow-[0_0_80px_rgba(64,224,208,0.2)]">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-teal opacity-[0.05] blur-[120px] rounded-full pointer-events-none -translate-y-20 translate-x-20" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
             <div className="space-y-10">
                <div className="space-y-4">
                   <h3 className="text-2xl font-black text-white uppercase italic tracking-tight">Protocol Definition</h3>
                   <div className="space-y-4 border-l-4 border-brand-teal pl-6">
                      <p className="text-sm text-slate-400 font-medium leading-relaxed uppercase tracking-widest">
                         <span className="text-brand-teal font-black">Purpose:</span> This high-fidelity self-assessment tool allows you to validate your clinical reasoning against the Neural Intelligence Subsystem.
                      </p>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed uppercase tracking-[0.2em] italic">
                         <span className="text-white">How to use:</span> 1. Upload a clinical asset (ECG, ECHO, CT, etc.). 2. Document your findings and suspected diagnosis in the observer console. 3. Engage the AI Cortex to generate a benchmark assessment for comparison.
                      </p>
                   </div>
                </div>

                <div className="space-y-6">
                   <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full aspect-video border-2 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center gap-6 cursor-pointer transition-all overflow-hidden relative group",
                      diagnosticImage ? "border-brand-teal bg-black" : "border-white/10 bg-white/5 hover:border-brand-teal/50 hover:bg-white/10"
                    )}
                   >
                      {diagnosticImage ? (
                        <>
                          <ReliableImage src={diagnosticImage} alt="Diagnostic" className="w-full h-full object-contain" fallbackQuery="Clinical Modality" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                             <Upload className="w-10 h-10 text-brand-teal" />
                             <span className="text-xs font-black text-white uppercase tracking-widest">Change Modality</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-6 bg-white/5 rounded-3xl group-hover:bg-brand-teal/10 transition-colors">
                             <ImageIcon className="w-10 h-10 text-slate-600 group-hover:text-brand-teal" />
                          </div>
                          <div className="text-center">
                             <span className="text-xs font-black text-white uppercase tracking-widest block mb-2">Upload Image</span>
                             <span className="text-[10px] font-medium text-slate-500 uppercase">JPEG, PNG or DICOM Export</span>
                          </div>
                        </>
                      )}
                   </div>
                   <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFile} />
                </div>
             </div>

             <div className="space-y-8 h-full flex flex-col">
                <div className="flex-1 space-y-4">
                   <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Clinical Observations</label>
                      {userQuestFindings.length > 0 && (
                        <span className="text-[9px] font-bold text-brand-teal uppercase tracking-widest animate-pulse">Telemetry Active</span>
                      )}
                   </div>
                   <textarea 
                    value={userQuestFindings}
                    onChange={(e) => setUserQuestFindings(e.target.value)}
                    placeholder="Describe findings and your suspected diagnosis..."
                    className="w-full h-[300px] bg-black border border-white/10 rounded-[2.5rem] p-10 text-sm italic font-serif outline-none focus:border-brand-teal transition-all text-slate-200 placeholder:text-slate-700 shadow-inner resize-none appearance-none"
                   />
                </div>

                <button 
                  disabled={isAnalyzing || !diagnosticImage || !userQuestFindings}
                  onClick={handleAnalyze}
                  className={cn(
                    "w-full py-6 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.5em] transition-all relative overflow-hidden group shadow-2xl",
                    isAnalyzing 
                      ? "bg-slate-800 text-slate-500 cursor-wait" 
                      : "bg-brand-teal text-black hover:scale-[1.02] active:scale-95 shadow-brand-teal/20"
                  )}
                >
                   <div className="relative z-10 flex items-center justify-center gap-4">
                      {isAnalyzing ? (
                         <>
                           <div className="w-5 h-5 border-2 border-slate-600 border-t-brand-teal rounded-full animate-spin" />
                           <span>Analyzing Spectra...</span>
                         </>
                      ) : (
                         <>
                           <Zap className="w-5 h-5 fill-current" />
                           <span>Generate AI Results</span>
                         </>
                      )}
                   </div>
                   {!isAnalyzing && (
                     <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                   )}
                </button>
             </div>
          </div>
       </div>

       <AnimatePresence>
          {aiAssessment && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10"
            >
               <div className="h-px w-full bg-gradient-to-r from-transparent via-brand-teal/30 to-transparent" />
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-1 space-y-6">
                     <div className="bg-card border border-brand-teal/20 p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
                           <Activity className="w-16 h-16 text-brand-teal" />
                        </div>
                        <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-widest italic border-b border-white/5 pb-4 mb-6">Analytical Match</h4>
                        <div className="flex items-center gap-4">
                           <div className="text-4xl font-black text-white italic tracking-tighter">94<span className="text-brand-teal">%</span></div>
                           <div className="h-10 w-px bg-white/10" />
                           <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Cortex Confidence Score</div>
                        </div>
                     </div>
                  </div>

                  <div className="md:col-span-2">
                     <div className="bg-[#0A0A0A] border border-white/10 p-10 rounded-[3rem] shadow-2xl relative">
                        <div className="flex items-center gap-4 mb-8">
                           <div className="p-3 bg-brand-teal rounded-2xl text-black">
                              <Brain className="w-5 h-5" />
                           </div>
                           <h4 className="text-xl font-black text-white uppercase italic tracking-widest">Assistant Assessment</h4>
                        </div>
                        <div className="prose prose-invert prose-emerald max-w-none text-sm font-serif italic text-slate-300 leading-relaxed space-y-4">
                           <ReactMarkdown>
                              {aiAssessment.reportMarkdown || aiAssessment.feedback}
                           </ReactMarkdown>
                        </div>
                        
                        {aiAssessment.keyLearningPoint && (
                          <div className="mt-8 p-6 bg-brand-teal/5 border border-brand-teal/20 rounded-2xl">
                             <div className="flex items-center gap-2 mb-2">
                               <Zap className="w-3.5 h-3.5 text-brand-teal" />
                               <span className="text-[9px] font-black text-brand-teal uppercase tracking-widest">Key Learning Transformation</span>
                             </div>
                             <p className="text-xs font-black text-slate-200 italic">"{aiAssessment.keyLearningPoint}"</p>
                          </div>
                        )}
                        
                        <div className="mt-10 pt-8 border-t border-white/5 flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              <ShieldCheck className="w-4 h-4 text-brand-teal" />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Assessment Validated</span>
                           </div>
                           <div className="flex items-center gap-4">
                              <button onClick={handleSaveToPool} className="px-4 py-2 bg-brand-teal text-black rounded-xl text-[9px] font-black uppercase">Contribute</button>
                              <button onClick={() => setAiAssessment(null)} className="text-[9px] font-black text-brand-teal uppercase">Reset</button>
                           </div>
                         </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
}

function ImageBasedScenarioView({ onBack }: { onBack: () => void }) {
  const { incrementUsage } = useUsageLimit();
  const [selectedCategory, setSelectedCategory] = useState<string>('ECG');
  const [activeId, setActiveId] = useState<string>('');
  const [userQuestFindings, setUserQuestFindings] = useState('');
  const [aiAssessment, setAiAssessment] = useState<any>(null);
  const [submittedCases, setSubmittedCases] = useState<string[]>([]);
  const [clinicalAssetMap, setClinicalAssetMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await fetch('/api/gcs/clinical-assets');
        if (res.ok) {
          const data = await res.json();
          setClinicalAssetMap(data || {});
        }
      } catch (e) {
        console.error("Failed to fetch medical assets from map:", e);
      }
    };
    fetchAssets();
  }, []);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [questImage, setQuestImage] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('');
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [imageSourceUrl, setImageSourceUrl] = useState<string | null>(null);

  const [hasImageError, setHasImageError] = useState(false);
  const [communityCases, setCommunityCases] = useState<any[]>([]);

  const [visualReconstruction, setVisualReconstruction] = useState<string | null>(null);
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [deletedStaticCases, setDeletedStaticCases] = useState<string[]>([]);

  useEffect(() => {
    RepositoryService.getCommunityCases().then(cases => {
      const mapped = cases?.map(c => ({
        id: `community-${c.id}`,
        title: `Community Asset: ${c.category}`,
        vignette: c.vignette,
        desc: c.diagnosis,
        url: (c.imageUrls && c.imageUrls.length > 0) ? c.imageUrls[0] : c.imageUrl,
        category: c.category || 'Other',
        isCommunity: true
      }));
      setCommunityCases(mapped);
    });
    RepositoryService.getDeletedStaticCases().then(ids => {
      setDeletedStaticCases(ids || []);
    });
  }, []);

  const allCases = useMemo(() => {
    const casesMap = new Map<string, any>();
    
    // 1. Seed the map with all standard pre-configured cases
    DIAGNOSTIC_CASES.forEach(c => {
      if (deletedStaticCases.includes(c.id)) return;
      const overrideUrl = clinicalAssetMap[c.id];
      casesMap.set(c.id, { 
        ...c, 
        isCommunity: false, 
        url: overrideUrl || c.url || c.image 
      });
    });

    // 2. Override with or append custom community-edited-or-created versions
    communityCases.forEach(cc => {
      const rawId = cc.id.startsWith('community-') ? cc.id.substring('community-'.length) : cc.id;
      const existing = casesMap.get(rawId);
      if (existing) {
        // Override the static preset with the user's edited community findings/urls, keeping rawId
        casesMap.set(rawId, {
          ...existing,
          ...cc,
          id: rawId,
          isCommunity: true
        });
      } else {
        // Standard user-generated clinical case
        casesMap.set(cc.id, cc);
      }
    });

    return Array.from(casesMap.values());
  }, [communityCases, clinicalAssetMap, deletedStaticCases]);
  const casesInCat = allCases.filter(c => {
    const sectionKey = selectedCategory.toUpperCase();
    const itemCat = c.category?.toUpperCase();
    if (sectionKey === 'MR' || sectionKey === 'CT') return itemCat === 'IMAGING';
    if (sectionKey === 'EP') return itemCat === 'EP';
    return itemCat === sectionKey;
  });

  useEffect(() => {
    // Only reset state when category changes. Do NOT auto-load first image.
    setActiveId('');
    setQuestImage(null);
    setAiAssessment(null);
    setUserQuestFindings('');
    setVisualReconstruction(null);
  }, [selectedCategory, communityCases]);

  useEffect(() => {
     setVisualReconstruction(null);
  }, [activeId]);

  const activeCase = allCases.find(c => c.id === activeId);

  const handleVisualReconstruction = async (vignette: string, modality: string) => {
    setIsReconstructing(true);
    try {
      const result = await GeminiService.describeClinicalVisual(vignette, modality);
      await incrementUsage();
      setVisualReconstruction(result || "Unable to reconstruct visual findings.");
    } catch (err) {
      console.error(err);
    } finally {
      setIsReconstructing(false);
    }
  };

  const handleQuestAnalyze = async () => {
    if (!questImage || !userQuestFindings) return;
    setIsAnalyzing(true);
    try {
      let imageData = questImage;
      
      // If it's a URL, we need to fetch it and convert to base64 first
      if (!questImage.startsWith('data:')) {
        try {
          const proxyUrl = getProxyUrl(questImage);
          const response = await fetch(proxyUrl);
          if (response.ok) {
            const blob = await response.blob();
            const reader = new FileReader();
            imageData = await new Promise<string>((resolve, reject) => {
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          }
        } catch (err) {
          console.error("Failed to fetch quest image for analysis:", err);
        }
      }

      const base64Only = imageData.startsWith('data:') ? imageData.split(',')[1] : imageData;
      
      const result = await GeminiService.analyzeDiagnosticImage(
        `Evaluation Quest: Compare user findings [${userQuestFindings}] against clinical truth for this ${selectedCategory} case. Vignette: ${activeCase?.vignette}. Description: ${activeCase?.desc}.`,
        base64Only,
        selectedCategory
      );
      await incrementUsage();
      setAiAssessment(result);
      setSubmittedCases(prev => [...prev, activeId]);
    } catch (e) {
      console.error(e);
      setAiAssessment({ 
        response: "Analysis failed. Please check your network connection or ensure the image is accessible.",
        findings: [],
        differentials: [],
        reasoning: "Image Access Refined",
        nextSteps: [],
        missingInfo: "Unable to process the image stream.",
        qualityFeedback: "Unstable image source",
        consequentImagesRequested: [],
        status: "stable"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleQuestFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeCase) {
      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const rawBase64 = reader.result as string;
          const uploadedUrl = await uploadDataUrlToServer(rawBase64, `case_${activeCase.id}_${Date.now()}_img.jpg`);
          if (uploadedUrl) {
            setQuestImage(uploadedUrl);
            setImageSourceUrl(uploadedUrl);
            setHasImageError(false);
            setAiAssessment(null);
            
            // Persist this image under this clinical case permanently in firestore & localStorage cache
            await ClinicalAssetService.saveAsset(
              activeCase.id,
              uploadedUrl,
              activeCase.title || activeCase.vignette || '',
              selectedCategory
            );
            setClinicalAssetMap(prev => ({ ...prev, [activeCase.id]: uploadedUrl }));
          }
        } catch (err) {
          console.error("Failed to upload selected file to server:", err);
          setQuestImage(reader.result as string);
          setHasImageError(false);
          setAiAssessment(null);
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };



  // Auto-load assets from Firestore (now GCS via ClinicalAssetService)
  useEffect(() => {
    const loadStoredAsset = async () => {
      if (activeCase?.id) {
        // 1. Try to load an override asset first
        const storedUrl = await ClinicalAssetService.getAsset(activeCase.id);
        if (storedUrl) {
          setQuestImage(storedUrl);
          setImageSourceUrl(storedUrl);
          setHasImageError(false);
          return;
        }
        
        // 2. Fallback to the default image in the case definition
        const defaultImage = activeCase.url || activeCase.image;
        if (defaultImage && defaultImage !== '') {
          setQuestImage(defaultImage);
          setImageSourceUrl(defaultImage);
          setHasImageError(false);
        } else {
          setQuestImage(null);
          setImageSourceUrl(null);
        }
      }
    };
    
    if (activeCase) {
      loadStoredAsset();
    }
  }, [activeCase?.id]);

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const questFileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 pb-20">
      <div className="lg:col-span-1 space-y-8">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={onBack} className="p-2.5 rounded-xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Image Based Scenario</span>
        </div>

        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Modality Select</h2>
        <div className="flex flex-col gap-2">
           {['ECG', 'ECHO', 'EP', 'CATH', 'MR', 'CT', 'ETT', 'MPI'].map(cat => (
             <button 
              key={cat} 
              onClick={() => {
                setSelectedCategory(cat);
                setActiveId('');
                setQuestImage(null);
                setAiAssessment(null);
              }}
              className={cn(
                "p-4 rounded-xl border text-[10px] font-black uppercase tracking-widest text-left transition-all",
                selectedCategory === cat ? "bg-brand-blue text-white border-brand-blue shadow-xl shadow-black/20" : "bg-card border-white/10 text-slate-400 hover:border-brand-teal"
              )}
             >
               {cat === 'EP' ? 'Cardiac Tracings' : cat}
             </button>
           ))}
        </div>
      </div>

      <div className="lg:col-span-3 space-y-10">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-9 gap-3">
             {casesInCat.map((c, idx) => (
               <button 
                 key={c.id} 
                 onClick={() => {
                     setActiveId(c.id);
                     setQuestImage(c.url);
                     setUserQuestFindings('');
                     setAiAssessment(null);
                 }}
                 className={cn(
                   "aspect-square bg-card border-white/5 border rounded-[1.25rem] p-3 text-left transition-all group shadow-sm hover:border-brand-teal/50 hover:bg-brand-teal/5 flex flex-col items-center justify-center relative overflow-hidden",
                   activeId === c.id ? "border-brand-teal ring-2 ring-brand-teal/10 bg-brand-teal/5" : ""
                 )}
               >
                 <div className="absolute inset-0 bg-gradient-to-br from-brand-teal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                 
                 <div className="relative z-10 flex flex-col items-center text-center gap-1.5 h-full w-full">
                    {c.url ? (
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-brand-teal/50 transition-colors shadow-lg">
                        <img 
                          src={getProxyUrl(getRobustImageUrl(c.url, c.title, selectedCategory))} 
                          alt="Case Thumbnail"
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" 
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className={cn(
                        "w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center transition-colors shrink-0",
                        activeId === c.id ? "bg-brand-teal/20" : "group-hover:bg-brand-teal/20"
                      )}>
                         <ImageIcon className={cn(
                           "w-4 h-4 transition-colors",
                           activeId === c.id ? "text-brand-teal" : "text-slate-500 group-hover:text-brand-teal"
                         )} />
                      </div>
                    )}
                    <span className="text-[8px] font-black text-brand-teal uppercase tracking-[0.15em] shrink-0">
                      Case #{(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <div className="flex-1 overflow-hidden flex flex-col justify-center">
                      <p className="text-[10px] sm:text-[11px] text-white font-bold italic line-clamp-3 leading-tight px-1 group-hover:text-brand-teal transition-colors">
                        {c.vignette ? `"${c.vignette.substring(0, 45)}..."` : 'Clinical Case'}
                      </p>
                    </div>
                 </div>

                 {c.url && (
                   <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-brand-teal shadow-[0_0_8px_rgba(64,224,208,0.5)]" />
                 )}
               </button>
             ))}
         </div>

         <AnimatePresence>
          {activeCase && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-12 overflow-y-auto"
            >
               <div className="bg-[#0A0A0A] border border-white/10 rounded-[3rem] w-full max-w-6xl max-h-[90vh] overflow-y-auto custom-scrollbar relative shadow-2xl p-6 md:p-10 space-y-8">
                  <div className="flex justify-between items-center bg-white/5 p-4 rounded-3xl border border-white/5">
                     <h3 className="text-xl font-black text-brand-teal italic uppercase tracking-tighter">
                       {aiAssessment ? activeCase?.title : `MODALITY: ${selectedCategory} ANALYSIS`}
                     </h3>
                     <div className="flex gap-2">
                       {activeCase && (
                          <button
                              onClick={async () => {
                                  if (!isConfirmingDelete) {
                                      setIsConfirmingDelete(true);
                                      return;
                                  }
                                  const isStatic = !activeCase.isCommunity && !clinicalAssetMap[activeCase.id || ''];
                                  if (isStatic) {
                                      await RepositoryService.addDeletedStaticCase(activeCase.id);
                                      setDeletedStaticCases(prev => [...prev, activeCase.id]);
                                  } else {
                                      if (activeCase.isCommunity) {
                                          const rawId = activeCase.id.startsWith('community-') ? activeCase.id.substring('community-'.length) : activeCase.id;
                                          await RepositoryService.deleteCaseDirect(rawId);
                                          setCommunityCases(prev => prev.filter(c => c.id !== activeCase.id && c.id !== `community-${rawId}`));
                                      }
                                      if (clinicalAssetMap[activeCase.id || '']) {
                                          await ClinicalAssetService.deleteAsset(activeCase.id);
                                          setClinicalAssetMap(prev => {
                                              const map = { ...prev };
                                              delete map[activeCase.id];
                                              return map;
                                          });
                                      }
                                  }
                                  setQuestImage(null);
                                  setAiAssessment(null);
                                  setActiveId('');
                                  setIsConfirmingDelete(false);
                              }}
                              className="px-4 py-3 bg-rose-500/10 text-rose-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-500 hover:text-white transition-colors border border-rose-500/20"
                          >
                             {isConfirmingDelete ? 'Click again to confirm delete' : 'Delete Case'}
                          </button>
                       )}
                       <button 
                           onClick={() => {
                               setQuestImage(null);
                               setAiAssessment(null);
                               setActiveId('');
                               setIsConfirmingDelete(false);
                           }}
                           className="px-6 py-3 bg-white/5 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-white/10 hover:text-white transition-colors border border-white/10"
                       >
                          Close Case
                       </button>
                     </div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-6 p-4 bg-white/5 rounded-3xl border border-white/5">
                    <div className="flex-1 space-y-4">
                        <div className="flex gap-2">

                        <div className="relative">
                          <button 
                            onClick={() => setIsUrlInputOpen(!isUrlInputOpen)}
                            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-white transition-all flex items-center gap-2"
                          >
                            <Compass className="w-3 h-3" />
                            Mix External URL
                          </button>
                          
                          <AnimatePresence>
                            {isUrlInputOpen && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                className="absolute z-50 top-full mt-2 left-0 w-80 p-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl space-y-3"
                              >
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Manual Asset Injection</span>
                                <div className="flex gap-2">
                                  <input 
                                    type="text"
                                    value={manualUrl}
                                    onChange={(e) => setManualUrl(e.target.value)}
                                    placeholder="Paste image URL (PMC, Figshare, etc.)"
                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-brand-teal"
                                  />
                                </div>
                                <button 
                                  onClick={async () => {
                                    if (manualUrl && activeCase) {
                                      setQuestImage(manualUrl);
                                      setImageSourceUrl(manualUrl);
                                      setHasImageError(false);
                                      setIsUrlInputOpen(false);
                                      // Persist to community repository
                                      await ClinicalAssetService.saveAsset(
                                        activeCase.id,
                                        manualUrl,
                                        activeCase.title,
                                        selectedCategory
                                      );
                                      setClinicalAssetMap(prev => ({ ...prev, [activeCase.id]: manualUrl }));
                                      setManualUrl('');
                                    }
                                  }}
                                  className="w-full py-2 bg-brand-teal text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-teal/80 transition-all"
                                >
                                  Inject & Proxy Asset
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <button 
                          onClick={() => questFileInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-white transition-all flex items-center gap-2"
                        >
                          <Upload className="w-3 h-3" />
                          Upload Scan
                        </button>
                        <input 
                          type="file" 
                          ref={questFileInputRef} 
                          onChange={handleQuestFile} 
                          className="hidden" 
                          accept="image/*" 
                        />
                      </div>
                      <p className="text-sm text-slate-300 font-medium leading-relaxed italic border-l-4 border-brand-teal pl-4 py-2 bg-brand-teal/5 rounded-r-xl">
                        {activeCase?.vignette}
                      </p>
                    </div>
                  </div>

                  <div className="bg-card border border-white/10 p-8 rounded-[3rem] shadow-sm flex flex-col md:flex-row gap-8">
                     <div className="flex-1 space-y-6">
                        <div className={cn(
                          "aspect-video bg-white/5 rounded-2xl overflow-hidden border border-white/5 relative group transition-all duration-500",
                          hasImageError && "bg-black/60"
                        )}>
                           {questImage ? (
                             <img 
                               src={getProxyUrl(getRobustImageUrl(questImage, activeCase?.title, selectedCategory))} 
                               alt="Quest" 
                               className={cn(
                                "w-full h-full object-contain transition-all duration-700",
                                hasImageError && "blur-2xl scale-110 opacity-30 px-20 shadow-[0_0_100px_rgba(255,255,255,0.1)]"
                               )}
                               onError={() => setHasImageError(true)}
                               referrerPolicy="no-referrer"
                             />
                           ) : (
                             <div className="w-full h-full flex flex-col items-center justify-center p-12 text-slate-600 gap-4">
                                <ImageIcon className="w-12 h-12 opacity-20" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-center">Awaiting Diagnostic Media Fetch</p>
                             </div>
                           )}
                           
                           {hasImageError && (
                             <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center space-y-4">
                                <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20">
                                  <ShieldAlert className="w-8 h-8 text-rose-500" />
                                </div>
                                <div className="space-y-4">
                                  <div>
                                    <p className="text-xs font-black text-rose-400 uppercase tracking-widest">Asset Unavailable or Blocked</p>
                                    <p className="text-[10px] text-slate-500 mt-2 font-medium">The source repository blocked the automated fetch request (Hotlinking Protection). You can try a different modality or request another image.</p>
                                  </div>
                                  <div className="flex flex-wrap justify-center gap-3">
                                    {questImage && (
                                      <a 
                                        href={questImage} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="px-4 py-2 bg-brand-blue text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-blue/80 transition-all flex items-center gap-2 "
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        Open Source
                                      </a>
                                    )}
                                    <button 
                                      onClick={() => setQuestImage(null)}
                                      className="px-4 py-2 bg-white/5 border border-white/10 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-all"
                                    >
                                      Clear
                                    </button>
                                  </div>
                                </div>
                             </div>
                           )}
                           <div className="absolute top-4 right-4 flex gap-2">
                              {imageSourceUrl && (
                                 <a 
                                   href={imageSourceUrl}
                                   target="_blank"
                                   rel="noreferrer"
                                   className="px-4 py-2 bg-emerald-500/20 backdrop-blur-md text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/30 flex items-center gap-2"
                                 >
                                    <ExternalLink className="w-3 h-3" />
                                    Clinical Source
                                 </a>
                              )}
                           </div>
                        </div>
                        <div className="space-y-4">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Describe Your Findings & Diagnosis</label>
                           <textarea 
                            value={userQuestFindings}
                            onChange={(e) => setUserQuestFindings(e.target.value)}
                            placeholder="Describe the findings you see in this modality..."
                            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 text-sm italic font-serif outline-none focus:border-brand-teal transition-all text-slate-200 placeholder:text-slate-600"
                           />
                           <button 
                            disabled={isAnalyzing || !userQuestFindings}
                            onClick={handleQuestAnalyze}
                            className="w-full py-4 bg-brand-blue text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.5em] shadow-xl shadow-brand-blue/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                           >
                              {isAnalyzing ? "Synthesizing AI Response..." : "Analyze My Case"}
                           </button>
                        </div>
                     </div>

                     {aiAssessment && (
                       <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="md:w-1.5/3 space-y-6">
                          <div className={cn(
                            "p-6 rounded-3xl border shadow-sm",
                            aiAssessment.status === 'correct' ? "bg-emerald-500/10 border-emerald-500/20" : "bg-rose-500/10 border-rose-500/20"
                          )}>
                             <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Verdict Status</span>
                             <h4 className={cn(
                               "text-xl font-black uppercase italic tracking-tighter",
                               aiAssessment.status === 'correct' ? "text-emerald-400" : "text-rose-400"
                             )}>{aiAssessment.status.replace('_', ' ')}</h4>
                          </div>
                          
                          <div className="space-y-4">
                             <div className="space-y-2">
                                <span className="text-[9px] font-black text-brand-teal uppercase tracking-widest">AI Findings Synthesis</span>
                                <p className="text-xs text-slate-400 leading-relaxed font-medium capitalize">{aiAssessment.aiFindings}</p>
                             </div>
                             <div className="p-6 bg-brand-teal rounded-2xl text-white shadow-xl">
                                <span className="text-[9px] font-black text-brand-light uppercase tracking-widest block mb-2">Architectural Logic</span>
                                <p className="text-xs italic font-serif leading-relaxed text-slate-300">"{aiAssessment.feedback}"</p>
                             </div>
                             <div className="p-6 bg-brand-medium/10 border border-brand-medium/20 rounded-2xl">
                                <span className="text-[9px] font-black text-brand-light uppercase tracking-widest block mb-1 underline decoration-brand-medium/20">Learning Point</span>
                                <p className="text-[11px] font-black text-slate-200 italic">"{(aiAssessment as any).keyLearningPoint}"</p>
                             </div>
                             {activeCase?.key && submittedCases.includes(activeId) && (
                                <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                   <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest block mb-1">Clinical Key</span>
                                   <p className="text-xs text-emerald-100 leading-relaxed font-medium">{activeCase.key}</p>
                                </div>
                             )}
                          </div>
                       </motion.div>
                     )}
                  </div>
               </div>
            </motion.div>
          )}
         </AnimatePresence>
      </div>
    </div>
  );
}

function PathwayQuiz({ quiz }: { quiz: NonNullable<AcademiaPathway['pathways'][0]['nextStepsQuiz']> }) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  return (
    <div className="bg-brand-medium/5 border border-brand-medium/20 p-6 rounded-2xl relative mt-6">
      <div className="flex flex-col space-y-4">
        <span className="text-[10px] font-black text-brand-light uppercase tracking-widest flex items-center gap-2">
          <HelpCircle className="w-4 h-4" />
          What will you do next?
        </span>
        <p className="text-sm text-slate-200 font-bold leading-relaxed">{quiz.question}</p>
        
        <div className="flex flex-col space-y-2 mt-2">
          {quiz.options.map((opt, i) => {
            const isSelected = selectedIdx === i;
            const showResult = selectedIdx !== null;
            let btnClass = "text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ";
            
            if (!showResult) {
               btnClass += "bg-white/5 border-white/10 hover:border-brand-teal text-slate-300 hover:text-white cursor-pointer";
            } else {
               if (opt.isCorrect) {
                 btnClass += "bg-brand-teal/20 border-brand-teal text-brand-light";
               } else if (isSelected && !opt.isCorrect) {
                 btnClass += "bg-rose-500/20 border-rose-500 text-rose-200";
               } else {
                 btnClass += "bg-white/5 border-white/10 text-slate-500 opacity-50";
               }
            }

            return (
              <button 
                key={i} 
                className={btnClass}
                onClick={() => !showResult && setSelectedIdx(i)}
                disabled={showResult}
              >
                <div className="flex justify-between items-center">
                  <span>{opt.label}</span>
                  {showResult && opt.isCorrect && <CheckCircle2 className="w-4 h-4 text-brand-teal" />}
                  {showResult && isSelected && !opt.isCorrect && <XCircle className="w-4 h-4 text-rose-500" />}
                </div>
              </button>
            )
          })}
        </div>

        {selectedIdx !== null && quiz.options[selectedIdx].explanation && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-black/40 rounded-xl space-y-2"
          >
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Explanation</span>
             <p className="text-xs text-slate-300 italic">{quiz.options[selectedIdx].explanation}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function LibraryView({ onShowDetails, onBack, initialMode = 'TRIALS' }: { onShowDetails: (title: string, content: React.ReactNode) => void; onBack: () => void; initialMode?: 'TRIALS' | 'DELTAS' | 'REFERENCES' | 'ACADEMIA' }) {
  const [mode, setMode] = useState<'TRIALS' | 'DELTAS' | 'REFERENCES' | 'ACADEMIA'>(initialMode);
  const [topic, setTopic] = useState('HF');
  
  const topics = useMemo(() => {
    if (mode === 'TRIALS') return Array.from(new Set(LANDMARK_TRIALS.map(t => t.category)));
    if (mode === 'DELTAS') return Array.from(new Set(GUIDELINE_DELTAS.map(d => d.category)));
    if (mode === 'ACADEMIA') return CLUSTERS.map(c => c.id);
    return Array.from(new Set(CLINICAL_REFERENCES.map(r => r.category)));
  }, [mode]);

  const currentCluster = useMemo(() => CLUSTERS.find(c => c.id === topic), [topic]);

  useEffect(() => {
    if (!topics.includes(topic)) {
      setTopic(topics[0] || 'HF');
    }
  }, [topics, topic]);

  const trials = LANDMARK_TRIALS.filter(t => t.category === topic);
  const deltas = GUIDELINE_DELTAS.filter(d => d.category === topic);
  const references = CLINICAL_REFERENCES.filter(r => r.category === topic);
  const academia = ACADEMIA_PATHWAYS.filter(p => p.cluster === topic);

  const showAcademiaDetail = (p: AcademiaPathway) => {
    onShowDetails(p.title, (
      <div className="space-y-8 pb-10">
        <div className="flex justify-between items-center bg-brand-olive p-8 rounded-3xl text-brand-light">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Source Material</span>
            <h3 className="text-2xl font-black italic uppercase tracking-tighter">{p.title}</h3>
            <p className="text-[10px] font-mono text-brand-teal uppercase font-black">{p.source}</p>
          </div>
          <GraduationCap className="w-10 h-10 opacity-30" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {p.pathways?.length > 10 && (
            <div className="col-span-full bg-white/5 border border-white/10 p-4 rounded-2xl mb-4">
              <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest block mb-2 px-2">Decision Batches (10 Nodes)</span>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: Math.ceil(p.pathways.length / 10) }).map((_, i) => (
                  <div key={i} className="px-3 py-1.5 bg-brand-teal/10 border border-brand-teal/30 rounded-xl text-[10px] font-black text-brand-teal uppercase tracking-widest">SET {i+1}</div>
                ))}
              </div>
            </div>
          )}
          {p.pathways?.map((path, idx) => (
            <div key={idx} className="bg-[#101012] border border-white/5 rounded-3xl p-6 space-y-4 flex flex-col h-full hover:border-brand-teal/30 transition-all shadow-lg group">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-slate-500">{idx + 1}</div>
                <h4 className="text-xl font-black text-white italic uppercase tracking-tight line-clamp-1">{path.title}</h4>
              </div>
              <div className="space-y-4 flex-1">
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-brand-ochre uppercase tracking-widest">Key Trigger</span>
                  <p className="text-[11px] text-slate-200 font-bold leading-tight line-clamp-2">{path.trigger}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-brand-teal uppercase tracking-widest">Decision</span>
                  <p className="text-[11px] text-white font-black italic leading-tight line-clamp-2">{path.decision}</p>
                </div>
              </div>
              <button 
                onClick={() => onShowDetails(path.title, (
                  <div className="space-y-6 max-w-xl mx-auto pb-10">
                    <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 italic font-serif text-slate-300">"{path.microScenario}"</div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-brand-ochre/10 border border-brand-ochre/20 rounded-2xl"><span className="text-[9px] font-black text-brand-ochre uppercase tracking-widest block mb-1">Trigger</span><p className="text-sm font-bold text-white">{path.trigger}</p></div>
                      <div className="p-4 bg-brand-teal/10 border border-brand-teal/20 rounded-2xl"><span className="text-[9px] font-black text-brand-teal uppercase tracking-widest block mb-1">Decision</span><p className="text-sm font-black italic text-white">{path.decision}</p></div>
                    </div>
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-200"><span className="text-[9px] font-black text-rose-500 uppercase tracking-widest block mb-1">Critical Pitfall</span>{path.pitfall}</div>
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-sm text-slate-400 font-serif italic">{path.rationale}</div>
                    {path.closureScenario && <div className="p-6 bg-brand-teal/20 border border-brand-teal/40 rounded-2xl font-bold text-white uppercase tracking-tight">{path.closureScenario}</div>}
                    {path.nextStepsQuiz && <PathwayQuiz quiz={path.nextStepsQuiz} />}
                  </div>
                ))}
                className="w-full py-3 bg-brand-teal text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg shadow-brand-teal/10"
              >
                Deep Dive Analysis
              </button>
            </div>
          ))}
          {false && p.pathways?.map((path, idx) => (
             <div key={idx} className="relative group">
                <div className="absolute -left-4 top-0 bottom-0 w-px bg-white/5 group-hover:bg-brand-teal/30 transition-colors" />
                <div className="space-y-6 pl-6">
                   <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-slate-500">
                        {idx + 1}
                      </div>
                      <h4 className="text-xl font-black text-white italic uppercase tracking-tight">{path.title}</h4>
                   </div>

                   {path.microScenario && (
                     <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-1 h-full bg-brand-light" />
                       <div className="flex flex-col space-y-2 pl-2">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Micro-scenario</span>
                         <p className="text-sm text-slate-200 font-serif leading-relaxed italic">"{path.microScenario}"</p>
                       </div>
                     </div>
                   )}

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#101012] border border-white/5 p-6 rounded-2xl space-y-4">
                         <div className="flex items-center gap-2">
                           <Zap className="w-4 h-4 text-brand-ochre" />
                           <span className="text-[10px] font-black text-brand-ochre uppercase tracking-widest">Key Trigger</span>
                         </div>
                         <p className="text-sm text-slate-200 font-bold leading-relaxed">{path.trigger}</p>
                      </div>

                      <div className="bg-brand-teal/[0.03] border border-brand-teal/20 p-6 rounded-2xl space-y-4">
                         <div className="flex items-center gap-2">
                           <CheckCircle2 className="w-4 h-4 text-brand-teal" />
                           <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Immediate Decision</span>
                         </div>
                         <p className="text-sm text-white font-black italic leading-relaxed">{path.decision}</p>
                      </div>

                      <div className="bg-rose-500/5 border border-rose-500/20 p-6 rounded-2xl space-y-4">
                         <div className="flex items-center gap-2">
                           <ShieldAlert className="w-4 h-4 text-rose-500" />
                           <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Critical Pitfall</span>
                         </div>
                         <p className="text-sm text-rose-200/80 font-medium leading-relaxed">{path.pitfall}</p>
                      </div>

                      <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                         <div className="flex items-center gap-2">
                           <Lightbulb className="w-4 h-4 text-slate-400" />
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinical Rationale</span>
                         </div>
                         <p className="text-xs text-slate-400 font-serif italic leading-relaxed">{path.rationale}</p>
                      </div>
                   </div>

                   {path.closureScenario && (
                     <div className="bg-brand-teal/10 border border-brand-teal/20 p-6 rounded-2xl relative overflow-hidden mt-4 text-brand-teal">
                       <div className="flex flex-col space-y-2">
                         <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Closure Scenario</span>
                         <p className="text-sm font-medium leading-relaxed">{path.closureScenario}</p>
                       </div>
                     </div>
                   )}
                   
                   {path.nextStepsQuiz && (
                     <PathwayQuiz quiz={path.nextStepsQuiz} />
                   )}
                </div>
             </div>
          ))}
        </div>
      </div>
    ));
  };

  const showTrialDetail = (t: LandmarkTrial) => {
    onShowDetails(t.name, (
      <div className="space-y-8">
        <div className="flex justify-between items-center bg-brand-blue p-8 rounded-3xl text-white">
          <div className="space-y-1">
            <span className="text-[9px] text-brand-light font-black uppercase tracking-widest">Trial Designation</span>
            <h3 className="text-2xl font-black italic uppercase tracking-tighter">{t.name}</h3>
          </div>
          <span className="text-xl font-mono font-black text-brand-light">{t.year}</span>
        </div>
        <div className="space-y-6">
          <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Scientific Objective</span>
            <p className="text-lg text-slate-200 font-serif leading-relaxed italic">"{t.objective}"</p>
          </div>
          <div className="p-8 bg-brand-teal rounded-3xl text-black">
            <span className="text-[10px] font-black text-brand-bg opacity-70 uppercase tracking-widest block mb-4">Primary Results Synthesis</span>
            <p className="text-sm font-mono font-bold leading-relaxed">{t.results}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Population</span>
                <p className="text-xs text-slate-300 font-medium">{t.population}</p>
             </div>
             <div className="p-6 bg-brand-olive/20 border border-brand-teal/20 rounded-2xl">
                <span className="text-[9px] font-black text-brand-teal uppercase tracking-widest block mb-2">Clinical Shift</span>
                <p className="text-xs text-brand-light font-black italic">{t.implications}</p>
             </div>
          </div>
          {t.executiveSummary && (
            <div className="p-8 border border-white/10 rounded-3xl">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-4">Executive Summary</span>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">{t.executiveSummary}</p>
            </div>
          )}
        </div>
      </div>
    ));
  };

  const showDeltaDetail = (d: GuidelineDelta) => {
    onShowDetails(d.title, (
      <div className="space-y-8">
        <div className="p-8 bg-brand-teal rounded-3xl text-black">
           <h3 className="text-2xl font-black italic uppercase tracking-tighter">{d.title}</h3>
           <p className="text-xs font-black uppercase tracking-widest opacity-70 mt-2">Guideline Architecture Shift</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
           <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500">
              <span className="text-[9px] font-black uppercase mb-2 block tracking-widest">Previous Standard</span>
              <p className="text-sm font-bold opacity-80">{d.previousVersion}</p>
           </div>
           <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
              <span className="text-[9px] font-black uppercase mb-2 block tracking-widest">New Directive</span>
              <p className="text-sm font-black">{d.newVersion}</p>
           </div>
        </div>

        <div className="space-y-4">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Core Modifications</h4>
           <div className="space-y-2">
              {(d.keyChanges || []).map((change, i) => (
                <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl flex gap-4 items-start">
                   <div className="w-6 h-6 rounded-full bg-brand-teal text-black flex items-center justify-center text-[10px] font-black shrink-0">{i+1}</div>
                   <p className="text-sm text-slate-200 font-medium">{change}</p>
                </div>
              ))}
           </div>
        </div>

        <div className="p-6 bg-brand-blue rounded-2xl text-white">
           <span className="text-[9px] font-black text-brand-teal uppercase tracking-widest block mb-2">Impact Assessment</span>
           <p className="text-sm font-serif italic text-slate-100 italic leading-relaxed">"{d.clinicalImpact}"</p>
        </div>
      </div>
    ));
  };

  return (
    <div className="space-y-8 pb-32">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2.5 rounded-xl bg-white/5 text-slate-500 hover:text-brand-teal hover:bg-brand-teal/10 transition-all border border-white/5">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">{initialMode === 'ACADEMIA' ? 'Academia Notes' : 'Evidence Library'}</h2>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">{initialMode === 'ACADEMIA' ? 'Adaptive Notes to Decision Pathway' : 'Comprehensive Landmark Database'}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-[#0A0A0A] p-4 rounded-[2.5rem] border border-white/5 shadow-inner">
        {initialMode === 'ACADEMIA' ? (
          <div className="flex p-1.5 bg-white/5 rounded-2xl gap-2 backdrop-blur-md">
            <button 
              className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all bg-brand-teal text-black shadow-[0_0_20px_rgba(68,227,255,0.3)]"
            >Notes to Decision Pathway</button>
          </div>
        ) : (
          <div className="flex p-1.5 bg-white/5 rounded-2xl gap-2 backdrop-blur-md">
            <button 
              onClick={() => setMode('TRIALS')} 
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", 
                mode === 'TRIALS' ? "bg-brand-teal text-black shadow-[0_0_20px_rgba(68,227,255,0.3)]" : "text-slate-500 hover:text-brand-teal"
              )}
            >Landmark Evidence</button>
            <button 
              onClick={() => setMode('DELTAS')} 
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", 
                mode === 'DELTAS' ? "bg-brand-teal text-black shadow-[0_0_20px_rgba(68,227,255,0.3)]" : "text-slate-500 hover:text-brand-teal"
              )}
            >Guideline Deltas</button>
            <button 
              onClick={() => setMode('REFERENCES')} 
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", 
                mode === 'REFERENCES' ? "bg-brand-teal text-black shadow-[0_0_20px_rgba(68,227,255,0.3)]" : "text-slate-500 hover:text-brand-teal"
              )}
            >Clinical Sources</button>
          </div>
        )}
        
        <div className="flex items-center gap-4">
          <select 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-xl text-brand-light outline-none hover:border-brand-teal transition-all cursor-pointer"
          >
            {topics.map(t => {
              const clusterTitle = CLUSTERS.find(c => c.id === t)?.title || t;
              return <option key={t} value={t} className="bg-brand-bg text-white">{clusterTitle}</option>
            })}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {mode === 'TRIALS' && (trials || []).map(t => (
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => showTrialDetail(t)}
            key={t.id} 
            className="bg-[#151518] border border-white/5 p-6 rounded-[2rem] hover:border-brand-teal/40 transition-all group cursor-pointer relative overflow-hidden shadow-sm"
          >
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FileText className="w-12 h-12 text-white" />
             </div>
             <div className="space-y-4">
                <div className="flex justify-between items-start">
                   <h3 className="text-lg font-black text-brand-light italic tracking-tighter uppercase group-hover:text-white transition-colors">{t.name}</h3>
                   <span className="text-[9px] font-mono font-black text-brand-teal bg-brand-teal/10 px-2 py-0.5 rounded border border-brand-teal/20">{t.year}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest line-clamp-2 leading-relaxed opacity-60 group-hover:opacity-100">
                  {t.objective}
                </p>
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                   <span className="text-[8px] font-black text-brand-ochre uppercase tracking-widest">Detailed Analysis</span>
                   <ChevronRight className="w-4 h-4 text-brand-teal group-hover:translate-x-1 transition-transform" />
                </div>
             </div>
          </motion.div>
        ))}

        {mode === 'DELTAS' && (deltas || []).map(d => (
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => showDeltaDetail(d)}
            key={d.id} 
            className="bg-[#151518] border border-white/5 p-6 rounded-[2rem] hover:border-brand-teal/40 transition-all group cursor-pointer relative overflow-hidden shadow-sm"
          >
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <TrendingUp className="w-12 h-12 text-white" />
             </div>
             <div className="space-y-4">
                <h3 className="text-lg font-black text-white italic tracking-tighter uppercase leading-tight border-b border-white/5 pb-3 pr-8">{d.title}</h3>
                <div className="space-y-2">
                   <div className="flex items-center gap-2">
                      <div className="w-1 h-1 bg-brand-teal rounded-full" />
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Impact: {d.clinicalImpact?.split('-')[0]}</span>
                   </div>
                </div>
                <div className="pt-2 flex items-center justify-between">
                   <span className="text-[8px] font-black text-brand-teal uppercase tracking-widest">Review Delta</span>
                   <ChevronRight className="w-3 h-3 text-brand-teal group-hover:translate-x-1 transition-transform" />
                </div>
             </div>
          </motion.div>
        ))}

        {mode === 'REFERENCES' && (references || []).map((r: ClinicalReference) => (
           <motion.a 
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -4 }}
            key={r.id} 
            className="bg-[#151518] border border-white/5 p-6 rounded-[2rem] hover:border-brand-teal/40 transition-all group cursor-pointer relative overflow-hidden shadow-sm flex flex-col justify-between"
          >
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <ExternalLink className="w-12 h-12 text-white" />
             </div>
             <div className="space-y-4">
                <div className="flex justify-between items-start">
                   <h3 className="text-lg font-black text-brand-light italic tracking-tighter uppercase group-hover:text-white transition-colors">{r.title}</h3>
                   <span className="text-[9px] font-mono font-black text-brand-teal bg-brand-teal/10 px-2 py-0.5 rounded border border-brand-teal/20">{r.source}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest line-clamp-3 leading-relaxed opacity-60 group-hover:opacity-100">
                  {r.description}
                </p>
                <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                   <span className="text-[8px] font-black text-brand-ochre uppercase tracking-widest">External Resource</span>
                   <ExternalLink className="w-4 h-4 text-brand-teal group-hover:translate-x-1 transition-transform" />
                </div>
             </div>
          </motion.a>
        ))}

        {mode === 'ACADEMIA' && (academia || []).map((p: AcademiaPathway) => (
           <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => showAcademiaDetail(p)}
            key={p.id} 
            className="bg-[#151518] border border-white/5 p-6 rounded-[2rem] hover:border-brand-teal/40 transition-all group cursor-pointer relative overflow-hidden shadow-sm h-full flex flex-col"
          >
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <GraduationCap className="w-12 h-12 text-white" />
             </div>
             <div className="space-y-4 flex flex-col h-full">
                <div className="flex justify-between items-start">
                   <h3 className="text-lg font-black text-brand-light italic tracking-tighter uppercase group-hover:text-white transition-colors line-clamp-2">{p.title}</h3>
                </div>
                <div className="flex items-center gap-2 mt-auto">
                   <div className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                   <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{p.pathways?.length || 0} Decision Nodes</span>
                </div>
                <p className="text-[10px] text-brand-ochre font-bold uppercase tracking-widest opacity-60">Source: {p.source}</p>
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                   <span className="text-[8px] font-black text-white uppercase tracking-widest">Enter Pipeline</span>
                   <ArrowRight className="w-4 h-4 text-brand-teal group-hover:translate-x-1 transition-transform" />
                </div>
             </div>
          </motion.div>
        ))}

        {((mode === 'TRIALS' ? trials : mode === 'DELTAS' ? deltas : mode === 'REFERENCES' ? references : academia) || []).length === 0 && (
           <div className="col-span-full py-20 text-center opacity-40">
             <FileX className="w-12 h-12 mx-auto mb-4 text-slate-500" />
             <p className="text-xs font-black uppercase tracking-widest">No entries found for this cluster topic.</p>
           </div>
        )}
      </div>

      {mode === 'ACADEMIA' && currentCluster?.decisionPathways && (
        <div className="mt-16 space-y-12">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <div className="flex flex-col items-center">
              <h3 className="text-[10px] font-black text-brand-teal uppercase tracking-[0.4em] italic text-center mb-1">Analytical Pipeline</h3>
              <div className="text-2xl font-black text-white uppercase italic tracking-tighter">10 Essential Decision Nodes</div>
            </div>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentCluster.decisionPathways?.map((note: { short: string; detailed: string; notes?: string }, idx: number) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <button 
                  onClick={() => onShowDetails(`Protocol Node ${idx + 1}`, (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="p-8 bg-brand-teal/10 border border-brand-teal/20 rounded-[2.5rem] relative overflow-hidden">
                        <div className="absolute -top-4 -right-4 w-24 h-24 bg-brand-teal/10 rounded-full blur-2xl" />
                        <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                          <Zap className="w-3 h-3" />
                          Protocol Core Objective
                        </h4>
                        <p className="text-2xl font-black text-white italic leading-[1.1] uppercase tracking-tighter">
                          {note.short}
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-ochre shadow-[0_0_10px_rgba(217,119,6,0.5)]" />
                            <h4 className="text-[10px] font-black text-brand-ochre uppercase tracking-[0.2em]">Detailed Clinical Note</h4>
                          </div>
                          <p className="text-sm font-medium text-slate-300 leading-relaxed italic font-serif">
                            {note.detailed}
                          </p>
                        </div>

                        {note.notes && (
                          <div className="p-8 bg-brand-blue/5 border border-brand-blue/20 rounded-[2.5rem] space-y-4">
                            <div className="flex items-center gap-3 text-brand-blue">
                              <BookOpen className="w-4 h-4" />
                              <h4 className="text-[10px] font-black uppercase tracking-[0.2em]">Cortex Extra Context</h4>
                            </div>
                            <p className="text-sm font-black text-slate-200 leading-relaxed uppercase tracking-widest bg-brand-blue/10 p-4 rounded-xl border border-brand-blue/10">
                              {note.notes}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 bg-white/[0.02] rounded-[1.5rem] border border-white/5">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Sector Class</span>
                          <span className="text-xs font-black text-brand-teal uppercase tracking-tight italic">{currentCluster.title}</span>
                        </div>
                        <div className="p-6 bg-white/[0.02] rounded-[1.5rem] border border-white/5">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Evidence Rank</span>
                          <span className="text-xs font-black text-emerald-500 uppercase tracking-tight italic">Grade A/B Verification</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  className="w-full h-full group relative bg-surface border border-white/5 hover:border-brand-teal/30 p-8 rounded-[2.5rem] text-left transition-all duration-500 hover:shadow-2xl hover:shadow-brand-teal/5 flex flex-col justify-between overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                    <Activity className="w-12 h-12 text-brand-teal" />
                  </div>

                  <div>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black text-white group-hover:bg-brand-teal group-hover:text-black transition-colors duration-300">
                        {idx + 1}
                      </div>
                      <div className="h-px flex-1 bg-white/5 group-hover:bg-brand-teal/20 transition-colors" />
                    </div>
                    
                    <h4 className="text-lg font-black text-white italic uppercase tracking-tighter leading-tight mb-4 group-hover:text-brand-teal transition-colors">
                      {note.short}
                    </h4>
                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest line-clamp-3 leading-relaxed mb-8">
                      {note.detailed}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-white/5 group-hover:border-brand-teal/10 transition-colors">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest group-hover:text-white">View Protocol</span>
                    <ArrowRight className="w-4 h-4 text-slate-700 group-hover:text-brand-teal group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AIReasoningView({ initialCluster, onBack }: { initialCluster?: ClusterId | null; onBack: () => void }) {
  const { incrementUsage } = useUsageLimit();
  const [sessionState, setSessionState] = useState<'SELECT' | 'REASONING'>(initialCluster ? 'REASONING' : 'SELECT');
  const [selectedCluster, setSelectedCluster] = useState<ClusterId | null>(initialCluster);

  const filteredScenarios = useMemo(() => {
    if (!selectedCluster) return REASONING_SCENARIOS;
    const filtered = REASONING_SCENARIOS.filter(s => (s as any).cluster === selectedCluster);
    return filtered.length > 0 ? filtered : REASONING_SCENARIOS;
  }, [selectedCluster]);

  const [selectedCase, setSelectedCase] = useState(filteredScenarios[0]);
  const [userInput, setUserInput] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string, feedback?: any }[]>([]);

  useEffect(() => {
    setSelectedCase(filteredScenarios[0]);
    setMessages([]);
    setVisualReconstruction(null);
  }, [filteredScenarios]);

  useEffect(() => {
    if (initialCluster) {
      setSelectedCluster(initialCluster);
      setSessionState('REASONING');
    }
  }, [initialCluster]);

  const [visualReconstruction, setVisualReconstruction] = useState<string | null>(null);
  const [isReconstructing, setIsReconstructing] = useState(false);

  const handleVisualReconstruction = async (vignette: string, modality: string) => {
    setIsReconstructing(true);
    try {
      const result = await GeminiService.describeClinicalVisual(vignette, modality);
      await incrementUsage();
      setVisualReconstruction(result || "Unable to reconstruct visual findings.");
    } catch (err) {
      console.error(err);
    } finally {
      setIsReconstructing(false);
    }
  };

  useEffect(() => {
    setVisualReconstruction(null);
    setMessages([]);
  }, [filteredScenarios]);

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'STANDARD' | 'ADVERSARIAL'>('STANDARD');

  const handleAnalyze = async () => {
    if (!userInput) return;
    setLoading(true);
    
    // Add user message
    const newMessages = [...messages, { role: 'user' as const, content: userInput }];
    setMessages(newMessages);
    
    try {
      const history = messages.map(m => `${m.role === 'user' ? 'Resident' : 'Consultant'}: ${m.content}`).join('\n');
      const result = await GeminiService.analyzeReasoning(selectedCase.scenario, userInput, mode, history);
      
      await incrementUsage();

      setMessages(prev => [...prev, { 
        role: 'ai' as const, 
        content: result.detailedFeedback,
        feedback: result
      }]);
      setUserInput("");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (sessionState === 'SELECT') {
    return (
       <div className="w-full space-y-10">
          <div className="bg-surface border border-white/10 p-10 rounded-[2.5rem] space-y-10 shadow-sm relative overflow-hidden w-full">
             <div className="absolute top-0 right-0 p-8 opacity-[0.04]">
                <Brain className="w-24 h-24 text-white" />
             </div>
             <div className="space-y-4">
                <div className="flex items-center gap-4 mb-2">
                   <button onClick={onBack} className="p-2.5 rounded-xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
                      <ChevronLeft className="w-4 h-4" />
                   </button>
                   <div className="flex items-center gap-2 text-brand-teal">
                      <Microscope className="w-4 h-4" />
                      <h3 className="text-xs font-black uppercase tracking-[0.4em] italic">Cognitive Clusters</h3>
                   </div>
                </div>
                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Select Reasoning Domain</h2>
                <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-xs">Initiate high-fidelity clinical logic synthesis within specialized sectors.</p>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CLUSTERS.map(c => (
                  <button 
                    key={c.id}
                    onClick={() => {
                      setSelectedCluster(c.id);
                      setSessionState('REASONING');
                    }}
                    className="p-5 bg-white/5 border border-white/10 text-[10px] font-black text-slate-300 uppercase tracking-widest hover:border-brand-teal hover:bg-brand-teal/5 hover:text-brand-teal transition-all flex items-center justify-between rounded-2xl group"
                  >
                    <div className="flex items-center gap-3">
                       <span className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform text-white">0{c.priority}</span>
                       {c.title}
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-30 group-hover:opacity-100" />
                  </button>
                ))}
             </div>
          </div>
       </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 w-full mx-auto">
      <div className="space-y-8 h-full flex flex-col w-full">
        <div className="bg-card border border-white/10 p-10 rounded-[3rem] space-y-8 relative overflow-hidden shadow-sm w-full">
           <div className="absolute top-0 right-0 p-8 opacity-[0.04]">
              <Brain className="w-24 h-24 text-brand-teal" />
           </div>
           <div className="flex flex-col gap-6 border-b border-white/5 pb-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSessionState('SELECT')}
                    className="p-2 hover:bg-white/5 rounded-lg transition-all"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest italic">Logic Stream: {CLUSTERS.find(c => c.id === selectedCluster)?.title}</h2>
                </div>
                <div className="flex bg-white/5 p-1 rounded-xl">
                   <button 
                    onClick={() => setMode('STANDARD')}
                    className={cn("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all", mode === 'STANDARD' ? "bg-brand-blue text-white shadow-sm" : "text-slate-500")}
                   >Standard</button>
                   <button 
                    onClick={() => setMode('ADVERSARIAL')}
                    className={cn("px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all", mode === 'ADVERSARIAL' ? "bg-rose-500 text-white shadow-sm" : "text-slate-500")}
                   >Adversarial</button>
                </div>
              </div>
              <select 
                className="bg-white/5 border border-white/10 text-[10px] font-black uppercase text-brand-light p-3 rounded-xl outline-none"
                value={selectedCase.id}
                onChange={(e) => setSelectedCase(REASONING_SCENARIOS.find(s => s.id === e.target.value) || REASONING_SCENARIOS[0])}
              >
                {filteredScenarios.map(s => <option key={s.id} value={s.id} className="bg-brand-bg text-white">{s.title}</option>)}
              </select>
           </div>
           <h2 className="text-2xl font-normal text-slate-100 italic leading-relaxed font-serif">"{selectedCase.scenario}"</h2>
           
           {selectedCase.imageDescription && (
             <div className="mt-8 flex flex-col gap-4">
               <div className="rounded-2xl overflow-hidden border border-white/10 shadow-lg bg-black/20">
                 <ReliableImage src={(selectedCase as any).image} alt="Selected Case Modality" className="w-full max-h-[400px] object-contain p-4 rounded-xl" fallbackQuery={(selectedCase as any).title} />
               </div>

               {false ? (
                  <button 
                  onClick={() => handleVisualReconstruction(selectedCase.scenario, "Diagnostic Imaging")}
                  disabled={isReconstructing}
                  className="bg-white/5 border border-white/10 hover:border-brand-teal transition-all p-6 rounded-2xl flex items-center justify-center gap-4 group"
                >
                   <Brain className={cn("w-5 h-5 text-slate-600 group-hover:text-brand-teal transition-colors", isReconstructing && "animate-pulse")} />
                   <div className="text-left">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:text-white">AI Visual Reconstruction</span>
                      <p className="text-[8px] text-slate-600 font-medium uppercase tracking-widest italic">Describe findings if image is unclear</p>
                   </div>
                </button>
               ) : (
                <div className="bg-brand-teal/5 border border-brand-teal/20 p-6 rounded-2xl space-y-3">
                   <div className="flex items-center gap-2 text-brand-teal">
                      <Microscope className="w-3 h-3" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-brand-teal/60">Diagnostic AI Synthesis</span>
                   </div>
                   <p className="text-xs text-slate-300 font-serif italic leading-relaxed whitespace-pre-wrap">{visualReconstruction}</p>
                </div>
               )}
             </div>
           )}
        </div>

        <div className="flex-1 min-h-[400px] flex flex-col bg-card border border-white/10 rounded-[3rem] overflow-hidden shadow-xl">
          <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 space-y-4">
                <Brain className="w-16 h-16 text-white" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em]">Awaiting Clinical Argument</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex flex-col gap-2", msg.role === 'user' ? "items-end" : "items-start")}>
                <div className={cn(
                  "max-w-[90%] p-6 rounded-3xl text-sm font-medium leading-relaxed font-serif",
                  msg.role === 'user' 
                    ? "bg-brand-blue text-white rounded-tr-none" 
                    : "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none"
                )}>
                  {msg.content}
                </div>
                {msg.feedback && (
                  <div className="w-full mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-[10px]">
                        <span className="font-black uppercase text-emerald-400 block mb-2 tracking-widest">Valid Logic</span>
                        <ul className="list-disc pl-4 space-y-1 text-emerald-100">
                          {msg.feedback.plusPoints?.map((p:string, idx:number) => <li key={idx}>{p}</li>)}
                        </ul>
                      </div>
                      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-[10px]">
                        <span className="font-black uppercase text-rose-400 block mb-2 tracking-widest">Blind Spots</span>
                        <ul className="list-disc pl-4 space-y-1 text-rose-100">
                          {msg.feedback.drawbacks?.map((d:string, idx:number) => <li key={idx}>{d}</li>)}
                        </ul>
                      </div>
                    </div>
                    <div className="p-4 bg-brand-teal/10 border border-brand-teal/20 rounded-2xl text-[10px] flex items-center justify-between">
                      <span className="font-black uppercase text-brand-teal tracking-widest">Status Sync: {msg.feedback.status}</span>
                      <span className="font-bold text-brand-teal italic">{msg.feedback.suggestedNextStep}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 items-center text-brand-teal animate-pulse">
                <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce [animation-delay:-0.1s]" />
                <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce [animation-delay:-0.2s]" />
                <span className="text-[10px] font-black uppercase tracking-widest ml-2">Consultant is thinking...</span>
              </div>
            )}
          </div>
          
          <div className="p-6 bg-white/5 border-t border-white/10 space-y-4">
             <textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Defend your diagnostic path or request more investigation findings..."
              className="w-full h-32 bg-black/40 border border-white/5 rounded-2xl p-6 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-brand-teal transition-all resize-none shadow-inner"
             ></textarea>
             <button 
              disabled={loading || !userInput}
              onClick={handleAnalyze} 
              className="w-full py-4 bg-brand-teal text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.6em] shadow-lg shadow-brand-teal/20 active:scale-95 transition-all disabled:opacity-30"
             >
               Submit Logic for Audit
             </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-col bg-brand-olive border border-brand-teal/30 rounded-[3rem] p-12 relative overflow-hidden shadow-2xl h-full max-h-[800px]">
          <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
            <GraduationCap className="w-64 h-64" />
          </div>
          <div className="relative z-10 space-y-10">
             <div className="space-y-4">
               <h3 className="text-sm font-black text-brand-teal uppercase tracking-[0.5em] italic">Interactive Encounter Protocol</h3>
               <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none">Clinical <br/> Synapse Audit</h2>
               <p className="text-xs text-slate-300 font-medium leading-relaxed max-w-sm">This is not a static test. Argue your case, challenge the AI findings, and defend your investigations. The systemic audit evaluation will evolve with the conversation.</p>
             </div>

             <div className="space-y-6">
                {[
                  { label: "Evidence Correlation", val: 85, color: "bg-brand-teal" },
                  { label: "Safety Margin", val: 92, color: "bg-emerald-500" },
                  { label: "Trial Localization", val: 64, color: "bg-brand-blue" }
                ].map((stat, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-[9px] font-black uppercase text-slate-400 tracking-widest">
                       <span>{stat.label}</span>
                       <span>{stat.val}%</span>
                    </div>
                    <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${stat.val}%` }}
                        transition={{ duration: 1, delay: i * 0.2 }}
                        className={cn("h-full rounded-full", stat.color)} 
                       />
                    </div>
                  </div>
                ))}
             </div>

             <div className="pt-10 border-t border-white/10">
                <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-widest mb-6 italic">Strategic Directives</h4>
                <div className="space-y-4">
                   {[
                     "Ask for specific Echo findings if missing.",
                     "Defend your choice of antiplatelet based on ACS guidelines.",
                     "Mention the SYNERGY or Syntax Trial if applicable."
                   ].map((d, i) => (
                     <div key={i} className="flex gap-4 items-start group">
                        <div className="mt-1 w-2 h-2 rounded-full bg-brand-teal group-hover:scale-150 transition-transform" />
                        <p className="text-[11px] text-slate-300 font-medium italic">{d}</p>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  }

function IdeaLabView({ onBack }: { onBack: () => void }) {
  const { incrementUsage } = useUsageLimit();
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [niche, setNiche] = useState<'CASE_REPORT' | 'ORIGINAL' | 'SYSTEMATIC_REVIEW' | 'META_ANALYSIS'>('CASE_REPORT');
  const [expandedIdea, setExpandedIdea] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    setIdeas([]);
    setExpandedIdea(null);
    const result = await GeminiService.generateResearchIdeas(topic, niche);
    
    await incrementUsage();

    setIdeas(result || []);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl space-y-12 pb-20">
       <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
             <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-sm font-black text-slate-500 uppercase tracking-[0.5em] italic">Discovery Catalyst Lab</h2>
       </div>
       <div className="bg-[#151518] border border-white/10 p-12 rounded-[3rem] space-y-10 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 p-12 opacity-[0.05]">
             <Lightbulb className="w-32 h-32 text-brand-teal" />
          </div>
          <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-lg mb-8">AI-driven hypothesis generation for high-impact cardiology research. Select your study niche and define the topic.</p>
          <div className="space-y-10 relative z-10">
             <div className="flex flex-wrap gap-2">
                {[
                  { id: 'CASE_REPORT', label: 'Case Report' },
                  { id: 'SYSTEMATIC_REVIEW', label: 'Systematic Review' },
                  { id: 'ORIGINAL', label: 'Original Study' },
                  { id: 'META_ANALYSIS', label: 'Meta Analysis' }
                ].map(item => (
                  <button 
                    key={item.id} 
                    onClick={() => setNiche(item.id as any)} 
                    className={cn(
                      "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all", 
                      niche === item.id ? "bg-brand-teal/20 text-brand-teal border-brand-teal/50 shadow-xl shadow-brand-teal/20" : "text-slate-500 bg-white/5 border-white/5 hover:border-brand-teal/30 hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
             </div>

             <div className="flex gap-3 flex-wrap items-center">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-r border-white/10 pr-4">Suggested Keywords</span>
                {(
                  niche === 'CASE_REPORT' ? ['Spontaneous Coronary Artery Dissection in Pregnancy', 'TAVR Migration into LVOT', 'Myocarditis Mimicking Acute STEMI in Athletes', 'Leadless Pacemaker Retrieval Challenges', 'Coronary Vasospasm Post-COVID Vaccination'] :
                  niche === 'SYSTEMATIC_REVIEW' ? ['SGLT2i Outcomes in HFpEF Sub-phenotypes', 'PFO Closure vs Medical Therapy in Cryptogenic Stroke', 'LAAO Devices Comparison of Thrombus Incidence', 'Intravascular Lithotripsy in Heavily Calcified Left Main', 'DOACs in Valvular Atrial Fibrillation Meta-analysis'] :
                  niche === 'ORIGINAL' ? ['AI ECG Integration in Pre-hospital STEMI Diagnosis', 'Wearable AF Detection Accuracy in Post-ablation Patients', 'Renal Denervation Outcomes in Resistant Hypertension', 'Microvascular Angina Functional Assessment via CFR', 'Pulmonary Hypertension in Long-COVID Cohorts'] :
                  ['PCI vs CABG in Left Main Disease Meta-review', 'TAVR vs SAVR Long-term Valve Durability', 'PCSK9 Inhibitors Impact on MACE in Statin-intolerant', 'Bioresorbable Scaffolds Safety Synthesis', 'Finerenone in CKD and Heart Failure Outcomes']
                ).map((kw) => (
                  <button
                    key={kw}
                    onClick={() => setTopic(kw)}
                    className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-brand-teal/5 text-brand-teal border border-brand-teal/20 hover:bg-brand-teal/20 transition-colors whitespace-nowrap"
                  >
                    {kw}
                  </button>
                ))}
             </div>

             <div className="flex gap-4">
                <input 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Primary objective or niche (e.g., TAVI durability...)"
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-slate-100 text-sm outline-none focus:ring-2 focus:ring-brand-teal focus:border-transparent transition-all font-medium placeholder:text-slate-600"
                />
                <button 
                  onClick={handleGenerate} 
                  disabled={loading || !topic} 
                  className="px-12 py-5 bg-brand-teal text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-transform active:scale-95 disabled:opacity-30 disabled:scale-100 shadow-xl shadow-brand-teal/20"
                >
                   {loading ? "SYNT..." : "Generate"}
                </button>
             </div>
          </div>
       </div>
       {ideas.length > 0 && (
          <div className="space-y-6 mt-12">
            {ideas.map((idea, idx) => (
               <motion.div 
                 key={idx}
                 initial={{ opacity: 0, y: 30 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: idx * 0.1 }}
                 onClick={() => setExpandedIdea(expandedIdea === idx ? null : idx)}
                 className="bg-[#151518] border border-white/10 p-8 rounded-[2rem] cursor-pointer hover:border-brand-teal/30 hover:shadow-[0_0_30px_rgba(64,224,208,0.05)] transition-all overflow-hidden"
               >
                 <div className="flex items-start justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="w-8 h-8 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal font-black text-xs border border-brand-teal/20">
                          0{idx + 1}
                        </span>
                        <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest bg-brand-teal/10 px-3 py-1 rounded-full border border-brand-teal/20">
                          {niche.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-white italic tracking-tight">{idea.title}</h3>
                      <p className="text-sm text-slate-400 font-medium leading-relaxed">{idea.objective}</p>
                    </div>
                    <div className="mt-2">
                      <div className={cn("w-10 h-10 rounded-full border border-white/10 flex items-center justify-center transition-transform bg-white/5", expandedIdea === idx && "rotate-180 bg-brand-teal/20 border-brand-teal/30 text-brand-teal")}>
                         <ChevronLeft className="w-5 h-5 -rotate-90" />
                      </div>
                    </div>
                 </div>

                 <AnimatePresence>
                   {expandedIdea === idx && (
                     <motion.div
                       initial={{ height: 0, opacity: 0 }}
                       animate={{ height: "auto", opacity: 1 }}
                       exit={{ height: 0, opacity: 0 }}
                       className="overflow-hidden"
                     >
                       <div className="pt-8 mt-8 border-t border-white/10 space-y-8">
                          
                          {/* Clinical Impact */}
                          <div className="bg-brand-teal/5 border border-brand-teal/20 rounded-2xl p-6 shadow-inner">
                            <h4 className="flex items-center gap-2 text-xs font-black text-brand-teal uppercase tracking-widest mb-3">
                              <TrendingUp className="w-4 h-4" /> Clinical Impact
                            </h4>
                            <p className="text-sm text-slate-300 font-medium leading-relaxed">{idea.clinicalImpact}</p>
                          </div>

                          {/* Study Design */}
                          {idea.design && (
                            <div className="space-y-4">
                               <h4 className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">
                                 <Database className="w-4 h-4" /> Probable Study Design
                               </h4>
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 {[
                                   { label: "Population", val: idea.design.population },
                                   { label: "Intervention", val: idea.design.intervention },
                                   { label: "Comparator", val: idea.design.comparator },
                                   { label: "Primary Outcomes", val: idea.design.outcomes },
                                   { label: "Timeframe", val: idea.design.timeframe },
                                 ].map((dObj, didx) => (
                                    <div key={didx} className="p-5 rounded-2xl bg-white/5 border border-white/5">
                                       <span className="block text-[9px] font-black uppercase text-slate-500 tracking-widest mb-2 border-b border-white/5 pb-2">{dObj.label}</span>
                                       <p className="text-xs text-slate-300 font-medium">{dObj.val}</p>
                                    </div>
                                 ))}
                               </div>
                            </div>
                          )}

                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
               </motion.div>
            ))}
          </div>
       )}
    </div>
  );
}

function EmergencyView({ onBack, isAdmin }: { onBack: () => void, isAdmin?: boolean }) {
  const { incrementUsage } = useUsageLimit();
  const [activeSim, setActiveSim] = useState<ClinicalSimulation | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState<{ vignette: string; option: string; consequence: string; points: number }[]>([]);
  const [points, setPoints] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const startSim = (sim: ClinicalSimulation) => {
    setActiveSim(sim);
    setCurrentNodeId(sim.initialNodeId);
    setHistory([]);
    setPoints(0);
    setTimeLeft(null);
  };

  const getCaseOfTheDay = () => {
    const today = new Date();
    const seed = today.getFullYear() * 1000 + (today.getMonth() + 1) * 100 + today.getDate();
    return MOCK_SIMULATIONS[seed % MOCK_SIMULATIONS.length];
  };

  const caseOfTheDay = getCaseOfTheDay();

  const filteredSims = MOCK_SIMULATIONS.filter(sim => 
    sim.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sim.cluster.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [visualReconstruction, setVisualReconstruction] = useState<string | null>(null);
  const [isReconstructing, setIsReconstructing] = useState(false);

  const handleVisualReconstruction = async (vignette: string, modality: string) => {
    setIsReconstructing(true);
    try {
      const result = await GeminiService.describeClinicalVisual(vignette, modality);
      await incrementUsage();
      setVisualReconstruction(result || "Unable to reconstruct visual findings.");
    } catch (err) {
      console.error(err);
    } finally {
      setIsReconstructing(false);
    }
  };

  const handleOptionSelect = (option: any) => {
    const node = activeSim?.nodes.find(n => n.id === currentNodeId);
    if (!node) return;

    setVisualReconstruction(null); // Reset for next node

    setHistory(prev => [...prev, { 
      vignette: node.vignette, 
      option: option.label, 
      consequence: option.consequence,
      points: option.points
    }]);
    
    setPoints(prev => prev + option.points);
    setCurrentNodeId(option.nextNodeId || null);
  };

  const currentNode = activeSim?.nodes.find(n => n.id === currentNodeId);

  // Simple vital simulator from vignette text
  const vitals = useMemo(() => {
    if (!currentNode) return null;
    const txt = currentNode.vignette;
    const hr = txt.match(/HR\s*(\d+)/i)?.[1] || txt.match(/rate\s*(\d+)/i)?.[1] || "80";
    const bp = txt.match(/BP\s*(\d+\/\d+)/i)?.[1] || txt.match(/(\d+\/\d+)/i)?.[1] || "120/80";
    const spo2 = txt.match(/SpO2\s*(\d+)/i)?.[1] || txt.match(/(\d+)%/i)?.[1] || "98";
    const rr = txt.match(/RR\s*(\d+)/i)?.[1] || "16";
    return { hr, bp, spo2, rr };
  }, [currentNode]);

  if (!activeSim) {
    return (
      <div className="space-y-8 md:space-y-12 pb-20">
         <div className="bg-brand-olive rounded-[2rem] md:rounded-[3rem] p-8 md:p-14 text-white relative overflow-hidden shadow-2xl border border-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 space-y-4 md:space-y-6 max-w-2xl">
               <div className="flex items-center gap-4 md:gap-6">
                  <button onClick={onBack} className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
                     <ChevronLeft className="w-5 md:w-6 h-5 md:h-6" />
                  </button>
                  <div className="flex items-center gap-2 md:gap-3 text-rose-500">
                     <Zap className="w-4 md:w-6 h-4 md:h-6" />
                     <h2 className="text-[10px] md:text-xs font-black uppercase tracking-[0.6em]">Decision Support</h2>
                  </div>
               </div>
               <h3 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase leading-tight">Simulation & <br/> <span className="text-rose-500">Decision Support</span></h3>
               <p className="text-sm md:text-lg text-slate-400 font-medium leading-relaxed">Time-critical scenarios where choices dictate the patient's survival path. Manage consequences in real-time.</p>
            </div>
         </div>

         <div className="flex flex-col md:flex-row gap-4 md:gap-6 mb-8 md:mb-12">
            <div className="flex-1 relative">
               <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
               <input 
                type="text" 
                value={searchQuery}
                placeholder="Search database..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 md:py-5 pl-16 pr-6 text-sm outline-none focus:border-rose-500/50 transition-all text-white font-medium"
                onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
            <select 
              className="bg-card border border-white/10 rounded-2xl p-4 md:p-5 px-8 text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-300 outline-none hover:border-rose-500/50 transition-all cursor-pointer"
              onChange={(e) => {
                const sim = MOCK_SIMULATIONS.find(s => s.id === e.target.value);
                if (sim) startSim(sim);
              }}
            >
               <option value="">Priority Simulation</option>
               {MOCK_SIMULATIONS.map(sim => (
                 <option key={sim.id} value={sim.id} className="bg-brand-bg text-white">{sim.title}</option>
               ))}
            </select>
         </div>

         {searchQuery ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-8">
              {filteredSims.slice(0, 50).map((sim: any) => (
                <div key={sim.id} className="bg-card border border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 hover:border-rose-500 transition-all group flex flex-col justify-between shadow-sm">
                   <div className="space-y-6">
                      <div className="flex justify-between items-start">
                         <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500">
                            <Activity className="w-5 md:w-6 h-5 md:h-6" />
                         </div>
                         <span className="text-[9px] md:text-[10px] font-black italic text-slate-500 uppercase tracking-widest">{sim.cluster} Cluster</span>
                      </div>
                      <div>
                         <h4 className="text-xl md:text-2xl font-black text-brand-light uppercase italic tracking-tighter mb-2">{sim.title}</h4>
                         <p className="text-[10px] md:text-xs text-slate-400 leading-relaxed font-bold">Comprehensive management for acute unstable presentations.</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => startSim(sim)}
                    className="w-full mt-8 md:mt-10 py-4 md:py-5 bg-brand-blue text-white rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] hover:brightness-110 transition-all shadow-xl"
                   >
                      Stabilize & Enter
                   </button>
                </div>
              ))}
           </div>
         ) : (
           <div className="space-y-6">
              <div className="flex items-center gap-4 text-rose-500">
                 <Zap className="w-5 md:w-6 h-5 md:h-6 fill-rose-500/20" />
                 <h3 className="text-lg md:text-xl font-black uppercase tracking-[0.2em] italic">Case of the Day</h3>
              </div>
              <div className="bg-card border-2 border-rose-500/30 rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-12 hover:border-rose-500 transition-all group flex flex-col justify-between shadow-2xl relative overflow-hidden">
                   <div className="absolute -top-12 -right-12 p-8 opacity-5">
                      <Activity className="w-64 md:w-96 h-64 md:h-96 text-rose-500" />
                   </div>
                   <div className="space-y-6 md:space-y-8 relative z-10">
                      <div className="flex justify-between items-start">
                         <div className="p-3 md:p-4 rounded-xl md:rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500">
                            <Activity className="w-6 md:w-8 h-6 md:h-8" />
                         </div>
                         <span className="text-[10px] md:text-xs font-black italic text-rose-500 uppercase tracking-[0.3em]">{caseOfTheDay.cluster} Cluster</span>
                      </div>
                      <div>
                         <h4 className="text-2xl md:text-5xl font-black text-white uppercase italic tracking-tighter mb-4 max-w-2xl">{caseOfTheDay.title}</h4>
                         <p className="text-sm md:text-xl text-slate-300 leading-relaxed font-serif max-w-3xl border-l-[3px] md:border-l-4 border-rose-500/50 pl-4 md:pl-6 italic">"{caseOfTheDay.nodes[0].vignette}"</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => startSim(caseOfTheDay)}
                    className="w-full md:w-auto px-10 md:px-12 mt-10 md:mt-12 py-5 md:py-6 bg-rose-500 text-white rounded-xl md:rounded-2xl text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] hover:brightness-110 transition-all shadow-xl shadow-rose-500/20"
                   >
                      Enter Simulation
                   </button>
              </div>
           </div>
         )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      <div className="flex justify-between items-center bg-card p-6 rounded-[2rem] border border-white/10 shadow-sm">
         <div className="flex items-center gap-4">
            <button onClick={() => { setActiveSim(null); setPoints(0); }} className="p-2.5 rounded-xl bg-white/5 text-slate-400 hover:text-rose-500 transition-colors">
               <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <div className="flex flex-col">
               <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest animate-pulse">Live ER Simulation</span>
               <h4 className="text-sm font-black uppercase tracking-widest text-slate-200">{activeSim.title}</h4>
            </div>
         </div>
         <div className="flex items-center gap-6">
            {vitals && (
              <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-black rounded-xl border border-white/5">
                 <div className="flex flex-col items-center">
                    <span className="text-[8px] font-black text-slate-500 uppercase">HR</span>
                    <span className={cn("text-xs font-mono font-black", parseInt(vitals.hr) > 100 || parseInt(vitals.hr) < 50 ? "text-rose-500" : "text-emerald-500")}>{vitals.hr}</span>
                 </div>
                 <div className="w-px h-6 bg-white/5" />
                 <div className="flex flex-col items-center">
                    <span className="text-[8px] font-black text-slate-500 uppercase">BP</span>
                    <span className="text-xs font-mono font-black text-emerald-500">{vitals.bp}</span>
                 </div>
              </div>
            )}
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Stability Score</span>
               <span className={cn("text-xl font-black italic", points >= 0 ? "text-emerald-500" : "text-rose-500")}>{points}</span>
            </div>
         </div>
      </div>

      <div className="bg-rose-500/10 border border-rose-500/20 rounded-[2rem] p-6 shadow-sm flex flex-col md:flex-row gap-4 items-start md:items-center">
        <AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
        <div className="space-y-1">
           <h4 className="text-xs font-black uppercase tracking-widest text-white">Emergency Protocol Direction</h4>
           <p className="text-xs font-medium text-slate-400 leading-relaxed">
              Read the vignette carefully, assess the vitals, review any provided ECG, and perform the standard protocol as per best practice. 
              Each step is assessed by the adaptive intelligence system, and your performance is ranked accordingly. 
              <span className="text-rose-400 font-bold ml-1">Remember: Incorrect sequences (e.g., administering Atropine for Asystole rather than initiating chest compressions) will severely diminish the patient's stability factor and cause simulation failure.</span>
           </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
             <div className="bg-card border border-white/10 rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden h-full min-h-[600px] flex flex-col">
                {currentNode ? (
                  <motion.div key={currentNode.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-12 flex-1 flex flex-col">
                     <div className="relative">
                        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
                        <h2 className="text-3xl font-normal text-slate-100 leading-tight italic font-serif">"{currentNode.vignette}"</h2>
                     </div>
                     
                     <div className="flex-1 flex flex-col justify-center gap-8">
                        {((currentNode as any).image) && (
                          <div className="space-y-4">
                             <div className="rounded-[2rem] overflow-hidden border border-white/10 shadow-xl bg-black/40 p-2">
                                <ReliableImage src={(currentNode as any).image} alt="Node Modality" className="w-full h-[300px] object-cover border-b-2 border-brand-teal/20" fallbackQuery="Clinical Modality" />
                             </div>
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 gap-4">
                           {currentNode.options?.map((opt, i) => (
                             <button 
                               key={i} 
                               onClick={() => handleOptionSelect(opt)}
                               className="w-full text-left p-6 rounded-2xl border border-white/5 bg-white/5 text-xs font-black uppercase tracking-widest transition-all hover:bg-rose-500/10 hover:border-rose-500/30 group flex items-center justify-between text-slate-400 hover:text-slate-200"
                             >
                                <span className="flex-1">{opt.label}</span>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <span className="text-[8px] text-rose-500/50">DRIVE DECISION</span>
                                   <ArrowRight className="w-4 h-4 text-rose-500" />
                                </div>
                             </button>
                           ))}
                        </div>
                     </div>
                  </motion.div>
                ) : (
                  <div className="text-center py-20 space-y-8 h-full flex flex-col items-center justify-center">
                     <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                     </div>
                     <div className="space-y-4">
                        <h2 className="text-4xl font-black italic tracking-tighter uppercase text-slate-100">Patient Stabilized</h2>
                        <p className="text-sm text-slate-500 uppercase tracking-widest font-black">Simulation Complete // Stability Factor: {points}</p>
                     </div>
                     <button 
                      onClick={() => { setActiveSim(null); setPoints(0); }}
                      className="px-12 py-5 bg-brand-blue text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] hover:brightness-110 transition-all shadow-xl"
                     >
                        Exit Simulation Room
                     </button>
                  </div>
                )}
             </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
             <div className="bg-black border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                   <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-rose-500 animate-pulse" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Telemetry</span>
                   </div>
                   <div className="flex gap-1">
                      {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-rose-500 animate-ping" style={{ animationDelay: `${i*200}ms` }} />)}
                   </div>
                </div>
                
                {vitals ? (
                  <div className="space-y-8">
                     <div className="space-y-1">
                        <div className="flex justify-between text-[8px] font-black text-slate-600 uppercase">
                           <span>Heart Rate</span>
                           <span className="text-rose-500">BPM</span>
                        </div>
                        <div className="text-5xl font-black font-mono text-emerald-400 tabular-nums">
                           {vitals.hr}
                        </div>
                        <div className="h-6 w-full opacity-20 overflow-hidden relative">
                           <svg className="absolute inset-0 w-full h-full text-emerald-500" viewBox="0 0 100 20">
                              <path d="M0 10 L10 10 L15 0 L25 20 L30 10 L100 10" fill="none" stroke="currentColor" strokeWidth="1" className="animate-[dash_2s_linear_infinite]" />
                           </svg>
                        </div>
                     </div>

                     <div className="space-y-1">
                        <div className="flex justify-between text-[8px] font-black text-slate-600 uppercase">
                           <span>Blood Pressure</span>
                           <span className="text-brand-teal">mmHg</span>
                        </div>
                        <div className="text-4xl font-black font-mono text-brand-teal tabular-nums">
                           {vitals.bp}
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                           <span className="text-[8px] font-black text-slate-600 uppercase block">SpO2</span>
                           <div className="text-2xl font-black font-mono text-emerald-500">{vitals.spo2}%</div>
                        </div>
                        <div className="space-y-1">
                           <span className="text-[8px] font-black text-slate-600 uppercase block">Resp Rate</span>
                           <div className="text-2xl font-black font-mono text-slate-300">{vitals.rr}</div>
                        </div>
                     </div>
                  </div>
                ) : (
                  <div className="py-20 flex flex-col items-center justify-center text-slate-700">
                     <ShieldAlert className="w-10 h-10 mb-4 opacity-20" />
                     <span className="text-[8px] font-black uppercase tracking-widest">No Active Telemetry</span>
                  </div>
                )}
             </div>

             {history.length > 0 && (
               <div className="bg-card border border-white/10 rounded-3xl p-6 max-h-[400px] overflow-y-auto custom-scrollbar">
                  <h5 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Intervention Log</h5>
                  <div className="space-y-4">
                     {history.slice().reverse().map((h, i) => (
                       <div key={i} className="text-[10px] border-l-2 border-white/5 pl-4 py-2 space-y-1">
                          <div className="flex justify-between text-slate-500">
                             <span className="font-bold">[{h.option}]</span>
                             <span className={cn(h.points > 0 ? "text-emerald-500" : "text-rose-500")}>{h.points > 0 ? `+${h.points}` : h.points}</span>
                          </div>
                          <p className="text-slate-300 italic">"{h.consequence}"</p>
                       </div>
                     ))}
                  </div>
               </div>
             )}
          </div>
       </div>
    </div>
  );
}

function TOACSView({ onBack, isAdmin }: { onBack: () => void, isAdmin?: boolean }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [communityScenarios, setCommunityScenarios] = useState<any[]>([]);
  const [userFindings, setUserFindings] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    RepositoryService.getCommunityCases().then((cases) => {
      // Filter out cases that belong to specific sub-stations to avoid cluttering the main menu.
      const filteredDocs = cases.filter((d: any) => {
        const cat = (d.category || '').toUpperCase();
        const title = (d.name || '').toUpperCase();
        
        const excludedCategories = [
          'WAVEFORM', 'ECG', 'ECHO', 'CT', 'MRI', 'EP', 'MPI', 'CATH', 
          'CARDIAC_TOACS', 'EMERGENCY', 'RESPIRATORY', 'ACLS', 'BLS'
        ];
        
        if (excludedCategories.includes(cat)) return false;
        if (title.includes('JVP')) return false;
        if (title.includes('WAVEFORM')) return false;
        
        return true;
      });
      setCommunityScenarios(filteredDocs);
    }).catch((error) => {
      console.error("Community cases fetch error:", error);
    });
  }, []);

  const allScenarios = [...TOACS_SCENARIOS, ...communityScenarios.map((s:any) => ({ id: s.id, title: s.name, instructions: s.vignette, mediaType: 'text', mediaUrl: s.imageUrls?.[0] || s.imageUrl, mediaDescription: s.diagnosis, keyPoints: s.keyPoints }))];
  const currentScenario = allScenarios[selectedIdx];

  // For plain 'text' or legacy scenarios that don't have their own complex layout, we use the standard TOACS layout.
  // Full-page stations like WaveformStation, InteractiveMannequin, BlsAclsStation will render themselves entirely and take full width.
  const isFullPageStation = ['waveform_station', 'interactive_mannequin', 'respiratory_mannequin', 'bls_acls_station', 'cardiac_toacs_images'].includes(currentScenario?.mediaType);

  const [timerStarted, setTimerStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    let interval: any;
    if (!isFullPageStation && timerStarted && timeLeft > 0) interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timerStarted, timeLeft, isFullPageStation]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="pb-20">
      {/* Top Header for TOACS Categories */}
      <div className="flex justify-between items-center border-b border-white/5 pb-8 mb-8 relative z-20">
         <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 rounded-xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5 relative z-20">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-widest italic relative z-20">Practical Station Menu</h2>
         </div>
         <select 
          value={selectedIdx}
          className="bg-white/5 border border-white/10 text-[10px] font-black uppercase text-brand-teal p-3 px-5 rounded-xl outline-none hover:border-brand-teal transition-colors relative z-20 cursor-pointer w-64 md:w-80 max-w-full text-ellipsis shadow-sm shadow-brand-teal/5" 
          onChange={(e) => {
            setSelectedIdx(Number(e.target.value));
            setTimerStarted(false);
            setTimeLeft(300);
          }}
         >
            {allScenarios.map((s, i) => <option key={s.id} value={i} className="bg-brand-bg text-white">{s.title}</option>)}
         </select>
      </div>

      <div className="mb-10 space-y-4 relative z-10">
         <h3 className="text-3xl font-black text-slate-100 italic tracking-tighter uppercase">{currentScenario.title}</h3>
         <p className="text-lg text-slate-400 font-normal leading-relaxed italic border-l-4 border-brand-teal pl-6 font-serif max-w-4xl">"{currentScenario.instructions}"</p>
      </div>

      <div className={cn("grid grid-cols-1 gap-12", currentScenario.mediaType === 'cardiac_toacs_images' ? "lg:grid-cols-[1fr_400px]" : "lg:grid-cols-1")}>
        <div className="space-y-10">
          {isFullPageStation ? (
            <div className="w-full">
               {currentScenario.mediaType === 'interactive_mannequin' && <InteractiveMannequin key={currentScenario.id} isAdmin={isAdmin} />}
               {currentScenario.mediaType === 'respiratory_mannequin' && <RespiratoryMannequin key={currentScenario.id} isAdmin={isAdmin} />}
               {currentScenario.mediaType === 'waveform_station' && <WaveformStation key={currentScenario.id} isAdmin={isAdmin} />}
               {currentScenario.mediaType === 'bls_acls_station' && <BlsAclsStation key={currentScenario.id} isAdmin={isAdmin} />}
               {currentScenario.mediaType === 'cardiac_toacs_images' && <ScenarioLabView key={currentScenario.id} onBack={onBack} isAdmin={!!isAdmin} fixedSection="CARDIAC_TOACS" />}
            </div>
          ) : (
             <div className="bg-card border border-white/10 p-5 sm:p-10 rounded-2xl sm:rounded-[3rem] space-y-6 sm:space-y-10 relative overflow-hidden shadow-sm">
                <div className="absolute top-0 right-0 p-8 opacity-[0.05] pointer-events-none">
                   <Stethoscope className="w-32 h-32 text-brand-teal" />
                </div>
                
                <div className="space-y-10 relative z-10">
                   
                   {/* Legacy Media Support */}
                   {currentScenario.mediaType === 'text' ? (
                      <div className="p-8 bg-brand-teal/5 border border-brand-teal/20 rounded-[2.5rem] space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                          <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-[0.2em]">Imaging/Clinical Modality Description</h4>
                        </div>
                        <p className="text-sm font-medium text-slate-300 leading-relaxed italic">
                          {currentScenario.mediaDescription}
                        </p>
                      </div>
                   ) : currentScenario.mediaUrl && (
                      <div className="rounded-[2.5rem] overflow-hidden border border-white/5 bg-black">
                        {currentScenario.mediaType === 'audio' ? (
                           <div className="p-8 flex flex-col items-center justify-center gap-4 bg-white/5">
                             <div className="w-16 h-16 rounded-full bg-brand-teal/20 flex flex-col items-center justify-center mb-4 border border-brand-teal/30">
                                <Stethoscope className="w-8 h-8 text-brand-teal" />
                             </div>
                             <div className="w-full flex justify-center"> {/* @ts-ignore */ }
    <ReactPlayer url={currentScenario.mediaUrl} width="100%" height="50px" controls={true} config={{file: {attributes: {controlsList: "nodownload"}}}} /></div>
                             <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2 hover:text-brand-light transition-colors">Auscultation Simulation</p>
                           </div>
                        ) : currentScenario.mediaType === 'video' ? (
                           <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative"> {/* @ts-ignore */ }
    <ReactPlayer url={currentScenario.mediaUrl} width="100%" height="100%" controls={true} style={{position: "absolute", top: 0, left: 0}} /></div>
                        ) : (
                           <img 
                              src={getProxyUrl(getRobustImageUrl(currentScenario.mediaUrl))} 
                              alt="Scenario Modality" 
                              className="w-full h-auto object-cover max-h-[400px] rounded-2xl" 
                              referrerPolicy="no-referrer"
                            />
                        )}
                      </div>
                   )}

                   <div className="p-10 bg-white/5 border border-white/5 rounded-[2.5rem] flex flex-col md:flex-row justify-between items-center gap-8 shadow-inner">
                      <div className="space-y-2 text-center md:text-left">
                         <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.4em]">Protocol Clock</span>
                         <div className={cn("text-5xl font-mono font-black", timeLeft < 60 ? "text-rose-600" : "text-brand-teal")}>{formatTime(timeLeft)}</div>
                      </div>
                      <button 
                        onClick={() => setTimerStarted(!timerStarted)} 
                        className={cn(
                          "px-12 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] transition-all shadow-xl", 
                          timerStarted ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-rose-900/20" : "bg-brand-blue text-white shadow-brand-blue/20"
                        )}
                      >
                        {timerStarted ? "PAUSE STATION" : "COMMENCE PROTOCOL"}
                      </button>
                   </div>
                </div>
             </div>
          )}
        </div>


        {currentScenario.mediaType === 'cardiac_toacs_images' && (
           <div className="bg-card border border-white/10 p-6 sm:p-12 rounded-3xl sm:rounded-[3.5rem] space-y-6 sm:space-y-12 shadow-sm h-fit sticky top-8">
             {showKey && (
               <div className="animate-in fade-in slide-in-from-top-4 duration-500 space-y-12">
                 <div className="flex items-center gap-4 border-b border-white/5 pb-8 pt-4">
                    <CheckCircle2 className="w-5 h-5 text-brand-teal" />
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em]">Examiner Rubric</h3>
                 </div>
                 <div className="space-y-10">
                    {currentScenario?.keyPoints?.map((point: string, i: number) => (
                      <div key={i} className="flex gap-8 group">
                         <span className="text-2xl font-mono text-white/10 group-hover:text-brand-teal transition-colors font-bold">0{i+1}</span>
                         <p className="text-base text-slate-400 group-hover:text-slate-100 transition-colors leading-relaxed font-normal uppercase tracking-tight font-serif italic group-hover:font-bold transition-all">"{point}"</p>
                      </div>
                    ))}
                 </div>
               </div>
             )}
             <div className="pt-10 border-t border-white/5">
              </div>
           </div>
        )}
    </div>
  </div>
);
}
