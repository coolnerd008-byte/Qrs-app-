import { ACADEMIA_PATHWAYS_1A } from './data-academia-1a';
import { ACADEMIA_PATHWAYS_1B } from './data-academia-1b';
import { ACADEMIA_PATHWAYS_2A } from './data-academia-2a';
import { ACADEMIA_PATHWAYS_2B } from './data-academia-2b';
import { ACADEMIA_PATHWAYS_FUND_IMAGE } from './data-academia-fund-image';
import { ACADEMIA_PATHWAYS_INTERV } from './data-academia-interv';
import { EXTRA_MOCK_QUESTIONS } from './data-questions-extra';
import { MORE_MOCK_QUESTIONS } from './data-questions-more';
import { EVEN_MORE_MOCK_QUESTIONS } from './data-questions-even-more';
import { EXTRA_REASONING_SCENARIOS } from './data-reasoning-extra';
import { generateMassiveQuestions, generateMassiveScenarios } from './data-generator';
import { MASSIVE_DIAGNOSTIC_CASES } from './data-diagnostic-massive';

export interface Question {
  id: string;
  type: 'MCQ' | 'IMAGE';
  category: 'FCPS' | 'ACC' | 'ESC' | 'EMERGENCY' | 'TOACS' | 'IHD' | 'EP' | 'HF' | 'VALVE' | 'IMAGE' | 'MYO' | 'CONG';
  topic: string;
  cluster?: ClusterId;
  mockSet?: number;
  vignette: string;
  image?: string;
  imageDescription?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  nextStep?: string;
  mechanisms?: string[]; // Step-by-step thinking
  guidelineTag?: string;
  trialReference?: string;
  optionRationales?: string[]; // "Why NOT others"
  urgencyLevel?: 'CRITICAL' | 'STABLE' | 'DECOMPENSATING';
}

export type ClusterId = string;

export interface Cluster {
  id: ClusterId;
  title: string;
  description: string;
  icon: any;
  priority: number;
  color: string;
  decisionPathways?: { short: string; detailed: string; notes?: string }[];
}

export const CLUSTERS: Cluster[] = [
  { 
    id: 'GEN_FUND', title: 'Fundamentals', description: 'Bedside examination, hemodynamics, and basic physiology.', priority: 1, color: '#0891B2', icon: 'Stethoscope',
    decisionPathways: [
      { 
        short: "JVP: a (atrial contraction), v (venous filling).", 
        detailed: "The jugular venous pulse reflects RA pressure. The 'a' wave occurs with atrial contraction; 'v' wave occurs with venous filling against a closed tricuspid valve.",
        notes: "Clinical Pearl: Large 'a' waves are seen in tricuspid stenosis and RV hypertrophy. Cannon 'a' waves suggest AV dissociation (VT or complete heart block)."
      },
      { 
        short: "Apex: 5th ICS, MCL. Displacement suggests LV dilatation.", 
        detailed: "The apical impulse is normally at the 4th or 5th intercostal space at the mid-clavicular line. Lateral or inferior displacement is a highly specific indicator of left ventricular enlargement.",
        notes: "Note: A sustained apex suggests pressure overload (LVH), while a displaced, diffuse apex suggests volume overload (dilated cardiomyopathy)."
      },
      { 
        short: "S3 volume gallop, S4 pressure stiff.", 
        detailed: "S3 (early diastole) signifies rapid ventricular filling into a dilated/compliant chamber (volume overload). S4 (late diastole) occurs during atrial contraction into a stiff, non-compliant ventricle (pressure overload).",
        notes: "Context: S3 is normal in children and athletes but pathological after age 40. S4 is almost always pathological, indicating reduced ventricular compliance."
      },
      { 
        short: "Murmur: MVP has mid-systolic click.", 
        detailed: "Mitral Valve Prolapse typically presents with a mid-systolic click followed by a late systolic murmur. Standing decreases preload, making the click occur earlier and the murmur longer/louder.",
        notes: "Dynamic Auscultation: Handgrip increases afterload, which decreases the LVOT gradient but increases MR severity. Squatting increases preload and afterload, delaying the click-murmur complex."
      },
      { 
        short: "Kussmaul: Constriction.", 
        detailed: "Kussmaul's sign is an abnormal paradoxical rise in JVP during inspiration. It is classically seen in Constrictive Pericarditis, Right Ventricular Infarction, and Restrictive Cardiomyopathy.",
        notes: "Differential: Kussmaul's is typically ABSENT in cardiac tamponade, helping to differentiate it from constriction."
      }
    ]
  },
  { 
    id: 'IHD', title: 'Ischemic Heart', description: 'CAD, ACS, and chronic stable angina management.', priority: 2, color: '#C2410C', icon: 'Zap',
    decisionPathways: [
      { 
        short: "ECG <10 mins; Troponin defines MI.", 
        detailed: "Door-to-ECG time should be <10 minutes. Elevated troponin (I or T) above the 99th percentile URL indicates myocardial necrosis. In the absence of ST-elevation, it defines NSTEMI versus unstable angina.",
        notes: "Urgency: Any delay in ECG can defer life-saving reperfusion. Troponin elevation takes 3-6 hours to manifest; serial testing is mandatory if initial is negative."
      },
      { 
        short: "TIMI Risk: 0-2 (Low), 3-4 (Int), 5-7 (High).", 
        detailed: "TIMI Risk Score for NSTEMI/UA predicts 14-day mortality, new/recurrent MI, or severe ischemia requiring urgent revascularization. Factors include Age ≥65, ≥3 CAD risk factors, Known CAD (stenosis ≥50%), Aspirin use in last 7 days, Severe angina (≥2 episodes in 24h), ST-segment deviation, and Elevated cardiac markers.",
        notes: "Utility: High TIMI score patients benefit most from an early invasive strategy (PCI within 24-48 hours)."
      },
      { 
        short: "Syntax Score: >33 prefers CABG.", 
        detailed: "The SYNTAX score characterizes coronary vasculature. A score >33 indicates high complexity where CABG shows clear survival benefit and lower MACE compared to PCI. Scores ≤22 often favor PCI if anatomy is suitable.",
        notes: "Decision Support: In diabetic patients with multivessel disease, CABG is generally preferred regardless of the SYNTAX score."
      },
      { 
        short: "DAPT: 12 mos post-ACS.", 
        detailed: "Dual Antiplatelet Therapy (typically Aspirin + P2Y12 inhibitor) is recommended for 12 months after Acute Coronary Syndrome regardless of stent type or medical management alone, unless high bleeding risk dictates otherwise.",
        notes: "Safety: The 12-month rule is standard, but the 'DAPT Score' or 'PRECISE-DAPT' can help tailor duration to individual bleeding/ischemic risk."
      },
      { 
        short: "LBBB in chest pain: Treat as STEMI.", 
        detailed: "New or presumably new Left Bundle Branch Block in the setting of ischemic symptoms is a STEMI equivalent. Sgarbossa criteria can be used to help identify acute occlusion in the setting of chronic LBBB.",
        notes: "Modified Sgarbossa: Concordant ST elevation ≥1mm in any lead with POSITIVE QRS complex is the most specific finding."
      }
    ]
  },
  { 
    id: 'HF', title: 'Heart Failure', description: 'HFrEF, HFpEF, and advanced therapy strategies.', priority: 3, color: '#0F172A', icon: 'Heart',
    decisionPathways: [
        { short: "HFrEF (EF <40%): Start ARNI + BB + MRA + SGLT2i.", detailed: "Modern GDMT (the 'Four Pillars') should be initiated as early as possible. Data suggests starting all classes in low doses simultaneously or in rapid sequence (weeks 1-4) is superior to slow traditional titration." },
        { short: "Beta Blockers: Metoprolol Succinate, Carvedilol, or Bisoprolol ONLY.", detailed: "Only Metoprolol Succinate (long-acting), Carvedilol, and Bisoprolol have proven mortality benefit in HFrEF. Atenolol and Metoprolol Tartrate are NOT indicated for heart failure." },
        { short: "SGLT2i: Dapagliflozin/Empagliflozin for all HF.", detailed: "SGLT2 inhibitors are now Class I for HFrEF, HFmrEF, and HFpEF. They provide early benefit in reducing HF hospitalizations and improving symptoms, often within days of initiation." },
        { short: "Switching from ACEi: Mandatory 36-hour washout.", detailed: "To prevent angioedema caused by dual inhibition of neprilysin and ACE, a 36-hour washout period is strictly required when switching from an ACE inhibitor to an ARNI (Sacubitril/Valsartan)." },
        { short: "Switching from ARB: No washout required.", detailed: "When transitioning from an ARB to an ARNI, no washout is needed. You may simply start the ARNI at the next scheduled dose timing." },
        { short: "Titration: Start low (24/26); target 97/103 mg bid.", detailed: "Standard starting dose for ARNI is 24/26 mg BID (if low dose ACE/ARB or ACE-naive) or 49/51 mg BID. Aim to up-titrate to the target dose of 97/103 mg BID as tolerated by BP." },
        { short: "MRA Initiation: K+ <5.0 and eGFR >30.", detailed: "Mineralocorticoid Receptor Antagonists (Spironolactone/Eplerenone) should only be started if Potassium is <5.0 mEq/L and creatinine clearance is >30 mL/min/1.73m² (or Cr <2.5 in men, <2.0 in women)." },
        { short: "MRA Maintenance: Monitor K+ q6 months.", detailed: "Regular monitoring of renal function and potassium is essential. Check 1 week post-initiation, at 1 month, then every 6 months or more frequently if clinically indicated." },
        { short: "Discontinue MRA: If K+ >5.5.", detailed: "If potassium levels exceed 5.5 mEq/L despite dietary adjustments or addition of potassium binders, MRA therapy should be reduced or discontinued to avoid life-threatening hyperkalemia." }
    ]
  },
  { 
    id: 'EP', title: 'Cardiac Tracings', description: 'Arrhythmias, channelopathies, and device management.', priority: 4, color: '#413C69', icon: 'Activity',
    decisionPathways: [
      { short: "AFib: CHA2DS2-VASc guided.", detailed: "Anticoagulation in atrial fibrillation is guided by the CHA2DS2-VASc score. Generally, a score ≥2 in men or ≥3 in women warrants oral anticoagulation (Class I). For a score of 1 in men or 2 in women, anticoagulation should be considered (Class IIa)." },
      { short: "Narrow: Adenosine.", detailed: "For stable narrow-complex supraventricular tachycardia (SVT), vagal maneuvers are first-line, followed by intravenous Adenosine (6mg then 12mg). It helps differentiate between AVNRT/AVRT and atrial flutter." },
      { short: "Wide: Unstable=DCCV, Stable=Amiodarone.", detailed: "All hemodynamically unstable wide-complex tachycardias require immediate synchronized Direct Current Cardioversion (DCCV). For stable VT, antiarrhythmics like Amiodarone or Procainamide may be used." },
      { short: "Brugada: Type 1.", detailed: "Type 1 Brugada pattern (coved ST elevation ≥2mm in ≥1 right precordial lead) is high risk for sudden cardiac death. ICD implantation is indicated if symptomatic (syncope or cardiac arrest)." },
      { short: "WPW: Avoid AV blockers.", detailed: "In Wolff-Parkinson-White syndrome with pre-excited AF, avoid AV nodal blocking agents (Beta-blockers, CCBs, Digoxin, Adenosine) as they may promote conduction over the accessory pathway, leading to VF." },
      { short: "SCD Athletes: HOCM/ARVC.", detailed: "The most common causes of sudden cardiac death in young athletes are Hypertrophic Cardiomyopathy (HOCM) and Arrhythmogenic Right Ventricular Cardiomyopathy (ARVC)." },
      { short: "AV Block: Mobitz II/3rd degree needs pacing.", detailed: "Second-degree Mobitz II and third-degree (complete) AV block signify advanced conduction system disease and usually require permanent pacemaker implantation regardless of symptoms." },
      { short: "Long QT: Avoid prolonging drugs.", detailed: "Patients with Congenital or Acquired Long QT Syndrome are at risk for Torsades de Pointes. Avoid QT-prolonging medications and maintain potassium/magnesium levels in the high-normal range." },
      { short: "Pacemaker: VVI vs DDD.", detailed: "Choosing between single-chamber (VVI) and dual-chamber (DDD) pacing depends on the patient's underlying rhythm and need for AV synchrony. DDD is generally preferred for sinus node dysfunction to maintain atrial kick." },
      { short: "AFib Ablation: Class I for symptomatic paroxysmal.", detailed: "Catheter ablation is now a Class I recommendation for symptomatic paroxysmal atrial fibrillation when antiarrhythmic drugs have failed or as first-line therapy in selected patients." }
    ]
  },
  { 
    id: 'VALVE', title: 'Valvular Medicine', description: 'Structural heart disease and transcatheter innovation.', priority: 5, color: '#0891B2', icon: 'ShieldCheck',
    decisionPathways: [
      { short: "AS: Area <1cm², Gradient >40mmHg.", detailed: "Severe Aortic Stenosis is defined by a valve area ≤1.0 cm², a mean gradient ≥40 mmHg, or a peak velocity ≥4.0 m/s. Symptoms (Angina, Syncope, Dyspnea) mandate intervention." },
      { short: "MR: Regurg volume >60ml (Pri) / >30ml (Sec).", detailed: "Mitral Regurgitation severity depends on whether it is primary (degenerative) or secondary (functional). Primary MR >60mL is severe; secondary MR >30mL is hemodynamically significant in HFrEF." },
      { short: "Mitral Stenosis: Area <1.5cm² significant.", detailed: "Symptoms usually develop when the mitral valve area is ≤1.5 cm². Moderate-to-severe MS often requires intervention if symptomatic or if pulmonary hypertension develops." },
      { short: "TAVI: Age >75/high risk.", detailed: "Transcatheter Aortic Valve Implantation (TAVI) is generally preferred over surgical replacement in patients >75 years old or those with high/prohibitive surgical risk." },
      { short: "SAD: Syncope/Angina/Dyspnea.", detailed: "The classic triad of symptoms in Aortic Stenosis. Once these appear, the average survival without valve replacement drops significantly (2-5 years)." },
      { short: "Bicuspid: Aorta root monitoring.", detailed: "Bicuspid Aortic Valve is associated with aortopathy. Serial monitoring of the aortic root and ascending aorta is required; surgery is indicated if diameter ≥5.5 cm (or ≥5.0 cm with risk factors)." },
      { short: "Endocarditis: Px only highest risk.", detailed: "Antibiotic prophylaxis for infective endocarditis is only indicated for high-risk patients (prosthetic valves, prior IE, certain congenital diseases) before dental procedures involving gingival manipulation." },
      { short: "Repair: Preferred in primary MR.", detailed: "Mitral valve repair is superior to replacement for primary MR due to better preservation of LV function and lower risk of long-term complications like thromboembolism or infection." },
      { short: "Paravalvular Leak: Transcatheter options.", detailed: "Significant paravalvular leaks (PVL) after prosthetic valve implantation causes heart failure or hemolysis. Many can now be closed percutaneously using specialized occlusion devices." },
      { short: "Mechanical: Warfarin required.", detailed: "Mechanical heart valves require lifelong anticoagulation with Vitamin K Antagonists (Warfarin). Target INR is typically 2.5 for aortic and 3.0 for mitral positions. DOACs are contraindicated." }
    ]
  },
  { 
    id: 'HTN', title: 'Prevention & HTN', description: 'Hypertension, lipids, and preventive cardiology.', priority: 6, color: '#64748B', icon: 'ShieldAlert',
    decisionPathways: [
        { short: "Targets: <130/80 (Gen), <140/90 (>65).", detailed: "General BP targets have shifted lower. According to ACC/AHA 2017, <130/80 is the target for most. ESC 2024 emphasizes <130/80 for all if tolerated, with 120-129 SBP preferred." },
        { short: "Secondary HTN: OSA, Renal, Aldo.", detailed: "Suspect secondary hypertension in patients with early onset (<30y), resistant hypertension, or sudden loss of BP control. Common causes include Obstructive Sleep Apnea, Renal Artery Stenosis, and Primary Aldosteronism." },
        { short: "Resistant HTN: Uncontrolled on 3 drugs.", detailed: "Resistant hypertension is defined as BP ≥140/90 despite treatment with three antihypertensive agents of different classes, typically including a diuretic, ACEi/ARB, and CCB at optimal doses." },
        { short: "LDL: <55mg/dL very high risk.", detailed: "For secondary prevention in very-high-risk patients, the ESC target for LDL-C is <55 mg/dL AND a reduction of ≥50% from baseline. ACC/AHA recommends <70 mg/dL as a threshold for adding non-statins." },
        { short: "Statin Intolerance: Alt. dose/drug.", detailed: "True statin intolerance is rare. Management involves a washout period, using a different statin (e.g., Rosuvastatin or Atorvastatin) at a lower or alternative-day dose, or adding Ezetimibe/PCSK9i." },
        { short: "DM: GLP-1/SGLT2i.", detailed: "In patients with Type 2 Diabetes and established ASCVD, GLP-1 receptor agonists and SGLT2 inhibitors are recommended to reduce major adverse cardiovascular events and heart failure hospitalizations." },
        { short: "Lp(a): Check once (>50mg/dL).", detailed: "Lipoprotein(a) is a genetically determined risk factor. Every adult should have it checked at least once. Levels >50 mg/dL (or >125 nmol/L) indicate significantly elevated cardiovascular risk." },
        { short: "CAC: Borderline decision.", detailed: "Coronary Artery Calcium (CAC) scoring is useful in asymptomatic patients with intermediate risk (5-20% 10-year risk) where the benefit of starting a statin is uncertain. A CAC of 0 points toward avoiding statins." },
        { short: "Metabolic Syndrome: 3/5 criteria.", detailed: "Defined by having at least 3 of: Abdominal obesity, High triglycerides, Low HDL, Hypertension (or on treatment), and High fasting glucose (or on treatment)." },
        { short: "Aspirin: Not routine.", detailed: "Aspirin for primary prevention is no longer routinely recommended for most adults >60y due to the lack of clear net benefit when considering bleeding risk. It remains foundational for secondary prevention." }
    ]
  },
  { 
    id: 'MYO', title: 'Myo/Cardiopathy', description: 'HCM, Amyloidosis, and Myocarditis diagnostics.', priority: 7, color: '#9A5D62', icon: 'Cpu',
    decisionPathways: [
      { short: "HCM: Septal ≥15mm.", detailed: "Hypertrophic Cardiomyopathy is usually defined as a wall thickness ≥15 mm in any segment (or ≥13 mm if family history present) that is not explained solely by loading conditions (like HTN)." },
      { short: "Amyloid: Strain 'cherry on top'.", detailed: "Apical sparing pattern on global longitudinal strain (GLS) is a highly specific marker for cardiac amyloidosis. Use T1 mapping and ECV on MRI for further confirmation." },
      { short: "AL Amyloid: IFE/FLC.", detailed: "Always screen for AL (light chain) amyloidosis using Serum/Urine Immunofixation Electrophoresis (IFE) and Serum Free Light Chain (FLC) assay. If positive, referral to hematology is urgent." },
      { short: "ATTR Amyloid: PYP Grade 2/3.", detailed: "Technetium-99m pyrophosphate (PYP) / bone scintigraphy with Grade 2 or 3 cardiac uptake is diagnostic for Transthyretin (ATTR) amyloidosis if a monoclonal protein has been excluded." },
      { short: "Myocarditis: MRI/Lake Louise.", detailed: "Diagnosis relies on Cardiac MRI using the updated Lake Louise Criteria, looking for myocardial edema and non-ischemic late gadolinium enhancement (LGE)." },
      { short: "Myocarditis: Restrict 3-6 mos.", detailed: "Patients with acute myocarditis should abstain from competitive sports and vigorous physical activity for at least 3 to 6 months to minimize risk of sudden death or heart failure progression." },
      { short: "HOCM: BB/Mavacamten.", detailed: "Beta-blockers are first-line for symptomatic obstructive HCM. Cardiac myosin inhibitors (e.g., Mavacamten) are now indicated for patients with persistent symptoms (New Guidelines 2024)." },
      { short: "Restrictive: Diuretics + Treat cause.", detailed: "Management focuses on careful diuresis. Unlike HFrEF, high doses of ACEi/BB are often poorly tolerated due to fixed stroke volume and restrictive filling patterns." },
      { short: "Sarcoid: Conduction system.", detailed: "Cardiac sarcoidosis often presents with high-degree AV block, ventricular arrhythmias, or heart failure. It requires specialized immunosuppressive therapy and often an ICD." },
      { short: "Chagas: Apex aneurysm+RBBB.", detailed: "Characteristic findings of Chagasic cardiomyopathy include left ventricular apical aneurysms and right bundle branch block (RBBB) on ECG." }
    ]
  },
  { 
    id: 'PERI', title: 'Pericardial', description: 'Pericarditis, Tamponade, and Constriction management.', priority: 8, color: '#692941', icon: 'AlertCircle',
    decisionPathways: [
        { short: "Acute Pericarditis: Diffuse ST elev/PR dep.", detailed: "Classic ECG findings include diffuse concave-upward ST-segment elevation and PR-segment depression (especially in II, aVF, and V2-V6), with PR elevation in aVR." },
        { short: "Tx: NSAIDs+Colchicine.", detailed: "First-line treatment is Aspirin or NSAIDs (e.g., Ibuprofen) combined with Colchicine (Class I). Colchicine reduces the risk of recurrence and improves the rate of remission." },
        { short: "Dressler: Delayed Post-MI.", detailed: "An immune-mediated pericarditis occurring weeks to months after myocardial infarction or cardiac surgery. Responds well to NSAIDs and Colchicine." },
        { short: "Recurrent: Rilonacept.", detailed: "For patients with recurrent pericarditis who are corticosteroid-dependent or failing standard therapy, interleukin-1 inhibitors like Rilonacept are now recommended (Class I)." },
        { short: "Tamponade: Beck triad.", detailed: "A clinical diagnosis characterized by Hypotension, Muffled heart sounds, and Elevated jugular venous pressure (Distended neck veins)." },
        { short: "Constriction: Square root sign.", detailed: "In constrictive pericarditis, the ventricular pressure tracing shows a characteristic 'dip-and-plateau' or 'square root' sign due to rapid early diastolic filling followed by abrupt halting." },
        { short: "Effusive-Constriction: Persists after drainage.", detailed: "Characterized by the persistence of elevated right atrial pressure and signs of constriction after the pericardial fluid has been drained." },
        { short: "Tamponade Phys: RA/RV collapse.", detailed: "Echocardiographic features include right atrial systolic collapse, right ventricular diastolic collapse, and significant respiratory variation in trans-valvular velocities." },
        { short: "Uremic: Hemodialysis.", detailed: "Uremic pericarditis is an indication for urgent or intensified hemodialysis. NSAIDs are often avoided due to bleeding risk and renal implications." }
    ]
  },
  { 
    id: 'CONG', title: 'Congenital', description: 'Adult congenital heart disease (ACHD) and shunts.', priority: 9, color: '#413C69', icon: 'Compass',
    decisionPathways: [
      { short: "ASD: Closure if RV enlargement.", detailed: "Closure of Secundum ASD is indicated if there is evidence of right ventricular volume overload (enlargement) or paradoxical embolism, regardless of symptoms." },
      { short: "Eisenmenger: Shunt reversal.", detailed: "Occurs when long-standing L-to-R shunting leads to pulmonary HTN and reversal to R-to-L shunting. Closure is contraindicated as it results in severe right heart failure." },
      { short: "Sinus Venosus: Anomalous pulm venous return.", detailed: "Sinus venosus ASD is often associated with partial anomalous pulmonary venous return (PAPVR), where pulmonary veins drain into the RA or SVC instead of the LA." },
      { short: "ToF: 4 cardinal features.", detailed: "Tetralogy of Fallot consists of: Ventricular Septal Defect (VSD), Overriding Aorta, Pulmonary Stenosis (RV outflow obstruction), and Right Ventricular Hypertrophy." },
      { short: "Coarctation: BP discrepancy.", detailed: "Usually presents as hypertension in the arms with diminished or delayed femoral pulses (radio-femoral delay) and a blood pressure discrepancy between the upper and lower extremities." },
      { short: "Fontan: Paradoxical JVD.", detailed: "The Fontan procedure diverts systemic venous return directly to the pulmonary arteries. Patients require careful monitoring for 'Fontan failure' (congestion, protein-losing enteropathy)." },
      { short: "Ebstein: Septal TV displacement.", detailed: "Apical displacement of the tricuspid valve septal and posterior leaflets. Associated with 'atrialization' of the RV, tricuspid regurgitation, and often WPW syndrome." },
      { short: "PDA: Continuous murmur.", detailed: "Patent Ductus Arteriosus presents with a 'machinery-like' continuous murmur heard best in the left infraclavicular area. Closure is indicated for LV volume overload." },
      { short: "Blalock-Taussig: Subclavian-Pulm artery.", detailed: "A palliative surgical shunt used to increase pulmonary blood flow in cyanotic heart disease (like ToF) by connecting the subclavian artery to the pulmonary artery." },
      { short: "TGA: Arterial/Atrial switch.", detailed: "Transposition of the Great Arteries. The arterial switch (Jatene) is the current standard, restoring anatomical ventriculo-arterial connection." }
    ]
  },
  { 
    id: 'IMAGE', title: 'Cardiac Imaging', description: 'Advanced ECG, Echo, CT, and MRI interpretation.', priority: 10, color: '#6366F1', icon: 'ImageIcon',
    decisionPathways: [
      { short: "LGE: Ischemic (subendo) vs Non-ischemic (mid/epi).", detailed: "Late Gadolinium Enhancement patterns: Ischemic (transmural or subendocardial) follow coronary territories; Non-ischemic (mid-wall or epicardial) suggest myocarditis, sarcoid, or idiopathic DCM." },
      { short: "CAC Score: 0/1-99/100-399/400+.", detailed: "Agatston Score: 0 (No calcification), 1-99 (Mild), 100-399 (Moderate), 400+ (Severe). Higher scores correlate strongly with increased risks of future MACE." },
      { short: "T1 Mapping: Fibrosis.", detailed: "Parametric T1 mapping and Extracellular Volume (ECV) calculation allow for quantification of diffuse myocardial fibrosis, often before LGE becomes visible." },
      { short: "GLS: Normal > -18%.", detailed: "Global Longitudinal Strain is a sensitive measure of LV function. A decrease in absolute value (e.g., from -20% to -12%) indicates subtle systolic dysfunction even if LVEF is normal." },
      { short: "TEE: LAA thrombus.", detailed: "Transesophageal Echo is the gold standard for excluded thrombus in the Left Atrial Appendage prior to cardioversion or AF ablation." },
      { short: "MPI: Reversible defect = Ischemia.", detailed: "Myocardial Perfusion Imaging comparing stress and rest. A reversible defect (seen only on stress) indicates inducible ischemia/viable myocardium." },
      { short: "Dobutamine Echo: Biphasic = Viable.", detailed: "Detection of hibernating myocardium. An initial improvement in wall motion at low dose followed by worsening at high dose (biphasic) is highly predictive of recovery after revascularization." },
      { short: "CT FFR: Functional significace.", detailed: "Non-invasive FFR-CT uses computational fluid dynamics to calculate pressure drops across stenoses seen on CTA, reducing the need for invasive diagnostic catheterization." },
      { short: "Agatston: Calcification.", detailed: "A standardized score used in Cardiac CT to quantify the amount of calcium in the coronary arteries. It is the single best predictor of future cardiovascular events in asymptomatic individuals." }
    ]
  },
  { 
    id: 'INTERV', title: 'Interventional', description: 'PCI, hemodynamic assessment, and catheter-based tools.', priority: 11, color: '#D97706', icon: 'Zap',
    decisionPathways: [
      { short: "Radial: Lower bleeding risk.", detailed: "Radial access (vs Femoral) significantly reduces major bleeding and access-site complications. It is now the preferred route for both diagnostic and interventional procedures (Class I)." },
      { short: "No-reflow: Microvascular obstruction.", detailed: "Poor distal flow after successful epicardial opening. Managed with intracoronary vasodilators like Adenosine, Nitroprusside, or Verapamil." },
      { short: "Perforation: Covered stent.", detailed: "Coronary artery perforation is a critical complication. Emergency management includes balloon tamponade, fluid resuscitation, and deployment of a covered stent." },
      { short: "LM PCI: IVUS/OCT indicated.", detailed: "Intravascular imaging (IVUS/OCT) is strongly recommended for Left Main PCI to optimize stent sizing, ensure adequate apposition, and confirm complete lesion coverage." },
      { short: "Impella/IABP: Support.", detailed: "Mechanical Circulatory Support (MCS) for high-risk PCI or cardiogenic shock. Impella provides more robust active hemodymanic support compared to passive counterpulsation with IABP." },
      { short: "Rotational: Calcified lesions.", detailed: "Rotational Atherectomy (diamond-tipped burr) is used for severely calcified lesions that cannot be dilated with conventional balloons, creating 'micro-fractures' in the calcium." },
      { short: "IVL (Lithotripsy): Shockwaves.", detailed: "Intravascular Lithotripsy uses sonic pressure waves to fracture both superficial and deep calcium, allowing for better stent expansion with lower risk of dissection compared to atherectomy." },
      { short: "OCT: Plaque.", detailed: "Optical Coherence Tomography provides near-histological resolution (10-15 microns), excellent for identifying plaque rupture, thrombus, and stent strut apposition." },
      { short: "J-CTO: Score.", detailed: "The Japan-Chronic Total Occlusion score predicts the success rate of percutaneous wiring within 30 minutes, based on calcification, bending, stumps, and lesion length." },
      { short: "Contrast Nephropathy: Hydrate.", detailed: "Prophylactic intravenous hydration with isotonic saline before and after the procedure remains the most effective intervention for preventing Contrast-Induced Acute Kidney Injury." }
    ]
  }
];


export interface LandmarkTrial {
  id: string;
  name: string;
  year: number;
  objective: string;
  population: string;
  results: string;
  conclusions: string;
  implications: string;
  category: ClusterId;
  executiveSummary?: string;
}

export interface GuidelineDelta {
  id: string;
  category: ClusterId;
  title: string;
  source?: string;
  previousVersion: string;
  newVersion: string;
  keyChanges: string[];
  clinicalImpact: string;
  executiveSummary?: string;
  societyConflict?: {
    acc: string;
    esc: string;
    delta: string;
  };
}

export interface ClinicalReference {
  id: string;
  title: string;
  url: string;
  category: ClusterId | 'ECG' | 'ECHO' | 'GUIDELINES' | 'TRIALS';
  source: string;
  description: string;
  thumbnail?: string;
}

export interface AcademiaPathway {
  id: string;
  cluster: ClusterId;
  title: string;
  source: string;
  pathways: {
    title: string;
    microScenario?: string;
    trigger: string;
    decision: string;
    pitfall: string;
    rationale: string;
    closureScenario?: string;
    nextStepsQuiz?: {
      question: string;
      options: {
        label: string;
        isCorrect: boolean;
        explanation?: string;
      }[];
    };
  }[];
}

const rawAcademiaPathways: AcademiaPathway[] = [
  ...ACADEMIA_PATHWAYS_1A,
  ...ACADEMIA_PATHWAYS_1B,
  ...ACADEMIA_PATHWAYS_2A,
  ...ACADEMIA_PATHWAYS_2B,
  ...ACADEMIA_PATHWAYS_FUND_IMAGE,
  ...ACADEMIA_PATHWAYS_INTERV
];

export const ACADEMIA_PATHWAYS: AcademiaPathway[] = rawAcademiaPathways;

export const CLINICAL_REFERENCES: ClinicalReference[] = [
  {
    id: 'ref-ecg-1',
    title: 'ECG Library - Life in the Fast Lane',
    url: 'https://litfl.com/ecg-library/',
    category: 'ECG',
    source: 'LITFL',
    description: 'Comprehensive ECG library with thousands of cases, patterns, and expert analysis.',
    thumbnail: 'https://litfl.com/wp-content/uploads/2018/10/LITFL-Logo-1.png'
  },
  {
    id: 'ref-echo-1',
    title: 'Echo Library - Life in the Fast Lane',
    url: 'https://litfl.com/echocardiography-v-book/',
    category: 'ECHO',
    source: 'LITFL',
    description: 'Detailed echocardiography cases and imaging tutorials.',
    thumbnail: 'https://litfl.com/wp-content/uploads/2018/10/LITFL-Logo-1.png'
  },
  {
    id: 'ref-trials-1',
    title: 'WikiJournalClub Cardiology',
    url: 'https://www.wikijournalclub.org/wiki/Category:Cardiology',
    category: 'TRIALS',
    source: 'WikiJournalClub',
    description: 'Expert summaries of clinical trials in cardiology.',
  },
  {
    id: 'ref-jacc-1',
    title: 'JACC Guidelines',
    url: 'https://www.jacc.org/guidelines',
    category: 'GUIDELINES',
    source: 'JACC',
    description: 'The definitive source for ACC/AHA cardiovascular guidelines.',
  },
  {
    id: 'ref-esc-1',
    title: 'ESC Practice Guidelines',
    url: 'https://www.escardio.org/guidelines/clinical-practice-guidelines/',
    category: 'GUIDELINES',
    source: 'ESC',
    description: 'Official clinical practice guidelines from the European Society of Cardiology.',
  }
];

export const MOCK_QUESTIONS: Question[] = [
  ...EXTRA_MOCK_QUESTIONS,
  ...MORE_MOCK_QUESTIONS,
  ...EVEN_MORE_MOCK_QUESTIONS,
  ...generateMassiveQuestions()
];

export const LANDMARK_TRIALS: LandmarkTrial[] = [
  // --- HF (Heart Failure) ---
  {
    id: 't-hf-1', name: 'DAPA-HF', year: 2019, category: 'HF',
    objective: 'SGLT2i (Dapagliflozin) in HFrEF regardless of diabetes status.',
    population: '4,744 pts with HFrEF (EF ≤40%), NYHA II-IV.',
    results: '26% RRR in composite of CV death or worsening HF.',
    conclusions: 'Dapagliflozin markedly reduces death and HF hospitalization in HFrEF.',
    implications: 'Established SGLT2i as the 4th pillar of GDMT for HFrEF (Class I).',
    executiveSummary: 'Prior to this, SGLT2i were seen as diabetes drugs. DAPA-HF shifted them to foundational cardiology medication.'
  },
  {
    id: 't-hf-2', name: 'PARADIGM-HF', year: 2014, category: 'HF',
    objective: 'ARNI (Sacubitril/Valsartan) vs ACEi (Enalapril) in HFrEF.',
    population: '8,442 pts with HFrEF (EF ≤40%) on GDMT.',
    results: '20% RRR in CV death or HF hospitalization; 16% reduction in all-cause mortality.',
    conclusions: 'ARNI is superior to ACE inhibition in reducing death and hospitalization.',
    implications: 'ACEi/ARB should be replaced by ARNI in symptomatic HFrEF (Class I).',
    executiveSummary: 'The first trial in decades to show a significant mortality benefit over ACE inhibitors in heart failure.'
  },
  {
    id: 't-hf-3', name: 'EMPEROR-Preserved', year: 2021, category: 'HF',
    objective: 'Empagliflozin in HFpEF (EF >40%).',
    population: '5,988 pts with heart failure and EF >40%.',
    results: '21% RRR in CV death or HF hospitalization, driven by reduced hospitalizations.',
    conclusions: 'Empagliflozin is the first drug to show definitive benefit in HFpEF.',
    implications: 'Class I recommendation for SGLT2i in HFpEF management.',
    executiveSummary: 'Cracked the "HFpEF nut" where many previous trials (TOPCAT, PARAGON) failed to reach primary endpoints.'
  },
  {
    id: 't-hf-4', name: 'COAPT', year: 2018, category: 'HF',
    objective: 'Transcatheter Mitral Valve Repair (MitraClip) in secondary MR.',
    population: '614 pts with HFrEF and moderate-to-severe secondary MR.',
    results: '47% RRR in HF hospitalizations and 38% reduction in mortality at 2 years.',
    conclusions: 'MitraClip + GDMT is superior to GDMT alone for heart failure with secondary MR.',
    implications: 'Class I recommendation for TEER in selected HFrEF patients with severe secondary MR.',
    executiveSummary: 'Contrasted with MITRA-FR, showing that patient selection (proportionate vs disproportionate MR) is key.'
  },
  {
    id: 't-hf-5', name: 'PARAGON-HF', year: 2019, category: 'HF',
    objective: 'ARNI vs Valsartan in HFpEF.',
    population: '4,822 pts with HF and LVEF ≥45%.',
    results: 'Narrowly missed statistical significance (P=0.06). Reduction in HF hospitalizations seen in women and lower EF range (45-57%).',
    conclusions: 'ARNI did not significantly reduce the primary endpoint in the overall HFpEF population.',
    implications: 'Led to FDA approval for ARNI in "heart failure with mid-range EF" (Class IIb).',
    executiveSummary: 'While statistically a "negative" trial, it defined the treatment subgroup of patients with borderline EF.'
  },
  {
    id: 't-hf-6', name: 'TOPCAT', year: 2014, category: 'HF',
    objective: 'Spironolactone in HFpEF.',
    population: '3,445 pts with symptomatic HF and LVEF ≥45%.',
    results: 'No significant difference in the primary composite endpoint.',
    conclusions: 'Spironolactone did not improve outcomes in HFpEF overall.',
    implications: 'Regional differences (Americas vs Russia/Georgia) suggested benefit in well-selected patients.',
    executiveSummary: 'Clouded by concerns about patient enrollment and drug adherence in Eastern European sites.'
  },

  // --- IHD / ACS ---
  {
    id: 't-ihd-1', name: 'ISCHEMIA', year: 2020, category: 'IHD',
    objective: 'Invasive vs Conservative strategy in stable CAD with moderate-severe ischemia.',
    population: '5,179 pts with stable CAD and moderate-severe ischemia on stress testing.',
    results: 'No difference in primary composite of CV death, MI, or hospitalization for UA/HF/Cardiac Arrest.',
    conclusions: 'Invasive strategy does not reduce major CV events compared to optimal medical therapy alone.',
    implications: 'Medical therapy is an appropriate first-line strategy for stable CAD; PCI is primarily for symptom relief.',
    executiveSummary: 'Challenged the assumption that "fixing the plumbing" reduces heart attacks in stable patients.'
  },
  {
    id: 't-ihd-2', name: 'COMPLETE', year: 2019, category: 'IHD',
    objective: 'Complete vs Culprit-only revascularization in STEMI with multi-vessel disease.',
    population: '4,041 pts with STEMI and non-culprit lesions.',
    results: 'Complete revascularization significantly reduced CV death or MI.',
    conclusions: 'Stenting non-culprit lesions in STEMI patients reduces future hard events.',
    implications: 'Class I recommendation for complete revascularization during the index admission or shortly after.',
    executiveSummary: 'Settled the debate on whether to touch non-infarct related arteries in the acute setting.'
  },
  {
    id: 't-ihd-3', name: 'PLATO', year: 2009, category: 'IHD',
    objective: 'Ticagrelor vs Clopidogrel in ACS.',
    population: '18,624 pts with ACS (STEMI and NSTE-ACS).',
    results: 'Significant reduction in CV death, MI, or stroke with Ticagrelor (9.8% vs 11.7%).',
    conclusions: 'Ticagrelor is superior to clopidogrel in ACS without increasing overall major bleeding.',
    implications: 'Class I recommendation for potent P2Y12 inhibitors in ACS.',
    executiveSummary: 'Foundational trial for the transition away from clopidogrel in high-risk ACS management.'
  },
  {
    id: 't-ihd-4', name: 'COURAGE', year: 2007, category: 'IHD',
    objective: 'PCI + OMT vs OMT alone in stable CAD.',
    population: '2,287 pts with stable CAD and objective evidence of ischemia.',
    results: 'No difference in death, MI, or other major CV events over 4.6 years.',
    conclusions: 'Initial PCI does not reduce death or MI in stable patients compared to medical therapy.',
    implications: 'Shifted stable CAD management towards medical therapy first.',
    executiveSummary: 'The first "seismic shift" away from routine angioplasty for stable "blockages".'
  },
  {
    id: 't-ihd-5', name: 'SYNTAX', year: 2009, category: 'IHD',
    objective: 'CABG vs PCI (DES) for triple-vessel or left main CAD.',
    population: '1,800 pts with complex multi-vessel disease.',
    results: 'CABG was superior to PCI in high-complexity disease (SYNTAX score >32) for major adverse events.',
    conclusions: 'Surgery remains the gold standard for complex multi-vessel coronary disease.',
    implications: 'Introduced the SYNTAX score to guide revascularization decisions (Heart Team).',
    executiveSummary: 'Proved that the complexity of coronary anatomy determines the best mode of bypass.'
  },

  // --- HTN / Lipids ---
  {
    id: 't-htn-1', name: 'SPRINT', year: 2015, category: 'HTN',
    objective: 'Intensive BP target (<120 mmHg) vs Standard (<140 mmHg).',
    population: '9,361 pts with high CV risk but without diabetes.',
    results: 'Intensive target reduced CV events by 25% and all-cause mortality by 27%.',
    conclusions: 'Targeting SBP <120 improves survival in high-risk non-diabetic patients.',
    implications: 'Led to the 2017 ACC/AHA guideline shift to define HTN as >130/80 mmHg.',
    executiveSummary: 'The most influential hypertension trial of the last decade, though debate remains on office BP measurement methods.'
  },
  {
    id: 't-lipid-1', name: 'FOURIER', year: 2017, category: 'HTN',
    objective: 'Evolocumab (PCSK9i) in stable ASCVD.',
    population: '27,564 pts with established ASCVD and LDL ≥70 on statins.',
    results: '15% RRR in primary composite endpoint; LDL reduced by ~59% to a median of 30 mg/dL.',
    conclusions: 'PCSK9 inhibitors reduce CV events in stable high-risk patients.',
    implications: 'Class I/IIa recommendations for PCSK9i in very high-risk patients not at target.',
    executiveSummary: 'Showed that "lower is better" for LDL-C down to levels previously thought unnaturally low.'
  },
  {
    id: 't-lipid-2', name: 'REDUCE-IT', year: 2018, category: 'HTN',
    objective: 'Icosapent Ethyl (high-dose EPA) in high-risk pts with elevated triglycerides.',
    population: '8,179 pts with elevated TG (135–499) and established ASCVD or diabetes + risk factors.',
    results: '25% RRR in primary composite MACE.',
    conclusions: 'Pure EPA significantly reduces CV events in high-risk patients with hypertriglyceridemia.',
    implications: 'Class IIa recommendation for Icosapent Ethyl in persistent hypertriglyceridemia.',
    executiveSummary: 'Distinguished pure EPA from mixed omega-3 supplements, which have mostly failed in trials.'
  },

  // --- EP (Electrophysiology) ---
  {
    id: 't-ep-1', name: 'CASTLE-AF', year: 2018, category: 'EP',
    objective: 'AF Ablation vs Medical Therapy in HFrEF.',
    population: '363 pts with HFrEF (EF ≤35%) and paroxysmal or persistent AF.',
    results: 'Significant reduction in death or HF hospitalization (28.5% vs 44.6%).',
    conclusions: 'Ablation significantly improves outcomes in heart failure patients with AF.',
    implications: 'Class I recommendation for AF ablation in HFrEF to improve survival and reduce hospitalizations.',
    executiveSummary: 'A landmark for the "rhythm control" strategy in heart failure, showing it saves lives.'
  },
  {
    id: 't-ep-2', name: 'CABANA', year: 2019, category: 'EP',
    objective: 'Catheter Ablation vs Medical Therapy for AF.',
    population: '2,204 pts with paroxysmal or persistent AF.',
    results: 'No significant difference in primary composite (intention-to-treat); however, sub-analyses showed quality of life benefit.',
    conclusions: 'Ablation is highly effective for symptoms and QoL, even if primary mortality endpoints were missed in ITT.',
    implications: 'Class I recommendation for ablation for symptom control in AF.',
    executiveSummary: 'Trial was hampered by high crossover rates, but confirmed ablation as the gold standard for rhythm control.'
  },

  // --- Valve ---
  {
    id: 't-valve-1', name: 'PARTNER 3', year: 2019, category: 'VALVE',
    objective: 'TAVR vs SAVR in low-risk patients with severe symptomatic AS.',
    population: '1,000 pts with low surgical risk (STS <4%).',
    results: 'TAVR was superior to surgery for the composite of death, stroke, or rehospitalization (8.5% vs 15.1%).',
    conclusions: 'TAVR is a safe and effective alternative to surgery even in low-risk patients.',
    implications: 'Expanded TAVR indications to low-risk surgical candidates (Class I).',
    executiveSummary: 'The final frontier for TAVR, moving it from "salvage only" to the primary option for many AS patients.'
  },
  {
    id: 't-ihd-6', name: 'ORBITA', year: 2018, category: 'IHD',
    objective: 'PCI vs Placebo (Sham Procedure) in stable single-vessel CAD.',
    population: '200 pts with severe single-vessel stenosis and ischemia.',
    results: 'No significant difference in exercise time increase between PCI and sham.',
    conclusions: 'The placebo effect of PCI is powerful; in single-vessel stable disease, it may not improve exercise capacity over OMT.',
    implications: 'Reinforced the importance of medical therapy and patient expectation management in stable CAD.',
    executiveSummary: 'The first sham-controlled trial of PCI, which shocked the cardiology community.'
  },
  {
    id: 't-hf-7', name: 'SOLVD-Treatment', year: 1991, category: 'HF',
    objective: 'Enalapril in HFrEF.',
    population: '2,569 pts with EF ≤35%.',
    results: '16% reduction in mortality and 26% reduction in HF hospitalization.',
    conclusions: 'ACE inhibitors improve survival and reduce HF progression.',
    implications: 'Established ACEi as the first foundational pillar of GDMT.',
    executiveSummary: 'The cornerstone of heart failure therapy for over 30 years.'
  },
  {
    id: 't-ihd-7', name: 'BARI 2D', year: 2009, category: 'IHD',
    objective: 'Revascularization vs OMT in Diabetic patients with stable CAD.',
    population: '2,368 diabetic patients.',
    results: 'No significant difference in death or major CV events between revascularization and medical therapy.',
    conclusions: 'OMT is an appropriate initial strategy for diabetic patients with stable coronary disease.',
    implications: 'Emphasized aggressive risk factor control in diabetics regardless of anatomy.',
    executiveSummary: 'Proved that being diabetic doesn\'t automatically mean you need a stent if your symptoms are controlled.'
  },
  {
    id: 't-ep-4', name: 'AFFIRM', year: 2002, category: 'EP',
    objective: 'Rate control vs Rhythm control in AF.',
    population: '4,060 pts with AF.',
    results: 'No difference in mortality; slightly more hospitalizations and side effects in the rhythm control arm.',
    conclusions: 'Basic rate control is equivalent to rhythm control using older antiarrhythmics.',
    implications: 'Led to a decade of "rate control first" strategy before modern ablation trials changed the field.',
    executiveSummary: 'The trial that defined "rate vs rhythm" for 20 years until the ablation era arrived.'
  },
  {
    id: 't-ihd-8', name: 'STICHES', year: 2016, category: 'IHD',
    objective: 'Long-term survival with CABG in ischemic cardiomyopathy.',
    population: '1,212 patients with LVEF ≤35% and CAD.',
    results: 'All-cause mortality was 58.9% in the CABG group compared with 66.1% in the medical-therapy group (HR 0.84, P=0.005).',
    conclusions: 'CABG provides long-term survival benefit in heart failure patients with CAD.',
    implications: 'Foundational evidence for surgical revascularization in HFrEF.',
    executiveSummary: 'The 10-year follow-up of STICH proved that surgery beats medicine for survival in "sick hearts" caused by CAD.'
  },
  {
    id: 't-ihd-9', name: 'FAME 2', year: 2012, category: 'IHD',
    objective: 'FFR-guided PCI vs OMT in stable CAD.',
    population: '888 patients with at least one hemodynamically significant stenosis (FFR ≤0.80).',
    results: 'FFR-guided PCI significantly reduced the need for urgent revascularization compared to OMT.',
    conclusions: 'Stenting lesions that are functionally significant improves outcomes.',
    implications: 'Reinforced FFR-guided strategy in stable ischemic heart disease.',
    executiveSummary: 'Showed that if a lesion actually causes ischemia (FFR ≤0.80), fixing it prevents future urgent issues.'
  },
  {
    id: 't-hf-8', name: 'EMPA-REG OUTCOME', year: 2015, category: 'HF',
    objective: 'Cardiovascular outcomes of Empagliflozin in Type 2 Diabetes.',
    population: '7,020 patients with T2DM and high CV risk.',
    results: 'Mean follow-up 3.1 years: 14% RRR in MACE, 38% RRR in CV death, 35% RRR in HF hospitalization.',
    conclusions: 'SGLT2 inhibitors reduce major CV events and HF hospitalizations in high-risk T2DM.',
    implications: 'Birth of SGLT2i as a cardiovascular-protective class (Class I).',
    executiveSummary: 'Unexpectedly found that a diabetes drug was a potent heart failure preventative.'
  },
  {
    id: 't-hf-9', name: 'STRONG-HF', year: 2022, category: 'HF',
    objective: 'Rapid titration of GDMT vs standard care after acute HF hospitalization.',
    population: '1,078 patients hospitalized for acute HF.',
    results: '34% RRR in the composite of HF readmission or all-cause death at 180 days with rapid titration.',
    conclusions: 'Intensive, rapid up-titration of GDMT starting pre-discharge is safe and superior.',
    implications: 'Changed guidelines to mandate early, rapid titration of the four pillars post-discharge.',
    executiveSummary: 'Proved the "go slow, start low" mantra is outdated; fast titration saves lives immediately after discharge.'
  },
  {
    id: 't-lipid-4', name: 'IMPROVE-IT', year: 2015, category: 'HTN',
    objective: 'Ezetimibe added to Statin therapy post-ACS.',
    population: '18,144 patients stabilized after ACS with LDL 50-100 mg/dL.',
    results: '6.4% RRR in major CV events; LDL lowered by additional 24%.',
    conclusions: 'Non-statin LDL lowering with ezetimibe further reduces CV risk.',
    implications: 'Class I recommendation for addition of ezetimibe in high-risk patients.',
    executiveSummary: 'Validated that lowering LDL, regardless of the mechanism, improves outcomes.'
  }
];

export const GUIDELINE_DELTAS: GuidelineDelta[] = [
  {
    id: 'd-esc-htn-2024', category: 'HTN', title: 'ESC 2024 Elevated Blood Pressure and Hypertension',
    previousVersion: '2018 ESC/ESH: Hypertension defined as ≥140/90 mmHg. Targets were generally <140/90, and <130/80 if tolerated.',
    newVersion: '2024 ESC: New category "Elevated BP" (120-129/70-79 mmHg). Target is 120-129 SBP for most.',
    keyChanges: ['Reclassification of normal BP to Non-Elevated, Elevated, and Hypertension', 'Preference for Renal Denervation in resistant HTN', 'Lower BP targets generally <130/80'],
    clinicalImpact: 'CRITICAL - Major shift redefining blood pressure categories and aggressively lowering target thresholds.',
    societyConflict: {
        acc: '2017 ACC/AHA uses 130/80 as the cutoff for Stage 1 Hypertension.',
        esc: '2024 ESC keeps 140/90 as the cutoff for Hypertension but adds "Elevated BP" (120-129) and targets 120-129 for treatment.',
        delta: 'Terminology varies (Elevated vs Stage 1) but clinical practice aligns on aggressive targets for high-risk cohorts.'
    }
  },
  {
    id: 'd-esc-afib-2024', category: 'EP', title: 'ESC 2024 Atrial Fibrillation Guidelines',
    previousVersion: '2020 ESC: Focus on the "ABC" pathway (Anticoagulation, Better symptom control, Cardiovascular risk reduction).',
    newVersion: '2024 ESC: AF-CARE pathway (Comorbidity management, Anticoagulation, Rate/Rhythm, Evaluation).',
    keyChanges: ['Integration of clinical AF and subclinical AHRE', 'Broader early rhythm control strategy recommendations', 'Emphasis on shared decision-making and patient care pathways'],
    clinicalImpact: 'HIGH - Focus on holistic AF care and formalized assessment of subclinical AF.',
    societyConflict: {
        acc: '2023 ACC/AHA/HRS uses a 4-stage model (At risk, Pre-AF, Clinical AF, Permanent AF).',
        esc: '2024 ESC prefers the CARE pathway and simpler AHRE categorization.',
        delta: 'ACC focus on progression staging vs ESC focus on holistic management pillars.'
    }
  },
  {
    id: 'd-esc-ccs-2024', category: 'IHD', title: 'ESC 2024 Chronic Coronary Syndromes',
    previousVersion: '2019 ESC: Emphasized PTP (Pre-test probability) and allowed both CTA or functional imaging.',
    newVersion: '2024 ESC: Anatomical evaluation with CTA is the strong preferred initial gatekeeper.',
    keyChanges: ['Class I for CTA as initial test', 'Deferred PCI based on FFR/iFR safety reinforced', 'GLP-1 RA recommendations incorporated for diabetic CCS patients'],
    clinicalImpact: 'CRITICAL - Cements anatomical testing as the primary gatekeeper for CCS diagnosis.',
    societyConflict: {
        acc: '2023 ACC multi-society guidelines also favor CTA but maintain functional imaging as a more equal option for older/calcified patients.',
        esc: '2024 ESC is more aggressive in pushing for CTA in almost all intermediate-risk patients.',
        delta: 'The ESC 2024 guideline makes CTA the "true" first-line test for most diagnostic pathways.'
    }
  },
  {
    id: 'd-esc-paad-2024', category: 'INTERV', title: 'ESC 2024 Peripheral Arterial and Aortic Diseases',
    previousVersion: '2017 PAAD Guidelines.',
    newVersion: 'Comprehensive coverage linking aortic and peripheral vascular issues with genetics and inflammation.',
    keyChanges: ['Genetic testing mandates for young aortic disease', 'Strict LDL/BP control for PAD', 'Endovascular-first approaches for aorto-iliac disease expanded'],
    clinicalImpact: 'HIGH - Merges vascular beds into a unified systemic atherosclerotic / genetic approach.'
  },
  {
    id: 'd-acc-hcm-2024', category: 'MYO', title: 'ACC/AHA 2024 Hypertrophic Cardiomyopathy',
    previousVersion: '2020 ACC/AHA HCM.',
    newVersion: 'Incorporation of Cardiac Myosin Inhibitors (Mavacamten, Aficamten) into routine care logic.',
    keyChanges: ['Myosin inhibitors Class I/IIa for symptomatic obstructive HCM', 'Updated SCD risk stratification including MRI LGE', 'Vigorous exercise permissible after shared decision making'],
    clinicalImpact: 'CRITICAL - Pharmacological breakthrough fundamentally changing surgical septal reduction indications.'
  },
  {
    id: 'd-lipid-2026', category: 'HTN', title: 'ACC/AHA/ESC 2026 Joint Dyslipidemia Guidelines',
    previousVersion: '2019/2018 separated guidelines.',
    newVersion: 'A global unified algorithm for lipid management with aggressive universal <55 mg/dL targets for secondary prevention.',
    keyChanges: ['Universal LDL-C targets unifed at <55 mg/dL for secondary prevention', 'First-line PCSK9i recommendation for familial hypercholesterolemia', 'CRISPR-based therapies acknowledged as definitive treatments'],
    clinicalImpact: 'CRITICAL - Paradigm shift standardizing aggressive lipid targets globally.'
  },
  {
    id: 'd-ihd-2026', category: 'IHD', title: 'ACC/AHA/SCAI 2026 Revascularization Guidelines',
    previousVersion: '2021 Revascularization Guidelines.',
    newVersion: '2026 focus on personalized PCI vs CABG risk models and bioresorbable advancements.',
    keyChanges: ['AI-driven functional assessment algorithms', 'New IVUS/OCT mandates for all complex PCI', 'Shorter DAPT durations with new P2Y12 inhibitors'],
    clinicalImpact: 'CRITICAL - Shifts towards zero-contrast PCI protocols and image-guided precision.'
  },
  {
    id: 'd-hf-2026', category: 'HF', title: 'ESC 2026 Heart Failure Comprehensive Guidelines',
    previousVersion: '2024 tailored updates.',
    newVersion: 'Integration of gene-editing therapies and AI-remote monitoring.',
    keyChanges: ['Redefined HFmrEF targets', 'Biomarker-guided ambulatory management Class 1a', 'Early ARNI initiation in hospital without ACEi prep'],
    clinicalImpact: 'CRITICAL - Paradigm shift towards hyper-precise medication titration.'
  },
  {
    id: 'd-htn-2026', category: 'HTN', title: 'ISH 2026 Global Hypertension Guidelines',
    previousVersion: '2020 ISH Guidelines.',
    newVersion: 'Harmonized 120/80 target globally with emphasis on renal denervation for resistant cases.',
    keyChanges: ['Renal denervation Class IIa for resistant HTN', 'Quadruple ultra-low-dose combo pills', '24h ambulatory monitoring as primary diagnostic tool'],
    clinicalImpact: 'HIGH - Changes the definition of normal vs elevated BP on a global scale.'
  },
  {
    id: 'd-af-2026', category: 'EP', title: 'ACC/AHA/HRS 2026 Atrial Fibrillation',
    previousVersion: '2023 AF Guidelines.',
    newVersion: 'Pulsed Field Ablation (PFA) as first-line therapy for symptomatic paroxysmal AF.',
    keyChanges: ['PFA standard of care', 'Factor XI inhibitors replacing DOACs in high bleeding risk', 'Wearables integration for formal diagnosis'],
    clinicalImpact: 'CRITICAL - Major shift from pharmacological rhythm control to early invasive PFA.'
  },
  {
    id: 'd-valve-2026', category: 'VALVE', title: 'AHA/ACC 2026 Valvular Heart Disease',
    previousVersion: '2020 VHD Guidelines.',
    newVersion: 'Asymptomatic severe AS early intervention and TAVR in younger patients.',
    keyChanges: ['TAVR age thresholds further lowered', 'Early surgery for asymptomatic severe MR', 'Transcatheter edge-to-edge repair (TEER) expansions'],
    clinicalImpact: 'HIGH - Earlier interventions before irreversible myocardial fibrosis occurs.'
  },
  {
    id: 'd-lipid-1', category: 'HTN', title: 'ACC/AHA 2018 Blood Cholesterol Guideline',
    previousVersion: 'Treat to generalized intensity without specific target numbers (2013).',
    newVersion: 'Reintroduction of LDL thresholds (e.g., <70 mg/dL) for adding non-statin therapies in high-risk.',
    keyChanges: ['Very high risk ASCVD category', 'Ezetimibe first-line non-statin', 'PCSK9i threshold guidelines'],
    clinicalImpact: 'HIGH - Structured escalation of lipid-lowering therapies.'
  },
  {
    id: 'd-hf-1', category: 'HF', title: 'ESC 2024 Heart Failure Update',
    previousVersion: 'SGLT2i reserved for specific populations.',
    newVersion: 'Foundational Class 1 for all HF phenotypes.',
    keyChanges: ['Pillar concurrency', 'Early titration', 'NT-proBNP monitoring'],
    clinicalImpact: 'CRITICAL - Prevents early readmissions.'
  },
  {
    id: 'd-ihd-1', category: 'IHD', title: 'ACC/AHA 2023 Chronic CAD',
    previousVersion: 'Focus on stenting for stable lesions.',
    newVersion: 'CT angiography as first-line diagnostic gatekeeper.',
    keyChanges: ['CT first', 'CAD-RADS 2.0', 'Functional assessment preference'],
    clinicalImpact: 'HIGH - Reduces diagnostic cath burden.'
  },
  {
    id: 'gd-h-1',
    title: '2022 AHA/ACC/HFSA Heart Failure Guidelines',
    source: 'ACC/AHA/HFSA',
    category: 'HF',
    previousVersion: '2013 ACC/AHA HF Guidelines and 2017 Focused Update.',
    newVersion: 'AHA/ACC/HFSA 2022 Comprehensive Guideline for the Management of Heart Failure.',
    clinicalImpact: 'CRITICAL - Establishing the four pillars of HFrEF care as Class 1 across the board.',
    keyChanges: [
      'SGLT2i given Class 1 recommendation for all patients with symptomatic HFrEF.',
      'Refined HRmrEF and HFpEF definitions and management.',
      'Emphasis on secondary prevention and value-based care in HF.',
      'Inclusion of new therapies for amyloidosis (Tafamidis).'
    ]
  },
  {
    id: 'gd-h-2',
    title: '2023 ESC Focused Update on HF',
    source: 'ESC',
    category: 'HF',
    previousVersion: '2021 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure.',
    newVersion: '2023 Focused Update on the diagnosis and treatment of acute and chronic heart failure.',
    clinicalImpact: 'HIGH - Focus on co-morbidities and rapid implementation.',
    keyChanges: [
      'Strong recommendation for intravenous iron in iron-deficient HF patients.',
      'Confirmation of SGLT2i benefit in HFpEF and HFmrEF (Class I).',
      'Guidance on managing HF in patients with chronic kidney disease.'
    ]
  }
];




export interface ClinicalSimulation {
  id: string;
  title: string;
  cluster: string;
  initialNodeId: string;
  category?: 'ER' | 'CLINIC' | 'IMAGING';
  nodes: {
    id: string;
    vignette: string;
    timeLimitSeconds?: number;
    timeoutNextNodeId?: string;
    options: {
      id: string;
      label: string;
      consequence: string;
      points: number;
      nextNodeId?: string | null;
    }[];
  }[];
}

export const DIAGNOSTIC_CASES: any[] = MASSIVE_DIAGNOSTIC_CASES;
export const REASONING_SCENARIOS: any[] = [
  ...EXTRA_REASONING_SCENARIOS
];

export const TOACS_SCENARIOS: any[] = [
  {
    id: 'toacs-acls',
    title: 'Emergency Resuscitation',
    instructions: 'Advance Life Support',
    mediaType: 'bls_acls_station'
  },
  {
    id: 'toacs-cardiac-tracings',
    title: 'Cardiac Waveform',
    instructions: 'Observe the following waveform tracings. Identify the findings and correlate them with the likely clinical pathology.',
    mediaType: 'waveform_station'
  },
  {
    id: 'toacs-cv-ausc',
    title: 'Cardiac Examination Auscultation',
    instructions: 'Use the interactive mannequin to auscultate the heart sounds across the 4 primary listening posts.',
    mediaType: 'interactive_mannequin'
  },
  {
    id: 'toacs-resp-ausc',
    title: 'Respiratory Examination Auscultation',
    instructions: 'Use the interactive mannequin to auscultate the breath sounds across anterior lung fields.',
    mediaType: 'respiratory_mannequin'
  },
  {
    id: 'toacs-images',
    title: 'Cardiac Toacs Images',
    instructions: 'Add and review images and their corresponding findings. Keys are hidden by default.',
    mediaType: 'cardiac_toacs_images',
  }
];

import { ER_SIMULATIONS, ALL_SIMULATIONS_LIST } from './data-simulations';

export const MOCK_SIMULATIONS: ClinicalSimulation[] = ALL_SIMULATIONS_LIST([
  {
    id: 'sim-1',
    title: 'Acute STEMI with Cardiogenic Shock',
    cluster: 'IHD',
    category: 'ER',
    initialNodeId: 'node-1',
    nodes: [
      {
        id: 'node-1',
        vignette: 'A 65-year-old male presents with severe chest pain. HR 110, BP 85/50, SpO2 92%. ECG shows ST elevation in V1-V4.',
        timeLimitSeconds: 20,
        timeoutNextNodeId: 'node-1-fail',
        options: [
          { id: 'o1', label: 'Administer Aspirin, Heparin, and activate Cath Lab immediately', consequence: 'Correct. Patient is in cardiogenic shock complicating an anterior STEMI.', points: 10, nextNodeId: 'node-2' },
          { id: 'o2', label: 'Start IV beta-blockers to reduce myocardial oxygen demand', consequence: 'Incorrect. Beta-blockers are contraindicated in cardiogenic shock.', points: -10, nextNodeId: 'node-1-fail' }
        ]
      },
      {
        id: 'node-1-fail',
        vignette: 'The patients pressure tanks to 60/40 and he loses consciousness. CODE BLUE!',
        options: [
          { id: 'f1', label: 'Start CPR and vasopressors', consequence: 'Patient survived but with severe anoxic brain injury due to delay.', points: 0, nextNodeId: null }
        ]
      },
      {
        id: 'node-2',
        vignette: 'Patient is in the cath lab. A 100% LAD occlusion is found. The patient becomes unresponsive, rhythm is VFib.',
        timeLimitSeconds: 15,
        timeoutNextNodeId: 'node-vf-death',
        options: [
          { id: 'o3', label: 'Immediate Defibrillation', consequence: 'Rhythm restored to sinus tachycardia. PCI successfully performed.', points: 10, nextNodeId: null },
          { id: 'o4', label: 'Start Amiodarone infusion', consequence: 'Delayed defibrillation reduces survival in VFib.', points: -5, nextNodeId: null }
        ]
      },
      {
          id: 'node-vf-death',
          vignette: 'Death following refractory VFib due to delayed defibrillation.',
          options: [{ id: 'dth', label: 'Case Closed', consequence: 'Lesson: Defibrillation is priority #1 in VT/VF.', points: 0, nextNodeId: null }]
      }
    ]
  },
  // ... other existing sims updated with timeLimit if desired ...
]);




export interface ConferenceUpdate {
  id: string;
  timestamp: string;
  type: 'TRIAL' | 'GUIDELINE' | 'DEVELOPMENT' | 'PRIZE' | 'TAKEAWAY' | 'NEWS' | 'TECHNIQUE';
  title: string;
  content: string;
  comparison?: string;
  effect?: string;
  url?: string;
  author?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  category: 'RESEARCH' | 'REGULATORY' | 'LIFESTYLE' | 'INNOVATION';
  source: string;
  imageUrl?: string;
  readTime: string;
  org?: 'ACC' | 'ESC' | 'PCR' | 'AHA' | 'ALL';
}

export const CARDIOLOGY_NEWS: NewsItem[] = [
  {
    id: 'news-pcr-26',
    title: 'EuroPCR 2026: TAVR-UNLOAD Shifts the Paradigm',
    summary: 'TAVR in moderate aortic stenosis safely prevents irreversible left ventricular damage compared to watchful waiting.',
    content: 'Long-term data revealed at EuroPCR 2026 in Paris indicates that early intervention with TAVR in patients with moderate AS and reduced EF reduces mortality and heart failure admissions compared to the traditional watchful waiting approach.',
    date: 'May 21, 2026',
    category: 'RESEARCH',
    source: 'EuroPCR Live Updates',
    readTime: '4 min',
    org: 'PCR'
  },
  {
    id: 'news-acc-26',
    title: 'ACC.26: EVOLVE-MI Defines Acute PCSK9i Use',
    summary: 'Starting Evolocumab while still in the hospital for STEMI drastically reduces recurrent events.',
    content: 'ACC.26 in Chicago highlighted that early, aggressive lipid-lowering therapy with a PCSK9 inhibitor initialized directly in the CCU for STEMI patients shows immediate stabilization of non-culprit plaques.',
    date: 'April 6, 2026',
    category: 'RESEARCH',
    source: 'ACC Dispatch',
    readTime: '5 min',
    org: 'ACC'
  },
  {
    id: 'news-aha-24',
    title: 'AHA 2024: SUMMIT Trial Expands Incretin Era in Cardiology',
    summary: 'Tirzepatide demonstrates robust improvements in HFpEF and obesity in the highly anticipated SUMMIT trial.',
    content: 'At the AHA 2024 Scientific Sessions in Chicago, the SUMMIT trial proved that Tirzepatide not only induces profound weight loss but significantly reduces heart failure events in the difficult-to-treat HFpEF population with obesity.',
    date: 'Nov 17, 2024',
    category: 'RESEARCH',
    source: 'AHA Spotlight',
    readTime: '6 min',
    org: 'AHA'
  },
  {
    id: 'news-pcr-24',
    title: 'EuroPCR 2024: NOTION-3 Trial Redefines TAVI Workup',
    summary: 'FFR-guided PCI in TAVI candidates with significant CAD shows significant reduction in ischemic events.',
    content: 'The NOTION-3 trial presented at EuroPCR 2024 in Paris has demonstrated that a physiology-guided approach to coronary revascularization before TAVI is superior to purely angiographic or medical management in reducing post-procedural ischemic risk.',
    date: 'May 16, 2024',
    category: 'RESEARCH',
    source: 'EuroPCR Clinical Updates',
    readTime: '7 min',
    org: 'PCR'
  },
  {
    id: 'news-acc-24',
    title: 'ACC.24: The SMART Trial Settles TAVR Annulus Debate',
    summary: 'Self-expanding TAVR demonstrates superiority over balloon-expandable valves in small aortic annuli.',
    content: 'The landmark SMART trial presented at ACC.24 in Atlanta answered a long-standing question, showing robust hemodynamic superiority and a lower rate of structural valve dysfunction for self-expanding valves in women and small-annuli groups.',
    date: 'April 7, 2024',
    category: 'RESEARCH',
    source: 'ACC Dispatch',
    readTime: '5 min',
    org: 'ACC'
  },
  {
    id: 'news-esc-24',
    title: 'ESC 2024: FINEARTS-HF Solidifies Non-Steroidal MRAs',
    summary: 'Finerenone successfully reduces cardiovascular endpoints across HFpEF and HFmrEF.',
    content: 'European Society of Cardiology in London welcomed the FINEARTS-HF results, establishing Finerenone as a definitive foundational therapy covering the entire spectrum of Heart Failure.',
    date: 'Sept 1, 2024',
    category: 'RESEARCH',
    source: 'ESC Presidential Session',
    readTime: '6 min',
    org: 'ESC'
  },
  {
    id: 'news-1',
    title: 'FDA Approves Novel Myosin Inhibitor for Obstructive HCM',
    summary: 'A new therapeutic class offers non-surgical options for patients with symptomatic hypertrophic cardiomyopathy.',
    content: 'The FDA has granted approval for a first-in-class cardiac myosin inhibitor, marking a significant milestone in HCM management. In clinical trials, patients showed improved exercise capacity and NYHA functional class compared to placebo.',
    date: 'May 15, 2024',
    category: 'REGULATORY',
    source: 'FDA Press Release',
    readTime: '4 min'
  },
  {
    id: 'news-2',
    title: 'Artificial Intelligence Accurately Predicts Heart Failure Decompensation',
    summary: 'New deep-learning model outperforms traditional risk scores in identifying patients at high risk for 30-day readmission.',
    content: 'Researchers have developed an AI algorithm that analyzes standard 12-lead ECGs to detect subtle signatures of impending heart failure exacerbation. The model achieved an AUC of 0.89 in independent validation cohorts.',
    date: 'May 12, 2024',
    category: 'INNOVATION',
    source: 'Nature Medicine',
    readTime: '6 min'
  },
  {
    id: 'news-3',
    title: 'Plant-Based Diets Linked to Lower Incidence of Stable Angina',
    summary: 'A multi-institutional study suggests that nutritional interventions can significantly reduce ischemic symptoms.',
    content: 'Following 10,000 participants over a decade, the study found that those adhering strictly to a Mediterranean-style plant-based diet had a 40% lower risk of developing exercise-induced chest pain.',
    date: 'May 10, 2024',
    category: 'LIFESTYLE',
    source: 'JACC: Prevention',
    readTime: '5 min'
  }
];

export interface Conference {
  id: string;
  name: string;
  location: string;
  date: string;
  logo: string;
  status: 'LIVE' | 'UPCOMING' | 'ARCHIVED';
  updates: ConferenceUpdate[];
}

export const CONFERENCES: Conference[] = [
  {
    id: 'europcr-26',
    name: 'EuroPCR 2026',
    location: 'Paris, France',
    date: 'May 19-22, 2026',
    logo: 'https://ui-avatars.com/api/?name=PCR&background=1e293b&color=fff&size=200',
    status: 'LIVE',
    updates: [
      {
        id: 'pcr26_1',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'TAVR-UNLOAD 5-Year',
        content: 'Long term data on TAVR in moderate aortic stenosis with reduced EF.',
        comparison: 'Shows early intervention prevents irreversible myocardial fibrosis compared to watchful waiting.',
        effect: 'Expands structural intervention deeper into the moderate AS population.'
      },
      {
        id: 'pcr26_2',
        timestamp: 'INNOVATION WATCH',
        type: 'DEVELOPMENT',
        title: 'Complete Bioresorbable Scaffold Revival',
        content: 'New ultra-thin strut BRS utilizing advanced polymer kinetics show zero target lesion failure at 2 years.',
        comparison: 'Eliminates the late scaffold thrombosis seen in first-gen devices (Absorb).',
        effect: 'Renews interest in "leaving nothing behind" for younger patients with ACS.'
      },
      {
        id: 'pcr26_3',
        timestamp: 'CLINICAL SYNTHESIS',
        type: 'TECHNIQUE',
        title: 'Renal Denervation (RDN) Routine Use',
        content: 'European registry data confirms long-term durable blood pressure reduction following ultrasound RDN.',
        comparison: 'RDN is now firmly positioned as an alternative to non-adherence in resistant hypertension.',
        effect: 'A massive expansion of interventional hypertension programs across Europe.'
      }
    ]
  },
  {
    id: 'acc-26',
    name: 'ACC.26',
    location: 'New Orleans, LA',
    date: 'April 4-6, 2026',
    logo: 'https://ui-avatars.com/api/?name=ACC&background=008080&color=fff&size=200',
    status: 'ARCHIVED',
    updates: [
      {
        id: 'acc26_1',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'EVOLVE-MI',
        content: 'Evolocumab initiated in the acute phase of STEMI prior to discharge.',
        comparison: 'Significantly reduces cardiovascular death, MI, and urgent revascularization compared to deferred statin-only approaches.',
        effect: 'Establishes PCSK9 inhibitors as acute, in-hospital therapy for high-risk STEMI physiology.'
      },
      {
        id: 'acc26_2',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'STEP-HF HFrEF Cohort',
        content: 'Semaglutide 2.4 mg in patients with HFrEF (EF <40%) and obesity.',
        comparison: 'Unlike earlier isolated trials, the broader cohort shows symptomatic relief and improved 6-minute walk test, safely augmenting GDMT.',
        effect: 'Consolidates GLP-1s across the entire spectrum of Heart Failure with combined obesity.'
      },
      {
        id: 'acc26_3',
        timestamp: 'GUIDELINE SYNTHESIS',
        type: 'GUIDELINE',
        title: '2026 AHA/ACC/HFSA Heart Failure Guidelines',
        content: 'Major shifts include moving non-steroidal MRAs (Finerenone) and GLP-1/GIP agonists into class IA recommendations for specific phenotypic profiles.',
        comparison: 'Moves from purely LVEF-based treatments to phenotypic (obesity, metabolic) targeted treatments.',
        effect: 'The most personalized set of HF guidelines to date.'
      }
    ]
  },
  {
    id: 'aha-24',
    name: 'AHA Scientific Sessions 2024',
    location: 'Chicago, IL',
    date: 'Nov 16-18, 2024',
    logo: 'https://professional.heart.org/-/media/Images/Professional/News/Heart-News/2023/May-2023/placeholder-logo.png',
    status: 'LIVE',
    updates: [
      {
        id: 'aha24_1',
        timestamp: 'CORE LATE-BREAKER',
        type: 'TRIAL',
        title: 'SUMMIT Trial',
        content: 'Tirzepatide (GLP-1/GIP) vs placebo in Heart Failure with Preserved Ejection Fraction (HFpEF) and Obesity.',
        comparison: 'Showed significant reductions in the composite of HF hospitalizations and cardiovascular death, along with profound weight loss.',
        effect: 'Establishes incretin therapies as a core pillar of HFpEF management alongside SGLT2 inhibitors.'
      },
      {
        id: 'aha24_2',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'VANISH2',
        content: 'Early Ventricular Tachycardia (VT) ablation versus antiarrhythmic drugs in patients with prior MI.',
        comparison: 'Demonstrated that early catheter ablation reduces VT endpoints compared to escalating amiodarone/sotalol.',
        effect: 'Positions VT ablation as a first-line structural therapy rather than a last resort.'
      },
      {
        id: 'aha24_3',
        timestamp: 'FEATURED RESEARCH',
        type: 'TRIAL',
        title: 'BPROAD',
        content: 'Tirzepatide in patients with obesity and established chronic kidney disease.',
        comparison: 'Significant slowing of eGFR decline and reduction in albuminuria compared to standard therapy.',
        effect: 'Expands the cardio-renal protective halo of dual agonists.'
      }
    ]
  },
  {
    id: 'esc-24',
    name: 'ESC Congress 2024',
    location: 'London, UK',
    date: 'Aug 30 - Sep 2, 2024',
    logo: 'https://www.escardio.org/static/images/esc-logo.png',
    status: 'ARCHIVED',
    updates: [
      {
        id: 'esc24_1',
        timestamp: 'PRESIDENTIAL SESSION',
        type: 'TRIAL',
        title: 'FINEARTS-HF',
        content: 'Finerenone (non-steroidal MRA) in patients with HFmrEF and HFpEF (LVEF ≥40%).',
        comparison: 'Significant reduction in total HF events and cardiovascular death vs placebo, with less hyperkalemia than steroidal MRAs.',
        effect: 'Solidifies Finerenone as foundational therapy across the entire LVEF spectrum.'
      },
      {
        id: 'esc24_2',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'RESHAPE-HF2',
        content: 'Transcatheter Mitral Valve Repair (MitraClip) in moderate-to-severe functional MR and heart failure.',
        comparison: 'Follow-up to COAPT/MITRA-FR, showing robust benefit of TEER in carefully selected FMR patients.',
        effect: 'Reinforces the role of TEER in patients remaining symptomatic on GDMT.'
      },
      {
        id: 'esc24_3',
        timestamp: 'HOT LINE',
        type: 'TRIAL',
        title: 'HELIOS-B',
        content: 'Vutrisiran (RNAi therapeutic) in ATTR Amyloidosis with Cardiomyopathy.',
        comparison: 'Significant reduction in all-cause mortality and recurrent CV events compared to placebo.',
        effect: 'Provides a powerful new neurological/cardiac crossover therapy for transthyretin amyloidosis.'
      },
      {
        id: 'esc24_4',
        timestamp: 'HOT LINE',
        type: 'TRIAL',
        title: 'SENIOR-RITA',
        content: 'Invasive vs conservative strategy for older adults (≥75) with NSTEMI.',
        comparison: 'Routine invasive therapy did not significantly reduce the primary composite of CV death or MI compared to conservative care, though it reduced re-hospitalization.',
        effect: 'Supports a more individualized, less universally invasive approach for frail, elderly NSTEMI patients.'
      }
    ]
  },
  {
    id: 'europcr-24',
    name: 'EuroPCR 2024',
    location: 'Paris, France',
    date: 'May 14-17, 2024',
    logo: 'https://ui-avatars.com/api/?name=PCR&background=1e293b&color=fff&size=200',
    status: 'ARCHIVED',
    updates: [
      {
        id: 'pcr24_1',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'NOTION-3',
        content: 'FFR-guided PCI versus medical management for bystanders CAD in patients undergoing TAVI.',
        comparison: 'Showed that treating significant coronary lesions alongside TAVI reduces a composite of death, MI, or urgent revascularization.',
        effect: 'Standardizes routine physiological lesion assessment and treatment in the TAVI workup.'
      },
      {
        id: 'pcr24_2',
        timestamp: 'CLINICAL FOLLOW-UP',
        type: 'TRIAL',
        title: 'EBC MAIN (5-Year Outcomes)',
        content: 'Provisional vs systematic dual-stenting strategies for true left main bifurcations.',
        comparison: 'Confirms that the simpler provisional approach remains safe and is the standard of care for most LM lesions.',
        effect: 'Reinforces procedural simplicity in complex percutaneous interventions.'
      }
    ]
  },
  {
    id: 'acc-24',
    name: 'ACC.24',
    location: 'Atlanta, GA',
    date: 'April 6-8, 2024',
    logo: 'https://ui-avatars.com/api/?name=ACC&background=008080&color=fff&size=200',
    status: 'ARCHIVED',
    updates: [
      {
        id: 'acc24_1',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'SMART Trial',
        content: 'Head-to-head comparison of self-expanding (Evolut) vs balloon-expandable (SAPIEN) TAVR in patients with small aortic annuli.',
        comparison: 'Self-expanding valves showed superior hemodynamics and less structural valve dysfunction at 1 year in women and small annuli populations.',
        effect: 'Directly influences valve selection algorithms for patients with annulus areas <430 mm2.'
      },
      {
        id: 'acc24_2',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'EMPACT-MI',
        content: 'Empagliflozin successfully initiated post-acute myocardial infarction to prevent heart failure.',
        comparison: 'While it did not drastically reduce mortality, it significantly reduced new HF hospitalizations early post-MI.',
        effect: 'Encourages early SGLT2i initiation prior to hospital discharge for acute MI patients.'
      },
      {
        id: 'acc24_3',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'REDUCE-AMI',
        content: 'Beta-blockers after MI with preserved ejection fraction (EF>50%) showed no benefit in the primary composite endpoint.',
        comparison: 'Challenges 40 years of routine beta-blocker prescriptions based on the pre-reperfusion/pre-statin era.',
        effect: 'Major shift expected for discharge protocols in stable STEMI/NSTEMI with normal EF.'
      },
      {
        id: 'acc24_4',
        timestamp: 'LATE-BREAKER',
        type: 'TRIAL',
        title: 'STEP-HFpEF DM',
        content: 'Semaglutide 2.4 mg in patients with obesity, HFpEF, and type 2 diabetes.',
        comparison: 'Showed large improvements in KCCQ scores, weight, and 6-minute walk distance vs placebo.',
        effect: 'Cements GLP-1 agonists as symptom-modifying therapy in the cardiometabolic HFpEF phenotype.'
      }
    ]
  }
];
