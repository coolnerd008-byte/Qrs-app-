import { Question, ClusterId } from './data';

function seededRand(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

const CLUSTERS = ['GEN_FUND', 'IHD', 'HF', 'EP', 'VALVE', 'HTN', 'MYO', 'PERI', 'CONG', 'IMAGE', 'INTERV'];

const CLUSTER_DATA: Record<string, {
  topics: string[];
  diagnoses: string[];
  standardTx: string[];
  contras: string[];
  trials: string[];
  vignetteBases: string[];
}> = {
  IHD: {
    topics: ["Stable Angina FFR", "NSTEMI Management", "STEMI Shock", "Post-MI Prevention", "Vasospastic Angina"],
    diagnoses: ["Ischemia-inducing epicardial LAD stenosis", "Acute Non-ST-Elevation Myocardial Infarction", "STEMI complicated by cardiogenic shock", "Incomplete secondary lipid prevention post-MI", "Vasospastic (Prinzmetal) Angina"],
    standardTx: ["Proceed with PCI of the LAD based on FFR <= 0.80", "Initiate DAPT and early invasive angiography within 24 hours", "Perform emergent coronary angiography and primary PCI of the culprit vessel", "Add Ezetimibe 10 mg daily to current high-intensity statin therapy", "Prescribe high-dose Calcium Channel Blockers and long-acting nitrates"],
    contras: ["Systemic thrombolytic therapy with alteplase", "Administering systemic thrombolytic therapy instead of angiography", "Beta-blocker therapy in active cardiogenic shock", "Withholding statins in confirmed acute coronary syndrome", "Beta-blocker therapy due to risk of unopposed alpha-adrenergic vasospasm"],
    trials: ["FAME 2 trial", "TIMI and GRACE risk score analyses", "SHOCK trial", "IMPROVE-IT trial", "AHA/ACC Coronary Guidelines"],
    vignetteBases: [
      "progressive exertional chest pressure with 75% stenosis in the mid-LAD and FFR of 0.74",
      "severe chest pain of 4 hours, elevated hs-troponin of 450 ng/L, and dynamic ST depressions in V3-V6",
      "crushing chest pain, ST elevations in V1-V4, BP of 82/50 mmHg, and cold extremities",
      "routine follow-up 3 months post-MI, LVEF of 35%, and LDL-C of 82 mg/dL on high-intensity Atorvastatin 80 mg daily",
      "recurrent rest chest pain in the early morning with transient ST-segment elevations on ECG"
    ]
  },
  HF: {
    topics: ["HFrEF Quadruple Therapy", "HFpEF SGLT2i Care", "Device Therapy CRT-D", "ADHF Diuresis", "ATTR Amyloidosis"],
    diagnoses: ["HFrEF with reduced ejection fraction", "Heart Failure with Preserved Ejection Fraction", "Severe HFrEF with Left Bundle Branch Block", "ADHF with fluid overload ('Warm and Wet')", "Transthyretin (ATTR) Cardiac Amyloidosis"],
    standardTx: ["Initiate ARNI, Metoprolol Succinate, Spironolactone, and Dapagliflozin", "Initiate SGLT2 inhibitor therapy (Empagliflozin or Dapagliflozin)", "Refer for Cardiac Resynchronization Therapy Defibrillator (CRT-D)", "Initiate IV Furosemide at 2 to 2.5 times the oral home dose", "Confirm ATTR amyloidosis and initiate Tafamidis 80 mg daily"],
    contras: ["Initiating Amlodipine monotherapy and holding all beta-blocker therapy", "Starting chronic low-dose intravenous Milrinone infusion", "Implanting an ICD in NYHA Class IV patient who is not a candidate for CRT", "Holding all diuretic therapy due to mild transient creatinine increase", "Treating aggressively with high-dose ACE inhibitors and beta-blockers"],
    trials: ["DAPA-HF and EMPEROR-Reduced trials", "EMPEROR-Preserved and DELIVER trials", "RAFT and MADIT-CRT trials", "DOSE-AHF trial", "ATTR-ACT trial"],
    vignetteBases: [
      "progressive exertional dyspnea and orthopnea, LVEF of 28%, elevated JVP, and crackles",
      "exertional dyspnea, LVEF of 58%, left atrial enlargement, and NT-proBNP of 650 pg/mL",
      "non-ischemic cardiomyopathy with LVEF of 25%, QRS of 155 ms, LBBB, and persistent NYHA III symptoms",
      "ADHF with severe peripheral edema, JVP of 12 cm H2O, on home Furosemide 80 mg daily",
      "progressive dyspnea, carpal tunnel syndrome, low-voltage ECG, and Grade 3 PYP scan uptake"
    ]
  },
  EP: {
    topics: ["AFib Anticoagulation", "Unstable VT Shock", "AV Block Pacing", "SVT Management", "Long QT Syndrome"],
    diagnoses: ["Symptomatic Atrial Fibrillation with elevated stroke risk", "Hemodynamically unstable wide-complex monomorphic VT", "Second-degree Mobitz Type II AV block", "Stable narrow-complex supraventricular tachycardia", "Congenital Long QT Syndrome"],
    standardTx: ["Initiate rate control and therapeutic anticoagulation with a DOAC", "Perform immediate synchronized electrical cardioversion", "Refer for dual-chamber permanent pacemaker implantation", "Perform vagal maneuvers; if unsuccessful, administer rapid IV Adenosine 6 mg", "Initiate high-dose Beta-blocker therapy (e.g., Nadolol or Propranolol)"],
    contras: ["Aspirin monotherapy as a substitute for therapeutic anticoagulation", "Administering IV Amiodarone or Lidocaine instead of direct cardioversion", "Discharging without permanent pacing or clinical observation", "Administering oral verapamil in hemodynamically unstable state", "Avoid prescribing QT-prolonging drugs like sotalol or erythromycin"],
    trials: ["AFFIRM and ACTIVE trials", "AHA/ACC Arrhythmia Guidelines", "AHA/ACC Bradycardia Guidelines", "AHA/ACC SVT Guidelines", "AHA/ACC Channelopathy Consensus guidelines"],
    vignetteBases: [
      "symptomatic atrial fibrillation with hypertension, diabetes, and CHA2DS2-VASc score of 3",
      "previous anterior MI, LVEF of 20%, sustained wide-complex monomorphic VT at 160 bpm, and BP of 65/40 mmHg",
      "second-degree Mobitz Type II AV block on routine electrocardiography with normal LV function",
      "sudden onset of regular narrow-complex supraventricular tachycardia at 170 bpm with stable BP of 115/75 mmHg",
      "syncope, corrected QT interval (QTc) of 480 ms, and T-wave alternans on baseline electrocardiography"
    ]
  },
  VALVE: {
    topics: ["AS Intervention", "Mitral Regurgitation", "Rheumatic MS", "Chronic AR Surgery", "Mechanical Valve Thrombosis"],
    diagnoses: ["Severe symptomatic high-gradient Aortic Stenosis", "Severe primary mitral regurgitation", "Severe rheumatic mitral stenosis", "Severe chronic aortic regurgitation", "Acute mechanical mitral valve thrombosis"],
    standardTx: ["Refer for Aortic Valve Replacement (SAVR or TAVR based on age and surgical risk)", "Refer for mitral valve surgery (preferably valve repair)", "Refer for Percutaneous Mitral Balloon Commissurotomy (PMBC)", "Refer for Surgical Aortic Valve Replacement (SAVR)", "Initiate slow-infusion, low-dose recombinant tissue plasminogen activator (r-tPA)"],
    contras: ["Administering high-dose vasodilators like nitroglycerin or nitroprusside", "Optimal medical therapy alone in the setting of severe symptomatic MR", "Proceeding with PMBC in the presence of left atrial appendicular thrombus", "Conservative clinical monitoring without surgical reference", "Emergency surgical valve replacement as first-line in hemodynamically stable state"],
    trials: ["PARTNER 3 and CoreValve Low Risk trials", "COAPT and MITRA-FR trials", "Wilkins score clinical outcomes data", "AHA/ACC Valvular Guidelines", "PRO-TEMPO and slow-infusion fibrinolysis trials"],
    vignetteBases: [
      "exertional syncope, severe high-gradient AS with mean gradient of 45 mmHg and peak velocity of 4.2 m/s",
      "asymptomatic severe primary MR due to mitral valve prolapse, LVEF of 55%, and LVESD of 42 mm",
      "rheumatic mitral stenosis, mitral valve area of 1.1 cm², Wilkins score of 6, and no left atrial thrombus",
      "asymptomatic severe chronic aortic regurgitation, LVEF of 50%, and LV end-systolic diameter of 48 mm",
      "mechanical mitral valve, subtherapeutic INR of 1.3, acute dyspnea, and increased mean gradient of 12 mmHg"
    ]
  },
  HTN: {
    topics: ["Resistant HTN MRA", "Hypertensive Emergency", "Primary Aldosteronism", "Renal Artery Stenosis", "Preeclampsia Gestation"],
    diagnoses: ["Resistant Hypertension", "Hypertensive emergency with acute target organ damage", "Primary Aldosteronism", "Renal artery stenosis", "Preeclampsia with severe features"],
    standardTx: ["Add Spironolactone (MRA) to the current three-drug antihypertensive regimen", "Initiate immediate intravenous antihypertensive therapy (e.g., Labetalol or Nicardipine)", "Perform a confirmatory salt loading test (oral or saline infusion)", "Obtain non-invasive imaging of the renal arteries (CTA or MRA)", "Diagnose preeclampsia and initiate safe oral antihypertensive therapy (e.g., Labetalol)"],
    contras: ["Adding clonidine or hydralazine without optimizing diuretic therapy", "Rapidly reducing blood pressure by more than 25% in the first hour", "Bilateral adrenal venous sampling without first confirming aldosterone non-suppressibility", "Surgical renal artery stenting as a first-line therapy without diagnostic confirmation", "Prescribing ACE inhibitors, ARBs, or statins during pregnancy"],
    trials: ["PATHWAY-2 trial", "AHA/ACC Hypertension Guidelines", "AHA/ACC Endocrine Hypertension Consensus", "CORAL and ASTRAL trials", "ACOG Hypertension in Pregnancy guidelines"],
    vignetteBases: [
      "resistant hypertension with BP of 152/92 mmHg despite Amlodipine, Lisinopril, and Chlorthalidone",
      "BP of 202/112 mmHg accompanied by acute aortic dissection or pulmonary edema",
      "uncontrolled hypertension and hypokalemia with an aldosterone-to-renin ratio (ARR) of 28",
      "sudden onset of severe hypertension with a left-sided abdominal bruit in a young female patient",
      "pregnant female at 26 weeks gestation with BP of 155/100 mmHg and proteinuria of 0.8 g in 24 hours"
    ]
  },
  MYO: {
    topics: ["HCM Obstructive", "ATTR Amyloidosis", "Giant Cell Myocarditis", "Cardiac Sarcoidosis", "Takotsubo Syndrome"],
    diagnoses: ["Obstructive Hypertrophic Cardiomyopathy", "Transthyretin (ATTR) Cardiac Amyloidosis", "Giant Cell Myocarditis", "Cardiac Sarcoidosis", "Takotsubo (Stress) Cardiomyopathy"],
    standardTx: ["Initiate beta-blockers or non-dihydropyridine calcium channel blockers", "Diagnose ATTR Cardiac Amyloidosis and initiate Tafamidis", "Initiate multi-agent immunosuppressive therapy and evaluate for transplant", "Initiate corticosteroid therapy and plan ICD implantation", "Provide supportive care with beta-blockers and ACE inhibitors; monitor for recovery"],
    contras: ["Administering digitalis or pure vasodilators which worsen dynamic obstruction", "Treating aggressively with high-dose ACE inhibitors or standard beta-blockers", "Providing supportive care alone without immunosuppressive therapy", "Atypical non-immunosuppressive observation only", "Aggressive early thrombolysis or coronary stenting without disease confirmation"],
    trials: ["EXPLORER-HCM and VALOR-HCM trials", "ATTR-ACT trial", "AHA Myocarditis Scientific Statement", "AHA/ACC Cardiac Sarcoidosis consensus", "InterTAK Registry trials"],
    vignetteBases: [
      "asymmetrical septal hypertrophy of 18 mm, dynamic SAM, and a resting LVOT gradient of 50 mmHg",
      "HFpEF, carpal tunnel syndrome, low voltage ECG despite thick LV walls, and Grade 3 PYP scan uptake",
      "rapidly progressive cardiogenic shock, high-grade AV block, VT, and biopsy showing multi-nucleated giant cells",
      "complete heart block, non-sustained VT, and patchy septal FDG-PET uptake with bilateral hilar lymphadenopathy",
      "acute chest pain and apical ballooning on ventriculogram after sudden bereavement with normal coronaries"
    ]
  },
  PERI: {
    topics: ["Acute Pericarditis", "Cardiac Tamponade", "Constrictive Pericarditis", "Recurrent Pericarditis", "Effusive-Constrictive"],
    diagnoses: ["Acute Pericarditis", "Cardiac Tamponade", "Constrictive Pericarditis", "Recurrent Pericarditis", "Effusive-Constrictive Pericarditis"],
    standardTx: ["Initiate high-dose NSAIDs or Aspirin combined with Colchicine", "Perform urgent pericardiocentesis or surgical drainage", "Refer for surgical pericardiectomy", "Initiate therapy with Rilonacept (IL-1 receptor antagonist)", "Perform pericardiocentesis and plan long-term pericardiectomy if RA pressure remains elevated"],
    contras: ["Early high-dose corticosteroid therapy (prednisone) due to risk of recurrence", "Administering a large IV dose of loop diuretics (Furosemide)", "Initiating antibiotic therapy without calcification confirmation", "Chronic daily high-dose methotrexate therapy", "Assuming the procedure is complete when RA pressure remains elevated"],
    trials: ["COPE and ICAP trials", "ESC Pericardial Guidelines", "ESC Constrictive Pericarditis registry", "RHAPSODY trial", "ESC Effusive-Constrictive trials"],
    vignetteBases: [
      "positional, pleuritic chest pain with diffuse ST elevation and PR depression following viral URI",
      "BP of 80/60 mmHg, distant heart sounds, elevated JVP, and pulsus paradoxus of 14 mmHg",
      "peripheral edema, ascites, Kussmaul sign, a diastolic knock, and calcified pericardium on CT",
      "third recurrence of acute pericarditis despite complete courses of Ibuprofen, Colchicine, and steroids",
      "pericardiocentesis where intrapericardial pressure drops to 0 but right atrial pressure remains elevated at 15 mmHg"
    ]
  },
  CONG: {
    topics: ["Repaired Tetralogy", "Secundum ASD", "Eisenmenger VSD", "Aortic Coarctation", "Ebstein Anomaly"],
    diagnoses: ["Repaired Tetralogy of Fallot with severe pulmonary regurgitation", "Secundum Atrial Septal Defect", "Eisenmenger Syndrome (VSD with shunt reversal)", "Aortic Coarctation", "Ebstein Anomaly"],
    standardTx: ["Refer for Pulmonary Valve Replacement (surgical or transcatheter)", "Refer for percutaneous transcatheter closure of the ASD", "Provide supportive care and advanced PAH therapies (e.g., Bosentan)", "Refer for percutaneous transcatheter stenting of the coarctation", "Refer for tricuspid valve repair (cone procedure) or replacement"],
    contras: ["Clinical monitoring alone without surgical referral", "Initiating lifelong Warfarin to prevent paradoxical emboli", "Attempting surgical or percutaneous closure of the defect", "Initiating three oral antihypertensive agents without stenting", "Advise complete avoidance of physical activity without intervention"],
    trials: ["INDICATOR and OUTDO-TOF registries", "AHA/ACC Congenital Guidelines", "BREATHE-1 and Eisenmenger registries", "AHA/ACC Coarctation trials", "Ebstein Cone Procedure clinical outcomes"],
    vignetteBases: [
      "repaired Tetralogy of Fallot, severe pulmonary regurgitation, and RV end-diastolic volume index of 165 mL/m2",
      "secundum ASD, fixed wide split S2, right heart enlargement, and a shunt ratio of 1.6",
      "membranous VSD, cyanosis, clubbing, severe pulmonary hypertension, and a right-to-left shunt",
      "refractory hypertension, upper extremity BP of 165/95, lower extremity BP of 120/75, delayed femoral pulses, and rib notching",
      "downward displacement of tricuspid leaflets into the right ventricle, severe tricuspid regurgitation, and multiple clicks"
    ]
  },
  IMAGE: {
    topics: ["CCTA Intermediate", "Cardiac MRI LGE", "Echocardiographic Strain", "Myocardial Viability", "Gated Cardiac CT"],
    diagnoses: ["Intermediate coronary stenosis on CCTA", "Acute Myocarditis", "Cardiac Amyloidosis with apical sparing", "Hibernating viable myocardium", "Severe aortic valve calcification planning for TAVR"],
    standardTx: ["Perform FFR-CT or functional stress imaging", "Recognize as acute myocarditis and advise supportive care", "Confirm clinical suspicion of Cardiac Amyloidosis based on apical sparing", "Refer for coronary revascularization based on mismatch viability", "Utilize CT measurements for selection of transcatheter valve size"],
    contras: ["Directly referring the patient for surgical CABG", "Ischemic cardiomyopathy pattern expectation", "Atypical multi-vessel coronary artery disease diagnosis", "Tissue is non-viable scar; continue medical therapy alone", "Surgical CABG based solely on high calcium score"],
    trials: ["PROMISE and SCOT-HEART trials", "Lake Louise Criteria evaluations", "Echocardiographic longitudinal strain registries", "STICH trial and viability analyses", "AHA/ACC TAVR planning guidelines"],
    vignetteBases: [
      "atypical chest pain, coronary CTA showing partially calcified plaque in mid-LAD with 55% stenosis",
      "cardiac MRI showing a distinct subepicardial late gadolinium enhancement (LGE) pattern in the lateral wall",
      "global longitudinal strain showing apical sparing with apical-to-basal ratio of 2.1",
      "severe HFrEF and EF of 25%, showing a fixed defect on perfusion but preserved uptake on FDG-PET viability scan",
      "cardiac CT showing severe aortic valve calcification of 1500 Agatston units and precise annulus measurements"
    ]
  },
  INTERV: {
    topics: ["PCI Complication", "Mechanical Support", "Intracoronary Physiology", "PFO Cryptogenic Stroke", "Severe Calcium Lesion"],
    diagnoses: ["Acute coronary dissection complication of PCI", "Refractory cardiogenic shock requiring mechanical support", "Hemodynamically significant coronary lesion", "Cryptogenic stroke secondary to patent foramen ovale", "Severely calcified coronary lesion requiring modification"],
    standardTx: ["Promptly stent the dissected segment to restore vessel architecture", "Deploy Impella to actively vent/unload the left ventricle and maintain perfusion", "Proceed with PCI as the lesion is hemodynamically significant (FFR <= 0.80)", "Refer for percutaneous transcatheter PFO closure and initiate antiplatelet therapy", "Perform rotational atherectomy or intravascular lithotripsy (IVL) to fracture calcium"],
    contras: ["Administering intracoronary tissue plasminogen activator (tPA)", "Adding a third vasopressor without venting or unloading the ventricle", "Deferring PCI and managing medically when FFR is <= 0.80", "Initiating lifelong triple therapy with Aspirin, Clopidogrel, and Warfarin", "Deploying a drug-eluting stent immediately at high pressure without lesion prep"],
    trials: ["AHA/ACC PCI Guidelines", "ISAR-SHOCK and DanGer Shock trials", "FAME and FAME 2 trials", "RESPECT and CLOSE trials", "PREPARE-CALC and Disrupt CAD trials"],
    vignetteBases: [
      "STEMI PCI where radial catheter engages RCA causing damping and proximal spiral dissection",
      "anterior MI and refractory cardiogenic shock despite high-dose norepinephrine and dobutamine",
      "intermediate mid-LAD coronary lesion with measured fractional flow reserve (FFR) of 0.74",
      "cryptogenic stroke in a 38-year-old patient with a large PFO and atrial septal aneurysm",
      "highly calcified mid-LAD lesion where pre-dilation balloons fail to expand and IVUS shows 360-degree calcium"
    ]
  },
  GEN_FUND: {
    topics: ["Auscultation Pearls", "ECG Pre-excitation", "Pharmacology Side Effect", "ASCVD Risk Prevention", "Obesity BNP Clearance"],
    diagnoses: ["Severe Aortic Stenosis", "Wolff-Parkinson-White (WPW) Syndrome", "Calcium Channel Blocker side effect", "High cardiovascular risk requiring primary prevention", "Obesity-associated falsely lowered natriuretic peptides"],
    standardTx: ["Diagnose severe aortic stenosis based on classic neck-radiating crescendo-decrescendo murmur", "Diagnose Wolff-Parkinson-White (WPW) Syndrome based on short PR and delta wave", "Recognize amlodipine-induced precapillary vasodilation and adjust dose", "Initiate a moderate-intensity statin after clinician-patient discussion", "Recognize obesity is associated with falsely lowered natriuretic peptide levels"],
    contras: ["Hypertrophic obstructive cardiomyopathy murmur diagnosis", "LBBB diagnosis on electrocardiography", "Congestive heart failure exacerbation diagnosis", "Daily Aspirin 81 mg for primary prevention", "Ruling out acute heart failure solely because BNP is < 100 pg/mL"],
    trials: ["AHA/ACC Auscultation guidelines", "AHA/ACC Arrhythmia guidelines", "Vaughan Williams classification analyses", "AHA/ACC Primary Prevention Guidelines", "HF registries in obese populations"],
    vignetteBases: [
      "harsh systolic crescendo-decrescendo murmur at second right intercostal space decrease with Valsalva increase with squat",
      "routine ECG showing short PR interval (<120 ms), delta wave, and widened QRS duration (>120 ms)",
      "bilateral pitting pedal edema extending up to mid-shin without JVD or crackles after starting a new antihypertensive",
      "BP of 132/82, total cholesterol of 210 mg/dL, and calculated 10-year ASCVD risk of 8.5%",
      "severe dyspnea, BMI of 38 kg/m2, and BNP of 85 pg/mL, which is lower than expected for clinical heart failure"
    ]
  }
};
function getPregnancyData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'IHD' || clusterId === 'HTN' || (clusterId === 'HF' && sub === 0)) {
    correct = `Discontinue teratogenic medications (ACEi/ARBs, statins, or MRAs) and manage with pregnancy-safe agents like Labetalol, Methyldopa, or Hydralazine.`;
    distractors = [
      `Continue standard full-dose guideline-directed therapy (including high-intensity statin and ACEi/ARB) to prevent maternal events.`,
      `Hold all cardiac medications entirely and place the patient on strict bed rest for the remainder of the pregnancy.`,
      `Initiate high-dose Spironolactone and Losartan to aggressively control symptoms and blood pressure.`
    ];
    explanation = `ACE inhibitors, ARBs, statins, and MRAs are teratogenic. In pregnancy, they must be stopped and substituted with safe options like Labetalol or Hydralazine.`;
  } else if (clusterId === 'CONG' && sub === 2) {
    correct = `Counsel on the extremely high maternal mortality risk (30-50%), discuss pregnancy termination, and prioritize specialized high-risk cardio-obstetrics care.`;
    distractors = [
      `Proceed with standard surgical closure of the defect immediately under general cardiopulmonary bypass.`,
      `Initiate aggressive high-dose systemic vasodilators and encourage standard vaginal delivery at a local clinic.`,
      `Reassure the patient that secundum shunts carry minimal risk during gestation and require no therapy.`
    ];
    explanation = `Eisenmenger syndrome carries up to 50% maternal mortality, making pregnancy strictly contraindicated. Defect closure is also contraindicated.`;
  } else if (clusterId === 'VALVE') {
    correct = `Close clinical monitoring, optimize heart rate with pregnancy-safe beta-blockers (like Metoprolol), and avoid sudden drops in preload during delivery.`;
    distractors = [
      `Perform immediate prophylactic transcatheter valve intervention prior to the third trimester regardless of symptoms.`,
      `Initiate high-dose diuretic therapy and full anticoagulation with Warfarin throughout the second and third trimesters.`,
      `Discontinue all cardiovascular follow-up and schedule an elective Caesarean section under spinal anesthesia.`
    ];
    explanation = `Valvular lesions during pregnancy require careful rate control and volume management. Avoid sudden preload drops (like from spinal anesthesia) and prefer vaginal delivery with epidural.`;
  } else if (clusterId === 'EP') {
    correct = `Prefer pregnancy-safe rate controllers (Metoprolol or Labetalol), use therapeutic LMWH if anticoagulation is indicated (avoiding DOACs), and reserve cardioversion for instability.`;
    distractors = [
      `Initiate high-dose Amiodarone and Dabigatran, which are safe and first-line throughout all trimesters.`,
      `Perform immediate catheter ablation of the arrhythmia circuit to avoid gestational cardiac strain.`,
      `Hold all rate-control therapy and anticoagulants to avoid any potential fetal pharmacological exposure.`
    ];
    explanation = `DOACs are contraindicated in pregnancy due to lack of safety data. Warfarin is teratogenic in the first trimester. Prefer LMWH for anticoagulation and Metoprolol for rate control.`;
  } else {
    correct = `Optimize hemodynamics using pregnancy-safe beta-blockers and strict fluid balance; avoid teratogenic heart failure or lipid-lowering agents.`;
    distractors = [
      `Initiate aggressive guideline-directed medical therapy including full-dose ACE inhibitors and aldosterone antagonists.`,
      `Advise absolute bed rest and hold all cardiovascular medications to protect the developing fetus.`,
      `Refer for immediate surgical or percutaneous intervention to resolve the underlying cardiac condition.`
    ];
    explanation = `Pregnancy requires balancing maternal cardiovascular stability with fetal safety by avoiding known teratogens and optimizing maternal hemodynamics safely.`;
  }

  return { correct, distractors, explanation };
}

function getRenalData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  const isContrastNeeded = (clusterId === 'IHD' && (sub === 0 || sub === 1 || sub === 2)) ||
                           (clusterId === 'VALVE' && sub === 0) ||
                           (clusterId === 'INTERV') ||
                           (clusterId === 'IMAGE' && sub === 0);

  if (isContrastNeeded) {
    correct = `Administer pre- and post-procedure intravenous hydration with isotonic saline, minimize contrast volume, and temporarily hold nephrotoxic drugs like Metformin.`;
    distractors = [
      `Proceed directly to urgent angiography without pre-hydration, and double the dose of Metformin to prevent lactic acidosis.`,
      `Perform a prophylactic emergent hemodialysis session immediately prior to and after any contrast exposure.`,
      `Decline all contrast-based diagnostic or therapeutic procedures and manage the patient with oral vasodilators alone.`
    ];
    explanation = `For patients with severe CKD undergoing contrast-based procedures, the primary preventive strategy for contrast-induced nephropathy (CIN) is isotonic saline hydration and holding Metformin.`;
  } else if (clusterId === 'HF' || (clusterId === 'HTN' && sub === 0)) {
    correct = `Use high-dose loop diuretics for fluid management; closely monitor potassium and eGFR, and avoid initiating MRAs (like Spironolactone) given the eGFR < 30.`;
    distractors = [
      `Double the dose of Spironolactone to 100 mg daily to overcome diuretic resistance, ignoring potassium levels.`,
      `Hold all diuretic therapy immediately to prevent any further rise in creatinine, allowing mild volume overload.`,
      `Refer the patient for urgent renal transplant evaluation before initiating any standard heart failure medications.`
    ];
    explanation = `In patients with eGFR < 30, MRAs like Spironolactone are contraindicated or require extreme caution due to the high risk of life-threatening hyperkalemia. Thiazides are less effective, making loop diuretics the drug of choice.`;
  } else if (clusterId === 'EP') {
    correct = `Dose-adjust DOAC therapy (e.g., reduce Apixaban or use Warfarin), avoid renally cleared antiarrhythmics like Sotalol, and monitor potassium levels closely.`;
    distractors = [
      `Initiate high-dose Sotalol and Dabigatran at full standard doses, as these drugs do not undergo renal elimination.`,
      `Withhold all rate-control and anticoagulant therapies, as they are completely contraindicated in patients with an eGFR < 30.`,
      `Perform immediate catheter ablation of all conduction tissues to eliminate the need for any renal-cleared medications.`
    ];
    explanation = `Dabigatran, Sotalol, and certain other antiarrhythmics are highly dependent on renal clearance and can accumulate to toxic levels in CKD. Dose-adjusted Apixaban or Warfarin are preferred for anticoagulation.`;
  } else {
    correct = `Perform precise renal dose adjustment of all cleared medications, maintain strict volume and electrolyte monitoring, and avoid NSAIDs and other nephrotoxins.`;
    distractors = [
      `Proceed with standard maximum guideline doses of all cardiac medications without any adjustments.`,
      `Discontinue all cardiac therapies entirely and refer to nephrology for immediate maintenance hemodialysis.`,
      `Initiate high-dose Ibuprofen and standard diuretics to optimize renal perfusion and symptom control.`
    ];
    explanation = `Severe renal impairment (eGFR < 30) requires careful review of all medications, avoiding nephrotoxic drugs like NSAIDs, and matching doses to the degree of renal clearance.`;
  }

  return { correct, distractors, explanation };
}

function getPulmonaryData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  const isAdenosineUsed = (clusterId === 'EP' && sub === 3) ||
                           (clusterId === 'IMAGE' && sub === 3) ||
                           (clusterId === 'INTERV' && sub === 2);

  if (isAdenosineUsed) {
    correct = `Avoid intravenous Adenosine or Regadenoson as they can trigger severe bronchospasm; use Verapamil or synchronized cardioversion instead.`;
    distractors = [
      `Administer rapid IV Adenosine 12 mg immediately, followed by high-dose inhaled bronchodilators if the patient wheezes.`,
      `Initiate high-dose oral Theophylline and proceed with standard adenosine stress testing or AV node blockade.`,
      `Intubate the patient prophylactically before administering any adenosine to protect the airway.`
    ];
    explanation = `Adenosine and Regadenoson can stimulate A2B and A3 receptors in bronchial smooth muscle, leading to bronchospasm. Non-dihydropyridine CCBs (Verapamil, Diltiazem) are safe alternatives in stable patients.`;
  } else if (clusterId === 'IHD' || clusterId === 'HF' || clusterId === 'EP' || clusterId === 'MYO' || clusterId === 'HTN') {
    correct = `Use cardioselective beta-1 blockers (e.g., Metoprolol Succinate or Bisoprolol) starting at low doses, and strictly avoid non-selective agents like Carvedilol, Propranolol, or Nadolol.`;
    distractors = [
      `Initiate high-dose Carvedilol or Propranolol immediately, as non-selective beta-blockers have superior bronchodilating effects.`,
      `Discontinue all beta-blocker therapies and manage the patient with oral and inhaled corticosteroid monotherapy.`,
      `Prescribe high-dose Albuterol nebulizers and double the dose of any non-selective beta-blockers to override receptor blockade.`
    ];
    explanation = `Non-selective beta-blockers block both beta-1 and beta-2 receptors, leading to broncho-constriction in patients with asthma or reactive airway disease. Selective beta-1 blockers (Metoprolol, Bisoprolol) are much safer.`;
  } else {
    correct = `Choose selective beta-1 blockers or alternative non-beta-blocker agents to minimize bronchospasm, and monitor pulmonary function during dose titration.`;
    distractors = [
      `Administer non-selective beta-blockers at maximum guideline-directed doses to ensure cardioprotection at all costs.`,
      `Place the patient on continuous oxygen therapy and hold all cardiovascular drugs to avoid any drug interactions.`,
      `Refer for urgent bronchoscopy and surgical airway modification prior to initiating standard cardiac medications.`
    ];
    explanation = `In patients with severe reactive airway disease, non-selective beta-blockers should be avoided. Choose cardioselective agents or alternative classes (e.g., CCBs, Ivabradine) depending on the indication.`;
  }

  return { correct, distractors, explanation };
}

function getBleedingData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  const requiresDAPT = (clusterId === 'IHD' && (sub === 0 || sub === 1 || sub === 2 || sub === 3)) ||
                       (clusterId === 'INTERV') ||
                       (clusterId === 'VALVE' && sub === 4);

  if (requiresDAPT) {
    correct = `Shorten the DAPT duration (e.g., to 1–3 months) followed by P2Y12 monotherapy, select Clopidogrel over potent agents, and concurrently prescribe a proton pump inhibitor (PPI).`;
    distractors = [
      `Initiate triple antithrombotic therapy (Aspirin, Prasugrel, and Warfarin) for 12 months to prevent any ischemic events.`,
      `Avoid all antiplatelet therapies entirely, leaving the coronary arteries or stents completely unprotected.`,
      `Prescribe high-dose Aspirin (325 mg daily) and avoid any PPI therapy to prevent possible CYP2C19 drug interactions.`
    ];
    explanation = `High bleeding risk (e.g., recent major GI bleed) warrants a shortened DAPT course, preferring less potent antiplatelets like Clopidogrel, and mandatory PPI co-prescription.`;
  } else if (clusterId === 'EP' && sub === 0) {
    correct = `Choose a DOAC (e.g., Apixaban) over Warfarin due to lower major bleeding rates, prescribe a concurrent PPI, and strictly avoid unnecessary concomitant antiplatelet therapy.`;
    distractors = [
      `Avoid oral anticoagulation entirely and use low-dose Aspirin monotherapy, which is equally effective and has zero bleeding risk.`,
      `Prescribe Warfarin with a high target INR of 3.5 to 4.0, combined with daily full-dose Aspirin.`,
      `Refer for immediate surgical left atrial appendectomy as first-line therapy before any medical stabilization.`
    ];
    explanation = `In patients with AFib and high bleeding risk, DOACs (especially Apixaban) are preferred over Warfarin as they significantly reduce the risk of intracranial and major bleeding. Concomitant antiplatelet therapy should be avoided unless explicitly indicated.`;
  } else {
    correct = `Minimize the intensity and duration of antithrombotic therapies, concurrently prescribe a mucosal-protective PPI, and avoid NSAIDs and other bleeding-promoting drugs.`;
    distractors = [
      `Initiate standard maximum-dose anticoagulation and antiplatelets concurrently without any gastroprotective therapy.`,
      `Withhold all life-saving cardiovascular drugs indefinitely until the patient has had multiple clear endoscopies.`,
      `Prescribe daily systemic corticosteroids and high-dose NSAIDs to treat any concurrent inflammatory processes.`
    ];
    explanation = `High bleeding risk requires careful balance. Minimize double/triple therapies, use gastroprotection (PPIs), avoid exacerbating agents like NSAIDs, and regularly re-evaluate ischemic vs. bleeding risks.`;
  }

  return { correct, distractors, explanation };
}

function getGeriatricData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'VALVE' && (sub === 0 || sub === 1)) {
    correct = `Favor less invasive transcatheter therapies (such as TAVR over SAVR, or TEER over mitral surgery) and perform a comprehensive multi-disciplinary frailty assessment.`;
    distractors = [
      `Refer immediately for urgent open-heart double-valve surgery under deep hypothermic circulatory arrest.`,
      `Decline any intervention based strictly on age, and transition the patient immediately to comfort care.`,
      `Prescribe high-dose loop diuretics and digitalis, and completely avoid any transcatheter or surgical options.`
    ];
    explanation = `In frail elderly patients with severe valvular disease, less invasive transcatheter options (TAVR, TEER) are preferred over open-heart surgery, supported by multi-disciplinary Heart Team evaluation.`;
  } else if (clusterId === 'HTN') {
    correct = `Target a cautious blood pressure goal (e.g., < 130-139 mmHg), avoid rapid medication titration to prevent orthostasis and falls, and perform standing BP measurements.`;
    distractors = [
      `Agressively lower the systolic BP to < 110 mmHg within 48 hours using multiple high-dose vasodilators.`,
      `Discontinue all blood pressure medications, as hypertension is a normal physiological change of healthy aging.`,
      `Initiate high-dose Clonidine and Hydralazine, which are highly tolerated first-line agents in the elderly.`
    ];
    explanation = `Elderly patients are highly susceptible to orthostatic hypotension, syncope, and falls. Vasoactive medications should be titrated slowly, and the target systolic BP is generally around 130-139 mmHg.`;
  } else if (clusterId === 'HF' || clusterId === 'IHD') {
    correct = `Start guideline-directed therapies at lower starting doses, titrate slowly ('start low, go slow'), monitor for orthostasis and renal function, and prioritize quality-of-life.`;
    distractors = [
      `Directly initiate maximum target doses of the complete quadruple therapy on day one to achieve rapid survival benefit.`,
      `Withhold all cardioprotective medications as they have no clinical benefit in patients over the age of 80.`,
      `Prescribe high-dose loop diuretics alone and completely avoid beta-blockers or renin-angiotensin-system inhibitors.`
    ];
    explanation = `Geriatric heart failure or CAD management requires careful dose titration, monitoring for polypharmacy, orthostatic hypotension, and aligning care with the patient's individual goals and cognitive status.`;
  } else {
    correct = `Initiate cardiovascular medications at reduced starting doses with slow titration, monitor closely for orthostasis and cognitive impairment, and simplify the medication regimen.`;
    distractors = [
      `Apply aggressive maximum-dose guideline recommendations immediately without dose reductions or monitoring.`,
      `Decline all diagnostic workup or medical therapies based solely on the patient's advanced age.`,
      `Prescribe multiple sedating and anticholinergic medications to control any concurrent agitation or anxiety.`
    ];
    explanation = `Frail elderly patients have reduced physiological reserve and altered drug pharmacokinetics. The guiding principle is 'start low and go slow,' emphasizing safety, falls prevention, and quality of life.`;
  }

  return { correct, distractors, explanation };
}

function getSportsGenData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'MYO' && sub === 0) {
    correct = `Perform comprehensive risk stratification for sudden cardiac death (including 24-48h Holter, exercise test, and cardiac MRI), and screen first-degree relatives with ECG and Echo.`;
    distractors = [
      `Encourage the patient to immediately return to high-intensity competitive sports, as HCM carries no risk in trained athletes.`,
      `Perform an immediate emergency surgical septal myectomy prior to any further diagnostic evaluations or screening.`,
      `Advise the patient that they can never perform any form of mild physical activity, and prescribe complete bed rest.`
    ];
    explanation = `HCM is a leading cause of sudden cardiac death in young athletes. Management requires detailed risk stratification, screening first-degree relatives (ECG/Echo), and counseling on sports participation.`;
  } else if (clusterId === 'EP' && sub === 4) {
    correct = `Initiate high-dose beta-blocker therapy (preferably Nadolol), perform genetic testing to identify the specific Long QT subtype, and recommend avoidance of QT-prolonging triggers.`;
    distractors = [
      `Encourage high-intensity competitive swimming, as physical exertion in cold water is protective in Long QT Syndrome.`,
      `Advise that genetic testing is unnecessary and that the patient may participate in all competitive sports without restriction.`,
      `Perform immediate bilateral cervical sympathectomy as first-line therapy before trying any medical options.`
    ];
    explanation = `Congenital Long QT Syndrome requires subtype identification (LQTS 1, 2, or 3) via genetic testing, high-dose beta-blockers (Nadolol is preferred), and restricting competitive sports, especially swimming in LQTS1.`;
  } else if (clusterId === 'VALVE' && sub === 0) {
    correct = `Perform an exercise stress test to unmask latent symptoms, evaluate aortic root size on Echo or CT, and restrict high-intensity static competitive sports if AS is severe.`;
    distractors = [
      `Immediately clear the patient for all competitive sports, as asymptomatic aortic stenosis is completely benign.`,
      `Initiate high-dose anabolic steroids to improve myocardial performance and help overcome the valve gradient.`,
      `Recommend immediate percutaneous balloon valvuloplasty as a routine measure to allow return to sports.`
    ];
    explanation = `Asymptomatic severe AS in athletes requires exercise stress testing to confirm asymptomatic status. High-intensity static competitive sports should be avoided due to risks of sudden syncope or arrhythmia.`;
  } else {
    correct = `Perform detailed genetic counseling and clinical screening of first-degree relatives, assess sudden cardiac death risk, and guide athletic eligibility based on clinical guidelines.`;
    distractors = [
      `Directly clear the patient for all high-intensity competitive sports without any cardiovascular screening or assessment.`,
      `Advise the patient that their condition is infectious and that they must be isolated from all sports teams.`,
      `Prescribe empirical amiodarone and recommend immediate implantation of a permanent pacemaker.`
    ];
    explanation = `Young competitive athletes with suspected genetic or congenital cardiovascular conditions require thorough clinical workup, risk stratification, genetic testing if applicable, and clinical screening of first-degree relatives.`;
  }

  return { correct, distractors, explanation };
}

function getHepaticData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'IHD' && sub === 3) {
    correct = `Use low-dose statins (e.g., Pravastatin or low-dose Rosuvastatin) with close monitoring of transaminases, and avoid high-dose Atorvastatin or Simvastatin due to elevated hepatotoxicity risk.`;
    distractors = [
      `Initiate maximum-dose Atorvastatin 80 mg daily combined with Gemfibrozil, ignoring baseline liver function.`,
      `Hold all lipid-lowering therapies completely, as LDL-C has no impact on secondary prevention in patients with cirrhosis.`,
      `Perform a prophylactic liver biopsy prior to starting any lipid-lowering medication, regardless of LFTs.`
    ];
    explanation = `High-dose statins undergo extensive hepatic metabolism and can accumulate in Child-Pugh Class B cirrhosis, increasing toxicity risk. Low-dose Pravastatin or Rosuvastatin are safer alternatives.`;
  } else if (clusterId === 'EP' && sub === 0) {
    correct = `Carefully evaluate bleeding risk; select DOACs with caution (avoiding Apixaban/Rivaroxaban if liver disease is severe or associated with coagulopathy) or use closely monitored low-dose Warfarin.`;
    distractors = [
      `Prescribe standard high-dose Rivaroxaban (20 mg daily) and daily Aspirin, as Rivaroxaban is completely safe in advanced liver failure.`,
      `Avoid all forms of anticoagulation entirely, as cirrhotic patients are auto-anticoagulated and cannot develop strokes.`,
      `Initiate high-dose intravenous Heparin infusion with a target aPTT of > 100 seconds for long-term outpatient therapy.`
    ];
    explanation = `Advanced liver disease can cause both coagulopathy and thrombocytopenia, complicating anticoagulation. DOACs are contraindicated in Child-Pugh C and should be used with extreme caution in Child-Pugh B.`;
  } else {
    correct = `Carefully adjust the doses of hepatically cleared medications (such as certain beta-blockers and statins), monitor coagulation indices (PT/INR), and avoid hepatotoxic drugs.`;
    distractors = [
      `Prescribe all standard cardiovascular medications at maximum target doses without any hepatic adjustments.`,
      `Discontinue all cardiovascular medications immediately and place the patient on a liver-transplant list.`,
      `Initiate high-dose Acetaminophen and Amiodarone to manage any concurrent pain or rhythm disturbances.`
    ];
    explanation = `Child-Pugh Class B cirrhosis significantly alters drug metabolism and clearance. Vasoactive and lipid-lowering therapies must be dose-adjusted, and liver function and coagulation profiles must be monitored.`;
  }

  return { correct, distractors, explanation };
}

function getAcuteCompData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'IHD' || clusterId === 'INTERV') {
    correct = `Perform immediate emergency repeat coronary angiography to evaluate for acute stent thrombosis, dissection, or abrupt vessel closure, and prepare for mechanical support if needed.`;
    distractors = [
      `Increase oral medications (like Aspirin and beta-blockers) and schedule an outpatient treadmill stress test in 2 weeks.`,
      `Administer high-dose intravenous sedation and monitor telemetry on a regular medical ward.`,
      `Recommend complete bed rest and hold all antiplatelet therapies to avoid potential procedural bleeding.`
    ];
    explanation = `Acute unstable complications post-PCI (like sudden chest pain, ST elevation, or shock) suggest acute stent thrombosis or coronary dissection, requiring emergent re-angiography.`;
  } else if (clusterId === 'PERI' && (sub === 1 || sub === 4)) {
    correct = `Perform immediate emergency bedside needle pericardiocentesis under echocardiographic guidance or urgent surgical pericardial window to relieve cardiac compression.`;
    distractors = [
      `Administer a large intravenous dose of loop diuretics (Furosemide 80 mg) and place the patient in a flat supine position.`,
      `Initiate high-dose oral prednisone and NSAIDs, and schedule an elective outpatient Echocardiogram next week.`,
      `Perform urgent diagnostic chest CT with contrast to evaluate the lung parenchyma before any cardiac intervention.`
    ];
    explanation = `Cardiac tamponade with hemodynamic instability is a lethal emergency requiring immediate mechanical drainage (pericardiocentesis or surgical window) to restore cardiac output. Diuretics are contraindicated as they reduce preload.`;
  } else if (clusterId === 'EP') {
    correct = `Perform immediate synchronized electrical cardioversion (or unsynchronized defibrillation if pulseless) and prepare for advanced cardiac life support (ACLS).`;
    distractors = [
      `Administer oral rate-control medications and observe the patient in the waiting room for spontaneous conversion.`,
      `Initiate a slow intravenous infusion of Amiodarone over 24 hours, and avoid any electrical interventions.`,
      `Perform a diagnostic electrophysiology study (EPS) to map the arrhythmia circuit before any therapies.`
    ];
    explanation = `Hemodynamically unstable arrhythmias require immediate electrical cardioversion/defibrillation to restore sinus rhythm and prevent progression to cardiac arrest.`;
  } else {
    correct = `Obtain immediate bedside Echocardiography, initiate aggressive hemodynamic support (fluids, vasopressors, or inotropes), and prepare for urgent invasive or surgical rescue.`;
    distractors = [
      `Schedule an elective outpatient follow-up appointment in 4–6 weeks and instruct the patient to rest.`,
      `Initiate high-dose oral cardiac maintenance therapies and check routine lab work in the morning.`,
      `Transfer the patient to a standard non-monitored general medical floor for observation.`
    ];
    explanation = `Acute, hemodynamically unstable complications in cardiac patients are life-threatening emergencies that require rapid bedside diagnostics (like focus Echo), resuscitation, and immediate specialty consults.`;
  }

  return { correct, distractors, explanation };
}

function getPathophysData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'IHD') {
    correct = `Myocardial oxygen supply-demand mismatch, coronary plaque rupture with superimposed thrombus, or severe transient coronary vasospasm.`;
    distractors = [
      `Direct bacterial colonization of the epicardial coronary artery walls causing septic embolization.`,
      `Idiopathic systemic vasodilation with high cardiac output and reduced systemic venous pressure.`,
      `Congenital absence of coronary collateral networks without any epicardial atherosclerotic involvement.`
    ];
    explanation = `The fundamental pathophysiology of ischemic heart disease involves plaque rupture/thrombosis (ACS), stable stenoses causing demand ischemia, or vasospasm.`;
  } else if (clusterId === 'HF') {
    correct = `Chronic neurohormonal activation (RAAS and SNS), ventricular remodeling (eccentric or concentric), and progressively elevated ventricular filling pressures.`;
    distractors = [
      `Acute hypovolemic state with low systemic venous pressures and accelerated renal blood flow.`,
      `Direct infiltration of the endocardial layers by calcium crystals, leading to systemic hypotension.`,
      `Primary autonomic failure resulting in constant bradycardia and reduced systemic vascular resistance.`
    ];
    explanation = `Heart failure pathophysiology centers on chronic neurohormonal compensation (RAAS, sympathetic nervous system) driving adverse cardiac remodeling and congestion.`;
  } else if (clusterId === 'EP') {
    correct = `Abnormal automaticity, triggered activity (early/delayed afterdepolarizations), or reentry circuits within anatomically or functionally heterogeneous cardiac tissue.`;
    distractors = [
      `Direct mechanical friction of the pericardial layers interfering with the ventricular action potentials.`,
      `Bacterial endotoxins physically blocking the gap junctions of the Purkinje fibers.`,
      `Chronic elevation of systemic blood pressure driving direct baroreceptor degeneration in the ventricles.`
    ];
    explanation = `Arrhythmias are caused by three main electrophysiological mechanisms: abnormal automaticity, triggered activity (afterdepolarizations), or reentry.`;
  } else if (clusterId === 'VALVE') {
    correct = `Chronic pressure or volume overload of the chambers, driving progressive concentric or eccentric hypertrophy and eventual myocardial fibrosis.`;
    distractors = [
      `Acute inflammatory destruction of the coronary sinus and coronary venous circulation.`,
      `Accumulation of metabolic waste products in the pericardial space, restricting valve leaflet motion.`,
      `Primary pulmonary vascular remodeling leading to isolated systemic venous congestion without cardiac impact.`
    ];
    explanation = `Valvular stenosis causes chronic pressure overload (concentric hypertrophy), while valvular regurgitation causes volume overload (eccentric hypertrophy), leading to progressive remodeling and fibrosis.`;
  } else {
    correct = `Alterations in vascular tone, mechanical wall stress, inflammatory cell infiltration, or deposition of pathological proteins in the cardiovascular structures.`;
    distractors = [
      `Normal healthy adaptation to exercise with complete resolution of any structural or functional changes.`,
      `Infiltration of the cardiovascular system by heavy metals and direct mechanical destruction of myofibrils.`,
      `Primary endocrine failure leading to total loss of vascular smooth muscle responsiveness.`
    ];
    explanation = `Cardiovascular pathologies are driven by specific cellular and physical processes, such as mechanical shear stress, inflammatory signaling, hypertrophy, or structural remodeling.`;
  }

  return { correct, distractors, explanation };
}

function getAdverseData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'HF') {
    correct = `ARNI-induced symptomatic hypotension, Spironolactone-induced hyperkalemia and gynecomastia, or SGLT2 inhibitor-induced genitourinary infections.`;
    distractors = [
      `High incidence of severe systemic hair loss, rapid visual degeneration, and acute hepatic necrosis.`,
      `Immediate complete bone marrow suppression and severe acute pancreatitis within 48 hours of drug initiation.`,
      `No side effects; standard guideline-directed medical therapies are completely free of adverse events.`
    ];
    explanation = `GDMT drugs have well-documented side effects: ARNIs can cause hypotension/angioedema, MRAs can cause hyperkalemia/gynecomastia, and SGLT2 inhibitors can cause euglycemic DKA and GU infections.`;
  } else if (clusterId === 'HTN') {
    correct = `Calcium channel blocker-induced peripheral edema, ACE inhibitor-induced dry cough or angioedema, and thiazide-induced hyponatremia or hyperuricemia.`;
    distractors = [
      `Severe acute systemic bone demineralization and immediate thyroid storm within 3 days.`,
      `Rapid development of bilateral cataracts and complete loss of taste and smell in all patients.`,
      `Zero adverse effects; standard antihypertensives are completely benign and require no monitoring.`
    ];
    explanation = `Common antihypertensive side effects include peripheral edema (CCBs from precapillary dilation), cough/angioedema (ACEi from bradykinin accumulation), and hyponatremia/gout flares (thiazides).`;
  } else if (clusterId === 'EP') {
    correct = `Amiodarone-induced pulmonary fibrosis, thyroid dysfunction (hypo- or hyper-thyroidism), and corneal microdeposits or hepatic toxicity.`;
    distractors = [
      `Beta-blocker-induced severe hypertension, tachyarrhythmias, and rapid bone growth.`,
      `DOAC-induced acute liver failure, severe generalized skin peeling, and muscle hypertrophy.`,
      `Sotalol-induced immediate kidney stone formation and severe systemic joint ankylosis.`
    ];
    explanation = `Amiodarone is a highly effective antiarrhythmic but has severe organ toxicities (pulmonary fibrosis, thyroid dysfunction, hepatotoxicity), requiring periodic monitoring.`;
  } else if (clusterId === 'PERI') {
    correct = `Colchicine-induced severe diarrhea and abdominal cramping, and NSAID-induced acute kidney injury or peptic ulcer disease.`;
    distractors = [
      `NSAID-induced immediate severe hair loss and complete skeletal muscle degeneration.`,
      `Colchicine-induced rapid-onset visual hallucinations and severe bone demineralization.`,
      `Rilonacept-induced acute joint contractures and bilateral retinal detachments.`
    ];
    explanation = `Colchicine's most common side effect is GI toxicity (diarrhea), which is dose-dependent. NSAIDs carry risks of acute kidney injury and gastroduodenal ulcers.`;
  } else {
    correct = `Medication-specific side effects (such as statin-induced myalgias, aspirin-induced dyspepsia, or contrast-induced renal injury).`;
    distractors = [
      `Immediate severe systemic hair loss, complete deafness, and joint ankylosis in all patients.`,
      `Total immune system collapse and severe generalized skin blistering within 24 hours.`,
      `None; these standard diagnostic and therapeutic options have zero documented adverse effects.`
    ];
    explanation = `Every cardiovascular therapy and diagnostic tool has a distinct safety profile and potential adverse effects that require clinician awareness and patient education.`;
  }

  return { correct, distractors, explanation };
}

function getSocietyData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'HTN') {
    correct = `ACC/AHA guidelines define Stage 1 Hypertension starting at 130/80 mmHg, whereas the traditional ESC guidelines define Hypertension starting at 140/90 mmHg.`;
    distractors = [
      `ACC/AHA guidelines recommend immediate surgery for all hypertensive patients, whereas ESC guidelines recommend lifestyle changes only.`,
      `ACC/AHA recommends keeping the BP below 90/60, whereas ESC recommends keeping the BP below 160/100 in all adults.`,
      `There are absolutely no differences, and both guidelines are identical in every single definition and recommendation.`
    ];
    explanation = `The 2017 ACC/AHA guidelines lowered the threshold for Stage 1 Hypertension to 130/80 mmHg. Traditional ESC guidelines defined hypertension as ≥140/90 mmHg. Both emphasize lowering BP to <130/80 if well tolerated.`;
  } else if (clusterId === 'IHD') {
    correct = `ACC/AHA guidelines recommend a threshold of LDL < 70 mg/dL to add ezetimibe/PCSK9i, while ESC guidelines recommend a stricter target of LDL < 55 mg/dL for very high risk.`;
    distractors = [
      `ACC/AHA recommends never using statins post-MI, while ESC recommends statins for all patients over the age of 40.`,
      `ACC/AHA recommends immediate CABG for all stenoses > 50%, whereas ESC guidelines strictly forbid coronary bypass surgery.`,
      `There are no differences; both North American and European guidelines recommend identical targets and medication pathways.`
    ];
    explanation = `ESC guidelines are traditionally more aggressive with lipid-lowering targets, recommending LDL < 55 mg/dL and ≥ 50% reduction from baseline for very-high-risk patients, whereas ACC/AHA uses a threshold of < 70 mg/dL.`;
  } else if (clusterId === 'VALVE') {
    correct = `ACC/AHA recommends TAVR as preferred over SAVR starting at age 75, whereas ESC guidelines traditionally recommend TAVR starting at age 75 or based on high surgical risk.`;
    distractors = [
      `ACC/AHA recommends valve surgery only for male patients, whereas ESC guidelines recommend valve surgery only for females.`,
      `ACC/AHA recommends avoiding all mechanical valves, whereas ESC guidelines recommend mechanical valves for all age groups.`,
      `No differences; both societies recommend identical age and risk-score cutoffs for all transcatheter interventions.`
    ];
    explanation = `The age cutoffs for TAVR vs. SAVR differ slightly: ACC/AHA recommends TAVR as preferred for patients >75 years old and SAVR for <65, while ESC recommends TAVR for patients ≥75 years or for those at high/prohibitive surgical risk.`;
  } else {
    correct = `Minor variations in specific diagnostic cutoffs, risk-score thresholds, or follow-up imaging intervals between North American (ACC/AHA) and European (ESC) guidelines.`;
    distractors = [
      `Complete disagreement on whether the disease exists, with one society calling it a normal physiological state.`,
      `One society recommends open surgical intervention for all patients, while the other recommends only spiritual and lifestyle therapies.`,
      `Absolutely no differences exist, as both societies are governed by the same international writing committee.`
    ];
    explanation = `While ACC/AHA and ESC guidelines are highly aligned on major management strategies, they frequently exhibit minor variations in specific clinical cutoffs, screening intervals, or Class of Recommendation strengths.`;
  }

  return { correct, distractors, explanation };
}

function getSecondaryEvidenceData(clusterId: string, sub: number, condition: string, base: string) {
  let correct = '';
  let distractors: string[] = [];
  let explanation = '';

  if (clusterId === 'IHD') {
    correct = `The ORBITA and COURAGE trials, which demonstrated that initial PCI for stable CAD improves angina symptoms but does not reduce mortality over optimal medical therapy alone.`;
    distractors = [
      `The ancient CAST trial, which proved that class IC antiarrhythmics are highly protective post-myocardial infarction.`,
      `The SCAST trial, which showed that blood pressure should be elevated post-MI to maintain coronary perfusion pressures.`,
      `A small single-center retrospective survey without control group or standardized follow-up protocols.`
    ];
    explanation = `The COURAGE and ORBITA trials are crucial secondary evidence in stable ischemic heart disease, establishing that PCI primarily provides symptom relief without reducing death or MI rates compared to OMT alone.`;
  } else if (clusterId === 'HTN') {
    correct = `The SPRINT and ACCORD trials, which compared intensive blood pressure control (target SBP < 120 mmHg) with standard targets, showing cardiovascular benefits but higher adverse events.`;
    distractors = [
      `The ALLHAT trial, which proved that alpha-blockers are the single most effective first-line therapy for cardiovascular prevention.`,
      `The RHAPSODY trial, which showed that blood pressure is best managed by anti-interleukin therapies.`,
      `A retrospective registry of adolescent athletes showing no correlation between blood pressure and clinical outcomes.`
    ];
    explanation = `The SPRINT trial showed that in high-risk patients, targeting SBP < 120 mmHg significantly reduced CV events and all-cause mortality, whereas ACCORD in diabetics showed no significant difference in the primary composite endpoint.`;
  } else if (clusterId === 'VALVE' && sub === 1) {
    correct = `The MITRA-FR trial, which contrasted with COAPT by showing no benefit of transcatheter edge-to-edge repair (TEER) in patients with more dilated ventricles relative to MR severity.`;
    distractors = [
      `The SOLVD trial, which showed that mitral valve repair is equivalent to high-dose enalapril in all heart failure patients.`,
      `The PARTNER trial, which demonstrated that mechanical mitral valve replacement is superior to surgical repair.`,
      `An anecdotal case series of five patients from a single local community clinic with no control group.`
    ];
    explanation = `COAPT showed a massive benefit of MitraClip in secondary MR, whereas MITRA-FR was negative. The difference is attributed to patient selection: COAPT enrolled patients with disproportionate MR (severe MR but less severe LV dilation).`;
  } else if (clusterId === 'EP') {
    correct = `The EAST-AFNET 4 and CAST trials, illustrating that early rhythm control reduces cardiovascular outcomes in AFib, while CAST warned that certain antiarrhythmics increase mortality post-MI due to proarrhythmia.`;
    distractors = [
      `The MADIT-II trial, which proved that permanent pacemakers are strictly contraindicated in all forms of ventricular arrhythmias.`,
      `The RACE II trial, which proved that a target resting heart rate of < 60 bpm is superior to a lenient target of < 110 bpm.`,
      `A brief retrospective meta-analysis of three patients suggesting that rate control is completely ineffective.`
    ];
    explanation = `EAST-AFNET 4 showed that early rhythm control improves cardiovascular outcomes in AFib, while the historic CAST trial showed that Class IC antiarrhythmics (encainide, flecainide) increased mortality post-MI due to proarrhythmia.`;
  } else {
    correct = `Pivotal registry analyses and secondary clinical trials (such as large cohort registries) that validate the long-term clinical safety and efficacy of the recommended guidelines.`;
    distractors = [
      `An ancient historical case report from the 19th century describing non-standard experimental treatments.`,
      `A small single-center retrospective study of ten patients with no control or standardized outcome measures.`,
      `A theoretical mathematical simulation of vascular flow without any clinical patient enrollment or validation.`
    ];
    explanation = `Secondary clinical evidence (including registries, observational studies, and meta-analyses) is essential to confirm the real-world safety, generalizability, and long-term efficacy of guideline recommendations.`;
  }

  return { correct, distractors, explanation };
}

export function generateMassiveQuestions(): Question[] {
  const generated: Question[] = [];

  for (const clusterId of CLUSTERS) {
    const data = CLUSTER_DATA[clusterId];
    if (!data) continue;

    for (let i = 0; i < 85; i++) {
      const sub = i % 5;
      const mode = Math.floor(i / 5); // 0 to 16
      const seed = i + 1000 + CLUSTERS.indexOf(clusterId) * 100;
      
      const age = 42 + Math.floor(seededRand(seed) * 38);
      const gender = seededRand(seed + 1) > 0.5 ? 'male' : 'female';
      const pr = gender === 'male' ? 'He' : 'She';
      const poss = gender === 'male' ? 'his' : 'her';

      const topicName = data.topics[sub];
      const baseVignette = data.vignetteBases[sub];
      const standardTreatment = data.standardTx[sub];
      const contraindication = data.contras[sub];
      const diagnosticCondition = data.diagnoses[sub];
      const landmarkTrial = data.trials[sub];

      let vignette = '';
      let correctText = '';
      let distractors: string[] = [];
      let explanation = '';
      let title = `${topicName} - Case ${i + 1}`;

      switch (mode) {
        case 0:
          vignette = `A ${age}-year-old ${gender} presents with ${baseVignette}.`;
          title += " (Management)";
          correctText = standardTreatment;
          distractors = ["Initiate high-dose corticosteroid therapy", "Prescribe oral anticoagulation only", "Clinical monitoring without active intervention"];
          explanation = `For ${diagnosticCondition}, the standard first-line management is: ${standardTreatment}. This is a Class I recommendation in clinical guidelines.`;
          break;
        case 1:
          vignette = `A ${age}-year-old ${gender} is evaluated. Clinical assessment reveals findings of ${baseVignette}.`;
          title += " (Diagnosis)";
          correctText = diagnosticCondition;
          distractors = ["Secondary anxiety-induced hyperventilation", "Non-cardiac chest pain mimic", "Idiopathic chest wall syndrome"];
          explanation = `The clinical presentation of ${baseVignette} is highly pathognomonic and diagnostic of ${diagnosticCondition}.`;
          break;
        case 2:
          vignette = `A ${age}-year-old ${gender} is diagnosed with ${diagnosticCondition}. Assessment confirms ${baseVignette}.`;
          title += " (Contraindications)";
          correctText = contraindication;
          distractors = [standardTreatment, "Standard clinical monitoring", "Prescribing a daily baby aspirin 81 mg"];
          explanation = `In the setting of ${diagnosticCondition}, ${contraindication} represents a critical contraindication or major safety hazard.`;
          break;
        case 3:
          vignette = `A ${age}-year-old ${gender} with ${diagnosticCondition} is scheduled to receive ${standardTreatment}.`;
          title += " (Guidelines)";
          correctText = "Class I (Strong benefit, should be performed)";
          distractors = [
            "Class IIa (Moderate benefit, is reasonable to perform)",
            "Class IIb (Weak benefit, may be considered)",
            "Class III (No benefit or Harm, contraindicated)"
          ];
          explanation = `Current guidelines assign a Class I (Strong) recommendation to ${standardTreatment} for the management of ${diagnosticCondition}.`;
          break;
        case 4:
          vignette = `A ${age}-year-old ${gender} undergoes management for ${diagnosticCondition} with findings of ${baseVignette}.`;
          title += " (Evidence)";
          correctText = landmarkTrial;
          distractors = ["COURAGE trial", "ISCHEMIA trial", "SCAST trial"];
          if (clusterId === 'HF') distractors = ["SOLVD trial", "CHARM trial", "DIG trial"];
          else if (clusterId === 'EP') distractors = ["AFFIRM trial", "RACE II trial", "ATHENA trial"];
          else if (clusterId === 'VALVE') distractors = ["RECOVERY trial", "COAPT trial", "EVEREST II trial"];
          else if (clusterId === 'HTN') distractors = ["ALLHAT trial", "ACCOMPLISH trial", "HYVET trial"];
          else if (clusterId === 'MYO') distractors = ["EXPLORER-HCM trial", "ATTR-ACT trial", "VALOR-HCM trial"];
          else if (clusterId === 'PERI') distractors = ["RHAPSODY trial", "CORP trial", "ICAP trial"];
          else if (clusterId === 'CONG') distractors = ["IMPACT trial", "COMPASS-CONG trial", "HEART-ACHD trial"];
          else if (clusterId === 'IMAGE') distractors = ["PROMISE trial", "SCOT-HEART trial", "PIECE trial"];
          else if (clusterId === 'INTERV') distractors = ["SYNTAX trial", "EXCEL trial", "FAME 2 trial"];

          distractors = distractors.filter(d => d.toLowerCase() !== correctText.toLowerCase());
          while (distractors.length < 3) {
            distractors.push("A alternative historic study series");
          }
          explanation = `The ${landmarkTrial} is the pivotal landmark trial supporting the clinical efficacy of ${standardTreatment} in patients with ${diagnosticCondition}.`;
          break;
        case 5:
          vignette = `A ${age < 40 ? age : 29}-year-old female at 24 weeks of gestation presents with findings of ${baseVignette}.`;
          title += " (Pregnancy Consideration)";
          const pData = getPregnancyData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = pData.correct;
          distractors = pData.distractors;
          explanation = pData.explanation;
          break;
        case 6:
          vignette = `A ${age}-year-old ${gender} with severe chronic kidney disease (eGFR of 18 mL/min) presents with ${baseVignette}.`;
          title += " (Renal Adaptation)";
          const rData = getRenalData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = rData.correct;
          distractors = rData.distractors;
          explanation = rData.explanation;
          break;
        case 7:
          vignette = `A ${age}-year-old ${gender} with severe reactive airway disease (asthma) presents with ${baseVignette}.`;
          title += " (Pulmonary Comorbidities)";
          const pulData = getPulmonaryData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = pulData.correct;
          distractors = pulData.distractors;
          explanation = pulData.explanation;
          break;
        case 8:
          vignette = `A ${age}-year-old ${gender} with a history of recent major upper gastrointestinal bleeding presents with ${baseVignette}.`;
          title += " (Bleeding vs Ischemic)";
          const bData = getBleedingData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = bData.correct;
          distractors = bData.distractors;
          explanation = bData.explanation;
          break;
        case 9:
          vignette = `An 88-year-old frail ${gender} presents with ${baseVignette}.`;
          title += " (Geriatric Care)";
          const gData = getGeriatricData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = gData.correct;
          distractors = gData.distractors;
          explanation = gData.explanation;
          break;
        case 10:
          vignette = `An 18-year-old competitive athlete ${gender} presents with findings of ${baseVignette}.`;
          title += " (Sports & Genetics)";
          const sData = getSportsGenData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = sData.correct;
          distractors = sData.distractors;
          explanation = sData.explanation;
          break;
        case 11:
          vignette = `A ${age}-year-old ${gender} with Child-Pugh Class B hepatic cirrhosis presents with ${baseVignette}.`;
          title += " (Hepatic Adjustment)";
          const hData = getHepaticData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = hData.correct;
          distractors = hData.distractors;
          explanation = hData.explanation;
          break;
        case 12:
          vignette = `A ${age}-year-old ${gender} is being treated for ${diagnosticCondition} when ${pr.toLowerCase()} suddenly develops acute hemodynamically unstable complications.`;
          title += " (Acute Complication)";
          const acData = getAcuteCompData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = acData.correct;
          distractors = acData.distractors;
          explanation = acData.explanation;
          break;
        case 13:
          vignette = `A ${age}-year-old ${gender} is evaluated for ${diagnosticCondition} with findings of ${baseVignette}.`;
          title += " (Pathophysiology)";
          const pathData = getPathophysData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = pathData.correct;
          distractors = pathData.distractors;
          explanation = pathData.explanation;
          break;
        case 14:
          vignette = `A ${age}-year-old ${gender} is prescribed standard therapy for ${diagnosticCondition}.`;
          title += " (Adverse Effects)";
          const advData = getAdverseData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = advData.correct;
          distractors = advData.distractors;
          explanation = advData.explanation;
          break;
        case 15:
          vignette = `A ${age}-year-old ${gender} is managed for ${diagnosticCondition} based on clinical guidelines.`;
          title += " (Society Differences)";
          const socData = getSocietyData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = socData.correct;
          distractors = socData.distractors;
          explanation = socData.explanation;
          break;
        default:
          vignette = `A ${age}-year-old ${gender} has undergone ${standardTreatment} for ${diagnosticCondition} after presenting with ${baseVignette}.`;
          title += " (Secondary Evidence)";
          const seData = getSecondaryEvidenceData(clusterId, sub, diagnosticCondition, baseVignette);
          correctText = seData.correct;
          distractors = seData.distractors;
          explanation = seData.explanation;
          break;
      }

      const rawOptions = [correctText, ...distractors];
      const shuffledOptions = [...rawOptions];
      
      // Fisher-Yates shuffle with seededRand
      const n = shuffledOptions.length;
      for (let j = n - 1; j > 0; j--) {
        const r = Math.floor(seededRand(seed + 150 + j) * (j + 1));
        const temp = shuffledOptions[j];
        shuffledOptions[j] = shuffledOptions[r];
        shuffledOptions[r] = temp;
      }
      const correctAnswer = shuffledOptions.indexOf(correctText);

      generated.push({
        id: `gen-board-${clusterId}-${i}`,
        type: 'MCQ',
        category: 'ACC',
        cluster: clusterId as ClusterId,
        topic: title,
        vignette,
        options: shuffledOptions,
        correctAnswer,
        explanation,
        guidelineTag: `AHA/ACC ${clusterId} Guidelines`
      });
    }
  }

  return generated;
}

export function generateMassiveScenarios(targetCount: number) {
  const generated: any[] = [];
  const templates = [
    (id: string) => ({
      id,
      title: `Clinical Synthesis Case ${id.split('-')[2]}`,
      cluster: 'HF' as ClusterId,
      scenario: `[Reasoning ${id.split('-')[2]}] A ${randInt(60, 85)}-year-old patient with known HFrEF (EF ${randInt(20, 40)}%) presents with progressive fluid overload. Weight is up ${randInt(10, 25)} lbs. They are on Furosemide ${randInt(40, 120)}mg twice daily. BUN is ${randInt(25, 45)} and Creatinine is ${(Math.random() + 1.2).toFixed(1)}. How do you synthesize their diuretic resistance mechanism and formulate a sequential nephron blockade plan?`,
      imageDescription: 'Chest X-ray shows significant cardiomegaly, bilateral pleural effusions, and prominent Kerley B lines indicating acute pulmonary congestion.'
    }),
    (id: string) => ({
      id,
      title: `Refractory Angina Assessment ${id.split('-')[2]}`,
      cluster: 'IHD' as ClusterId,
      scenario: `[Reasoning ${id.split('-')[2]}] A ${randInt(45, 75)}-year-old with a history of CABG ${randInt(5, 15)} years ago presents with CCS Class III angina despite max metoprolol, amlodipine, and nitrates. ${Math.random() > 0.5 ? 'A recent coronary angiogram showed chronic total occlusions of native vessels and bypass grafts with no targets for intervention.' : 'They are not a candidate for repeat CABG due to Frailty.'} Evaluate the role of Ranolazine, EECP, or advanced medical therapies.`,
      imageDescription: 'Volume-rendered CT scan showing patent LIMA-to-LAD graft but occlusion of two saphenous vein grafts with diffuse distal disease.'
    }),
    (id: string) => ({
      id,
      title: `Valve Conundrum ${id.split('-')[2]}`,
      cluster: 'VALVE' as ClusterId,
      scenario: `[Reasoning ${id.split('-')[2]}] A ${randInt(20, 40)}-year-old female at ${randInt(12, 28)} weeks gestation presents with symptomatic severe mitral stenosis (valve area ${(Math.random() * 0.4 + 0.8).toFixed(1)} cm²). She is developing rest dyspnea (NYHA III). Analyze the timing, procedural risks, and indications for percutaneous mitral balloon commissurotomy (PTMC) during pregnancy.`,
      imageDescription: 'Parasternal long axis echo view showing "hockey-stick" deformity of the anterior mitral leaflet and significant left atrial enlargement.'
    }),
    (id: string) => ({
      id,
      title: `Electrocardiographic Dilemma ${id.split('-')[2]}`,
      cluster: 'EP' as ClusterId,
      scenario: `[Reasoning ${id.split('-')[2]}] A ${randInt(25, 55)}-year-old presents to the ER with palpitations. Heart rate is ${randInt(160, 220)} bpm. The QRS is wide (${randInt(140, 180)} ms) and irregular. The patient has a known history of Wolff-Parkinson-White syndrome. Contrast the catastrophic risk of administering AV nodal blocking agents with the standard use of Amiodarone or Procainamide in this specific scenario.`,
      imageDescription: 'ECG tracing shows a rapid, irregularly irregular wide-complex rhythm with shifting QRS morphologies and extremely short R-R intervals (pre-excited AF).'
    })
  ];

  for (let i = 0; i < targetCount; i++) {
    const template = templates[i % templates.length];
    generated.push(template(`gen-rs-${i}`));
  }

  return generated;
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
