import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_2A: AcademiaPathway[] = [
  {
    id: 'batch2-htn-1', cluster: 'HTN', title: 'Hypertension Masterclass', source: 'AHA/ACC Hypertension Guidelines',
    pathways: [
      {
        title: 'Hypertensive Emergency with Aortic Dissection',
        microScenario: '60-year-old with tearing back pain. BP is 220/120. CT reveals Type B dissection.',
        trigger: 'Acute aortic dissection with severe hypertension.',
        decision: 'Immediate IV Esmolol followed by IV Nitroprusside (or Nicardipine). Target HR < 60 and SBP < 120 within 20 mins.',
        pitfall: 'Administering vasodilators before beta-blockers, which induces reflex tachycardia and increases aortic wall shear stress (dP/dt).',
        rationale: 'Decreasing ventricular contractility and heart rate is paramount to halt dissection flap propagation.',
        closureScenario: 'Esmolol infusion titrated quickly, HR reduced to 55, BP reduced to 110/70. Patient stabilized for vascular surgery consultation.',
        nextStepsQuiz: {
          question: 'In treating the dissection, after HR is controlled to 55, BP remains 180/100. What is the next best step?',
          options: [
            { label: 'Increase Esmolol further', isCorrect: false },
            { label: 'Add an IV vasodilator (Nitroprusside/Nicardipine)', isCorrect: true, explanation: 'Once the shear stress (heart rate/contractility) is neutralized via beta-blockade, vasodilators can safely be added to drive the pressure down to target <120.' },
            { label: 'Perform rapid surgical resection', isCorrect: false },
            { label: 'Wait 1 hour', isCorrect: false }
          ]
        }
      },
      {
        title: 'Hypertensive Encephalopathy',
        microScenario: '50-year-old with BP 240/130, confusion, vomiting, and papilledema.',
        trigger: 'Severe hypertension complicated by altered mental status and papilledema.',
        decision: 'Reduce MAP by ~20-25% in the first hour using titratable IV agents (Labetalol, Nicardipine).',
        pitfall: 'Dropping the BP to "normal" (e.g., 120/80) immediately, causing profound cerebral hypoperfusion and stroke.',
        rationale: 'Autoregulation curves are shifted rightward in chronic hypertension; abrupt drops compromise tissue perfusion.',
        closureScenario: 'BP lowered smoothly to 180/105 over 2 hours. Mental status returned to baseline by the following morning.',
        nextStepsQuiz: {
          question: 'Which of the following IV agents is classically contraindicated in patients with acute coronary syndrome or aortic dissection due to powerful reflex tachycardia, but sometimes used in encephalopathy?',
          options: [
            { label: 'Hydralazine', isCorrect: true, explanation: 'Hydralazine is a pure direct arterial vasodilator that sparks intense compensatory sympathetic tachycardia, increasing cardiac workload dangerously.' },
            { label: 'Labetalol', isCorrect: false },
            { label: 'Metoprolol', isCorrect: false },
            { label: 'Verapamil', isCorrect: false }
          ]
        }
      },
      {
        title: 'Fibromuscular Dysplasia (FMD)',
        microScenario: '30-year-old female with sudden severe HTN. Abdominal bruit present. Renal CTA shows "string of beads" appearance.',
        trigger: 'Young female presenting with severe, new-onset hypertension and a classic angiographic pattern.',
        decision: 'Percutaneous Transluminal Angioplasty (PTA) without stenting.',
        pitfall: 'Deploying stents in FMD lesions, which is unnecessary and complicated, unlike atherosclerotic renal artery stenosis.',
        rationale: 'PTA alone provides excellent, durable blood pressure control in non-atherosclerotic FMD.',
        closureScenario: 'Balloon angioplasty of the right renal artery successfully deployed; BP normalized without medications.',
        nextStepsQuiz: {
          question: 'Aside from the renal arteries, what other vascular bed is highly susceptible to Fibromuscular Dysplasia and requires screening?',
          options: [
            { label: 'The internal carotid arteries (Cervico-cranial)', isCorrect: true, explanation: 'FMD frequently involves the carotids, leading to severe strokes, TIAs, or aneurysms in otherwise healthy young women.' },
            { label: 'The pulmonary arteries', isCorrect: false },
            { label: 'The coronary arteries', isCorrect: false },
            { label: 'The femoral arteries', isCorrect: false }
          ]
        }
      },
      {
        title: 'Pheochromocytoma Crisis',
        microScenario: '45-year-old with episodic palpitations, diaphoresis, and headache. BP is 260/140 during an episode.',
        trigger: 'Hypertensive crisis driven by massive catecholamine surge.',
        decision: 'Administer IV Phentolamine or oral Phenoxybenzamine (alpha-blockade) before beta-blockade.',
        pitfall: 'Giving beta-blockers primarily, leading to unopposed alpha-receptor stimulation and lethal hypertensive surges.',
        rationale: 'Alpha-blockade causes vasodilation to overcome the intense vasoconstriction caused by norepinephrine.',
        closureScenario: 'Phentolamine administered, crisis averted. Scheduled for surgical adrenalectomy.',
        nextStepsQuiz: {
          question: 'Which of the following classes of medication can actually PRECIPITATE a hypertensive crisis if given to a pheochromocytoma patient?',
          options: [
            { label: 'Calcium channel blockers', isCorrect: false },
            { label: 'Non-selective Beta-Blockers (e.g. Propranolol)', isCorrect: true, explanation: 'Without prior alpha-blockade, neutralizing beta-2 mediated vasodilation leaves the huge surge of epinephrine to exclusively stimulate alpha-receptors, causing massive constriction.' },
            { label: 'ACE inhibitors', isCorrect: false },
            { label: 'Diuretics', isCorrect: false }
          ]
        }
      },
      {
        title: 'Primary Aldosteronism (Conn Syndrome)',
        microScenario: '50-year-old with resistant HTN (BP 160/90 on 3 meds) and recurrent spontaneous hypokalemia (K 2.8).',
        trigger: 'Resistant hypertension coupled with spontaneous or diuretic-induced hypokalemia.',
        decision: 'Check Aldosterone/Renin ratio; if elevated, confirm with salt loading, then consider Adrenal Vein Sampling.',
        pitfall: 'Committing the patient to life-long polypharmacy without screening for the most common reversible cause of secondary HTN.',
        rationale: 'Targeted therapy (surgical resection or mineralocorticoid receptor antagonists) usually cures or vastly improves the hypertension.',
        closureScenario: 'Aldosterone/Renin ratio > 30. Unilateral adenoma proven; BP normalized after laparoscopic adrenalectomy.',
        nextStepsQuiz: {
          question: 'If the patient is found to have BILATERAL adrenal hyperplasia instead of a unilateral adenoma, what is the definitive treatment?',
          options: [
            { label: 'Bilateral adrenalectomy', isCorrect: false },
            { label: 'Lifelong medical therapy with Spironolactone or Eplerenone', isCorrect: true, explanation: 'Bilateral removal commits the patient to lifelong steroid replacement and is rarely performed. Aldosterone blockade is highly effective medically.' },
            { label: 'Surgical ablation of one adrenal gland randomly', isCorrect: false },
            { label: 'No treatment exists', isCorrect: false }
          ]
        }
      },
      {
        title: 'Pre-eclampsia with Severe Features',
        microScenario: '34-week pregnant female with BP 170/110, headache, and visual changes.',
        trigger: 'Hypertension in pregnancy with severe features (SBP >160 or DBP >110) indicating end-organ risk.',
        decision: 'IV Labetalol or Hydralazine, Magnesium Sulfate for seizure prophylaxis, and emergent delivery planning.',
        pitfall: 'Using ACE inhibitors or ARBs, which are teratogenic and can cause fetal renal agenesis.',
        rationale: 'Definitive treatment is delivery; medical management aims to prevent maternal stroke and eclampsia.',
        closureScenario: 'BP controlled with IV Labetalol, Magnesium initiated, and underwent urgent cesarean section.',
        nextStepsQuiz: {
          question: 'Other than Labetalol and Hydralazine, which oral medication is commonly considered safe and first-line for chronic hypertension during pregnancy?',
          options: [
            { label: 'Lisinopril', isCorrect: false },
            { label: 'Nifedipine (Extended Release) or Methyldopa', isCorrect: true, explanation: 'Methyldopa has decades of safety data, and Nifedipine ER is a safe, potent CCB widely used in obstetrics.' },
            { label: 'Spironolactone', isCorrect: false },
            { label: 'Valsartan', isCorrect: false }
          ]
        }
      },
      {
        title: 'Perioperative Hypertension',
        microScenario: '65-year-old undergoing vascular surgery. On awakening, BP spikes to 200/110 with tachycardia and surgical site bleeding.',
        trigger: 'Severe acute hypertension in the post-anesthesia recovery phase risking suture rupture.',
        decision: 'Administer short-acting, easily titratable IV agent like Clevidipine or Esmolol.',
        pitfall: 'Administering long-acting oral agents that cannot be rapidly reversed if the patient suddenly becomes hypotensive from bleeding.',
        rationale: 'Ultra-short acting agents allow minute-to-minute control in dynamic perioperative states.',
        closureScenario: 'Clevidipine infusion promptly normalized BP; bleeding stopped, and patient transitioned to oral meds next day.',
        nextStepsQuiz: {
          question: 'Why is Nitroprusside sometimes avoided as a prolonged infusion in patients with severe kidney disease?',
          options: [
            { label: 'It causes acute kidney injury', isCorrect: false },
            { label: 'Risk of Cyanide/Thiocyanate toxicity', isCorrect: true, explanation: 'Nitroprusside metabolism generates cyanide, which is converted to thiocyanate and cleared by the kidneys. Renal failure limits this clearance.' },
            { label: 'It causes hyperkalemia', isCorrect: false },
            { label: 'It causes bradycardia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Sympathetic Crashing Acute Pulmonary Edema (SCAPE)',
        microScenario: '70-year-old presents in extreme respiratory distress, BP 240/120, foaming at the mouth.',
        trigger: 'Flash pulmonary edema purely driven by a massive hypertensive afterload spike.',
        decision: 'High-dose IV Nitroglycerin infusion + Non-Invasive Ventilation (BiPAP).',
        pitfall: 'Focusing completely on loop diuretics. Diuretics take 30-60 minutes to act and volume overload is not the primary mechanism.',
        rationale: 'SCAPE is a fluid redistribution problem caused by extreme afterload. Nitroglycerin venodilates (reducing preload) and arteriodilates (reducing afterload).',
        closureScenario: 'High-dose NTG and BiPAP rapidly stabilized the patient; weaning from BiPAP achieved within 2 hours.',
        nextStepsQuiz: {
          question: 'How does BiPAP therapy mechanically help resolve flash pulmonary edema?',
          options: [
            { label: 'It simply forces oxygen into the blood', isCorrect: false },
            { label: 'The positive intrathoracic pressure physically decreases venous return (preload) and decreases left ventricular afterload.', isCorrect: true, explanation: 'Positive pressure pushes blood out of the chest, acting as a massive mechanical dose of Nitroglycerin while simultaneously stenting open alveoli.' },
            { label: 'It increases systemic blood pressure', isCorrect: false },
            { label: 'It destroys the fluid physically', isCorrect: false }
          ]
        }
      },
      {
        title: 'Hypertensive Encephalopathy vs Ischemic Stroke',
        microScenario: '80-year-old female presents with BP 220/120 and right-sided arm weakness and aphasia.',
        trigger: 'Acute severe hypertension presenting simultaneously with focal neurological deficits.',
        decision: 'Obtain immediate non-contrast head CT and CT Angiography to evaluate for acute ischemic stroke. Do NOT lower blood pressure aggressively unless treating with tPA.',
        pitfall: 'Aggressively lowering the BP in an acute ischemic stroke (e.g. to 120/80) without tPA, which wipes out the cerebral perfusion pressure preserving the penumbra.',
        rationale: 'In acute ischemic stroke, HTN is a neuroprotective physiologic response to force blood past the clot. Permissive hypertension up to 220/120 is standard if not using thrombolytics.',
        closureScenario: 'Stroke confirmed. BP allowed to drift down naturally without IV anti-hypertensives preserving maximal penumbral flow.',
        nextStepsQuiz: {
          question: 'If the patient IS eligible to receive IV tPA (Tenecteplase) for their stroke, what must the blood pressure be lowered to BEFORE administration?',
          options: [
            { label: '< 220/120 mmHg', isCorrect: false },
            { label: '< 185/110 mmHg', isCorrect: true, explanation: 'To minimize the risk of hemorrhagic transformation after giving lytics, the BP must strictly securely be under 185/110.' },
            { label: '< 140/90 mmHg', isCorrect: false },
            { label: '< 120/80 mmHg', isCorrect: false }
          ]
        }
      },
      {
        title: 'Isolated Systolic Hypertension in the Elderly',
        microScenario: '80-year-old male with BP 170/70. Asymptomatic.',
        trigger: 'Elevated systolic pressure with normal or low diastolic pressure in an elderly patient, driven by arterial stiffness.',
        decision: 'Start low-dose Thiazide or long-acting Calcium Channel Blocker. Monitor for orthostasis.',
        pitfall: 'Aggressively treating SBP to <120, which may drop the DBP too low (<60), compromising coronary perfusion and causing syncope.',
        rationale: 'Coronary perfusion occurs universally in diastole; pushing DBP too low in the elderly increases myocardial infarction risk.',
        closureScenario: 'Amlodipine 2.5mg initiated. SBP gradually reduced to 140/65 without orthostatic symptoms.',
        nextStepsQuiz: {
          question: 'What happens to the aorta with aging that causes this "isolated systolic" phenomenon?',
          options: [
            { label: 'It dilates universally into an aneurysm', isCorrect: false },
            { label: 'It permanently stiffens and loses elasticity (loss of the Windkessel effect)', isCorrect: true, explanation: 'A stiff aorta cannot expand to absorb the stroke volume (surging systolic pressure) and cannot recoil efficiently (dropping diastolic pressure).' },
            { label: 'The aortic valve becomes regurgitant', isCorrect: false },
            { label: 'The heart simply pumps faster', isCorrect: false }
          ]
        }
      }
    ]
  },
  {
    id: 'batch2-myo-1', cluster: 'MYO', title: 'Cardiomyopathies', source: 'AHA/ACC Cardiomyopathy Guidelines',
    pathways: [
      {
        title: 'Hypertrophic Obstructive Cardiomyopathy (HOCM)',
        microScenario: '25-year-old playing basketball develops presyncope. Harsh systolic murmur heard, increases with Valsalva.',
        trigger: 'Symptomatic LVOT obstruction in HCM.',
        decision: 'Targeted therapy with non-vasodilating Beta-blockers, Disopyramide, or the myosin inhibitor Mavacamten.',
        pitfall: 'Administering vasodilators (ACEi/ARBs/Nitrates) or pure inotropes, which worsen the dynamic LVOT gradient.',
        rationale: 'Treatments must decrease contractility or increase preload/afterload to widen the LVOT.',
        closureScenario: 'Started on metoprolol and Mavacamten, resulting in near-complete resolution.',
        nextStepsQuiz: {
          question: 'If medical therapy fails, what is the gold standard interventional procedure for severe obstruction in HOCM?',
          options: [
            { label: 'LVAD', isCorrect: false },
            { label: 'Surgical septal myectomy', isCorrect: true, explanation: 'Shaving out the massive septal bulge directly relieves the obstruction fundamentally with excellent long-term results.' },
            { label: 'Heart Transplant', isCorrect: false },
            { label: 'Aortic Valve Replacement', isCorrect: false }
          ]
        }
      },
      {
        title: 'Takotsubo (Stress) Cardiomyopathy',
        microScenario: '65-year-old female presents with chest pain and apical ballooning on echo after losing her spouse.',
        trigger: 'Acute heart failure syndrome, ischemic ECG changes, regional wall abnormalities extending beyond a single territory.',
        decision: 'Coronary angiography to rule out STEMI, followed by supportive care and GDMT until recovery.',
        pitfall: 'Administering inotropes like Dobutamine for cardiogenic shock in Takotsubo.',
        rationale: 'Exogenous catecholamines can exacerbate the intraventricular gradient and worsen the basal hyperkinesia/apical ballooning.',
        closureScenario: 'Treated with beta-blockers and mechanical support briefly; full LV functional recovery documented at 4 weeks.',
        nextStepsQuiz: {
          question: 'What is the characteristic echocardiographic appearance of classic Takotsubo?',
          options: [
            { label: 'Global diffuse dilation', isCorrect: false },
            { label: 'Apical severe akinesis (ballooning) with basal hyperkinesis', isCorrect: true, explanation: 'The massive catecholamine toxic surge stuns the dense receptors in the apex, while the basal aspects overcompensate wildly.' },
            { label: 'Isolated septal defect', isCorrect: false },
            { label: 'Posterolateral infarct', isCorrect: false }
          ]
        }
      },
      {
        title: 'Anthracycline-Induced Cardiomyopathy',
        microScenario: '45-year-old female post-breast cancer treatment (Doxorubicin). LVEF dropped from 60% to 42%.',
        trigger: 'Drop in LVEF >10% to a value <50% following chemotherapy.',
        decision: 'Prompt initiation of ACEi/ARB and Beta-blockers; withhold further anthracycline if possible.',
        pitfall: 'Waiting for patients to develop clinical symptoms of heart failure before initiating neurohormonal blockade.',
        rationale: 'Early initiation of GDMT maximizes the chance of left ventricular recovery in type I cardiotoxicity.',
        closureScenario: 'With carvedilol and lisinopril, her LVEF recovered to 52% over 6 months.',
        nextStepsQuiz: {
          question: 'Are the histopathological myocardial changes (myocyte vacuolization and necrosis) from Anthracyclines considered reversible or irreversible?',
          options: [
            { label: 'Generally considered Dose-Dependent and IRREVERSIBLE (Type 1)', isCorrect: true, explanation: 'Unlike Trastuzumab (Herceptin), anthracyclines physically destroy the myocytes limitlessly, though aggressive early GDMT can salvage function.' },
            { label: 'Always reversible (Type 2)', isCorrect: false },
            { label: 'Only reversible if steroids given', isCorrect: false },
            { label: 'Never occurs', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiac Sarcoidosis',
        microScenario: '40-year-old male with new-onset heart block and a history of uveitis and rash.',
        trigger: 'Unexplained AV block or ventricular arrhythmias in a young patient, often with systemic granulomatous signs.',
        decision: 'Perform Cardiac PET (FDG) or Cardiac MRI; initiate high-dose corticosteroids.',
        pitfall: 'Implanting a pacemaker for the AV block but entirely missing the underlying inflammatory disease, leading to fatal VT.',
        rationale: 'Immunosuppression can reverse the conduction abnormalities and halt the progression of myocardial scarring.',
        closureScenario: 'FDG-PET confirmed active inflammation. Corticosteroid therapy resulted in resolution of the AV block.',
        nextStepsQuiz: {
          question: 'What diet protocol is strictly required for the patient 24 hours PRIOR to a Cardiac FDG-PET scan to accurately look for Sarcoidosis?',
          options: [
            { label: 'Clear liquids only', isCorrect: false },
            { label: 'High fat, very low carbohydrate diet', isCorrect: true, explanation: 'This forces normal myocardium to switch to using fatty acids, silencing their uptake of sugar (FDG). Only the inflamed hot-spots of sarcoid will then dramatically light up and take up sugar.' },
            { label: 'High carbohydrate', isCorrect: false },
            { label: 'No specific diet', isCorrect: false }
          ]
        }
      },
      {
        title: 'AL Amyloidosis',
        microScenario: '60-year-old with periorbital purpura, macroglossia, and rapidly progressive heart failure. Normal voltages on ECG.',
        trigger: 'Rapid-onset restrictive cardiomyopathy with multi-system involvement (renal/neuropathic/cutaneous).',
        decision: 'Urgent hematology consult for chemotherapy (CyBorD regimen) targeting the underlying plasma cell dyscrasia.',
        pitfall: 'Assuming ATTR and delaying chemotherapy. AL Amyloidosis is a rapidly fatal hematologic emergency.',
        rationale: 'Eliminating the light chain clone halts the toxic deposition of amyloid in the myocardium.',
        closureScenario: 'Chemotherapy initiated promptly, stabilizing cardiac biomarkers.',
        nextStepsQuiz: {
          question: 'When looking at an ECG versus an Echocardiogram in severe Amyloidosis, what classic diagnostic discordance is seen?',
          options: [
            { label: 'Normal Echo walls, but massive ECG voltages', isCorrect: false },
            { label: 'Massively thick, bulky walls on Echo, but severely low voltages on ECG', isCorrect: true, explanation: 'The wall is thickened by inert amyloid protein, not true muscle cells. Thus, the echo looks massive, but the electrical signal is smothered and tiny.' },
            { label: 'Left bundle branch block with normal thickness', isCorrect: false },
            { label: 'Constant atrial flutter', isCorrect: false }
          ]
        }
      },
      {
        title: 'Giant Cell Myocarditis',
        microScenario: '45-year-old male with fulminant cardiogenic shock and refractory VT evolving over 2 weeks.',
        trigger: 'Rapidly progressive, fulminant heart failure and electrical storm in a previously healthy adult.',
        decision: 'Urgent endomyocardial biopsy and initiation of massive immunosuppression (Cyclosporine + Corticosteroids).',
        pitfall: 'Treating as a standard viral myocarditis with supportive care only. GCM is almost universally fatal without rapid immune blockade.',
        rationale: 'Combined immunosuppression alters the natural history of this aggressive T-cell mediated disease and serves as a bridge to transplant.',
        closureScenario: 'Biopsy confirmed GCM. Aggressive immunosuppression allowed weaning from ECMO, and the patient was successfully transplanted.',
        nextStepsQuiz: {
          question: 'What is the "Gold Standard" test to definitively distinguish Giant Cell Myocarditis from standard Acute Viral Myocarditis?',
          options: [
            { label: 'Right Ventricular Endomyocardial Biopsy', isCorrect: true, explanation: 'Biopsy is terrifying but mandatory here. Showing multinucleated giant cells destroying myocytes immediately dictates massive immunosuppressive therapy.' },
            { label: 'Cardiac MRI', isCorrect: false },
            { label: 'Echocardiogram', isCorrect: false },
            { label: 'Blood culture', isCorrect: false }
          ]
        }
      },
      {
        title: 'Left Ventricular Non-Compaction (LVNC)',
        microScenario: '30-year-old female evaluated for stroke. Echo shows prominent LV trabeculations with deep intertrabecular recesses.',
        trigger: 'Heart failure, arrhythmias, or thromboembolism coupled with heavily trabeculated LV myocardium.',
        decision: 'Anticoagulation if EF is severely reduced or history of embolism; standard GDMT for heart failure.',
        pitfall: 'Over-diagnosing LVNC based on minor trabeculations in athletes or pregnant women, leading to unnecessary anticoagulation.',
        rationale: 'The deep recesses promote blood stasis and clot formation, necessitating rigorous evaluation for anticoagulation.',
        closureScenario: 'Warfarin initiated due to documented stroke. Maintained functionally NYHA I on GDMT.',
        nextStepsQuiz: {
          question: 'Current diagnostic criteria often rely on the ratio of Non-compacted myocardium to Compacted myocardium. Which ratio definitively suggests LVNC on echo?',
          options: [
            { label: 'Ratio > 0.5', isCorrect: false },
            { label: 'Ratio > 2.0 at end-systole', isCorrect: true, explanation: 'The spongy, highly trabeculated (non-compacted) layer must be more than twice as thick as the thin, solid epicardial compacted layer.' },
            { label: 'Ratio = 1.0', isCorrect: false },
            { label: 'No ratio is needed', isCorrect: false }
          ]
        }
      },
      {
        title: 'Viral Fulminant Myocarditis',
        microScenario: '22-year-old with flu-like prodrome now in cardiogenic shock (LVEF 15%). Echo shows massive globally thick, edematous LV.',
        trigger: 'Cardiogenic shock rapidly following a viral prodrome in a young patient.',
        decision: 'Early mechanical circulatory support (V-A ECMO) for temporary unloading and oxygenation.',
        pitfall: 'Delaying ECMO while trying to escalate 3 or 4 inotropes/vasopressors on a severely inflamed, failing myocardium.',
        rationale: 'Fulminant viral myocarditis has an excellent prognosis for complete recovery if the patient can be kept alive mechanically during the inflammatory peak.',
        closureScenario: 'Supported on V-A ECMO for 8 days. Myocardium recovered completely, LVEF normalized to 60%, discharged.',
        nextStepsQuiz: {
          question: 'Following massive viral myocarditis, what simple physical activity restriction is mandated globally for all patients?',
          options: [
            { label: 'Bedrest for 1 year', isCorrect: false },
            { label: 'Strict abstinence from all competitive or intense sports for at least 3-6 months (until imaging normalizes)', isCorrect: true, explanation: 'The inflamed heart is highly prone to lethal ventricular arrhythmias during exercise (e.g. sudden death in young athletes).' },
            { label: 'Only light stretching', isCorrect: false },
            { label: 'None', isCorrect: false }
          ]
        }
      },
      {
        title: 'Hemochromatosis (Iron Overload) Cardiomyopathy',
        microScenario: '50-year-old male with bronze skin, diabetes, and restrictive cardiomyopathy. Ferritin > 2000.',
        trigger: 'Heart failure in the setting of hepatic dysfunction, diabetes, and bronze hyperpigmentation.',
        decision: 'Aggressive therapeutic phlebotomy and iron chelation (Deferoxamine).',
        pitfall: 'Treating the heart failure alone. Bypassing iron extraction therapies allows the irreversible fibrotic destruction of the heart.',
        rationale: 'Iron removal can significantly reverse early systolic and diastolic dysfunction in secondary hemochromatosis.',
        closureScenario: 'Weekly phlebotomy instituted until ferritin normalized, with notable improvement in cardiac indices.',
        nextStepsQuiz: {
          question: 'Which MRI mapping technique has revolutionized the non-invasive quantification of iron burden in the heart?',
          options: [
            { label: 'T1 mapping', isCorrect: false },
            { label: 'T2* (T2-star) mapping', isCorrect: true, explanation: 'The paramagnetic effect of iron drastically shortens T2* times. The darker the signal drops (e.g., <20ms), the heavier the iron overload.' },
            { label: 'LGE sequence', isCorrect: false },
            { label: 'Steady state free precession', isCorrect: false }
          ]
        }
      },
      {
        title: 'Peripartum Cardiomyopathy and Subsequent Pregnancies',
        microScenario: '35-year-old who had PPCM at age 32. LVEF has fully recovered. Asks about having another child.',
        trigger: 'Counseling a patient with a history of PPCM whose LV function has recovered.',
        decision: 'Extensive counseling regarding the significant risk of relapse (approx. 20%), even with recovered EF.',
        pitfall: 'Telling the patient it is "completely safe" because the echo is normal now. Relapses can be fatal.',
        rationale: 'The underlying susceptibility remains. If LVEF is NOT fully recovered, pregnancy is firmly contraindicated.',
        closureScenario: 'Patient opted for close multi-disciplinary follow-up; experienced mild relapse managed successfully.',
        nextStepsQuiz: {
          question: 'If a mother with recently diagnosed severe Peripartum Cardiomyopathy asks about breastfeeding, what is standard guidance?',
          options: [
            { label: 'Exclusively breastfeed for health', isCorrect: false },
            { label: 'Avoid breastfeeding/inhibit prolactin (e.g. Bromocriptine)', isCorrect: true, explanation: 'Current evidence implicates a cleaved, toxic prolactin fragment in driving PPCM. Suppressing prolactin helps heal the heart, thus bottle feeding is recommended.' },
            { label: 'Breastfeed with heart medications', isCorrect: false },
            { label: 'No specific guidance', isCorrect: false }
          ]
        }
      }
    ]
  }
];
