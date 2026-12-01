export const EXTRA_REASONING_SCENARIOS = [
  // HF (Heart Failure) - 8 Cases
  { id: 'r-hf-1', title: 'Cardiogenic Shock Management', cluster: 'HF', scenario: 'Anterior STEMI, cold extremities, oliguria, hypotension. Management?' },
  { id: 'r-hf-2', title: 'Diuretic Resistance', cluster: 'HF', scenario: 'HFrEF, high-dose Furosemide, low output. Sequential blockade?' },
  { id: 'r-hf-3', title: 'ARNI Transition', cluster: 'HF', scenario: 'ACE inhibitor to ARNI. Washout period?' },
  { id: 'r-hf-4', title: 'HFpEF Management', cluster: 'HF', scenario: 'SGLT2i importance in HFpEF.' },
  { id: 'r-hf-5', title: 'Advanced HF Triage', cluster: 'HF', scenario: 'INTERMACS 3 patients, MCS candidacy.' },
  { id: 'r-hf-6', title: 'Iron Deficiency', cluster: 'HF', scenario: 'Prognostic impact and treatment in HF.' },
  { id: 'r-hf-7', title: 'CRT Indication', cluster: 'HF', scenario: 'LBBB criteria for CRT.' },
  { id: 'r-hf-8', title: 'Acute Wet/Dry', cluster: 'HF', scenario: 'Warm/wet triage management.' },

  // IHD - 8 Cases
  { id: 'r-ihd-1', title: 'Cocaine Chest Pain', cluster: 'IHD', scenario: 'Cocaine-induced chest pain mgmt.' },
  { id: 'r-ihd-2', title: 'Stable CAD FFR', cluster: 'IHD', scenario: 'FFR 0.70 significance.' },
  { id: 'r-ihd-3', title: 'Multivessel STEMI', cluster: 'IHD', scenario: 'Culprit vs Complete revasc.' },
  { id: 'r-ihd-4', title: 'DAPT High Bleeding Risk', cluster: 'IHD', scenario: 'DAPT optimization.' },
  { id: 'r-ihd-5', title: 'In-stent Restenosis', cluster: 'IHD', scenario: 'Restenosis pathophysiology.' },
  { id: 'r-ihd-6', title: 'No-Reflow', cluster: 'IHD', scenario: 'PCI no-reflow pharmacology.' },
  { id: 'r-ihd-7', title: 'Stable CAD Diagnosis', cluster: 'IHD', scenario: 'CTA vs Functional Stress.' },
  { id: 'r-ihd-8', title: 'Microvascular Angina', cluster: 'IHD', scenario: 'Non-obstructive CAD angina.' },

  // EP - 8 Cases
  { id: 'r-ep-1', title: 'Wide Complex Tachy', cluster: 'EP', scenario: 'Differentiating VT from SVT with aberrancy.' },
  { id: 'r-ep-2', title: 'WPW in Athletes', cluster: 'EP', scenario: 'Risk stratification for competitive sports.' },
  { id: 'r-ep-3', title: 'Brugada Challenge', cluster: 'EP', scenario: 'Procainamide challenge indications.' },
  { id: 'r-ep-4', title: 'Long QT Drugs', cluster: 'EP', scenario: 'Managing drug-induced QT prolongation.' },
  { id: 'r-ep-5', title: 'Pacemaker Syndrome', cluster: 'EP', scenario: 'Diagnosis and device reprogram.' },
  { id: 'r-ep-6', title: 'AFib in RVR', cluster: 'EP', scenario: 'Rate vs Rhythm control in the ER.' },
  { id: 'r-ep-7', title: 'SCD Prevention', cluster: 'EP', scenario: 'Primary vs Secondary ICD.' },
  { id: 'r-ep-8', title: 'AV Block Triage', cluster: 'EP', scenario: 'Mobitz I vs II management.' },

  // VALVE - 8 Cases
  { id: 'r-valve-1', title: 'Low-Flow AS', cluster: 'VALVE', scenario: 'Differentiating true from pseudo-severe AS.' },
  { id: 'r-valve-2', title: 'Secondary MR', cluster: 'VALVE', scenario: 'GDMT vs MitraClip threshold.' },
  { id: 'r-valve-3', title: 'Acute AR', cluster: 'VALVE', scenario: 'Dissection vs Endocarditis presentation.' },
  { id: 'r-valve-4', title: 'Prosthetic Thrombus', cluster: 'VALVE', scenario: 'Warfarin failure vs Valve failure.' },
  { id: 'r-valve-5', title: 'TAVI Complications', cluster: 'VALVE', scenario: 'Managing conduction blocks post-TAVI.' },
  { id: 'r-valve-6', title: 'Mitral Stenosis', cluster: 'VALVE', scenario: 'Wilkins score and BMV candidacy.' },
  { id: 'r-valve-7', title: 'Bicuspid Aorta', cluster: 'VALVE', scenario: 'Aortic root monitoring intervals.' },
  { id: 'r-valve-8', title: 'Endocarditis Px', cluster: 'VALVE', scenario: 'Dental work in high-risk patients.' },

  // GEN_FUND - 8 Cases
  { id: 'r-fund-1', title: 'JVP Waveforms', cluster: 'GEN_FUND', scenario: 'Giant a-waves vs v-waves.' },
  { id: 'r-fund-2', title: 'Apex Displacement', cluster: 'GEN_FUND', scenario: 'LV vs RV enlargement signs.' },
  { id: 'r-fund-3', title: 'Pressure-Volume Loops', cluster: 'GEN_FUND', scenario: 'Interpreting loop shifts in shock.' },
  { id: 'r-fund-4', title: 'Fick Equation', cluster: 'GEN_FUND', scenario: 'Calculating CO in the cath lab.' },
  { id: 'r-fund-5', title: 'Auscultation', cluster: 'GEN_FUND', scenario: 'Dynamic maneuvers for murmurs.' },
  { id: 'r-fund-6', title: 'Hemodynamics', cluster: 'GEN_FUND', scenario: 'Differentiating types of shock.' },
  { id: 'r-fund-7', title: 'Bedside Exam', cluster: 'GEN_FUND', scenario: 'Splinter hemorrhages and Osler nodes.' },
  { id: 'r-fund-8', title: 'Physiology', cluster: 'GEN_FUND', scenario: 'Law of Laplace in aneurysm.' },

  // HTN - 8 Cases
  { id: 'r-htn-1', title: 'Resistant HTN', cluster: 'HTN', scenario: 'Triple therapy failure workup.' },
  { id: 'r-htn-2', title: 'Renal Stenosis', cluster: 'HTN', scenario: 'ACEi-induced creatinine spike.' },
  { id: 'r-htn-3', title: 'Primary Aldo', cluster: 'HTN', scenario: 'Hypokalemia and HTN diagnostic steps.' },
  { id: 'r-htn-4', title: 'Pheochromocytoma', cluster: 'HTN', scenario: 'Alpha-before-beta blockade.' },
  { id: 'r-htn-5', title: 'Lipid Escalation', cluster: 'HTN', scenario: 'Adding Ezetimibe and PCSK9i.' },
  { id: 'r-htn-6', title: 'Statin Myalgia', cluster: 'HTN', scenario: 'Managing intolerance vs side effects.' },
  { id: 'r-htn-7', title: 'DM Prevention', cluster: 'HTN', scenario: 'SGLT2i utility in non-diabetics.' },
  { id: 'r-htn-8', title: 'Aspirin Utility', cluster: 'HTN', scenario: 'Primary prevention risk-benefit.' },

  // MYO - 8 Cases
  { id: 'r-myo-1', title: 'HCM Risk', cluster: 'MYO', scenario: 'SCD risk tools in HCM.' },
  { id: 'r-myo-2', title: 'Amyloid Stain', cluster: 'MYO', scenario: 'PYP Grade 2/3 interpretation.' },
  { id: 'r-myo-3', title: 'Myocarditis MRI', cluster: 'MYO', scenario: 'Lake Louise criteria application.' },
  { id: 'r-myo-4', title: 'Sarcoidosis Heart', cluster: 'MYO', scenario: 'Conduction system involvement.' },
  { id: 'r-myo-5', title: 'Chagas Cardiopathy', cluster: 'MYO', scenario: 'Apex aneurysm and RBBB.' },
  { id: 'r-myo-6', title: 'Peripartum Cardiopathy', cluster: 'MYO', scenario: 'Bromocriptine and anticoagulation.' },
  { id: 'r-myo-7', title: 'Iron Overload', cluster: 'MYO', scenario: 'Hemochromatosis heart failure.' },
  { id: 'r-myo-8', title: 'Restrictive vs Constrictive', cluster: 'MYO', scenario: 'Differentiating infiltrative disease.' },

  // PERI - 8 Cases
  { id: 'r-peri-1', title: 'Tamponade Beck', cluster: 'PERI', scenario: 'Recognizing the triad in trauma.' },
  { id: 'r-peri-2', title: 'Effusive Constrict', cluster: 'PERI', scenario: 'Persistence post-drainage.' },
  { id: 'r-peri-3', title: 'Uremic Pericarditis', cluster: 'PERI', scenario: 'Dialysis as definitive tx.' },
  { id: 'r-peri-4', title: 'Recurrent P', cluster: 'PERI', scenario: 'Rilonacept indications.' },
  { id: 'r-peri-5', title: 'Constriction Cath', cluster: 'PERI', scenario: 'Square root sign and W-sign.' },
  { id: 'r-peri-6', title: 'Dressler Syndrome', cluster: 'PERI', scenario: 'Delayed post-MI pericarditis.' },
  { id: 'r-peri-7', title: 'Pericardial Window', cluster: 'PERI', scenario: 'Malignancy and recurrent effusion.' },
  { id: 'r-peri-8', title: 'Tamponade Echo', cluster: 'PERI', scenario: 'RA/RV diastolic collapse.' },

  // CONG - 8 Cases
  { id: 'r-cong-1', title: 'ASD Closure', cluster: 'CONG', scenario: 'Qp/Qs threshold and indications.' },
  { id: 'r-cong-2', title: 'Eisenmenger', cluster: 'CONG', scenario: 'Managing shunt reversal symptoms.' },
  { id: 'r-cong-3', title: 'ToF Adults', cluster: 'CONG', scenario: 'Managing pulmonary regurgitation.' },
  { id: 'r-cong-4', title: 'Coarctation BP', cluster: 'CONG', scenario: 'Upper vs lower limb gradients.' },
  { id: 'r-cong-5', title: 'Ebstein WPW', cluster: 'CONG', scenario: 'Accessory pathways in Ebstein.' },
  { id: 'r-cong-6', title: 'PDA machinery', cluster: 'CONG', scenario: 'Clinical vs imaging diagnosis.' },
  { id: 'r-cong-7', title: 'Fontan Success', cluster: 'CONG', scenario: 'Long term liver and rhythm issues.' },
  { id: 'r-cong-8', title: 'Sinus Venosus', cluster: 'CONG', scenario: 'Anomalous pulmonary return.' },

  // IMAGE - 8 Cases
  { id: 'r-img-1', title: 'Echo GLS', cluster: 'IMAGE', scenario: 'Early detection of cardiotoxicity.' },
  { id: 'r-img-2', title: 'LGE Pattern', cluster: 'IMAGE', scenario: 'Differentiating IHD from DCM.' },
  { id: 'r-img-3', title: 'CT FFR', cluster: 'IMAGE', scenario: 'Gatekeeper to the cath lab.' },
  { id: 'r-img-4', title: 'TEE Vegetaion', cluster: 'IMAGE', scenario: 'Risk of embolism based on size.' },
  { id: 'r-img-5', title: 'Nuclear MPI', cluster: 'IMAGE', scenario: 'Attenuation artifacts vs ischemia.' },
  { id: 'r-img-6', title: 'Agatston Score', cluster: 'IMAGE', scenario: 'Clinical meaning of score 400+.' },
  { id: 'r-img-7', title: 'MRI T1 Map', cluster: 'IMAGE', scenario: 'Quantifying diffuse fibrosis.' },
  { id: 'r-img-8', title: 'CT Coronary', cluster: 'IMAGE', scenario: 'CAD-RADS reporting standards.' },

  // INTERV - 8 Cases
  { id: 'r-int-1', title: 'Radial Bleed', cluster: 'INTERV', scenario: 'Management of hematoma.' },
  { id: 'r-int-2', title: 'No-Reflow PCI', cluster: 'INTERV', scenario: 'Microvascular strategies.' },
  { id: 'r-int-3', title: 'LM PCI', cluster: 'INTERV', scenario: 'Imaging guidance mandates.' },
  { id: 'r-int-4', title: 'Coronary Perf', cluster: 'INTERV', scenario: 'Covered stents and balloons.' },
  { id: 'r-int-5', title: 'Impella Shock', cluster: 'INTERV', scenario: 'Hemodynamic support in PCI.' },
  { id: 'r-int-6', title: 'Rotational Ath', cluster: 'INTERV', scenario: 'Calcium fracture techniques.' },
  { id: 'r-int-7', title: 'OCT Plaque', cluster: 'INTERV', scenario: 'Erosion vs rupture detection.' },
  { id: 'r-int-8', title: 'Contrast AKI', cluster: 'INTERV', scenario: 'Prophylaxis and hydration.' }
];
