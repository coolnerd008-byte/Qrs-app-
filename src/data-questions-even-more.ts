import type { Question } from './data';

export const EVEN_MORE_MOCK_QUESTIONS: Question[] = [
  // --- INTERVENTION (INTERV) ---
  {
    id: 'q-interv-5',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - Intravascular Ultrasound',
    cluster: 'INTERV',
    vignette: 'During PCI of a hazy left main (LM) coronary artery lesion, IVUS is performed. The minimum lumen area (MLA) is measured. According to expert consensus, what is the generally accepted IVUS MLA cutoff above which deferring LM revascularization is considered safe?',
    options: [
      '3.0 mm²',
      '4.0 mm²',
      '6.0 mm²',
      '7.5 mm²',
      '8.0 mm²'
    ],
    correctAnswer: 2,
    explanation: 'An IVUS minimum lumen area (MLA) of ≥ 6.0 mm² in the left main coronary artery is generally considered safe for deferring revascularization in appropriate clinical scenarios. An MLA < 4.5 mm² is widely considered significant and warrants revascularization.',
    guidelineTag: 'Intravascular Imaging Consensus'
  },
  {
    id: 'q-interv-6',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - Complications',
    cluster: 'INTERV',
    vignette: 'During a right transradial diagnostic catheterization, the patient abruptly complains of forearm pain and resistance is encountered upon catheter manipulation. Flouroscopy shows the catheter is stuck. What is the most common cause and the immediate initial pharmacological management?',
    options: [
      'Spasm; administer IV nitroglycerin and verapamil.',
      'Dissection; immediate surgical consult.',
      'Perforation; infuse protamine.',
      'Hematoma; apply manual pressure.',
      'Thrombosis; administer abciximab.'
    ],
    correctAnswer: 0,
    explanation: 'Radial artery spasm is the most common cause of catheter entrapment during transradial catheterization. It is treated with systemic sedation/analgesia and intra-arterial vasodilators, typically a "radial cocktail" containing verapamil and nitroglycerin.',
    guidelineTag: 'SCAI Consensus on Radial Approach'
  },
  {
    id: 'q-interv-7',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - FFR',
    cluster: 'INTERV',
    vignette: 'You are evaluating a mid-LAD lesion. FFR is measured using intravenous adenosine hyperemia. The resting Pd/Pa is 0.95. After 2 minutes of appropriate adenosine infusion, the FFR value remains 0.83, but the patient\'s heart rate drops from 75 to 40 bpm and BP from 130/80 to 90/50. What is the interpretation of the FFR?',
    options: [
      'The lesion is physiologically significant (positive FFR).',
      'The lesion is not physiologically significant, but the measurement is reliable.',
      'The measurement may be falsely elevated due to inadequate hyperemia secondary to bradycardia/hypotension and lack of resistance vessel dilation.',
      'The measurement is falsely depressed due to the bradycardia.',
      'Adenosine should be switched to dobutamine for a true assessment.'
    ],
    correctAnswer: 2,
    explanation: 'Maximal hyperemia is required for accurate FFR. A precipitous drop in heart rate (bradycardia or heart block) or profound hypotension can cause decreased coronary flow or indicate sub-maximal microvascular dilation, leading to a falsely negative (elevated) FFR result. Atropine or a different hyperemic agent might be needed.',
    guidelineTag: 'Invasive Physiology Guidelines'
  },
  {
    id: 'q-interv-8',
    type: 'MCQ',
    category: 'IHD',
    topic: 'Interventional Cardiology - Bifurcations',
    cluster: 'INTERV',
    vignette: 'When performing a provisional 1-stent strategy for a coronary bifurcation lesion (LAD/Diagonal), after main vessel stenting, the side branch (Diagonal) has a severe ostial pinch with TIMI 1 flow. You decide to stent the side branch. Which of the following two-stent techniques requires the side branch stent to protrude slightly into the main vessel, followed by main vessel stenting and crushing of the side branch stent?',
    options: [
      'Culotte technique',
      'DK Crush technique',
      'T-and-Protrusion (TAP) technique',
      'V-stent technique',
      'Simultaneous kissing stents (SKS)'
    ],
    correctAnswer: 1,
    explanation: 'The DK (Double Kissing) Crush technique intentionally protrudes the side branch stent into the main vessel, crushes it with a main vessel balloon, and then deploys a main vessel stent over the crushed portion, followed by multiple kissing balloon inflations.',
    guidelineTag: 'EBC (European Bifurcation Club) Consensus'
  },

  // --- CARDIAC IMAGING (IMAGE) ---
  {
    id: 'q-image-5',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Echocardiography - Valvular',
    cluster: 'IMAGE',
    vignette: 'A 72-year-old male with a systolic murmur has an echocardiogram. The aortic valve is thickened and calcified. Peak velocity is 4.5 m/s, mean gradient is 50 mmHg, and calculated aortic valve area is 0.7 cm². The LV ejection fraction is 35%. Which diagnostic category best fits?',
    options: [
      'Moderate aortic stenosis',
      'High-gradient severe aortic stenosis',
      'Low-flow, low-gradient severe aortic stenosis',
      'Paradoxical low-flow severe aortic stenosis',
      'Pseudo-severe aortic stenosis'
    ],
    correctAnswer: 1,
    explanation: 'Despite the reduced LVEF (35%), the peak velocity (> 4.0 m/s) and mean gradient (> 40 mmHg) meet the classic criteria for high-gradient severe aortic stenosis. Low-flow low-gradient AS would typically have a mean gradient < 40 mmHg.',
    guidelineTag: '2020 ACC/AHA VHD Guidelines'
  },
  {
    id: 'q-image-6',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Echocardiography - Strain',
    cluster: 'IMAGE',
    vignette: 'In evaluating a breast cancer patient on Trastuzumab for subclinical cardiotoxicity, baseline 2D echocardiography shows an LVEF of 60% and Global Longitudinal Strain (GLS) of -20%. Three months later, LVEF is 57%. What change in GLS would signify subclinical left ventricular dysfunction indicating potential cardiotoxicity?',
    options: [
      'A relative percentage reduction in GLS of > 5%',
      'A relative percentage reduction in GLS of > 15%',
      'An absolute reduction in GLS to -18%',
      'Any change in GLS is irrelevant if LVEF remains > 50%',
      'A relative percentage increase in GLS of > 10%'
    ],
    correctAnswer: 1,
    explanation: 'According to ASE/EACVI consensus on cardio-oncology, a relative percentage reduction in GLS of > 15% from baseline is considered clinically meaningful and indicates subclinical LV dysfunction, predicting future drops in LVEF.',
    guidelineTag: 'ASE/EACVI Cardio-Oncology Guidelines'
  },
  {
    id: 'q-image-7',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Cardiac MRI - Viability',
    cluster: 'IMAGE',
    vignette: 'A patient with ischemic cardiomyopathy and an LVEF of 25% is evaluated for CABG. Cardiac MRI with Late Gadolinium Enhancement (LGE) is performed to assess myocardial viability. What percentage of transmural LGE extent in a given myocardial segment is generally considered the threshold for non-viability (unlikely to recover function with revascularization)?',
    options: [
      '> 25%',
      '> 50%',
      '> 75%',
      'Any presence of LGE implies non-viability',
      '< 10%'
    ],
    correctAnswer: 1,
    explanation: 'Myocardial segments with >50% transmural extent of late gadolinium enhancement (LGE) have a low probability of functional recovery after revascularization and are generally considered non-viable, whereas those with <50% (and especially <25%) have a high likelihood of recovery.',
    guidelineTag: 'SCMR Consensus on Viability'
  },
  {
    id: 'q-image-8',
    type: 'MCQ',
    category: 'IMAGE',
    topic: 'Nuclear Cardiology',
    cluster: 'IMAGE',
    vignette: 'A patient undergoes a Regadenoson stress myocardial perfusion scan. During the infusion, the patient develops severe wheezing, dyspnea, and a drop in oxygen saturation. The patient has a history of severe reactive airway disease. What is the appropriate reversal agent?',
    options: [
      'Flumazenil',
      'Naloxone',
      'Aminophylline',
      'Atropine',
      'Albuterol inhaler alone'
    ],
    correctAnswer: 2,
    explanation: 'Regadenoson is an A2A adenosine receptor agonist. While more selective, it can still cause bronchospasm in susceptible individuals. The specific reversal agent for adenosine or regadenoson is intravenous aminophylline, an adenosine receptor antagonist.',
    guidelineTag: 'ASNC Guidelines for Stress Testing'
  },

  // --- CONGENITAL (CONG) ---
  {
    id: 'q-cong-5',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Adult Congenital Heart Disease - ASD',
    cluster: 'CONG',
    vignette: 'A 45-year-old woman is diagnosed with an ostium secundum atrial septal defect (ASD) with signs of right ventricular volume overload. Which of the following echocardiographic findings is an absolute contraindication for percutaneous device closure of the ASD?',
    options: [
      'Inadequate retro-aortic rim (2 mm)',
      'Inadequate inferior-posterior (IVC) rim (3 mm)',
      'Right ventricular dilation',
      'Mild tricuspid regurgitation',
      'Qp/Qs ratio of 2.0'
    ],
    correctAnswer: 1,
    explanation: 'While an absent or deficient retro-aortic rim is often acceptable for percutaneous closure, an inadequate rim (< 5 mm) near the inferior vena cava (IVC), superior vena cava (SVC), or AV valves precludes safe percutaneous device seating and increases the risk of embolization, necessitating surgical closure.',
    guidelineTag: 'ACC/AHA ACHD Guidelines'
  },
  {
    id: 'q-cong-6',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Adult Congenital Heart Disease - Fontan',
    cluster: 'CONG',
    vignette: 'A 22-year-old male with univentricular heart status post Fontan palliation presents with peripheral edema, massive ascites, and chronic diarrhea. Lab work reveals severe hypoproteinemia. What is the most likely diagnosis?',
    options: [
      'Celiac disease',
      'Protein-losing enteropathy (PLE)',
      'Liver cirrhosis',
      'Nephrotic syndrome',
      'Plastic bronchitis'
    ],
    correctAnswer: 1,
    explanation: 'Protein-losing enteropathy (PLE) is a severe complication of the Fontan circulation, caused by chronically elevated systemic venous pressures driving protein leak into the gut lumen. It manifests with edema, ascites, diarrhea, and profound hypoproteinemia.',
    guidelineTag: 'ACHD Guidelines'
  },
  {
    id: 'q-cong-7',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Adult Congenital Heart Disease - TGA',
    cluster: 'CONG',
    vignette: 'A 30-year-old male patient with transposition of the great arteries (D-TGA) had an atrial switch operation (Mustard procedure) as an infant. He is now presenting with progressive exercise intolerance. What is the most common cause of heart failure in this population?',
    options: [
      'Systemic (right) ventricular failure',
      'Pulmonic (left) ventricular failure',
      'Severe mitral regurgitation',
      'Baffle stenosis',
      'Aortic root dilation'
    ],
    correctAnswer: 0,
    explanation: 'In D-TGA patients palliated with an atrial switch (Mustard or Senning procedure), the right ventricle supports the systemic circulation. Over decades, this systemic RV is prone to dysfunction and failure, which is the leading cause of morbidity and mortality in these patients.',
    guidelineTag: 'ACC/AHA ACHD Guidelines'
  },
  {
    id: 'q-cong-8',
    type: 'MCQ',
    category: 'CONG',
    topic: 'Adult Congenital Heart Disease - PDA',
    cluster: 'CONG',
    vignette: 'A 20-year-old asymptomatic female is found to have a continuous "machinery" murmur at the left upper sternal border. Echocardiography confirms a small patent ductus arteriosus (PDA) with a left-to-right shunt and no evidence of left heart enlargement. PA pressures are normal. What is the recommended management?',
    options: [
      'Immediate surgical ligation',
      'Percutaneous closure',
      'Observation and regular follow-up',
      'Start bosentan',
      'Start prophylactic antibiotics for endocarditis prior to dental procedures'
    ],
    correctAnswer: 2,
    explanation: 'According to guidelines, a small, silent PDA with no left heart enlargement and normal pulmonary pressures does not routinely require closure and can be managed conservatively. Endocarditis prophylaxis for PDA is no longer routinely recommended unless it was repaired with a prosthetic device within 6 months or there is residual defect adjacent to the device.',
    guidelineTag: 'ACC/AHA ACHD Guidelines'
  }
];
