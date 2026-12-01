import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_1A: AcademiaPathway[] = [
  {
    id: 'batch1-ihd-1', cluster: 'IHD', title: 'Acute Coronary Syndromes', source: 'AHA/ACC ACS Guidelines',
    pathways: [
      {
        title: 'Inferior STEMI with Right Ventricular Involvement',
        microScenario: '65-year-old male presents with crushing chest pain. BP is 85/50. ECG shows STE in II, III, aVF.',
        trigger: 'Inferior STEMI accompanied by hypotension. Right sided ECG confirms V4R ST elevation.',
        decision: 'Administer IV fluids immediately to maintain right ventricular preload and avoid nitrates.',
        pitfall: 'Administering sublingual nitroglycerin, which profoundly reduces preload, leading to cardiogenic shock.',
        rationale: 'The infarcted right ventricle relies on passive venous return (preload) to propel blood through the pulmonary circuit.',
        closureScenario: 'Fluid bolus restores BP to 110/70. Patient successfully taken for primary PCI to the RCA.',
        nextStepsQuiz: {
          question: 'Following primary PCI of the RCA, the patient develops profound bradycardia (HR 35) and becomes hypotensive. What is the most likely cause?',
          options: [
            { label: 'AV nodal block due to RCA involvement', isCorrect: true, explanation: 'The AV node artery is supplied by the RCA in 90% of people; proximal RCA occlusion often leads to AV blocks.' },
            { label: 'Left anterior fascicular block', isCorrect: false },
            { label: 'Coronary perforation', isCorrect: false },
            { label: 'Stent thrombosis', isCorrect: false }
          ]
        }
      },
      {
        title: 'NSTEMI with Refractory Angina',
        microScenario: 'An 80-year-old woman with a NSTEMI has ongoing chest pain despite DAPT, Heparin, and Nitroglycerin infusion.',
        trigger: 'NSTEMI with dynamic ischemic, refractory chest pain, or hemodynamic instability.',
        decision: 'Upgrade to emergent invasive angiography (within 2 hours), similar to a STEMI protocol.',
        pitfall: 'Delaying cath to "cool down" the patient with medical therapy despite ongoing active ischemia.',
        rationale: 'Refractory angina implies incomplete occlusion with imminent closure; waiting increases infarct size irreversibly.',
        closureScenario: 'Emergent PCI of a 99% LCX lesion stabilizes the patient immediately.',
        nextStepsQuiz: {
          question: 'What oral antiplatelet strategy is standard alongside Aspirin in the event of an invasive strategy for NSTEMI?',
          options: [
            { label: 'Ticagrelor or Prasugrel', isCorrect: true, explanation: 'Potent P2Y12 inhibitors are preferred over Clopidogrel in ACS when invasive strategy is undertaken, assuming low bleeding risk.' },
            { label: 'Cilostazol', isCorrect: false },
            { label: 'Dipyridamole', isCorrect: false },
            { label: 'Apixaban', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cocaine-Induced MI',
        microScenario: '25-year-old male with severe chest pain post-cocaine use. ECG shows STE in leads V1-V4.',
        trigger: 'Young patient with sympathomimetic use and ACS.',
        decision: 'Initial management involves IV Benzodiazepines and Nitroglycerin.',
        pitfall: 'Administering beta-blockers purely for tachycardia, risking unopposed alpha-adrenergic coronary vasospasm.',
        rationale: 'Benzodiazepines reduce central sympathetic outflow, while Nitrates dilate the coronaries.',
        closureScenario: 'Symptoms resolved entirely with Lorazepam and Nitroglycerin. Cath showed clean arteries (vasospasm).',
        nextStepsQuiz: {
          question: 'If ST elevations persist despite initial medical therapy, what is the next step?',
          options: [
            { label: 'Wait 24 hours to re-evaluate', isCorrect: false },
            { label: 'Primary PCI or thrombolysis based on availability', isCorrect: true, explanation: 'True thrombotic occlusion can still occur with cocaine use due to plaque rupture or thrombosis, and should be treated identically to a standard STEMI.' },
            { label: 'Administer metoprolol', isCorrect: false },
            { label: 'Begin continuous epinephrine infusion', isCorrect: false }
          ]
        }
      },
      {
        title: 'Wellens Syndrome',
        microScenario: '45-year-old with resolve chest pain. ECG shows deep, symmetric T-wave inversions in V2-V3.',
        trigger: 'Pain-free phase, characteristic T-wave inversions in precordial leads.',
        decision: 'Consult cardiology for early invasive angiography; strictly avoid stress testing.',
        pitfall: 'Ordering an exercise stress test, which can provoke a fatal anterior STEMI due to critical LAD stenosis.',
        rationale: 'The biphasic or inverted T-waves represent reperfusion of a transiently occluded high-grade LAD lesion.',
        closureScenario: 'Angiography confirmed 95% proximal LAD stenosis. Successful PCI prevented anterior STEMI.',
        nextStepsQuiz: {
          question: 'What condition creates an ECG pattern easily confused with Wellens Syndrome?',
          options: [
            { label: 'Right bundle branch block', isCorrect: false },
            { label: 'Cerebral T-waves (from massive CNS hemorrhage)', isCorrect: true, explanation: 'Deep, symmetric T-wave inversions can also be seen in acute intracranial pathology (subarachnoid hemorrhage) due to massive sympathetic storm.' },
            { label: 'Hyperkalemia', isCorrect: false },
            { label: 'Wolff-Parkinson-White', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiogenic Shock Complicating STEMI',
        microScenario: 'Patient with an anterior STEMI becomes confused with cold extremities, oliguria, and BP 75/40.',
        trigger: 'Systemic hypoperfusion driven by profound pump failure.',
        decision: 'Consider early mechanical circulatory support (Impella, IABP, ECMO) prior to PCI (door-to-unload).',
        pitfall: 'Attempting complex PCI without hemodynamic support in a spiraling shock patient.',
        rationale: 'Unloading the ventricle decreases myocardial oxygen demand and stabilizes the patient allowing safe revascularization.',
        closureScenario: 'Impella placed, MAP recovered to 65. PCI of LAD performed. Device weaned after 48 hours.',
        nextStepsQuiz: {
          question: 'When using an intra-aortic balloon pump (IABP), to what physiological event must balloon deflation be timed?',
          options: [
            { label: 'Just before ventricular systole (R wave)', isCorrect: true, explanation: 'Deflation must occur immediately prior to systole to abruptly drop aortic root pressure (afterload reduction) for the failing LV.' },
            { label: 'At the peak of ventricular systole', isCorrect: false },
            { label: 'During early diastole', isCorrect: false },
            { label: 'Randomly', isCorrect: false }
          ]
        }
      },
      {
        title: 'Prinzmetal (Vasospastic) Angina',
        microScenario: '40-year-old female smoker has 6 AM chest pain waking her from sleep. Transient ST elevation is documented, which resolves with SL nitro.',
        trigger: 'Rest angina accompanied by transient ST-segment elevations that rapidly resolve.',
        decision: 'Initiate high-dose Calcium Channel Blockers (e.g., Amlodipine or Diltiazem) and smoking cessation therapy.',
        pitfall: 'Initiating non-selective Beta-blockers, which can leave alpha receptors unopposed and worsen the spastic episodes.',
        rationale: 'CCBs produce powerful coronary vasodilation directly countering the focal epicardial spasm.',
        closureScenario: 'Amlodipine titrated optimally. Nighttime awakenings entirely eliminated.',
        nextStepsQuiz: {
          question: 'If high-dose calcium channel blockers alone fail to control the spasms, what oral adjunct is classically recommended?',
          options: [
            { label: 'Long-acting oral nitrates', isCorrect: true, explanation: 'Oral nitrates provide additional synergistic vasodilation to prevent spasm.' },
            { label: 'Digoxin', isCorrect: false },
            { label: 'Amiodarone', isCorrect: false },
            { label: 'Propranolol', isCorrect: false }
          ]
        }
      },
      {
        title: 'Stent Thrombosis due to DAPT Interruption',
        microScenario: '55-year-old who had a DES placed 2 months ago undergoes elective knee surgery; surgeon stops dual antiplatelet therapy for 7 days. Patient presents with anterior STEMI.',
        trigger: 'Premature cessation of DAPT following recent drug-eluting stent placement.',
        decision: 'Rush to cath lab for primary PCI and resume potent antiplatelet therapy.',
        pitfall: 'Proceeding with non-urgent major surgeries within 6 months of DES implantation.',
        rationale: 'Re-endothelialization of drug-eluting stents takes months; stopping DAPT prematurely exposes the thrombogenic metal strut directly to blood.',
        closureScenario: 'Thrombus aspirated from proximal LAD stent. Prasugrel restarted indefinitely. Patient recovered.',
        nextStepsQuiz: {
          question: 'Under current guidelines, what is the absolute minimum duration of DAPT ideally required post-DES for stable ischemic heart disease?',
          options: [
            { label: '7 days', isCorrect: false },
            { label: '6 months', isCorrect: true, explanation: '6 months is the standard minimum for stable CAD post-DES, though shorter courses (1-3 months) are being utilized for highly select high-bleeding-risk patients with modern stents.' },
            { label: '3 years', isCorrect: false },
            { label: 'For life', isCorrect: false }
          ]
        }
      },
      {
        title: 'Post-MI Ventricular Septal Rupture',
        microScenario: 'Days after late presentation of an anterior STEMI, patient suddenly develops severe hypotension, a harsh holosystolic thrill, and new pulmonary edema.',
        trigger: 'Loud holosystolic murmur coupled with sudden clinical deterioration 3-5 days post-STEMI.',
        decision: 'Emergent echocardiogram followed immediately by mechanical support (e.g., IABP/ECMO) and urgent surgical consultation.',
        pitfall: 'Managing medically with vasopressors. The defect creates a massive left-to-right shunt; the heart physically cannot pump enough blood forward natively.',
        rationale: 'Reduction of afterload and mechanical stabilization are vital bridges to definitive surgical patch repair of the ruptured septum.',
        closureScenario: 'Stabilized on ECMO and underwent open surgical VSD patch repair effectively surviving the event.',
        nextStepsQuiz: {
          question: 'How does the oxygen saturation in the right ventricle (RV) compare to the right atrium (RA) in a Ventricular Septal Rupture?',
          options: [
            { label: 'They are identical', isCorrect: false },
            { label: 'RV saturation is significantly HIGHER than RA saturation', isCorrect: true, explanation: 'The left-to-right shunt pours oxygenated blood from the LV directly into the right ventricle, creating an oxygen "step-up".' },
            { label: 'RV saturation is significantly LOWER than RA saturation', isCorrect: false },
            { label: 'All blood becomes deoxygenated', isCorrect: false }
          ]
        }
      },
      {
        title: 'Left Main Coronary Artery Stenosis',
        microScenario: 'Angiography for stable angina reveals an unprotected 80% Left Main stem stenosis. EF is 55%.',
        trigger: 'Significant (≥50%) stenosis in the unprotected Left Main Coronary Artery.',
        decision: 'Refer patient for Coronary Artery Bypass Grafting (CABG).',
        pitfall: 'Attempting complex PCI intuitively if the patient is a great surgical candidate (low STS score).',
        rationale: 'CABG remains the gold standard for long-term survival in multi-vessel or left main disease, particularly in diabetics or complex anatomies.',
        closureScenario: 'Successful LIMA-to-LAD and SVG CABG. Discharged on day 5 with excellent long-term prognosis.',
        nextStepsQuiz: {
          question: 'Why is the Left Internal Mammary Artery (LIMA) grafted to the LAD instead of using a saphenous vein graft?',
          options: [
            { label: 'The LIMA is easier to extract', isCorrect: false },
            { label: 'The LIMA has exceptional long-term patency (>90% at 10 years) compared to veins', isCorrect: true, explanation: 'Arterial grafts resist atherosclerosis far better than veins and the LIMA-to-LAD graft confers the greatest survival benefit.' },
            { label: 'Veins are immediately thrombogenic', isCorrect: false },
            { label: 'Arteries carry less oxygen', isCorrect: false }
          ]
        }
      },
      {
        title: 'Microvascular Angina (Syndrome X)',
        microScenario: '50-year-old female with classic exertional angina, strongly positive stress test, but totally normal epicardial coronaries on angiography.',
        trigger: 'Typical angina and objective ischemia with angiographically normal major coronary arteries.',
        decision: 'Treat with Beta blockers, Calcium Channel Blockers, and Ranolazine targeting the microvasculature.',
        pitfall: 'Dismissing the patient\'s symptoms as non-cardiac or psychiatric because the "tubes are clean", leading to chronic disability.',
        rationale: 'Disease of the tiny intramyocardial arterioles causes true ischemia despite the large conduits being open.',
        closureScenario: 'Ranolazine added to standard therapy greatly improved exercise tolerance.',
        nextStepsQuiz: {
          question: 'What specialized testing during a coronary angiogram can diagnose true microvascular dysfunction?',
          options: [
            { label: 'Checking a Troponin', isCorrect: false },
            { label: 'Measuring the Coronary Flow Reserve (CFR) or Index of Microcirculatory Resistance (IMR)', isCorrect: true, explanation: 'These wires measure pressure and thermal dilution to quantify the integrity of the invisible distal microvascular bed.' },
            { label: 'Echocardiogram', isCorrect: false },
            { label: 'ECG', isCorrect: false }
          ]
        }
      }
    ]
  },
  {
    id: 'batch1-hf-1', cluster: 'HF', title: 'Heart Failure Navigation', source: 'ESC/AHA HF Guidelines',
    pathways: [
      {
        title: 'Initiating GDMT in De Novo HFrEF',
        microScenario: 'A newly diagnosed HFrEF patient (EF 30%). Wet and congested. BP is 130/80. Resting HR 85.',
        trigger: 'Initial encounter for new HFrEF requiring rapid implementation of guideline-directed medical therapy.',
        decision: 'Simultaneous or rapid sequential initiation of ARNI, Beta-blocker, MRA, and SGLT2i alongside Diuretics.',
        pitfall: 'Waiting for "target doses" of one drug before starting the next. This delays mortality benefit.',
        rationale: 'Low-dose quadruple therapy is more effective than high-dose mono-therapy.',
        closureScenario: 'Patient successfully initiated on low-dose quadruple therapy.',
        nextStepsQuiz: {
          question: 'Following the initiation of low-dose quadruple therapy, the patient returns for follow-up and remains stable but continues to have mild symptoms. BP is 110/70. What is the most appropriate next step?',
          options: [
            { label: 'Add spironolactone at a higher dose immediately', isCorrect: false, explanation: 'Risk of hyperkalemia.' },
            { label: 'Increase ACEi/ARNI and Beta-blocker towards target doses', isCorrect: true, explanation: 'The goal is to up-titrate evidence-based components to target doses, provided they are tolerated.' },
            { label: 'Add a secondary loop diuretic (e.g., torsemide)', isCorrect: false },
            { label: 'Do nothing', isCorrect: false }
          ]
        }
      },
      {
        title: 'Managing Diuretic Resistance',
        microScenario: 'Patient with advanced HFrEF on maximum dose oral furosemide (160mg BID) remains profoundly edematous with ascites.',
        trigger: 'Intractable volume overload despite high-dose loop diuretics.',
        decision: 'Initiate sequential nephron blockade by adding a thiazide-like diuretic (e.g., Metolazone) 30 mins before the loop diuretic.',
        pitfall: 'Continuously pushing higher doses of IV loop diuretics alone without addressing distal tubule hypertrophy.',
        rationale: 'Chronic loop diuretic use triggers distal convoluted tubule hypertrophy, reabsorbing the sodium blocked proximally; metolazone blocks this compensatory escape.',
        closureScenario: 'Addition of metolazone produced 3 liters of urine output in 12 hours. Edema resolved safely.',
        nextStepsQuiz: {
          question: 'What severe electrolyte abnormality must be closely monitored when utilizing synergistic block (Loop + Thiazide)?',
          options: [
            { label: 'Hyperkalemia', isCorrect: false },
            { label: 'Profound Hypokalemia and Hypomagnesemia', isCorrect: true, explanation: 'The massive distal delivery of sodium causes the kidneys to indiscriminately dump potassium and magnesium.' },
            { label: 'Hypercalcemia', isCorrect: false },
            { label: 'Hypernatremia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Starting Ivabradine',
        microScenario: 'HFrEF patient (EF 25%) on maximal tolerated beta-blocker (carvedilol 25mg BID), ARNI, MRA, SGLT2i. In normal sinus rhythm, resting HR is consistently 82 bpm.',
        trigger: 'Heart rate >70 in sinus rhythm despite maximally tolerated beta-blockade in symptomatic HFrEF.',
        decision: 'Add Ivabradine (an If channel inhibitor).',
        pitfall: 'Using Ivabradine in a patient with atrial fibrillation, where it has absolutely no efficacy.',
        rationale: 'Elevated heart rate increases myocardial oxygen demand; selectively slowing the sinus node improves ventricular filling time and mortality without dropping BP.',
        closureScenario: 'Ivabradine lowered resting HR to 65 bpm. Exercise tolerance improved and hospitalizations reduced.',
        nextStepsQuiz: {
          question: 'Because Ivabradine blocks channels in the retina as well as the sinus node, what is a common, unique side effect?',
          options: [
            { label: 'Phosphenes (luminous visual phenomena)', isCorrect: true, explanation: 'Patients often report transient enhanced brightness or halos in their visual field due to retinal hyper-polarization channel block.' },
            { label: 'Tinnitus', isCorrect: false },
            { label: 'Loss of taste', isCorrect: false },
            { label: 'Numbness in fingers', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiogenic Shock - Triage',
        microScenario: '65-year-old with ischemic cardiomyopathy presents confused, BP 75/50, cold clammy extremities, lactate 6.0.',
        trigger: 'Profound pump failure (Stage D HF) presenting as Society of Cardiovascular Angiography and Interventions (SCAI) Stage C/D Shock.',
        decision: 'Admit to cardiac intensive care, initiate continuous hemodynamic monitoring, and consider temporary mechanical circulatory support.',
        pitfall: 'Delaying right heart catheterization while blindly adding more vasopressors to "make the blood pressure number look better".',
        rationale: 'Direct measurement of filling pressures and cardiac output is essential to titrate inotropes and decide on durable advanced therapies.',
        closureScenario: 'Swan-Ganz catheter placed. Dobutamine infusion initiated guided by measured cardiac index.',
        nextStepsQuiz: {
          question: 'Which of the following inotropes exerts its effect WITHOUT relying on beta-adrenergic receptors (useful in patients heavily beta-blocked)?',
          options: [
            { label: 'Dobutamine', isCorrect: false },
            { label: 'Milrinone', isCorrect: true, explanation: 'Milrinone is a phosphodiesterase-3 inhibitor that directly increases intracellular cAMP, bypassing the blocked beta-receptors.' },
            { label: 'Epinephrine', isCorrect: false },
            { label: 'Norepinephrine', isCorrect: false }
          ]
        }
      },
      {
        title: 'Vericiguat Consideration',
        microScenario: 'HFrEF patient who was recently hospitalized for an acute exacerbation despite being on optimal quadruple therapy. Symptomatic at rest.',
        trigger: 'Recent worsening HF event (hospitalization or IV diuretics) in a patient already on GDMT.',
        decision: 'Add Vericiguat (a soluble guanylate cyclase stimulator).',
        pitfall: 'Prescribing Vericiguat without checking if the patient is on long-acting nitrates, which raises the risk of severe hypotension.',
        rationale: 'Vericiguat enhances the cGMP pathway directly, which gets depleted in worsening heart failure, thereby improving myocardial and vascular function.',
        closureScenario: 'Started on 2.5mg, titrated safely to 10mg. Patient remained out of the hospital for the next 12 months.',
        nextStepsQuiz: {
          question: 'Vericiguat is absolutely contraindicated in patients taking which group of medications due to massive hypotensive risk?',
          options: [
            { label: 'Beta-blockers', isCorrect: false },
            { label: 'PDE-5 Inhibitors (e.g. Sildenafil)', isCorrect: true, explanation: 'Combining sGC stimulators (Vericiguat) with PDE5 inhibitors causes massive, unregulated accumulation of cGMP, leading to catastrophic vasodilation.' },
            { label: 'Statins', isCorrect: false },
            { label: 'SGLT2 inhibitors', isCorrect: false }
          ]
        }
      },
      {
        title: 'Advanced HF: Left Ventricular Assist Device (LVAD)',
        microScenario: 'A 55-year-old patient with an LVEF of 15% is continuously inotrope-dependent. They are deemed a poor candidate for acute heart transplant due to active cancer treatment.',
        trigger: 'Inotrope-dependent Stage D heart failure with a temporary or permanent contraindication to transplant.',
        decision: 'Evaluate for destination therapy or bridge-to-candidacy via LVAD implantation.',
        pitfall: 'Waiting until multi-organ failure (renal/hepatic) is irreversible before referring to advanced heart failure teams.',
        rationale: 'LVADs restore end-organ perfusion and can serve as lifelong therapy or buy years of time to clear contraindications.',
        closureScenario: 'Successful HM3 LVAD implanted. End-organ function normalized; patient discharged to cardiac rehab.',
        nextStepsQuiz: {
          question: 'Modern continuous-flow LVADs often leave patients without a palpable pulse. How is blood pressure monitored in these patients?',
          options: [
            { label: 'Standard automated blood pressure cuff', isCorrect: false },
            { label: 'Using a manual sphygmomanometer and a Doppler ultrasound over the brachial/radial artery', isCorrect: true, explanation: 'Because flow is continuous, the Doppler records a single "Mean Arterial Pressure" (MAP) when flow sounds resume as cuff pressure drops.' },
            { label: 'Continuous arterial line permanently implanted', isCorrect: false },
            { label: 'You cannot measure it', isCorrect: false }
          ]
        }
      },
      {
        title: 'HFpEF Diagnosis and Management',
        microScenario: '70-year-old obese diabetic female with exertional dyspnea, normal LVEF (60%), and elevated NT-proBNP.',
        trigger: 'Clinical phenotype of heart failure with an LVEF >50% and elevated filling pressures.',
        decision: 'Initiate SGLT2 inhibitors (Empagliflozin/Dapagliflozin) alongside aggressive comorbidity control (HTN/AFib) and diuretics.',
        pitfall: 'Telling the patient their heart is "fine" because the EF is normal. HFpEF carries a mortality rate similar to HFrEF.',
        rationale: 'SGLT2 inhibitors are the cornerstone of HFpEF therapy with proven cardiovascular mortality and hospitalization benefit.',
        closureScenario: 'Empagliflozin 10mg started. Patient achieved weight loss, better glycemic control, and reduction in dyspnea score.',
        nextStepsQuiz: {
          question: 'In true HFpEF, what structural change is typically seen on the echocardiogram regarding left ventricular geometry?',
          options: [
            { label: 'Dilated, massive cavity with paper-thin walls', isCorrect: false },
            { label: 'Concentric left ventricular hypertrophy and enlarged left atrium', isCorrect: true, explanation: 'The stiff, hypertrophied ventricle resists filling, causing back-pressure to inevitably dilate the left atrium.' },
            { label: 'Isolated right ventricular dilation', isCorrect: false },
            { label: 'Normal cardiac structure', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiac Resynchronization Therapy (CRT)',
        microScenario: 'An HFrEF patient (EF 25%) remains symptomatic on optimal GDMT. ECG shows Sinus Rhythm with a Left Bundle Branch Block (LBBB) and QRS duration of 160 ms.',
        trigger: 'HFrEF with an EF ≤35%, NYHA Class II-IV symptoms, and LBBB with QRS ≥150 ms.',
        decision: 'Implant a CRT-D (Biventricular Pacemaker/Defibrillator).',
        pitfall: 'Delaying CRT referral for months to "see if the meds" fix the mechanical dyssynchrony.',
        rationale: 'The LBBB causes the septum and lateral wall to contract asynchronously, severely wasting energy and stroke volume. CRT re-coordinates the contraction.',
        closureScenario: 'CRT implanted. Within 3 months, LVEF improved to 40% (reverse remodeling) and symptoms dropped to NYHA I.',
        nextStepsQuiz: {
          question: 'For CRT to be maximally effective, what percentage of time must the pacemaker be actively pacing both ventricles (Biventricular Pacing)?',
          options: [
            { label: 'At least 50%', isCorrect: false },
            { label: 'As close to 100% as possible', isCorrect: true, explanation: 'If intrinsic beats break through, dyssynchrony returns. Optimal outcome requires >98% continuous biventricular pacing.' },
            { label: 'Only during exercise', isCorrect: false },
            { label: 'Only during sleep', isCorrect: false }
          ]
        }
      },
      {
        title: 'Hyponatremia in Severe Heart Failure',
        microScenario: 'End-stage HF patient admitted with severe congestion. Serum Sodium is 124 mEq/L despite aggressive loop diuretics.',
        trigger: 'Congestive heart failure complicated by severe dilutional hyponatremia.',
        decision: 'Implement severe fluid restriction and consider Vasopressin-Receptor Antagonists (Tolvaptan).',
        pitfall: 'Administering Hypertonic Saline. The patient is already massively volume overloaded; adding more salt will catastrophically worsen the clinical congestion.',
        rationale: 'The low sodium is purely dilutional driven by immense non-osmotic release of ADH/Vasopressin due to perceived low arterial filling. Blocking ADH causes aquaresis (free water loss).',
        closureScenario: 'Tolvaptan initiated. Free water clearance drastically improved, sodium normalized, and diuretics regained efficacy.',
        nextStepsQuiz: {
          question: 'What is a dangerous neurological complication if chronic severe hyponatremia is corrected too rapidly?',
          options: [
            { label: 'Seizures', isCorrect: false },
            { label: 'Osmotic Demyelination Syndrome (Central Pontine Myelinolysis)', isCorrect: true, explanation: 'Rapid fluid shifts out of brain cells destroy the myelin sheath in the pons, leading to locked-in syndrome or death.' },
            { label: 'Intracranial Hemorrhage', isCorrect: false },
            { label: 'Ischemic Stroke', isCorrect: false }
          ]
        }
      },
      {
        title: 'MitraClip for Functional MR',
        microScenario: 'HFrEF patient (EF 25%) with a massive dilated LV. Patient has severe secondary (functional) mitral regurgitation, tethering the leaflets apart.',
        trigger: 'Severe functional MR persisting despite maximally tolerated GDMT and CRT in a symptomatic patient.',
        decision: 'Evaluate for Transcatheter Edge-to-Edge Repair (TEER/MitraClip).',
        pitfall: 'Sending an end-stage sick patient for open-heart sternotomy just for a functional MR repair, carrying enormous surgical mortality.',
        rationale: 'TEER clips the malfunctioning leaflets together minimally invasively, decreasing the backward volume leak and significantly reducing hospitalizations in well-selected candidates (COAPT criteria).',
        closureScenario: 'TEER successfully reduced MR from severe to mild. Diuretic requirement dropped by half over 1 month.',
        nextStepsQuiz: {
          question: 'In the TEER procedure, what anatomical structure do cardiologists puncture to access the left atrium from the right atrium?',
          options: [
            { label: 'The Interventricular Septum', isCorrect: false },
            { label: 'The Interatrial Septum (Fossa Ovalis)', isCorrect: true, explanation: 'A transseptal puncture through the fossa ovalis provides direct, straight-line access to the mitral valve.' },
            { label: 'The Coronary Sinus', isCorrect: false },
            { label: 'The Aortic Root', isCorrect: false }
          ]
        }
      }
    ]
  }
];
