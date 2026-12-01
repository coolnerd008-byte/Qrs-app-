import type { Question } from './data';

export const MORE_MOCK_QUESTIONS: Question[] = [
  // --- INTERVENTION (INTERV) ---
  {
    id: 'q-interv-1',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology',
    cluster: 'INTERV',
    vignette: 'A 68-year-old male presents with NSTEMI. Coronary angiography reveals a 90% stenosis in the mid-RCA and a 70% stenosis in the proximal LAD. FFR of the LAD lesion is 0.74. What is the most appropriate revascularization strategy?',
    options: [
      'PCI of the RCA only, medical therapy for the LAD.',
      'PCI of both the RCA and LAD.',
      'CABG.',
      'Medical therapy for both lesions.',
      'PCI of the LAD, medical therapy for the RCA.'
    ],
    correctAnswer: 1,
    explanation: 'FFR ≤ 0.80 indicates a hemodynamically significant lesion that warrants revascularization. Therefore, both the angiographically severe RCA lesion (culprit) and the physiologically significant LAD lesion should be treated with PCI in the setting of NSTEMI.',
    guidelineTag: 'ESC 2018 Revascularization Guidelines'
  },
  {
    id: 'q-interv-2',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology',
    cluster: 'INTERV',
    vignette: 'During a complex PCI of a heavily calcified LAD lesion, you decide to use rotational atherectomy. Which of the following is a common complication and how is it best managed?',
    options: [
      'Slow-flow/no-reflow; best managed with intracoronary verapamil or adenosine.',
      'Coronary perforation; best managed with balloon tamponade and bypass surgery.',
      'Burr entrapment; best managed with conservative observation.',
      'Atrial fibrillation; best managed with synchronized cardioversion.',
      'Coronary spasm; never occurs with rotational atherectomy.'
    ],
    correctAnswer: 0,
    explanation: 'Rotational atherectomy generates microparticles that can embolize distally, causing slow-flow or no-reflow. This is typically managed with vasodilators like intracoronary adenosine, nitroprusside, or calcium channel blockers (verapamil).',
    guidelineTag: 'SCAI Guidelines'
  },
  {
    id: 'q-interv-3',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - OCT',
    cluster: 'INTERV',
    vignette: 'You are evaluating a patient with acute stent thrombosis 3 weeks after PCI. Optical Coherence Tomography (OCT) is performed. Which of the following findings is most commonly associated with early stent thrombosis on OCT?',
    options: [
      'Neoatherosclerosis',
      'In-stent restenosis (ISR)',
      'Under-expansion of the stent or malapposition',
      'Late acquired stent malapposition',
      'Healed plaque rupture'
    ],
    correctAnswer: 2,
    explanation: 'Early/acute stent thrombosis is most often mechanically driven due to factors like stent under-expansion, significant malapposition, edge dissections, or residual thrombus. Under-expansion is a major predictor.',
    guidelineTag: 'Intravascular Imaging Consensus'
  },
  {
    id: 'q-interv-4',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - TAVR',
    cluster: 'INTERV',
    vignette: 'A 75-year-old female undergoes Transcatheter Aortic Valve Replacement (TAVR) with a self-expanding valve. Post-procedure, her ECG shows a new-onset left bundle branch block (LBBB) with a PR interval of 280 ms. What is the most appropriate next step?',
    options: [
      'Immediate permanent pacemaker implantation.',
      'Discharge home with ambulatory Holter monitoring.',
      'Observation in the hospital with continuous telemetry.',
      'Administration of atropine.',
      'Temporary transvenous pacemaker removal.'
    ],
    correctAnswer: 2,
    explanation: 'A new LBBB with prolonged PR after TAVR puts the patient at high risk for progression to complete heart block. Current guidelines recommend extending observation with continuous ECG telemetry for 24-48 hours. A permanent pacemaker may be needed if higher-degree block develops.',
    guidelineTag: '2020 ACC/AHA VHD Guidelines'
  },

  // --- CARDIAC IMAGING (IMAGE) ---
  {
    id: 'q-image-1',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Cardiac MRI',
    cluster: 'IMAGE',
    vignette: 'A 45-year-old male presents with atypical chest pain and elevated troponin. Coronary angiogram is normal. Cardiac MRI shows subepicardial late gadolinium enhancement (LGE) in the lateral wall. What is the most likely diagnosis?',
    options: [
      'Acute myocardial infarction',
      'Hypertrophic cardiomyopathy',
      'Cardiac amyloidosis',
      'Acute myocarditis',
      'Dilated cardiomyopathy'
    ],
    correctAnswer: 3,
    explanation: 'Subepicardial or mid-wall LGE is characteristic of non-ischemic cardiomyopathies, specifically myocarditis, which often affects the lateral wall. Ischemic injury (AMI) typically presents with subendocardial or transmural LGE in a coronary territory.',
    guidelineTag: 'SCMR Guidelines'
  },
  {
    id: 'q-image-2',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Echocardiography - Diastology',
    cluster: 'IMAGE',
    vignette: 'A 65-year-old with exertional dyspnea undergoes an echocardiogram. The mitral inflow shows an E/A ratio of 0.7. The tissue Doppler lateral e\' velocity is 12 cm/s and septal e\' is 9 cm/s. Left atrial volume index is 28 mL/m2. Peak TR velocity is 2.5 m/s. What is the diastolic function grade?',
    options: [
      'Normal diastolic function',
      'Grade I diastolic dysfunction (impaired relaxation)',
      'Grade II diastolic dysfunction (pseudonormal)',
      'Grade III diastolic dysfunction (restrictive)',
      'Indeterminate'
    ],
    correctAnswer: 0,
    explanation: 'Despite an E/A ratio < 0.8, the e\' velocities are normal (septal >7, lateral >10), TR velocity is < 2.8 m/s, and LAVi is < 34 mL/m2. Based on the 2016 ASE/EACVI guidelines, these parameters are within normal limits, suggesting normal diastolic function.',
    guidelineTag: '2016 ASE/EACVI Diastolic Guidelines'
  },
  {
    id: 'q-image-3',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Nuclear Cardiology - PET',
    cluster: 'IMAGE',
    vignette: 'A 60-year-old male with a history of sarcoidosis presents with new-onset Mobitz Type II AV block. What is the optimal imaging modality to diagnose cardiac involvement with active inflammation?',
    options: [
      'Echocardiography with strain analysis',
      'Technetium-99m pyrophosphate scintigraphy',
      'FDG-PET scan with prolonged fasting',
      'Coronary CT angiography',
      'Thallium-201 stress test'
    ],
    correctAnswer: 2,
    explanation: '18F-FDG PET with a specialized prolonged fasting protocol (to suppress normal physiologic myocardial glucose uptake) is the preferred imaging modality to detect active myocardial inflammation in cardiac sarcoidosis.',
    guidelineTag: 'SNMMI Guidelines'
  },
  {
    id: 'q-image-4',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Cardiac CT',
    cluster: 'IMAGE',
    vignette: 'A 50-year-old male with atypical chest pain and an intermediate pre-test probability of CAD undergoes a Coronary CTA. He has a heart rate of 55 bpm in sinus rhythm. The CCTA shows a partially calcified plaque in the proximal LAD causing 50-69% stenosis. What is the recommended next step?',
    options: [
      'Immediate referral for CABG',
      'Coronary artery calcium (CAC) scoring only',
      'Functional testing (e.g., stress echo, perfusion imaging) or FFR-CT',
      'Reassure and discharge',
      'Start clopidogrel therapy'
    ],
    correctAnswer: 2,
    explanation: 'In the presence of intermediate (50-69%) stenosis on CCTA, functional significance is unclear. Guidelines recommend non-invasive functional testing (stress imaging) or FFR-CT to determine if the lesion requires revascularization.',
    guidelineTag: '2021 ACC/AHA/SCAI Chest Pain Guidelines'
  },

  // --- CONGENITAL (CONG) ---
  {
    id: 'q-cong-1',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Adult Congenital Heart Disease',
    cluster: 'CONG',
    vignette: 'A 28-year-old pregnant female (16 weeks gestation) with an uncorrected atrial septal defect (ASD) presents for evaluation. Her echocardiogram shows evidence of Eisenmenger syndrome with right-to-left shunting. What is the maternal mortality risk associated with continuing the pregnancy?',
    options: [
      'Less than 1%',
      'Approximately 5%',
      'Between 10% and 20%',
      'Approaching 30% to 50%',
      'Minimal if she is treated with pulmonary vasodilators'
    ],
    correctAnswer: 3,
    explanation: 'Pregnancy in patients with Eisenmenger syndrome carries an extremely high risk of maternal mortality, estimated at 30% to 50%, primarily due to right heart failure, hypoxic spells, and thrombosis. Pregnancy is generally contraindicated in pulmonary arterial hypertension.',
    guidelineTag: '2018 ESC Guidelines for the Management of CV Diseases during Pregnancy'
  },
  {
    id: 'q-cong-2',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Coarctation of the Aorta',
    cluster: 'CONG',
    vignette: 'A 30-year-old male is referred for uncontrolled hypertension. Physical exam reveals diminished and delayed femoral pulses. An echocardiogram confirms coarctation of the aorta. Which associated cardiovascular anomaly is most frequently found in these patients?',
    options: [
      'Ebstein anomaly',
      'Bicuspid aortic valve',
      'Tetralogy of Fallot',
      'Secundum atrial septal defect',
      'Coronary artery fistula'
    ],
    correctAnswer: 1,
    explanation: 'Bicuspid aortic valve (BAV) is the most common associated anomaly in patients with coarctation of the aorta, occurring in up to 50-80% of cases.',
    guidelineTag: 'ACHD Guidelines'
  },
  {
    id: 'q-cong-3',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Tetralogy of Fallot',
    cluster: 'CONG',
    vignette: 'A 35-year-old male who had complete repair of Tetralogy of Fallot (ToF) in childhood presents with worsening exercise intolerance. MRI reveals a right ventricular end-diastolic volume index (RVEDVi) of 170 mL/m2. What is the most common etiology of RV enlargement in this population post-repair?',
    options: [
      'Residual ventricular septal defect',
      'Pulmonary valve regurgitation',
      'Pulmonary artery stenosis',
      'Tricuspid valve prolapse',
      'Aortic regurgitation'
    ],
    correctAnswer: 1,
    explanation: 'Severe, chronic pulmonary regurgitation is the most common long-term complication after ToF repair (especially if a transannular patch was used). It leads to progressive right ventricular dilation and dysfunction, eventually necessitating pulmonary valve replacement (PVR).',
    guidelineTag: 'ACC/AHA ACHD Guidelines'
  },
  {
    id: 'q-cong-4',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Ebstein Anomaly',
    cluster: 'CONG',
    vignette: 'A 24-year-old female is diagnosed with Ebstein anomaly. She experiences frequent palpitations. Which arrhythmia is classically associated with this condition?',
    options: [
      'Atrioventricular nodal reentrant tachycardia (AVNRT)',
      'Atrioventricular reentrant tachycardia (AVRT) via an accessory pathway (WPW)',
      'Ventricular fibrillation',
      'Fascicular ventricular tachycardia',
      'Multifocal atrial tachycardia (MAT)'
    ],
    correctAnswer: 1,
    explanation: 'Ebstein anomaly is strongly associated with accessory pathways (frequently multiple and often right-sided), predisposing patients to the Wolff-Parkinson-White (WPW) syndrome and Atrioventricular Reciprocating Tachycardia (AVRT).',
    guidelineTag: 'ACHD Guidelines'
  }
];
