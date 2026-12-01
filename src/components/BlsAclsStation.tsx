import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Activity, Zap, Wind, Syringe, HeartPulse, AlertCircle, Phone, Timer, Upload, Save, Brain, X, Plus, CheckCircle2, Trash2, Edit3, ShieldAlert, Eye, ShieldCheck, ChevronLeft } from 'lucide-react';
import { CropTool } from './CropTool';
import { cn, getProxyUrl, getRobustImageUrl, uploadDataUrlToServer } from '../lib/utils';
import { AnimatedWaveform } from './AnimatedWaveform';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, updateDoc, query, where, serverTimestamp, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType, isQuotaExceeded } from '../lib/firestoreErrorHandler';
import { RepositoryService } from '../services/repositoryService';
import { useUsageLimit } from '../hooks/useUsageLimit';

type BlsZone = 'airway' | 'compressions' | 'defib' | 'access' | 'pulse';

type ProtocolPhase = 'SCENE' | 'CPR' | 'RHYTHM_CHECK' | 'POST_RESUS' | 'TREATMENT';
type Rhythm = 'flatline' | 'asystole' | 'vf' | 'rosc' | 'afib' | 'vt' | 'bradycardia' | 'svt';

interface Scenario {
  id: string;
  name: string;
  vignette: string;
  initialRhythm: Rhythm;
  initialVitals: { hr: number, bp: string, spo2: number };
  scheme: string[];
  keyPoints?: string[];
  imageUrl?: string;
  callHelpAudio?: string;
  isCommunity?: boolean;
  visitorId?: string;
  key?: string;
}

let resusCasesCache: any[] | null = null;

const EMERGENCY_SCENARIOS: Scenario[] = [];

const mapRawKeyPointsToActions = (kps: string[]): string[] => {
  if (!kps || kps.length === 0) return ['shock', 'give_epi'];
  return kps.map(kp => {
    const norm = kp.toLowerCase();
    if (norm.includes("shock") || norm.includes("defib") || norm.includes("cardioversion") || norm.includes("sync")) return "shock";
    if (norm.includes("epi") || norm.includes("epinephrine") || norm.includes("adrenaline")) return "give_epi";
    if (norm.includes("amiodarone") || norm.includes("amio")) return "give_amiodarone";
    if (norm.includes("atropine")) return "give_atropine";
    if (norm.includes("adenosine")) return "give_adenosine";
    if (norm.includes("cpr") || norm.includes("compression")) return "start_cpr";
    if (norm.includes("help") || norm.includes("code blue")) return "call_help";
    if (norm.includes("iv") || norm.includes("io") || norm.includes("access")) return "establish_iv";
    if (norm.includes("airway") || norm.includes("intubat")) return "intubate";
    if (norm.includes("sedat") || norm.includes("propofol") || norm.includes("midazolam")) return "give_sedative";
    if (norm.includes("pacing") || norm.includes("pacemaker")) return "pacing";
    if (norm.includes("assess") || norm.includes("pulse") || norm.includes("breathing")) return "assess_pulse";
    return "";
  }).filter(Boolean);
};

export function BlsAclsStation({ isAdmin: propIsAdmin }: { isAdmin?: boolean }) {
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

  const [activeZone, setActiveZone] = useState<BlsZone | null>(null);
  const [crashCartTab, setCrashCartTab] = useState<'drugs' | 'airway' | 'sedation' | 'circ' | 'pacing'>('drugs');
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [communityScenarios, setCommunityScenarios] = useState<Scenario[]>(resusCasesCache || []);
  
  // Simulation State
  const [hasStarted, setHasStarted] = useState(false);
  const [phase, setPhase] = useState<ProtocolPhase>('SCENE');
  const [rhythm, setRhythm] = useState<Rhythm>('flatline');
  const [vitals, setVitals] = useState({ hr: 0, bp: '0/0', spo2: 0 });
  const [selectedJoules, setSelectedJoules] = useState(200);
  const [aiCommand, setAiCommand] = useState("Awaiting scenario start...");
  
  // Actions State
  const [helpCalled, setHelpCalled] = useState(false);
  const [pulseChecked, setPulseChecked] = useState(false);
  const [compressionsActive, setCompressionsActive] = useState(false);
  const [cprTimeLeft, setCprTimeLeft] = useState(120);
  const [cycleCount, setCycleCount] = useState(0);
  const [shockDelivered, setShockDelivered] = useState(false);
  const [accessEstablished, setAccessEstablished] = useState(false);
  const [epinephrineGiven, setEpinephrineGiven] = useState(0);
  const [amiodaroneGiven, setAmiodaroneGiven] = useState(0);
  const [logs, setLogs] = useState<{time: string, msg: string, type?: string}[]>([]);
  const [performedActions, setPerformedActions] = useState<Set<string>>(new Set());
  const [showKey, setShowKey] = useState(false);
  const [isAiAssessing, setIsAiAssessing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [zoomEcg, setZoomEcg] = useState(false);

  // Case Creation State
  const [isAddingCase, setIsAddingCase] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCases, setLoadingCases] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newCase, setNewCase] = useState({
    name: '',
    vignette: '',
    rhythm: 'vf' as Rhythm,
    imageUrl: '',
    callHelpAudio: '',
    hr: 160,
    bp: '80/40',
    keyPoints: ['', '', '', ''],
    key: ''
  });

  const addLog = (msg: string, type: string = 'info') => {
    const timeStr = new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
    setLogs(prev => [{ time: timeStr, msg, type }, ...prev]);
  };

  useEffect(() => {
    if (isQuotaExceeded()) {
      if (resusCasesCache) setCommunityScenarios(resusCasesCache);
      setLoadingCases(false);
      return;
    }
    setLoadingCases(true);
    RepositoryService.getCommunityCases('EMERGENCY').then((cases) => {
      const formatted = cases.map(data => ({
        id: data.id,
        name: data.name || `Resus Case: ${data.id.slice(0, 5)}`,
        vignette: data.vignette,
        initialRhythm: data.initialRhythm || 'vf',
        initialVitals: data.initialVitals || { hr: 160, bp: '80/40', spo2: 90 },
        scheme: data.scheme || mapRawKeyPointsToActions(data.keyPoints || []),
        keyPoints: data.keyPoints || [],
        imageUrl: data.imageUrls?.[0] || data.imageUrl,
        callHelpAudio: data.callHelpAudio || '',
        isCommunity: true,
        visitorId: data.visitorId,
        key: data.key || ''
      } as Scenario));

      resusCasesCache = formatted;
      setCommunityScenarios(formatted);
      setLoadingCases(false);
    }).catch((error) => {
      console.error("Resus cases sync error:", error);
      setLoadingCases(false);
    });
  }, [refreshTrigger]);

  const allScenarios = [...EMERGENCY_SCENARIOS, ...communityScenarios];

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

  const handleCreateCase = async () => {
    if (!newCase.name || !newCase.vignette) {
      alert("Please fill all fields.");
      return;
    }

    setLoading(true);
    try {
      let finalUrl = newCase.imageUrl;
      if (finalUrl && finalUrl.startsWith('data:')) {
        const img = new Image();
        img.src = finalUrl;
        await new Promise((resolve) => (img.onload = resolve));
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * (MAX_WIDTH / img.width);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        finalUrl = await uploadDataUrlToServer(compressedDataUrl, `acls_${Date.now()}_img.jpg`);
      }

      const caseData: any = {
        category: 'EMERGENCY',
        name: newCase.name,
        vignette: newCase.vignette,
        diagnosis: newCase.keyPoints.filter(k => k.trim()).join('\n'),
        initialRhythm: newCase.rhythm,
        initialVitals: { hr: newCase.hr, bp: newCase.bp, spo2: 90 },
        callHelpAudio: newCase.callHelpAudio || '',
        keyPoints: newCase.keyPoints.filter(k => k.trim()),
        key: newCase.key,
        visitorId: auth.currentUser?.uid || 'anonymous',
        source: 'BlsAclsStation'
      };

      if (finalUrl) {
        caseData.imageUrls = [finalUrl];
      }

      await RepositoryService.saveOrUpdateCaseDirect(editingCaseId, caseData);

      setIsAddingCase(false);
      setEditingCaseId(null);
      setNewCase({ name: '', vignette: '', rhythm: 'vf', imageUrl: '', callHelpAudio: '', hr: 160, bp: '80/40', keyPoints: ['', '', '', ''], key: '' });
      RepositoryService.clearCommunityCasesCache();
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Failed to publish case");
    } finally {
      setLoading(false);
    }
  };

  const startScenario = (scen?: Scenario) => {
    const s = scen || communityScenarios[0];
    if (!s) return;
    setCurrentScenario(s);
    setHasStarted(true);
    setPhase('SCENE');
    setRhythm(s.initialRhythm);
    setVitals(s.initialVitals);
    setAiFeedback(null);
    setShowKey(false);
    setAiCommand("Assess the patient and decide on the immediate intervention.");
    addLog("Scenario started. Patient assessment required.", 'alert');
    setPerformedActions(new Set());
    
    // Reset state for new scenario
    setHelpCalled(false);
    setPulseChecked(false);
    setCompressionsActive(false);
    setCprTimeLeft(120);
    setCycleCount(0);
    setShockDelivered(false);
    setAccessEstablished(false);
    setEpinephrineGiven(0);
    setAmiodaroneGiven(0);
    setLogs([]);
  };

  useEffect(() => {
     if (!hasStarted || !currentScenario) return;
     
     // Specific instructions for AFib shock case
     if (currentScenario.id === 'afib-shock' && phase === 'SCENE') {
       setAiCommand("Patient is unstable (BP 82/40). Synchronized cardioversion is needed. Select Joules and Clear!");
     }
  }, [hasStarted, currentScenario, phase]);

  useEffect(() => {
    if (!hasStarted) return;
    
    // Simple AI Command logic
    if (phase === 'SCENE') {
      if (!helpCalled) setAiCommand("Initial Assessment: Check responsiveness and call for help.");
      else if (!pulseChecked) setAiCommand("Assess carotid pulse for 10s. Do not delay.");
      else setAiCommand("Pulse absent. Initiate High-Quality CPR.");
    } else if (phase === 'CPR') {
      setAiCommand(`Perform CPR: Cycle ${cycleCount + 1}. Compress 2 inches at 100-120bpm.`);
    } else if (phase === 'RHYTHM_CHECK') {
       if (rhythm === 'vf') setAiCommand("SHOCKABLE RHYTHM: Clear patient and deliver DCC.");
       else if (rhythm === 'asystole') setAiCommand("NON-SHOCKABLE: Resume CPR immediately. Give Epi.");
       else if (rhythm === 'rosc') setAiCommand("ROSC ACHIEVED. Begin post-resuscitation bundle.");
    }
  }, [phase, helpCalled, pulseChecked, rhythm, cycleCount, hasStarted, currentScenario]);

  useEffect(() => {
    let interval: any;
    if (compressionsActive && phase === 'CPR' && cprTimeLeft > 0) {
      interval = setInterval(() => {
        setCprTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (compressionsActive && cprTimeLeft === 0 && phase === 'CPR') {
      setCompressionsActive(false);
      setPhase('RHYTHM_CHECK');
      let nextRhythm: Rhythm = 'asystole';
      if (cycleCount === 0) {
        nextRhythm = 'asystole';
        setVitals({ hr: 0, bp: '0/0', spo2: 0 });
        addLog("2 minutes of CPR completed. Assess rhythm.");
      } else if (cycleCount === 1) {
        nextRhythm = 'vf';
        setVitals({ hr: 0, bp: '0/0', spo2: 0 });
        addLog("2 minutes of CPR completed. Rhythm has changed. Assess rhythm.");
      } else if (cycleCount === 2) {
        if (shockDelivered) {
           nextRhythm = 'rosc';
           setVitals({ hr: 82, bp: '110/70', spo2: 96 });
           addLog("2 minutes of CPR completed. Patient shows signs of life.");
        } else {
           nextRhythm = 'asystole';
           setVitals({ hr: 0, bp: '0/0', spo2: 0 });
           addLog("2 minutes of CPR completed. Assess rhythm.");
        }
      } else {
        nextRhythm = 'rosc';
        setVitals({ hr: 82, bp: '110/70', spo2: 98 });
        addLog("ROSC achieved.");
      }
      setRhythm(nextRhythm);
      setCycleCount(c => c + 1);
    }
    
    return () => clearInterval(interval);
  }, [compressionsActive, cprTimeLeft, phase, cycleCount, shockDelivered]);

  const trackAction = (actionRef: string) => {
    setPerformedActions(prev => {
      const next = new Set(prev);
      next.add(actionRef);
      return next;
    });
  };

  const deleteCase = async (id: string) => {
    try {
      await RepositoryService.deleteCaseDirect(id);
      const newCases = communityScenarios.filter(s => s.id !== id);
      setCommunityScenarios(newCases);
      resusCasesCache = newCases;
      RepositoryService.clearCommunityCasesCache();
    } catch (e) {
      console.error(e);
      alert("Failed to delete case.");
    }
  };

  const handleAiAssessment = async () => {
    if (!currentScenario || logs.length === 0) return;
    setIsAiAssessing(true);
    try {
      const { generateAIAssessment } = await import('../services/geminiService');
      const assessment = await generateAIAssessment(
        currentScenario.name,
        currentScenario.vignette,
        JSON.stringify(logs.slice(0, 40)), // More logs
        Array.from(performedActions).join(', '),
        `Scheme: ${currentScenario.scheme.join(', ')}. Key Points: ${currentScenario.keyPoints?.join(', ') || ''}. Vignette Master Answer Key & Instructions: ${currentScenario.key || ''}`
      );
      
      await incrementUsage();

      setAiFeedback(assessment);
      setShowKey(true); // Automatically show key on evaluation
      addLog("AI Audit completed. Reviewing against instructor scheme...", 'success');
    } catch (err) {
      console.error(err);
      setAiFeedback("Evaluation link failed. Please review your performance logging manually.");
    } finally {
      setIsAiAssessing(false);
    }
  };

  const handleAction = (action: string) => {
    if (!hasStarted || aiFeedback) return;
    trackAction(action);
    
    switch (action) {
      case 'assess':
        if (phase === 'SCENE') {
          addLog("Patient is completely unresponsive. No chest rise or response to painful stimuli.");
          setAiCommand("Unresponsive visitor confirmed. Call for help and request Crash Cart/AED.");
        }
        break;
      case 'call_help':
        // Custom voiceover if available, otherwise fallback to synthesis
        if (currentScenario?.callHelpAudio && currentScenario.callHelpAudio.trim() !== '') {
           const audio = new Audio(currentScenario.callHelpAudio);
           audio.play().catch(e => console.error("Audio playback error:", e));
        } else if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance("Code Blue activated. Emergency team and Crash Cart requested.");
          utterance.lang = 'en-US';
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          utterance.volume = 1.0;
          window.speechSynthesis.speak(utterance);
        }

        if (!helpCalled) {
          setHelpCalled(true);
          addLog("Code Blue activated. Emergency team and Crash Cart requested.", 'success');
          setAiCommand("Team notified. Now assess pulse and breathing (max 10s).");
          setActiveZone(null); // No specific zone for help
        }
        break;
      case 'check_pulse':
        setActiveZone('pulse');
        if (!helpCalled && currentScenario?.id === 'sudden-arrest') {
           addLog("CRITICAL ERROR: You must call for help BEFORE checking the pulse!", 'alert');
           setAiCommand("Help hasn't been called. High-risk delay in care.");
        }
        if (!pulseChecked) {
          setPulseChecked(true);
          addLog("Checking carotid pulse and breathing for 10 seconds...");
          setTimeout(() => {
            if (currentScenario?.id === 'sudden-arrest') {
              addLog("No pulse felt. Patient in Cardiac Arrest.", 'alert');
              setRhythm('asystole');
              setAiCommand("Cardiac Arrest confirmed. Initiate High-Quality CPR now.");
            }
          }, 1500);
        }
        break;
      case 'start_cpr':
        setActiveZone('compressions');
        if (!pulseChecked) {
           addLog("FAILURE: Pulse check MUST be performed before starting compressions.", 'alert');
           return;
        }
        if (phase === 'SCENE' || phase === 'RHYTHM_CHECK') {
          setPhase('CPR');
          setCprTimeLeft(120);
          setCompressionsActive(true);
          addLog(`High-quality compressions initiated (Cycle ${cycleCount + 1}).`);
          setAiCommand("CPR Active. Provide breaths at 30:2 ratio.");
        }
        break;
      case 'rescue_breaths':
        setActiveZone('airway');
        if (phase === 'CPR' || phase === 'SCENE') {
          addLog("Ambu-bag ventilation provided. 100% Oxygen connected.", 'success');
        }
        break;
      case 'intubate':
      case 'secure_airway':
        setActiveZone('airway');
        addLog("Advanced Airway successfully secured.", 'success');
        setAiCommand("Airway secured. Continue compressions.");
        break;
      case 'establish_iv':
        setActiveZone('access');
        if (!accessEstablished) {
           setAccessEstablished(true);
           addLog("Peripheral IV access established.", 'success');
        }
        break;
      case 'give_epi':
        if (!accessEstablished) {
           addLog("Cannot push med: Establish IV/IO access first.", 'warning');
           return;
        }
        setEpinephrineGiven(e => e + 1);
        addLog("Administered Epinephrine 1mg IV push. Flushed with 20mL NS.", 'success');
        break;
      case 'give_atropine':
        if (!accessEstablished) {
           addLog("Cannot push med: Establish IV/IO access first.", 'warning');
           return;
        }
        if (currentScenario?.id === 'post-mi-brady' && rhythm === 'bradycardia') {
           addLog("Administered Atropine 1mg for symptomatic bradycardia.", 'success');
           setVitals({ hr: 65, bp: '110/70', spo2: 98 });
           setRhythm('rosc');
           addLog("Heart rate improved. Patient feeling better.", 'success');
        } else {
           addLog("Atropine administered. No significant change in rhythm.", 'warning');
        }
        break;
      case 'give_amiodarone':
         if (!accessEstablished) {
           addLog("ERROR: Med administration requires IV/IO access.", 'warning');
           return;
        }
        if (rhythm === 'vf' || rhythm === 'vt' || rhythm === 'afib') {
           setAmiodaroneGiven(1);
           addLog("Administered Amiodarone 300mg IV push.", 'success');
           if (currentScenario?.id === 'afib-shock' && rhythm === 'afib') {
             addLog("Amiodarone given. Monitoring for rhythm conversion...", 'info');
             setTimeout(() => {
               setRhythm('rosc');
               setVitals({ hr: 85, bp: '115/75', spo2: 98 });
               addLog("Converted to Sinus Rhythm via chemical cardioversion.", 'success');
             }, 3000);
           }
        } else {
           addLog("Amiodarone is not indicated for this rhythm.", 'warning');
        }
        break;
      case 'give_adenosine':
        if (!accessEstablished) {
          addLog("ERROR: Med administration requires IV/IO access.", 'warning');
          return;
        }
        if (rhythm === 'svt' || rhythm === 'afib') {
          addLog("Administered Adenosine 6mg IV RAPID PUSH followed by 20mL NS flush.", 'success');
          // Chemical cardioversion logic
          if (rhythm === 'svt') {
            addLog("SVT detected. Attempting to restart the SA node...", 'info');
            setTimeout(() => {
              setRhythm('rosc');
              setVitals({ hr: 75, bp: '110/70', spo2: 98 });
              addLog("Successful conversion to Sinus Rhythm.", 'success');
            }, 2500);
          } else {
             addLog("Adenosine administered. No persistent effect on this rhythm.", 'warning');
          }
        } else {
          addLog("Adenosine is not indicated for this rhythm.", 'warning');
        }
        break;
      case 'give_verapamil':
        if (!accessEstablished) {
          addLog("ERROR: Med administration requires IV/IO access.", 'warning');
          return;
        }
        if (rhythm === 'afib' || rhythm === 'svt') {
          addLog("Administered Verapamil 5mg IV (slow push over 2 mins).", 'success');
          if (rhythm === 'afib' || rhythm === 'svt') {
             addLog("Rate control initiated. Monitoring BP and HR...", 'info');
             setTimeout(() => {
                const currentHr = vitals.hr;
                setVitals(v => ({ ...v, hr: Math.max(70, currentHr - 40), bp: '95/60' }));
                addLog("Heart rate reduced. Watch for hypotension.", 'info');
             }, 4000);
          }
        } else {
          addLog("Verapamil is not indicated for this rhythm.", 'warning');
        }
        break;
      case 'give_norepi':
        addLog("Norepinephrine infusion started.", 'info');
        break;
      case 'give_dopamine':
        addLog("Dopamine infusion started.", 'info');
        break;
      case 'give_dobutamine':
        addLog("Dobutamine infusion started.", 'info');
        break;
      case 'give_sedation':
        addLog("Administered Midazolam (Dormicum) 5mg.", 'info');
        break;
      case 'vagal_maneuver':
        addLog("Performed Valsalva maneuver / Carotid Sinus Massage.", 'info');
        if (rhythm === 'svt' && Math.random() > 0.6) {
           addLog("Vagal maneuver successful! Rhythm converted.", 'success');
           setRhythm('rosc');
           setVitals({ hr: 80, bp: '120/80', spo2: 98 });
        } else if (rhythm === 'svt') {
           addLog("No response to vagal maneuvers. Consider Adenosine.", 'warning');
        }
        break;
      case 'give_atracurium':
        addLog("Administered Atracurium 50mg.", 'alert');
        break;
      case 'shock':
        if (rhythm === 'vf' || rhythm === 'vt' || rhythm === 'afib') {
          setShockDelivered(true);
          addLog(`Clear! ${rhythm === 'afib' ? 'Synchronized' : ''} Shock delivered at ${selectedJoules}J.`, 'alert');
          
          if (rhythm === 'vf') {
            // Immediately resume CPR for VF
            setPhase('CPR');
            setCprTimeLeft(120);
            setCompressionsActive(true);
            setRhythm('flatline'); // artifact during CPR
            addLog(`Resumed CPR immediately after shock.`);
          } else {
            // Conversions for VT/AFib
            setTimeout(() => {
              setRhythm('rosc');
              setVitals({ hr: 80, bp: '120/80', spo2: 99 });
              addLog("Successful conversion to Sinus Rhythm.", 'success');
              setPhase('POST_RESUS');
            }, 1000);
          }
        } else if (rhythm === 'asystole') {
          addLog("Cannot shock Asystole! Non-shockable rhythm.", 'warning');
        }
        break;
      case 'post_resus':
         if (rhythm === 'rosc') {
            setPhase('POST_RESUS');
            addLog("Transitioning to Post-Cardiac Arrest Care.");
         }
         break;
      case 'transcutaneous_pacing':
        addLog("Transcutaneous pacing initiated. Setting current to capture...", 'alert');
        setAiCommand("Pacing active. Increase mA until electrical and mechanical capture confirmed.");
        trackAction('shock'); // count as intervention
        break;
      case 'temporary_pacemaker':
        addLog("Temporary transvenous pacemaker lead being floated...", 'info');
        setAiCommand("Secure venous access and advance lead. Monitor for capture.");
        break;
      case 'permanent_pacemaker':
        addLog("Consulted Cardiology for Permanent Pacemaker placement.", 'info');
        setAiCommand("Patient stabilized. Awaiting elective PPM placement in CCU.");
        break;
    }
  };

  const getRhythmDisplay = () => {
     // Prefer clinical image if available in scenario
     if (currentScenario?.imageUrl && rhythm !== 'rosc') {
        return (
          <div className="relative w-full h-full flex flex-col items-center justify-center p-2 group cursor-pointer" onClick={() => setZoomEcg(true)}>
             {compressionsActive && <div className="absolute inset-0 bg-black/40 z-10 flex items-center justify-center backdrop-blur-[2px] pointer-events-none"><div className="text-rose-500 animate-pulse text-sm font-black uppercase tracking-widest bg-black/80 px-4 py-2 rounded-xl border border-rose-500/30">CPR Artifact</div></div>}
             <img src={getProxyUrl(getRobustImageUrl(currentScenario.imageUrl))} className="max-h-full max-w-full object-contain mix-blend-screen opacity-90 relative z-0 transition-transform group-hover:scale-105" alt="Clinical ECG" referrerPolicy="no-referrer" />
             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 p-2 rounded-lg">
               <Eye className="text-white w-4 h-4" />
             </div>
          </div>
        );
     }

     if (compressionsActive) return <div className="text-rose-500 animate-pulse text-sm font-black uppercase tracking-widest mt-2 text-center w-full">CPR Artifact</div>;
     
     if (rhythm === 'vf') return <AnimatedWaveform type="ecg_abnormal" color="#ef4444" />;
     if (rhythm === 'afib') return <AnimatedWaveform type="ecg_afib" color="#f59e0b" />;
     if (rhythm === 'vt') return <AnimatedWaveform type="ecg_vt" color="#ef4444" />;
     if (rhythm === 'bradycardia') return <AnimatedWaveform type="ecg_bradycardia" color="#fbbf24" />;
     if (rhythm === 'rosc') return <AnimatedWaveform type="ecg_normal" color="#10b981" />;
     return <div className="w-full h-full flex items-center justify-center text-rose-500 font-mono text-3xl">{rhythm === 'flatline' ? "---" : "ASYSTOLE"}</div>;
  };

  if (!hasStarted) {
    if (loadingCases) {
      return (
        <div className="flex flex-col items-center justify-start min-h-[600px] gap-8 p-12 overflow-y-auto w-full">
          <div className="text-center space-y-4">
            <HeartPulse size={80} className="text-rose-500 mx-auto animate-pulse" />
            <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Emergency Resuscitation</h2>
            <p className="text-slate-500 text-lg">Select a clinical scenario to start the resus protocol simulation</p>
          </div>
          
          <div className="w-full max-w-4xl space-y-8 mt-4">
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
                   <p className="text-[10px] font-black uppercase text-brand-teal tracking-[0.4em] animate-pulse">Initialising ECG telemetry</p>
                   <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">Compiling clinical resuscitation scenarios...</p>
                 </div>
             </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-start min-h-[600px] gap-8 p-12 overflow-y-auto">
        <div className="text-center space-y-4">
          <HeartPulse size={80} className="text-rose-500 mx-auto animate-pulse" />
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Emergency Resuscitation</h2>
          <p className="text-slate-500 text-lg">Select a clinical scenario to start the resus protocol simulation</p>
          
          {isAdmin && (
            <div className="flex items-center justify-center gap-2 mt-4 text-rose-500 font-black text-[10px] uppercase tracking-widest bg-rose-500/10 py-2 px-4 rounded-full border border-rose-500/20">
               <ShieldAlert size={14} /> Admin Mode: Full Privileges
            </div>
          )}
        </div>

        {isAdmin && !isAddingCase && (
          <button 
            onClick={() => {
              setEditingCaseId(null);
              setNewCase({ name: '', vignette: '', rhythm: 'vf', imageUrl: '', callHelpAudio: '', hr: 160, bp: '80/40', keyPoints: ['', '', '', ''], key: '' });
              setIsAddingCase(true);
            }}
            className="flex items-center gap-2 bg-brand-teal/10 border border-brand-teal/30 px-6 py-3 rounded-2xl text-brand-teal text-[10px] font-black uppercase tracking-widest hover:bg-brand-teal/20 transition-all"
          >
            <Plus size={16} /> Create Custom Emergency Case
          </button>
        )}

        {isAddingCase && (
          <div className="w-full max-w-2xl bg-white/5 border border-white/10 p-8 rounded-[2rem] space-y-6">
            {croppingImage && (
              <CropTool 
                image={croppingImage} 
                onCrop={(cropped) => {
                  setNewCase(prev => ({ ...prev, imageUrl: cropped }));
                  setCroppingImage(null);
                }}
                onCancel={() => setCroppingImage(null)}
              />
            )}
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-white uppercase italic">{editingCaseId ? "Edit Resuscitation Case" : "New Resuscitation Case"}</h3>
              <button onClick={() => { setIsAddingCase(false); setEditingCaseId(null); }}><X className="text-slate-500" /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-left">
               <div className="space-y-2 col-span-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Scenario Title</label>
                 <input 
                  placeholder="e.g. Unstable AFib with Shock symptoms"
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
                  value={newCase.vignette}
                  onChange={e => setNewCase({...newCase, vignette: e.target.value})}
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Initial HR</label>
                 <input type="number" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white" value={isNaN(newCase.hr) ? '' : newCase.hr} onChange={e => setNewCase({...newCase, hr: parseInt(e.target.value) || 0})}/>
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Initial BP</label>
                 <input className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white" value={newCase.bp} onChange={e => setNewCase({...newCase, bp: e.target.value})}/>
               </div>
               <div className="space-y-2 col-span-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-2">Instructor Scheme (Mandatory Steps / Key Actions)</label>
                 <div className="grid grid-cols-2 gap-2">
                   {newCase.keyPoints.map((kp, i) => (
                     <input 
                      key={i}
                      placeholder={`Key Action ${i+1} (e.g. Cardioshock)`}
                      className="w-full bg-black/40 border border-white/10 rounded-xl p-2 text-[11px] text-white"
                      value={kp}
                      onChange={e => {
                        const updated = [...newCase.keyPoints];
                        updated[i] = e.target.value;
                        setNewCase({...newCase, keyPoints: updated});
                      }}
                     />
                   ))}
                 </div>
               </div>
               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase px-1">Vignette Key / Protocol Resolution (AI reference & explanation)</label>
                  <textarea 
                    placeholder="Enter key guidelines (e.g. Unstable VT needs immediate Synchronized Cardioversion at 200J. Push Amiodarone.)"
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white h-20"
                    value={newCase.key || ''}
                    onChange={e => setNewCase({...newCase, key: e.target.value})}
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase px-2">ECG Asset Upload</label>
                 <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="w-full h-40 bg-black/40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all overflow-hidden"
                 >
                    {newCase.imageUrl ? (
                      <img src={newCase.imageUrl} className="w-full h-full object-contain" />
                    ) : (
                      <>
                        <Upload size={24} className="text-slate-600 mb-2" />
                        <span className="text-[10px] font-black text-slate-600 uppercase">Drop ECG Image or Click</span>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                 </div>
               </div>
            </div>
            <button 
              disabled={loading}
              onClick={handleCreateCase}
              className="w-full bg-brand-teal text-black py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-brand-teal/20"
            >
              {loading ? <Brain className="animate-pulse" /> : <Save size={18} />}
              {loading ? 'Processing...' : 'Permanently Embed to ER Gallery'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl">
           {allScenarios.map(scen => (
             <div
               key={scen.id}
               onClick={() => startScenario(scen)}
               className="cursor-pointer bg-white/5 border border-white/10 p-6 rounded-3xl hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all text-left group relative overflow-hidden"
             >
               {scen.imageUrl && (
                 <div className="absolute top-0 right-0 w-24 h-full opacity-10 blur-sm -z-10">
                   <img src={getProxyUrl(getRobustImageUrl(scen.imageUrl))} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                 </div>
               )}
               <div className="flex justify-between items-start">
                 <h4 className="text-lg font-bold text-white group-hover:text-brand-teal transition-colors tracking-tight">{scen.name}</h4>
                 <div className="flex items-center gap-2">
                   {scen.isCommunity && <span className="bg-brand-teal/20 text-brand-teal text-[8px] font-black px-2 py-1 rounded-md uppercase">Community</span>}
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
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setEditingCaseId(scen.id);
                            setNewCase({
                              name: scen.name,
                              vignette: scen.vignette || '',
                              rhythm: scen.initialRhythm || 'vf',
                              imageUrl: scen.imageUrl || '',
                              callHelpAudio: scen.callHelpAudio || '',
                              hr: scen.initialVitals?.hr || 160,
                              bp: scen.initialVitals?.bp || '80/40',
                              keyPoints: scen.keyPoints?.concat(['', '', '', '']).slice(0, 4) || ['', '', '', ''],
                              key: scen.key || ''
                            });
                            setIsAddingCase(true);
                          }}
                          className="px-4 py-2 bg-brand-teal text-black rounded-xl hover:bg-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg"
                        >
                          <Edit3 size={12} />
                          <span>Edit Case</span>
                        </button>
                      </div>
                      </div>
                    )}
                 </div>
               </div>
               <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">"{scen.vignette}"</p>
             </div>
           ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#0A0A0A] p-6 rounded-[3rem] border border-white/10 mt-8 w-full max-w-[1400px] mx-auto min-h-[850px]">
      
      {/* LEFT COLUMN: AI & MONITOR */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        
        {/* CORTEX COMMAND SCREEN (Renamed from Patient Stats) */}
        {hasStarted && currentScenario && (
          <div className="flex flex-col gap-6">
            {/* CARD 1: Vignette Context */}
            <div className="bg-black/40 border-2 border-brand-teal/30 rounded-3xl p-6 shadow-[0_0_20px_rgba(20,255,236,0.1)] flex flex-col gap-4 text-left group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                  <h4 className="text-[10px] font-black text-brand-teal uppercase tracking-[0.3em]">Cortex Command</h4>
                </div>
                <button 
                  onClick={() => setHasStarted(false)}
                  className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase text-white hover:bg-white/10 transition-colors flex items-center gap-2"
                >
                  <ChevronLeft size={12} /> Back to Station
                </button>
              </div>
              <div className="bg-black/60 rounded-2xl p-4 border border-white/5 max-h-[150px] overflow-y-auto custom-scrollbar">
                 <p className="text-xs font-medium text-slate-300 leading-relaxed italic animate-in fade-in duration-350">
                   {currentScenario.vignette}
                 </p>
              </div>
              <div className="flex justify-between items-center px-1">
                 <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Clinical Context Loaded</span>
              </div>
            </div>

            {/* CARD 2: Separate Simulation Control & Protocol Audit below it */}
            <div className="bg-black/40 border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col gap-4 text-left">
              <div className="flex items-center gap-2">
                <Brain size={14} className="text-rose-400 animate-pulse" />
                <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.25em] leading-none">Simulation Audit</h4>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">
                  Read the vignette, analyze the ECG/Monitor, and follow standard ALS/BLS protocols. When finished, press "End Vignette" to generate an AI performance assessment.
                </p>
                
                {!aiFeedback && (
                  <button 
                    onClick={handleAiAssessment}
                    disabled={isAiAssessing}
                    className="w-full mt-3 bg-rose-500/20 text-rose-400 border border-rose-500/50 rounded-xl py-2.5 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500/30 transition-all shadow-lg hover:scale-[1.01] active:scale-[0.98] duration-150"
                  >
                    {isAiAssessing ? "Analyzing..." : "End Vignette & Assess"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CENTER COLUMN: MANNEQUIN */}
      <div className="lg:col-span-5 flex flex-col gap-6">

        <div className="flex-1 flex flex-col gap-4">
           {/* MONITOR PANEL (ECG & VITALS cockpit) */}
           <div className="bg-black border border-white/10 rounded-3xl p-5 flex flex-col gap-4 shadow-2xl relative overflow-hidden text-left animate-in fade-in duration-500">
             <div className="absolute top-0 right-0 w-32 h-32 bg-brand-teal/5 blur-3xl -z-10" />
             
             <div className="flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <Activity size={14} className="text-brand-teal animate-pulse" />
                 <h3 className="text-[11px] font-black text-white uppercase italic tracking-wider leading-none">{currentScenario?.name || "Patient Telemetry"}</h3>
               </div>
               {hasStarted && (
                 <button 
                   onClick={() => setHasStarted(false)}
                   className="text-[8px] font-black text-slate-500 uppercase hover:text-white transition-colors"
                 >
                   End Case
                 </button>
               )}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch font-sans">
               {/* Waveform Area */}
               <div className="md:col-span-7 h-28 bg-black/40 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center p-2">
                 {hasStarted ? getRhythmDisplay() : <div className="text-slate-800 font-mono text-[10px] tracking-[0.4em] uppercase">No Signal</div>}
               </div>

               {/* Vitals Grid */}
               <div className="md:col-span-5 grid grid-cols-2 gap-2.5">
                  <div className="bg-white/5 px-3 py-2 rounded-xl border border-white/5 flex flex-col justify-center">
                     <p className="text-[8px] font-black text-brand-teal uppercase tracking-widest leading-none mb-1">HR</p>
                     <p className="text-xl font-mono font-black text-white leading-none">{hasStarted ? vitals.hr : '--'}</p>
                  </div>
                  <div className="bg-white/5 px-3 py-2 rounded-xl border border-white/5 flex flex-col justify-center">
                     <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest leading-none mb-1">SpO2</p>
                     <p className="text-xl font-mono font-black text-white leading-none">{vitals.spo2 > 0 ? vitals.spo2 : '--'}<span className="text-[8px] text-slate-500 ml-0.5">%</span></p>
                  </div>
                  <div className="bg-white/5 px-3 py-2 rounded-xl border border-white/5 col-span-2 flex flex-col justify-center">
                     <p className="text-[8px] font-black text-brand-blue uppercase tracking-widest leading-none mb-1">BP</p>
                     <p className="text-xl font-mono font-black text-white leading-none">{hasStarted ? vitals.bp : '--/--'}</p>
                  </div>
               </div>
             </div>
           </div>

           {/* ACTION TABS */}
           {hasStarted && (
             <div className="flex items-center flex-wrap gap-2 justify-center bg-white/5 p-3 rounded-2xl border border-white/10 shadow-inner animate-in slide-in-from-top duration-300">
                {[
                  { id: 'call_help', label: 'Call for Help', icon: Phone, color: 'text-brand-teal' },
                  { id: 'check_pulse', label: 'Check Pulse', icon: Activity, color: 'text-rose-500' },
                  { id: 'start_cpr', label: 'Chest Compressions', icon: HeartPulse, color: 'text-rose-600' },
                  { id: 'secure_airway', label: 'Secure Airway', icon: Wind, color: 'text-brand-blue' },
                  { id: 'rescue_breaths', label: 'Rescue Breaths', icon: Wind, color: 'text-emerald-500' },
                  { id: 'establish_iv', label: 'IV Access', icon: Syringe, color: 'text-sky-400' }
                ].map(act => (
                  <button
                    key={act.id}
                    onClick={() => handleAction(act.id)}
                    disabled={!!aiFeedback}
                    className={cn(
                      "flex items-center px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all gap-2 group flex-1 md:flex-none justify-center",
                      aiFeedback ? "opacity-30 cursor-not-allowed" : "",
                      performedActions.has(act.id) && "border-brand-teal/50 bg-brand-teal/5"
                    )}
                  >
                    <act.icon size={14} className={cn(act.color, "group-hover:scale-110 transition-transform")} />
                    <span className="text-[9px] font-black uppercase text-slate-400 text-center leading-tight whitespace-nowrap">{act.label}</span>
                  </button>
                ))}
             </div>
           )}

            <div className="flex-none bg-gradient-to-b from-white/[0.02] to-transparent border border-white/10 rounded-[3rem] overflow-hidden p-6 relative flex items-center justify-center group shadow-2xl h-[340px]">
              {/* HUD / Telemetry info */}
              {hasStarted && (
                <div className="absolute top-4 left-4 flex gap-2 z-10">
                  <div className="bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse" />
                    Phase: <span className="text-white">{phase}</span>
                  </div>
                  
                  {phase === 'CPR' && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/50 rounded-xl max-w-fit animate-pulse">
                      <Timer className="w-3.5 h-3.5" />
                      <span className="font-mono font-black text-xs">{Math.floor(cprTimeLeft / 60)}:{(cprTimeLeft % 60).toString().padStart(2, '0')}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Start Scenario Overlay */}
              {!hasStarted && (
                <div className="absolute inset-0 bg-[#0A0A0A]/85 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4 p-8 rounded-[3rem]">
                  <div className="w-12 h-12 rounded-full bg-brand-teal/10 border border-brand-teal/30 flex items-center justify-center text-brand-teal shadow-[0_0_20px_rgba(45,212,191,0.1)]">
                    <HeartPulse className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <h4 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Interactive Mannequin</h4>
                    <p className="text-[10px] text-slate-500 max-w-[220px] leading-relaxed mx-auto">Click below to initialize the clinical trial scenario, load ECG telemetry, and activate CPR trackers.</p>
                  </div>
                  <button 
                    onClick={() => startScenario()} 
                    className="bg-brand-teal text-black px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-lg shadow-brand-teal/20"
                  >
                    Start Scenario
                  </button>
                </div>
              )}
              <svg viewBox="0 0 200 260" className={cn("w-full h-full text-white/5 mx-auto relative z-0 transition-all scale-100", compressionsActive && "animate-pulse")}>
                <path d="M70 20 C70 -10, 130 -10, 130 20 L130 60 C130 80, 110 90, 100 90 C90 90, 70 80, 70 60 Z" fill="currentColor"/>
                <path d="M40 90 C10 90, 0 110, 0 150 L0 260 L200 260 L200 150 C200 110, 190 90, 160 90 Z" fill="currentColor"/>
                <path d="M0 150 L-30 250 L-10 260 L10 180 Z" fill="currentColor" opacity="0.5" />
                <path d="M200 150 L230 250 L210 260 L190 180 Z" fill="currentColor" opacity="0.5" />
                <path d="M40 90 Q100 100 160 90" fill="none" stroke="currentColor" strokeWidth="1"/>
                <path d="M100 100 L100 220" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4"/>
              </svg>

              {/* Compression Ring Animation */}
              {compressionsActive && (
                <div className="absolute top-[45%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-4 border-rose-500/20 rounded-full animate-ping pointer-events-none" />
              )}
              {compressionsActive && (
                <div className="absolute top-[45%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-rose-500/40 rounded-full animate-pulse pointer-events-none" />
              )}

              {/* Hotspots */}
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="relative w-full h-full max-w-[180px]">
                   {/* Airway */}
                   <button 
                     onClick={() => { setActiveZone('airway'); setCrashCartTab('airway'); handleAction('secure_airway'); }}
                     className={cn(
                       "absolute top-[5%] left-[50%] transform -translate-x-1/2 w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center transition-all z-10 shadow-[0_0_30px_rgba(0,0,0,0.5)]", 
                       activeZone === 'airway' 
                        ? "bg-brand-teal/40 border-brand-teal text-brand-teal scale-110 shadow-[0_0_50px_rgba(45,212,191,0.5)]" 
                        : "bg-black/50 border-white/20 text-white hover:bg-brand-teal/10 hover:border-brand-teal/50"
                     )}
                     title="Secure Airway"
                   >
                     <Wind className={cn("w-5 h-5", activeZone === 'airway' && "animate-bounce")} />
                   </button>

                   {/* Torso / Compressions */}
                   <button 
                     onClick={() => { setActiveZone('compressions'); handleAction('start_cpr'); }}
                     className={cn(
                       "absolute top-[60%] left-[50%] transform -translate-x-1/2 w-16 h-16 rounded-full border-2 border-dashed flex items-center justify-center transition-all z-10 shadow-[0_0_30px_rgba(0,0,0,0.5)]", 
                       activeZone === 'compressions' || compressionsActive
                        ? "bg-rose-500/40 border-rose-500 text-rose-500 scale-110 shadow-[0_0_50px_rgba(244,63,94,0.5)]" 
                        : "bg-black/50 border-white/20 text-white hover:bg-rose-500/10 hover:border-rose-500/50"
                     )}
                     title="Start CPR"
                   >
                     <HeartPulse className={cn("w-8 h-8", compressionsActive && "animate-pulse")} />
                   </button>

                   {/* Pads */}
                   <button 
                     onClick={() => setActiveZone('defib')}
                     className={cn(
                       "absolute top-[40%] left-[25%] transform -translate-x-1/2 w-10 h-10 rounded-2xl border flex items-center justify-center transition-all z-10 shadow-[0_0_30px_rgba(0,0,0,0.5)]", 
                       activeZone === 'defib' 
                        ? "bg-yellow-500/40 border-yellow-500 text-yellow-500 scale-110 shadow-[0_0_50px_rgba(234,179,8,0.5)]" 
                        : "bg-black/50 border-white/20 text-white hover:bg-yellow-500/10 hover:border-yellow-500/50"
                     )}
                     title="Defibrillator Pads"
                   >
                     <Zap className={cn("w-5 h-5", activeZone === 'defib' && "animate-pulse")} />
                   </button>

                   {/* Access */}
                   <button 
                     onClick={() => { setActiveZone('access'); setCrashCartTab('drugs'); handleAction('establish_iv'); }}
                     className={cn(
                       "absolute top-[67%] left-[-10%] transform -translate-x-1/2 w-12 h-12 rounded-full border flex items-center justify-center transition-all z-10 shadow-[0_0_30px_rgba(0,0,0,0.5)]", 
                       activeZone === 'access' || accessEstablished
                        ? "bg-brand-blue/40 border-brand-blue text-brand-blue scale-110 shadow-[0_0_50px_rgba(0,195,255,0.5)]" 
                        : "bg-black/50 border-white/20 text-white hover:bg-brand-blue/10 hover:border-brand-blue/50"
                     )}
                     title="IV Drugs / Access"
                   >
                     <Syringe className={cn("w-5 h-5", (activeZone === 'access' || accessEstablished) && "animate-pulse")} />
                   </button>

                   {/* Pulse Check Hotspot (Carotid) */}
                   <button 
                     onClick={() => handleAction('check_pulse')}
                     className={cn(
                       "absolute top-[45%] left-[58%] transform -translate-x-1/2 w-8 h-8 rounded-full border border-dashed flex items-center justify-center transition-all z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]", 
                       activeZone === 'pulse' 
                        ? "bg-rose-500/40 border-rose-500 text-rose-500 scale-110 shadow-[0_0_40px_rgba(244,63,94,0.6)]" 
                        : "bg-black/30 border-white/10 text-white/40 hover:bg-rose-500/10 hover:border-rose-500/50 hover:text-rose-500"
                     )}
                     title="Check Carotid Pulse"
                   >
                     <Activity size={12} className={cn(activeZone === 'pulse' && "animate-pulse")} />
                   </button>
                </div>
              </div>

            </div>

           {/* SHOCK TAB AND OPTIONS */}
           {hasStarted && (
             <div className="bg-white/5 rounded-[2rem] p-4 border border-white/10 shadow-inner flex flex-col items-center justify-between gap-4 w-full">
                <div className="flex flex-col gap-2 w-full text-center">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Energy (Joules)</span>
                     <div className="flex justify-center flex-wrap gap-2">
                        {[120, 150, 200, 360].map(j => (
                          <button 
                            key={j}
                            onClick={() => setSelectedJoules(j)}
                            className={cn(
                              "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                              selectedJoules === j ? "bg-yellow-500 text-black border-yellow-500 shadow-lg shadow-yellow-500/20" : "bg-black/50 border-white/10 text-slate-400 hover:text-white"
                            )}
                          >
                            {j}J
                          </button>
                        ))}
                     </div>
                </div>
                <button 
                  onClick={() => handleAction('shock')}
                  disabled={!['vf', 'vt', 'afib'].includes(rhythm)}
                  className={cn(
                    "w-full max-w-[300px] py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 transition-all",
                    (['vf', 'vt', 'afib'].includes(rhythm))
                      ? "bg-yellow-500 text-black shadow-xl shadow-yellow-500/20 hover:scale-[1.02] active:scale-[0.98]" 
                      : "bg-black/50 border border-white/5 text-slate-600 cursor-not-allowed"
                  )}
                >
                  <Zap size={18} /> {rhythm === 'afib' ? 'Sync Cardioversion' : 'Deliver Shock'}
                </button>
             </div>
           )}

           {/* CLINICAL EVENT LOG */}
           {hasStarted && (
             <div className="bg-black/40 border border-white/10 rounded-[2rem] p-5 max-h-[160px] overflow-hidden flex flex-col group/log shadow-xl w-full">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] mb-3 px-1 text-left">Clinical Event Log</h4>
                <div className="overflow-y-auto space-y-1.5 custom-scrollbar px-1 flex-1">
                   {logs.length === 0 ? (
                     <p className="text-[10px] text-slate-500 italic text-left">No events recorded yet.</p>
                   ) : (
                     logs.map((log, i) => (
                       <div key={i} className="flex gap-3 text-[10px] items-start py-1.5 border-b border-white/[0.03] last:border-0">
                          <span className="text-slate-500 font-mono italic shrink-0 text-left">{log.time}</span>
                          <p className={cn("font-medium text-left leading-relaxed", 
                            log.type === 'alert' ? 'text-rose-400' : 
                            log.type === 'warning' ? 'text-yellow-400' : 
                            log.type === 'success' ? 'text-emerald-400' : 
                            'text-slate-300'
                          )}>
                            {log.msg}
                          </p>
                       </div>
                     ))
                   )}
                </div>
             </div>
           )}

           {/* CARDIAC RESUSCITATION EVALUATION */}
           {hasStarted && (
             <div className="bg-white/5 p-4 sm:p-6 rounded-2xl sm:rounded-[2.5rem] border border-white/10 flex flex-col gap-4 mt-4 sm:mt-6 text-left relative overflow-hidden shadow-2xl w-full">
               <div className="absolute top-0 right-0 w-24 h-24 bg-brand-teal/5 blur-2xl -z-10" />
               
               <div className="flex items-center justify-between mb-2 gap-2">
                 <div className="flex items-center gap-2">
                   <Brain size={14} className="text-brand-teal shrink-0" />
                   <h4 className="text-[10px] sm:text-[11px] font-black text-white uppercase tracking-[0.2em] leading-none">Cardiac Resuscitation Evaluation</h4>
                 </div>
                 <button 
                   onClick={() => setShowKey(!showKey)}
                   className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase hover:text-white transition-colors shrink-0"
                 >
                   {showKey ? 'Hide Scheme' : 'Reveal Scheme'}
                 </button>
               </div>

               {!showKey && !aiFeedback && (
                 <div className="space-y-4 py-2 text-center">
                   <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium uppercase leading-relaxed max-w-[280px] mx-auto">Initiate AI Evaluation Audit to assess protocol fidelity against the clinical gold standard.</p>
                   <button 
                     onClick={handleAiAssessment}
                     disabled={isAiAssessing || performedActions.size === 0}
                     className="w-full bg-brand-teal/10 border border-brand-teal/30 py-3 rounded-2xl text-brand-teal text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:bg-brand-teal/20 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                   >
                     {isAiAssessing ? <Activity size={14} className="animate-spin" /> : <Brain size={14} />}
                     {isAiAssessing ? "Analyzing Protocol..." : "Generate AI Resus Critique"}
                   </button>
                 </div>
               )}

               {aiFeedback && (
                 <div className="bg-brand-teal/5 border border-brand-teal/20 rounded-2xl p-4 sm:p-5 mb-4 shadow-inner">
                   <p className="text-[10px] sm:text-[11px] text-slate-200 leading-relaxed italic font-serif">
                     {aiFeedback}
                   </p>
                   <button 
                     onClick={() => setAiFeedback(null)}
                     className="mt-4 text-[8px] sm:text-[9px] font-black text-brand-teal uppercase hover:text-white transition-colors"
                   >
                     Close AI Evaluation
                   </button>
                 </div>
               )}

               {(showKey || aiFeedback) && (
                 <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    {currentScenario?.scheme && currentScenario.scheme.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Protocol Scheme Actions</h5>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {currentScenario.scheme.map((actionId, i) => {
                            const isAchieved = performedActions.has(actionId);
                            return (
                              <div key={i} className={cn(
                                "px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 border transition-all",
                                isAchieved 
                                  ? "bg-brand-teal/20 text-brand-teal border-brand-teal/40" 
                                  : "bg-white/5 text-slate-600 border-white/5"
                              )}>
                                {isAchieved ? <ShieldCheck size={10} className="shrink-0" /> : <ShieldAlert size={10} className="shrink-0" />}
                                <span className="truncate max-w-[120px] sm:max-w-none">{actionId.split('_').join(' ')}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {currentScenario?.key && (
                      <div className="space-y-2 mt-4 pt-4 border-t border-white/5 bg-brand-teal/5 p-4 rounded-xl border border-brand-teal/10">
                        <h5 className="text-[8px] font-bold text-brand-teal uppercase tracking-[0.2em] mb-1.5 flex items-center gap-1">
                          <Brain size={10} /> Vignette Mastery Key
                        </h5>
                        <p className="text-[10px] sm:text-[11px] text-slate-300 font-serif leading-relaxed italic">
                          {currentScenario.key}
                        </p>
                      </div>
                    )}

                    {currentScenario?.keyPoints && currentScenario.keyPoints.length > 0 && (
                      <div className="space-y-2 mt-4 pt-4 border-t border-white/5">
                        <h5 className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Clinical Benchmarks</h5>
                        {currentScenario.keyPoints.map((kp, i) => {
                          const isAchieved = Array.from(performedActions).some(action => {
                             const actionName = action.split('_').join(' ').toLowerCase();
                             const safeKp = kp.toLowerCase().trim();
                             if (!safeKp) return false;
                             return safeKp.includes(actionName) || actionName.includes(safeKp);
                          });
                          return (
                            <div key={i} className="flex items-start justify-between gap-4 p-2 rounded-lg hover:bg-white/[0.02] transition-colors">
                               <span className={cn("text-[9px] sm:text-[10px] font-medium uppercase tracking-wider transition-colors min-w-0 break-words leading-relaxed", isAchieved ? "text-brand-teal" : "text-slate-500")}>
                                 {kp}
                               </span>
                               {isAchieved ? (
                                 <CheckCircle2 size={12} className="text-brand-teal shrink-0 shadow-[0_0_10px_rgba(45,212,191,0.3)] mt-0.5" />
                               ) : (
                                 <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-white/20 shrink-0 mt-1.5" />
                               )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                 </div>
               )}
               
               {Array.from(performedActions).length > 0 && (
                 <div className="mt-4 pt-4 sm:pt-6 border-t border-white/5">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-[8px] sm:text-[9px] font-black text-slate-500 uppercase tracking-widest">Protocol Fidelity Score</span>
                      <span className="text-[12px] sm:text-[14px] font-black text-brand-teal italic">
                       {Math.round((
                         ((currentScenario?.scheme?.filter(s => performedActions.has(s)).length || 0) +
                         (currentScenario?.keyPoints?.filter(kp => 
                         Array.from(performedActions).some(a => {
                           const actionName = a.split('_').join(' ').toLowerCase();
                           const safeKp = kp.toLowerCase().trim();
                           if (!safeKp) return false;
                           return safeKp.includes(actionName) || actionName.includes(safeKp);
                         })).length || 0)) /
                         (((currentScenario?.scheme?.length || 0) + (currentScenario?.keyPoints?.length || 0)) || 1)
                       ) * 100)}%
                      </span>
                   </div>
                   <div className="h-1.5 bg-white/5 rounded-full overflow-hidden shadow-inner">
                     <div 
                       className="h-full bg-brand-teal transition-all duration-700 ease-out shadow-[0_0_15px_rgba(45,212,191,0.5)]" 
                       style={{ width: `${Math.round((
                         ((currentScenario?.scheme?.filter(s => performedActions.has(s)).length || 0) +
                         (currentScenario?.keyPoints?.filter(kp => 
                         Array.from(performedActions).some(a => {
                           const actionName = a.split('_').join(' ').toLowerCase();
                           const safeKp = kp.toLowerCase().trim();
                           if (!safeKp) return false;
                           return safeKp.includes(actionName) || actionName.includes(safeKp);
                         })).length || 0)) /
                         (((currentScenario?.scheme?.length || 0) + (currentScenario?.keyPoints?.length || 0)) || 1)
                       ) * 100)}%` }}
                     />
                   </div>
                 </div>
               )}
             </div>
           )}
        </div>
      </div>

      {/* RIGHT COLUMN: CRASH CART */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* DASHBOARD HEADER */}
        <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10 flex-col flex-1 flex gap-8 shadow-2xl relative text-left">
          <div className="flex flex-col">
            <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none mb-1">Crash Cart</h3>
            <p className="text-[10px] font-black text-brand-teal uppercase tracking-[0.4em]">Virtual Resuscitation Hub</p>
          </div>

          {/* Drawers / Tabs */}
          <div className="grid grid-cols-5 gap-1.5 bg-black/40 p-1.5 rounded-2xl border border-white/5">
             {[
               { id: 'drugs', label: 'Drugs', icon: Syringe },
               { id: 'airway', label: 'Airway', icon: Wind },
               { id: 'sedation', label: 'Sedation', icon: AlertCircle },
               { id: 'circ', label: 'Circ', icon: Activity },
               { id: 'pacing', label: 'Pacing', icon: Zap }
             ].map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setCrashCartTab(tab.id as any)}
                 className={cn(
                   "flex flex-col items-center gap-2 py-3 px-1 rounded-xl transition-all border",
                   crashCartTab === tab.id 
                    ? "bg-brand-teal border-brand-teal text-black shadow-lg shadow-brand-teal/20" 
                    : "bg-white/5 border-transparent text-slate-500 hover:text-white"
                 )}
               >
                 <tab.icon size={14} />
                 <span className="text-[7px] font-black uppercase tracking-widest leading-none">{tab.label}</span>
               </button>
             ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
             {crashCartTab === 'drugs' && (
               <div className="grid grid-cols-1 gap-3 text-left">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">ACLS First Line</p>
                    <button onClick={() => handleAction('give_epi')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Adrenaline (Epinephrine)</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">1mg / 10mL (1:10,000) • IV/IO Push every 3-5m</p>
                    </button>
                    <button onClick={() => handleAction('give_amiodarone')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Amiodarone</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">300mg Initial Bolus • Refractory VF / pVT</p>
                    </button>
                  </div>
                  
                  <div className="space-y-2 pt-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Anticholinergics & Pressors</p>
                    <button onClick={() => handleAction('give_atropine')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Atropine</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">1mg IV push • Symptomatic Bradycardia</p>
                    </button>
                    <button onClick={() => handleAction('give_norepi')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Norepinephrine</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">8-12 mcg/min infusion • Post-ROSC Support</p>
                    </button>
                    <button onClick={() => handleAction('give_dopamine')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Dopamine</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">Inotrope / Vasopressor • Bradycardia / Shock</p>
                    </button>
                    <button onClick={() => handleAction('give_dobutamine')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Dobutamine</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">Inotrope • Cardiogenic Shock</p>
                    </button>
                  </div>

                  <div className="space-y-2 pt-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Antiarrhythmics (Tachycardia)</p>
                    <button onClick={() => handleAction('give_adenosine')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Adenosine</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">6mg rapid IV push • SVT Termination</p>
                    </button>
                    <button onClick={() => handleAction('give_verapamil')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Verapamil</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">5-10mg IV • Rate Control (AFib/SVT)</p>
                    </button>
                  </div>

                  <div className="space-y-2 pt-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Access</p>
                    <button onClick={() => handleAction('establish_iv')} disabled={accessEstablished} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Establish IV/IO Access</h5>
                       <p className="text-[9px] text-slate-500 font-serif italic mt-1">{accessEstablished ? "Access Active" : "Large bore 18G or EZ-IO"}</p>
                    </button>
                  </div>
               </div>
             )}

             {crashCartTab === 'pacing' && (
               <div className="grid grid-cols-1 gap-3 text-left">
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Pacemaking Options</p>
                    
                    <button onClick={() => handleAction('transcutaneous_pacing')} className="w-full p-5 bg-white/5 border border-yellow-500/20 rounded-3xl text-left hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all group">
                       <div className="flex items-center gap-2 mb-1">
                         <Zap size={14} className="text-yellow-500" />
                         <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-yellow-500">Transcutaneous Pacing (TCP)</h5>
                       </div>
                       <p className="text-[9px] text-slate-500 font-serif italic">External pads • Immediate emergency stabilization</p>
                    </button>

                    <button onClick={() => handleAction('temporary_pacemaker')} className="w-full p-5 bg-white/5 border border-brand-teal/20 rounded-3xl text-left hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all group">
                       <div className="flex items-center gap-2 mb-1">
                         <Activity size={14} className="text-brand-teal" />
                         <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-brand-teal">Temporary Pacemaker</h5>
                       </div>
                       <p className="text-[9px] text-slate-500 font-serif italic">Transvenous lead placement • Bridge to PPM</p>
                    </button>

                    <button onClick={() => handleAction('permanent_pacemaker')} className="w-full p-5 bg-white/5 border border-emerald-500/20 rounded-3xl text-left hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all group">
                       <div className="flex items-center gap-2 mb-1">
                         <ShieldCheck size={14} className="text-emerald-500" />
                         <h5 className="text-[12px] font-black text-white uppercase tracking-wider group-hover:text-emerald-500">Permanent Pacemaker (PPM)</h5>
                       </div>
                       <p className="text-[9px] text-slate-500 font-serif italic">Later consideration for CCU stabilization</p>
                    </button>
                  </div>
               </div>
             )}

             {crashCartTab === 'airway' && (
               <div className="grid grid-cols-1 gap-3 text-left">
                  <button onClick={() => handleAction('rescue_breaths')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/5 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Bag-Mask Ventilation</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">100% O2 • 1 breath every 6 seconds</p>
                  </button>
                  <button onClick={() => handleAction('intubate')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Endotracheal Intubation</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Laryngoscope + ETT • Direct Visualization</p>
                  </button>
                  <button onClick={() => handleAction('intubate')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-teal/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Supraglottic Airway (LMA)</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Blind insertion • Emergency rescue airway</p>
                  </button>
               </div>
             )}

             {crashCartTab === 'sedation' && (
               <div className="grid grid-cols-1 gap-3">
                  <button onClick={() => handleAction('give_sedation')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-rose-500/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Midazolam (Dormicum)</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Benzodiazepine • Procedural sedation / RSI</p>
                  </button>
                  <button onClick={() => handleAction('give_atracurium')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-rose-500/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Atracurium</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">NMBA • Neuromuscular blockade for RSI</p>
                  </button>
                  <button onClick={() => addLog("Propofol 100mg bolus given.", 'info')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-rose-500/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Propofol</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Induction agent • Rapid onset / Short duration</p>
                  </button>
               </div>
             )}

             {crashCartTab === 'circ' && (
               <div className="grid grid-cols-1 gap-3">
                  <button onClick={() => handleAction('establish_iv')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-blue/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">IV Access - Large Bore</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">18G or larger • Antecubital fossa preferred</p>
                  </button>
                  <button onClick={() => addLog("Intraosseous (IO) access established in proximal tibia.", 'success')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-blue/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">IO Cannulation</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">EZ-IO • Proximal Tibia / Humerus</p>
                  </button>
                  <button onClick={() => addLog("1L NS Bolus started.", 'info')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-brand-blue/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Fluid Resuscitation</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Normal Saline / lactated Ringer\'s</p>
                  </button>
                  <button onClick={() => handleAction('vagal_maneuver')} className="w-full p-5 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-white/50 transition-all group">
                     <h5 className="text-[12px] font-black text-white uppercase tracking-wider">Vagal Maneuvers</h5>
                     <p className="text-[9px] text-slate-500 font-serif italic mt-1">Valsalva / Carotid Massage • SVT first line</p>
                  </button>
               </div>
             )}
          </div>

          {/* QUICK START CPR BUTTON - Always Visible in Emergency */}
          <button 
            onClick={() => handleAction('start_cpr')}
            className={cn(
              "w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-4 transition-all shadow-2xl",
              (phase === 'SCENE' || phase === 'RHYTHM_CHECK') 
                ? "bg-rose-500 text-white shadow-rose-500/20 animate-pulse hover:scale-[1.02]" 
                : "bg-white/5 text-slate-600 cursor-default"
            )}
          >
            <HeartPulse size={20} /> Resume Chest Compressions
          </button>
        </div>
      </div>
      
      {zoomEcg && currentScenario?.imageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-sm" onClick={() => setZoomEcg(false)}>
          <button className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors" onClick={() => setZoomEcg(false)}>
            <X className="w-6 h-6" />
          </button>
          <img src={getProxyUrl(getRobustImageUrl(currentScenario.imageUrl))} alt="Enlarged ECG" className="max-w-full max-h-full object-contain mix-blend-screen" onClick={(e) => e.stopPropagation()} referrerPolicy="no-referrer" />
        </div>
      )}
    </div>
  );
}

