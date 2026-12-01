import { Question } from './data';

export const EXTRA_MOCK_QUESTIONS: Question[] = [
  {
    id: 'extra-q-1', type: 'MCQ', category: 'HF', topic: 'Cardiogenic Shock', cluster: 'HF', mockSet: 2,
    vignette: 'A 60-year-old male with an anterior STEMI yesterday now has cold extremities, oliguria, and a systolic BP of 80 mmHg despite adequate fluid resuscitation. PCWP is 24 mmHg. What is the immediate next step?',
    options: ['IV Labetalol', 'Initiate Dobutamine', 'High dose IV Furosemide alone', 'Intubation and observation'],
    correctAnswer: 1, guidelineTag: 'AHA Shock Guidelines', explanation: 'In a cold and wet profile with cardiogenic shock, inotropes like Dobutamine are indicated.'
  },
  {
    id: 'extra-q-2', type: 'MCQ', category: 'EP', topic: 'Wide Complex Tachycardia', cluster: 'EP', mockSet: 2,
    vignette: 'A 50-year-old structurally normal heart presents with palpitations. ECG shows a regular wide complex tachycardia at 160 bpm with a right bundle branch block morphology and extreme right axis deviation. What is the most likely diagnosis?',
    options: ['SVT with aberrancy', 'Sinus tachycardia with RBBB', 'Ventricular Tachycardia', 'Atrial fibrillation with RBBB'],
    correctAnswer: 2, guidelineTag: 'AHA Arrhythmia', explanation: 'Extreme right axis deviation in a wide complex tachycardia is highly specific for VT.'
  },
  {
    id: 'extra-q-3', type: 'MCQ', category: 'VALVE', topic: 'Aortic Stenosis', cluster: 'VALVE', mockSet: 2,
    vignette: 'A 68-year-old male has an AVA of 0.7 cm2 and a mean gradient of 50 mmHg but claims he chops wood daily without symptoms. What testing is necessary before a watch-and-wait approach vs TAVR/SAVR?',
    options: ['Exercise stress testing', 'Cardiac MRI', 'Right heart catheterization', 'CT calcium scoring'],
    correctAnswer: 0, guidelineTag: 'AHA Valvular', explanation: 'In reportedly asymptomatic severe AS, exercise stress testing is recommended to unmask symptoms.'
  },
  {
    id: 'extra-q-4', type: 'MCQ', category: 'IHD', topic: 'Cocaine-Induced Chest Pain', cluster: 'IHD', mockSet: 2,
    vignette: 'A 30-year-old male presents with severe tearing chest pain and diaphoresis after cocaine use. ECG shows diffuse ST depressions. BP is 190/110. Which medication is strictly contraindicated?',
    options: ['Nitroglycerin', 'Lorazepam', 'Propranolol', 'Aspirin'],
    correctAnswer: 2, guidelineTag: 'AHA ACS', explanation: 'Pure beta-blockers like Propranolol can cause unopposed alpha adrogenergic stimulation and worsen the vasospasm.'
  },
  {
    id: 'extra-q-5', type: 'MCQ', category: 'IHD', topic: 'Recurrent Pericarditis', cluster: 'PERI', mockSet: 2,
    vignette: 'A 35-year-old male has his 3rd flare of acute pericarditis despite maximum doses of ibuprofen and colchicine. He develops symptoms whenever steroids are tapered below 10 mg. What is the next targeted therapy?',
    options: ['Methotrexate', 'Anakinra', 'Azathioprine', 'Cyclophosphamide'],
    correctAnswer: 1, guidelineTag: 'ESC Pericardial', explanation: 'Anakinra (IL-1 antagonist) is highly effective for steroid-dependent, recurrent pericarditis.'
  },
  {
    id: 'extra-q-6', type: 'MCQ', category: 'IHD', topic: 'HOCM', cluster: 'MYO', mockSet: 2,
    vignette: 'A 28-year-old with Hypertrophic Cardiomyopathy reports feeling faint during exercise. Max LV septal thickness is 25mm. Resting gradient is 20 mmHg. What provocative test is best to assess latent outflow tract obstruction?',
    options: ['Adenosine stress test', 'Exercise echocardiography', 'Dobutamine stress echo', 'Tilt table test'],
    correctAnswer: 1, guidelineTag: 'AHA HCM', explanation: 'Exercise echocardiography is the most physiological way to provoke an LVOT gradient in HCM.'
  },
  {
    id: 'extra-q-7', type: 'MCQ', category: 'IHD', topic: 'Pheochromocytoma', cluster: 'HTN', mockSet: 2,
    vignette: 'A 40-year-old presents with paroxysmal severe hypertension, headaches, and palpitations. Elevated urine metanephrines confirm pheochromocytoma. What is the correct preoperative pharmacological blockade?',
    options: ['Beta-blocker followed by alpha-blocker', 'Alpha-blocker followed by beta-blocker', 'Calcium channel blocker alone', 'Labetalol monotherapy'],
    correctAnswer: 1, guidelineTag: 'Endo Society Guidelines', explanation: 'Alpha-blockade MUST precede beta-blockade to prevent a hypertensive crisis from unopposed alpha stimulation.'
  },
  {
    id: 'extra-q-8', type: 'MCQ', category: 'IHD', cluster: 'CONG', topic: 'Eisenmenger Syndrome', mockSet: 2,
    vignette: 'A 35-year-old with an uncorrected VSD presents with cyanosis and clubbing. Is VSD closure indicated?',
    options: ['Yes, immediately', 'Yes, after pulmonary vasodilators', 'No, it is contraindicated', 'Only percutaneous is allowed'],
    correctAnswer: 2, guidelineTag: 'AHA ACHD', explanation: 'In Eisenmenger syndrome, attempting to close the defect is contraindicated and can be rapidly fatal as the right heart loses its pop-off valve.'
  },
  {
    id: 'extra-q-9', type: 'MCQ', category: 'IHD', cluster: 'IMAGE', topic: 'Viability Assessment', mockSet: 2,
    vignette: 'A 65-year-old with an LVEF of 20% and multivessel CAD is considered for CABG. Which imaging modality has the highest spatial resolution for assessing myocardial scar?',
    options: ['PET', 'Cardiac MRI with LGE', 'Dobutamine Echo', 'SPECT'],
    correctAnswer: 1, guidelineTag: 'AHA Appropriate Use', explanation: 'Cardiac MRI with Late Gadolinium Enhancement offers the highest spatial resolution for scarring.'
  },
  {
    id: 'extra-q-10', type: 'MCQ', category: 'IHD', cluster: 'INTERV', topic: 'No-Reflow', mockSet: 2,
    vignette: 'During a primary PCI for a STEMI, the stent is deployed successfully, but distally there is no-reflow. Which pharmacological agent is most appropriate?',
    options: ['Intracoronary epinephrine', 'Intracoronary adenosine or nitroprusside', 'Intravenous atropine', 'Intravenous metoprolol'],
    correctAnswer: 1, guidelineTag: 'SCAI Guidelines', explanation: 'Intracoronary vasodilators like adenosine, nitroprusside or verapamil are used to treat coronary no-reflow.'
  },
  {
    id: 'extra-q-11', type: 'MCQ', category: 'IHD', cluster: 'IHD', topic: 'Prinzmetal Angina', mockSet: 2,
    vignette: 'A 45-year-old female smoker presents with recurrent resting chest pain at 4 AM. Ambulatory ECG shows transient STE. Which of the following is first-line therapy?',
    options: ['Aspirin', 'Beta-blockers', 'Calcium channel blockers', 'ACE inhibitors'],
    correctAnswer: 2, guidelineTag: 'ACC/AHA Stable Ischemic Heart Disease', explanation: 'CCBs are first line for vasospastic angina.'
  },
  {
    id: 'extra-q-12', type: 'MCQ', category: 'IHD', cluster: 'IHD', topic: 'Stent Thrombosis due to DAPT Stop', mockSet: 2,
    vignette: 'A patient with an anterior STEMI receives a DES. Three days later, he stops his Ticagrelor because of bruising and presents with a new massive anterior STEMI. What is the mechanism?',
    options: ['In-stent restenosis', 'Acute stent thrombosis', 'Coronary spasm', 'New plaque rupture'],
    correctAnswer: 1, guidelineTag: 'ACC/AHA', explanation: 'Stopping DAPT abruptly days after a DES insertion leads to acute stent thrombosis.'
  },
  {
    id: 'extra-q-13', type: 'MCQ', category: 'HF', cluster: 'HF', topic: 'HFpEF Diagnosis', mockSet: 2,
    vignette: 'A patient has EF of 60%, dyspnea on exertion, and an E/e\' ratio of 16. What is the next step to confirm HFpEF?',
    options: ['Exercise stress testing', 'RHC during rest and exercise', 'Cardiac MRI', 'Coronary angiography'],
    correctAnswer: 1, guidelineTag: 'ESC HF', explanation: 'If resting indices are borderline or symptoms occur during exertion, RHC during exercise is the gold standard for HFpEF.'
  },
  {
    id: 'extra-q-14', type: 'MCQ', category: 'EP', cluster: 'EP', topic: 'Brugada Syndrome', mockSet: 2,
    vignette: 'A 35-year-old male has syncope. ECG shows coved ST elevation in V1-V2. He has no structural heart disease. What is the treatment of choice?',
    options: ['Amiodarone', 'Beta-blockers', 'ICD implantation', 'Catheter ablation'],
    correctAnswer: 2, guidelineTag: 'AHA Arrhythmia', explanation: 'In Brugada pattern with syncope, an ICD is strongly indicated.'
  },
  {
    id: 'extra-q-15', type: 'MCQ', category: 'VALVE', cluster: 'VALVE', topic: 'Acute Aortic Regurgitation', mockSet: 2,
    vignette: 'A 50-year-old with endocarditis develops acute severe aortic regurgitation. The LV is normal in size. Which drug should be AVOIDED while preparing for surgery?',
    options: ['Nitroprusside', 'Dobutamine', 'Intra-aortic balloon pump', 'Furosemide'],
    correctAnswer: 2, guidelineTag: 'AHA Valvular', explanation: 'IABP inflates in diastole and forces blood back towards the heart, catastrophically worsening aortic regurgitation.'
  },
  {
    id: 'extra-q-16', type: 'MCQ', category: 'IHD', cluster: 'HTN', topic: 'Hypertensive Emergency', mockSet: 2,
    vignette: 'A patient presents with BP 220/120 and papilledema. What is the target BP reduction in the first hour?',
    options: ['Normalize to 120/80', 'Reduce by max 25%', 'Reduce to 160/100', 'Reduce mean arterial pressure by 50%'],
    correctAnswer: 1, guidelineTag: 'AHA HTN', explanation: 'Reduce MAP by no more than 25% in the first hour to prevent ischemic organ damage, except in aortic dissection or ischemic stroke.'
  },
  {
    id: 'extra-q-17', type: 'MCQ', category: 'IHD', cluster: 'MYO', topic: 'AL Amyloidosis', mockSet: 2,
    vignette: 'A 70-year-old with new HF presents with macroglossia and periorbital purpura. Echo shows thickened LV. What is the best initial diagnostic test?',
    options: ['Endomyocardial biopsy', 'Cardiac MRI', 'Bone morphogenetic protein analysis', 'Serum and urine immunofixation electrophoresis (SPEP/UPEP)'],
    correctAnswer: 3, guidelineTag: 'AHA Myopathy', explanation: 'In suspected AL amyloidosis, screening for monoclonal light chains with SPEP/UPEP and free light chains is the initial step.'
  },
  {
    id: 'extra-q-18', type: 'MCQ', category: 'IHD', cluster: 'PERI', topic: 'Purulent Pericarditis', mockSet: 2,
    vignette: 'A patient has a high fever and a rapidly accumulating pericardial effusion. Fluid is thick and purulent. What is the definitive treatment?',
    options: ['Needle pericardiocentesis', 'NSAIDs and colchicine', 'Surgical drainage (pericardial window)', 'High-dose corticosteroids'],
    correctAnswer: 2, guidelineTag: 'ESC Pericardial', explanation: 'Purulent pericarditis requires definitive surgical drainage and washout; needle drainage is inadequate.'
  },
  {
    id: 'extra-q-19', type: 'MCQ', category: 'IHD', cluster: 'CONG', topic: 'Coarctation of the Aorta', mockSet: 2,
    vignette: 'A 25-year-old male has hypertension in the arms but weak, delayed femoral pulses. Which associated valvular anomaly is found in up to 80% of these patients?',
    options: ['Mitral valve prolapse', 'Bicuspid aortic valve', 'Ebstein anomaly', 'Pulmonary stenosis'],
    correctAnswer: 1, guidelineTag: 'AHA ACHD', explanation: 'Bicuspid Aortic Valve (BAV) is highly associated with coarctation.'
  },
  {
    id: 'extra-q-20', type: 'MCQ', category: 'IHD', cluster: 'IMAGE', topic: 'McConnell Sign on Echo', mockSet: 2,
    vignette: 'An echo shows right ventricular free wall akinesis with sparing of the apex (McConnell sign). This is highly suggestive of which condition?',
    options: ['ARVD/C', 'Massive pulmonary embolism', 'Right ventricular infarction', 'Pulmonary arterial hypertension'],
    correctAnswer: 1, guidelineTag: 'ASE Echo', explanation: 'McConnell sign is classically associated with acute massive pulmonary embolism.'
  }
];
