import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_1B: AcademiaPathway[] = [
  {
    id: 'batch1-ep-1', cluster: 'EP', title: 'Electrophysiology Insights', source: 'HRS/EHRA Guidelines',
    pathways: [
      {
        title: 'Wide Complex Tachycardia Assessment',
        microScenario: 'An old man with a history of MI returns complaining of palpitations. EKG reveals a bizarre wide complex rhythm at 150 bpm.',
        trigger: 'Wide complex tachycardia in a patient with a structural heart history.',
        decision: 'Treat empirically as Ventricular Tachycardia (VT).',
        pitfall: 'Administering AV-nodal blocking agents like diltiazem under the assumption it is "SVT with aberrancy", provoking fatal hemodynamic collapse.',
        rationale: 'Over 80% of wide complex tachycardias in adults with prior ischemic history are VT. Suppressing the AV node while a diseased ventricle struggles can trigger VF arrest.',
        closureScenario: 'The rhythm was diagnosed as VT. Evaluated for VT ablation and eventually given an ICD.',
        nextStepsQuiz: {
          question: 'Which of the following ECG criteria strongly supports the diagnosis of VT over SVT with aberrancy?',
          options: [
            { label: 'AV Dissociation', isCorrect: true, explanation: 'Seeing independent P waves marching through the wide QRS complexes proves the ventricles are firing independently of the atria.' },
            { label: 'A narrow QRS complex in V1', isCorrect: false },
            { label: 'Heart rate over 200 bpm', isCorrect: false },
            { label: 'Irregularly irregular rhythm', isCorrect: false }
          ]
        }
      },
      {
        title: 'New Onset Atrial Fibrillation in Hospital',
        microScenario: 'An 80-year-old admitted for pneumonia develops a sudden drop in BP (90/60) and HR spikes to 160. EKG shows Atrial Fibrillation. Patient feels faint.',
        trigger: 'Hemodynamically unstable new-onset atrial fibrillation.',
        decision: 'Immediate synchronized electrical cardioversion.',
        pitfall: 'Delaying to try an Amiodarone or Diltiazem drip in an actively crashing patient.',
        rationale: 'When a tachyarrhythmia causes frank hemodynamic instability (hypotension, altered mental status, active ischemia), electrical cardioversion is the immediate treatment of choice.',
        closureScenario: 'Cardioverted at 200J to normal sinus rhythm. BP rapidly stabilized to 120/80.',
        nextStepsQuiz: {
          question: 'Following cardioversion, what is the most critical long-term medication decision that must be made regardless of whether they stay in sinus rhythm?',
          options: [
            { label: 'Antiarrhythmic drugs', isCorrect: false },
            { label: 'Oral Anticoagulation (DOAC/Warfarin) based on CHA2DS2-VASc score', isCorrect: true, explanation: 'The risk of stroke remains dictated by their clinical comorbidities (score) because asymptomatic AF can frequently recur.' },
            { label: 'Daily Metoprolol', isCorrect: false },
            { label: 'Aspirin', isCorrect: false }
          ]
        }
      },
      {
        title: 'Wolf-Parkinson-White (WPW) and Atrial Fibrillation',
        microScenario: 'A 20-year-old arrives via EMS with palpitations. EKG shows a bizarre, irregularly irregular, wide complex rhythm at 220 bpm.',
        trigger: 'Pre-excited Atrial Fibrillation (Fast, Irregular, Wide).',
        decision: 'Procainamide or Amiodarone chemically, or prompt electrical cardioversion. Avoid AV nodal blockers.',
        pitfall: 'Administering Adenosine, Beta-blockers, or Calcium Channel Blockers. Blocking the AV node diverts all atrial impulses (300+ bpm) down the accessory pathway directly into the ventricle.',
        rationale: 'WPW accessory pathways have ultra-short refractory periods. AV blocking agents can easily precipitate 1:1 conduction of AF leading directly to Ventricular Fibrillation.',
        closureScenario: 'Cardioversion restored safely into normal sinus rhythm showing the classic delta wave. Scheduled for accessory pathway ablation.',
        nextStepsQuiz: {
          question: 'On a resting 12-lead ECG of a patient with WPW, what characterizes the classic triad?',
          options: [
            { label: 'Prolonged PR interval, narrow QRS, and peaked T waves', isCorrect: false },
            { label: 'Short PR interval, slurred upstroke of QRS (Delta wave), and widened QRS', isCorrect: true, explanation: 'The short PR signifies premature ventricular activation bypassing the AV node via the accessory pathway, creating the delta wave.' },
            { label: 'Normal PR interval, right bundle branch block, and ST elevation in V1', isCorrect: false },
            { label: 'Variable PR interval with dropped beats', isCorrect: false }
          ]
        }
      },
      {
        title: 'Brugada Syndrome',
        microScenario: '30-year-old male revived from sudden cardiac arrest during sleep. EKG reveals coved ST segment elevations in V1-V2.',
        trigger: 'Resuscitated sudden death or syncope in the setting of a Type 1 Brugada EKG pattern.',
        decision: 'Implant an ICD and initiate strict fever avoidance/management.',
        pitfall: 'Prescribing Beta-blockers which do not prevent ventricular arrhythmias in Brugada and might exacerbate the pro-arrhythmic bradycardia.',
        rationale: 'Brugada is an inherited sodium channelopathy with massive risk for fatal polymorphic VT/VF during rest or febrile states. ICD is the only definitive protection.',
        closureScenario: 'ICD implanted successfully. Family screening initiated via Ajmaline challenge.',
        nextStepsQuiz: {
          question: 'What physiological state often triggers lethal arrhythmias in Brugada patients?',
          options: [
            { label: 'Heavy aerobic exercise (Running)', isCorrect: false },
            { label: 'High Fever or intense vagal tone (e.g. Sleeping)', isCorrect: true, explanation: 'Fever alters the sodium channel kinetics dramatically in these patients. VF classically occurs during sleep due to high vagal tone.' },
            { label: 'Emotional stress', isCorrect: false },
            { label: 'Sudden loud noises', isCorrect: false }
          ]
        }
      },
      {
        title: 'Long QT Syndrome (LQTS)',
        microScenario: 'A teenager faints out of nowhere after a loud alarm clock rings. ECG reveals a QTc of 520ms.',
        trigger: 'Syncope provoked by auditory stimuli or emotional stress in a patient with prolonged QTc.',
        decision: 'Diagnosis of LQTS Type 2 (auditory trigger). Initiate strict non-selective beta-blockade (Nadolol/Propranolol) and consider ICD.',
        pitfall: 'Administering QT-prolonging medications (e.g., Zofran, Macrolides) in the hospital casually.',
        rationale: 'Sympathetic surges trigger fatal Torsades de Pointes. Non-selective beta-blockade blunts the sudden catecholaminergic spikes acting on the heart.',
        closureScenario: 'Nadolol initiated. Patient instructed to strictly remove alarms and QT-prolonging agents.',
        nextStepsQuiz: {
          question: 'What specific type of polymorphic ventricular tachycardia is characteristic of Long QT Syndrome?',
          options: [
            { label: 'Monomorphic VT', isCorrect: false },
            { label: 'Torsades de Pointes (Twisting of the Points)', isCorrect: true, explanation: 'TdP is a specific polymorphic VT characterized by a continuous twisting of the QRS axis around the baseline, directly resulting from prolonged repolarization.' },
            { label: 'Ventricular Flutter', isCorrect: false },
            { label: 'Atrial Tachycardia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Atrial Flutter Ablation',
        microScenario: '65-year-old with "sawtooth" waves at 300 bpm in leads II, III, aVF, and 2:1 AV block resulting in a ventricular rate of 150.',
        trigger: 'Typical, symptomatic Right Atrial Flutter (counter-clockwise).',
        decision: 'Refer for early radiofrequency catheter ablation of the Cavotricuspid Isthmus (CTI).',
        pitfall: 'Relying indefinitely on antiarrhythmic drugs. Typical flutter is notoriously resistant to chemical rhythm control but exceptionally easy to cure mechanically.',
        rationale: 'CTI ablation carries an >95% permanent cure rate for typical right atrial flutter by destroying the critical anatomical chokepoint of the macro-reentrant circuit.',
        closureScenario: 'CTI ablation performed successfully. Patient maintained in lifelong sinus rhythm.',
        nextStepsQuiz: {
          question: 'Where is the Cavotricuspid Isthmus (CTI) located?',
          options: [
            { label: 'Between the pulmonary veins and the left atrial appendage', isCorrect: false },
            { label: 'Between the Inferior Vena Cava (IVC) and the Tricuspid Valve annulus in the right atrium', isCorrect: true, explanation: 'This narrow strip of tissue is the obligatory pathway for typical counter-clockwise right atrial flutter.' },
            { label: 'Between the Superior Vena Cava and the Right Atrial appendage', isCorrect: false },
            { label: 'In the Bundle of His', isCorrect: false }
          ]
        }
      },
      {
        title: 'Third-Degree AV Block',
        microScenario: '75-year-old presents with profound fatigue. HR is 35 bpm. ECG shows P waves marching at 80 bpm with zero relation to wide QRS complexes marching at 35 bpm.',
        trigger: 'Complete absence of AV conduction with an independent ventricular escape rhythm.',
        decision: 'Insert a permanent dual-chamber pacemaker (PPM). Ensure no reversible causes (Lyme disease, massive ischemia, drug toxicity).',
        pitfall: 'Assuming the patient is doing fine because they are "stable" at the moment. Complete block carries severe risks of sudden asystolitic death.',
        rationale: 'The AV node is permanently fibrotic. The ventricular escape pacemaker is unreliable and prone to sudden failure.',
        closureScenario: 'Dual-chamber pacemaker implanted. Energy levels fully restored; no syncope.',
        nextStepsQuiz: {
          question: 'If this heart block had occurred in a 25-year-old who lived in the woods of the Northeast USA and recently had a rash, what is the immediate treatment?',
          options: [
            { label: 'Immediate permanent pacemaker', isCorrect: false },
            { label: 'IV Ceftriaxone for Lyme Carditis', isCorrect: true, explanation: 'Lyme carditis often presents with high-grade AV block that is completely reversible with antibiotics. A temporary wire may be needed, but a permanent one is avoided if possible.' },
            { label: 'High dose Aspirin', isCorrect: false },
            { label: 'Amiodarone', isCorrect: false }
          ]
        }
      },
      {
        title: 'Symptomatic Premature Ventricular Contractions (PVCs)',
        microScenario: '40-year-old female presents with frequent debilitating "skipped beats". Holter shows highly symptomatic PVC burden of 25,000/day. LVEF dropped from 55% to 45%.',
        trigger: 'High PVC burden (>10-15%) leading to PVC-induced cardiomyopathy.',
        decision: 'Perform catheter ablation or initiate antiarrhythmic therapy (Flecainide if structurally normal besides the PVC drop, or Amiodarone).',
        pitfall: 'Telling her to just "drink less coffee" while the PVCs slowly destroy ventricular function.',
        rationale: 'Frequent and uncoordinated premature beats can induce a reversible dilated cardiomyopathy. Ablating the focus completely cures the dysfunction.',
        closureScenario: 'PVC focus (RVOT) successfully ablated. Ejection fraction fully recovered to 60% within 3 months.',
        nextStepsQuiz: {
          question: 'What is the most common anatomical site of origin for idiopathic PVCs?',
          options: [
            { label: 'Left ventricular apex', isCorrect: false },
            { label: 'Right Ventricular Outflow Tract (RVOT)', isCorrect: true, explanation: 'RVOT PVCs characteristically have a Left Bundle Branch Block morphology and an inferior axis (tall R waves in II, III, aVF) on ECG.' },
            { label: 'Coronary sinus', isCorrect: false },
            { label: 'Aortic root', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiac Arrest in V-Fib',
        microScenario: 'Patient watched collapsing in a mall. Bystander AED applies a shock for Ventricular Fibrillation.',
        trigger: 'Out-of-hospital cardiac arrest due to VF.',
        decision: 'Ensure high quality CPR, early defibrillation, give Epinephrine q3-5 mins, and consider Amiodarone/Lidocaine for refractory VF.',
        pitfall: 'Interrupting CPR for excessive periods to check rhythms or secure airways. Uninterrupted chest compressions govern brain survival.',
        rationale: 'VF implies massive electrical chaos. Only electricity resets the myocardium; medications like Amiodarone merely increase the chance the next shock succeeds.',
        closureScenario: 'ROSC achieved. Patient taken for emergent cath (LAD fixed) and targeted temperature management.',
        nextStepsQuiz: {
          question: 'What is the absolute most critical determinant of neurological survival in an out-of-hospital cardiac arrest?',
          options: [
            { label: 'Time to intubation', isCorrect: false },
            { label: 'Time to early high-quality CPR and early defibrillation', isCorrect: true, explanation: 'Every minute defibrillation is delayed in VF decreases survival drastically. CPR maintains vital brain/myocardial perfusion in the interim.' },
            { label: 'Dose of Epinephrine given', isCorrect: false },
            { label: 'Type of antiarrhythmic used', isCorrect: false }
          ]
        }
      },
      {
        title: 'AVNRT (AV Nodal Reentrant Tachycardia)',
        microScenario: '25-year-old female feels sudden rapid heartbeat "in her neck". HR is 180. EKG shows a narrow complex tachycardia without visible P waves.',
        trigger: 'Sudden onset, narrow complex tachycardia, often with neck pounding (cannon a-waves from simultaneous AV contraction).',
        decision: 'Perform vagal maneuvers (modified Valsalva), then administer rapid push IV Adenosine.',
        pitfall: 'Using Adenosine initially but pushing it over 10 seconds. Adenosine has a half-life of <10 seconds and must be slammed followed by a fast flush.',
        rationale: 'AVNRT uses a dual-pathway circuit inside the AV node. Adenosine transiently paralyzes the AV node, terminating the re-entrant loop.',
        closureScenario: 'IV Adenosine rapidly terminated the tachycardia, exposing normal sinus rhythm.',
        nextStepsQuiz: {
          question: 'If the patient has frequent, intractable episodes affecting her quality of life, what is the definitive curative treatment?',
          options: [
            { label: 'Lifelong Amiodarone', isCorrect: false },
            { label: 'Catheter ablation of the "slow pathway" of the AV node', isCorrect: true, explanation: 'Ablating the slow pathway structurally dismantles the re-entrant circuit with a >95% success rate and minimal risk.' },
            { label: 'Insert a pacemaker', isCorrect: false },
            { label: 'Heart transplant', isCorrect: false }
          ]
        }
      }
    ]
  },
  {
    id: 'batch1-valve-1', cluster: 'VALVE', title: 'Valvular Medicine', source: 'ACC/AHA Valvular Guidelines',
    pathways: [
      {
        title: 'Severe Symptomatic Aortic Stenosis',
        microScenario: '82-year-old with exertional syncope. Echo shows an Aortic Valve Area of 0.7 cm2, peak velocity 4.5 m/s, mean gradient 50 mmHg.',
        trigger: 'Onset of symptoms (Syncope, Angina, Heart Failure) in severe calcific aortic stenosis.',
        decision: 'Refer immediately for TAVR (Transcatheter Aortic Valve Replacement) or SAVR (Surgical AVR).',
        pitfall: 'Ignoring symptoms as "normal aging" or pursuing a purely medical strategy. Symptomatic AS is fatal within 2-3 years without valve replacement.',
        rationale: 'There are absolutely no medicines that fix a calcified, mechanically fused valve. Removal of the obstruction is mandatory.',
        closureScenario: 'TAVR successfully performed via the femoral artery. The patient was discharged two days later with full resolution of symptoms.',
        nextStepsQuiz: {
          question: 'Which of the three classic symptoms of Aortic Stenosis (Angina, Syncope, Heart Failure) carries the worst prognosis if left untreated?',
          options: [
            { label: 'Angina', isCorrect: false },
            { label: 'Syncope', isCorrect: false },
            { label: 'Heart Failure (Dyspnea)', isCorrect: true, explanation: 'The onset of heart failure in severe AS predicts mortality of approximately 50% within 1-2 years without surgery.' },
            { label: 'All have excellent prognosis', isCorrect: false }
          ]
        }
      },
      {
        title: 'Primary (Degenerative) Mitral Regurgitation',
        microScenario: '50-year-old with flail P2 leaflet from myxomatous disease. Asymptomatic, but LV end-systolic dimension (LVESD) has grown to 42mm and EF is 58%.',
        trigger: 'Severe primary MR with early signs of LV geometric decompensation (LVESD ≥ 40mm or EF ≤ 60%).',
        decision: 'Refer for early Surgical Mitral Valve Repair.',
        pitfall: 'Waiting until the EF drops below 50%. The LV heavily relies on the "pop-off" valve into the LA; an EF of 50% in severe MR is actually abysmal myocardial function.',
        rationale: 'Operating before the left ventricle permanently dilates and fails preserves normal life expectancy.',
        closureScenario: 'Surgical repair completed successfully natively without chordal replacement. LV size normalized over 6 months.',
        nextStepsQuiz: {
          question: 'What is the distinct difference in treatment goals between Primary MR (problem with the leaflets/chords) and Secondary MR (problem with the ventricle stretching)?',
          options: [
            { label: 'Primary MR often requires surgery/repair; Secondary MR is primarily treated aggressively with Heart Failure medications (GDMT).', isCorrect: true, explanation: 'In Secondary (Functional) MR, the valve itself is innocent. Treating the sick ventricle that is pulling the valve apart is the primary therapy.' },
            { label: 'Both are treated only surgically.', isCorrect: false },
            { label: 'There is no difference.', isCorrect: false },
            { label: 'Secondary MR requires immediate valve replacement.', isCorrect: false }
          ]
        }
      },
      {
        title: 'Acute Aortic Regurgitation',
        microScenario: '35-year-old with endocarditis. Suddenly develops severe dyspnea, flash pulmonary edema, and cardiogenic shock. Heart rate is 130, no widened pulse pressure.',
        trigger: 'Sudden destruction of the aortic valve preventing LV adaptation.',
        decision: 'Emergent surgical aortic valve replacement. Support medically with IV vasodilators (Nitroprusside) and inotropes while prepping.',
        pitfall: 'Waiting for an intra-aortic balloon pump. Using an IABP in severe AR inflates the balloon during diastole, blowing massive amounts of blood backward into the dying ventricle.',
        rationale: 'The LV cannot handle massive sudden volume loading. Vasodilators lower afterload allowing forward flow, but surgery is the only cure. IABP is absolutely contraindicated.',
        closureScenario: 'Rushed to OR, destroyed valve resected, replaced with bioprosthetic. Patient stabilized post-procedure.',
        nextStepsQuiz: {
          question: 'Why doesn\'t acute aortic regurgitation present with the classic "widened pulse pressure" (e.g. bounding pulses) seen in CHRONIC aortic regurgitation?',
          options: [
            { label: 'Because the heart rate is too fast', isCorrect: false },
            { label: 'Because the stiff, unaccommodating LV causes end-diastolic pressures to rise so rapidly, equating aorta and LV pressure early in diastole.', isCorrect: true, explanation: 'The acute ventricle hasn\'t had months/years to dilate and adapt, so it cannot hold the immense volume.' },
            { label: 'Because the patient is too young', isCorrect: false },
            { label: 'Aortic regurgitation never causes widened pulse pressure', isCorrect: false }
          ]
        }
      },
      {
        title: 'Rheumatic Mitral Stenosis',
        microScenario: '45-year-old immigrant from Southeast Asia with progressively worsening dyspnea, hemoptysis, and an opening snap followed by a diastolic rumble.',
        trigger: 'Severe symptomatic mitral stenosis of rheumatic origin (valve area < 1.5 cm2).',
        decision: 'Perform Percutaneous Mitral Balloon Commissurotomy (PMBC) if the valve anatomy is favorable (Wilkins score < 8) and no LA thrombus is present.',
        pitfall: 'Assuming surgical replacement is required immediately. PMBC crack opens the fused commissures effectively.',
        rationale: 'Rheumatic MS uniquely fuses the edges (commissures) of the valve. Ballooning tears them open, providing years of relief.',
        closureScenario: 'PMBC performed, increasing effective valve area from 0.8 cm2 to 2.1 cm2. PA pressures dropped from 60 to 30.',
        nextStepsQuiz: {
          question: 'What critical test must be performed immediately prior to any percutaneous therapy for Mitral Stenosis?',
          options: [
            { label: 'Cardiac MRI', isCorrect: false },
            { label: 'Transesophageal Echo (TEE) to rule out an invisible Left Atrial Appendage Thrombus', isCorrect: true, explanation: 'The sluggish flow from severe MS commonly creates enormous clots. Pushing a balloon catheter through a clot would cause massive stroke.' },
            { label: 'Coronary Angiogram', isCorrect: false },
            { label: 'Right Heart Cath', isCorrect: false }
          ]
        }
      },
      {
        title: 'Asymptomatic Severe Bicuspid Aortic Valve',
        microScenario: '28-year-old weightlifter incidentially found to have a bicuspid aortic valve. Valve function is normal. The ascending aorta measures 52 mm.',
        trigger: 'Presence of an aneurysm (Ascending Aorta > 50 mm) in a patient with a Bicuspid Aortic Valve (BAV).',
        decision: 'Advise strict avoidance of heavy isometric weightlifting and schedule prophylactic surgical aortic root repair.',
        pitfall: 'Only fixing the valve. BAV is an aortopathy; the walls of the aorta are intrinsically weak regardless of the valve stenosis/regurgitation.',
        rationale: 'When the BAV aorta expands beyond 50-55mm, the catastrophic risk of spontaneous Type A Dissection dramatically increases.',
        closureScenario: 'Underwent valve-sparing aortic root replacement (David procedure) restoring aortic wall integrity.',
        nextStepsQuiz: {
          question: 'At what precise ascending aortic diameter threshold do guidelines strongly mandate surgical replacement for a Bicuspid Aortic Valve patient with NO other risk factors?',
          options: [
            { label: '40 mm', isCorrect: false },
            { label: '55 mm', isCorrect: true, explanation: 'While >50mm can be an indication if risk factors (family history, rapid growth) exist, 55mm is an absolute surgical trigger for all BAV patients.' },
            { label: '65 mm', isCorrect: false },
            { label: 'Only when dissection occurs', isCorrect: false }
          ]
        }
      },
      {
        title: 'Tricuspid Endocarditis in IV Drug Use',
        microScenario: '30-year-old IV drug user presents with fever, multiple cavitating lung nodules, and a loud pansystolic murmur.',
        trigger: 'Right-sided (Tricuspid) infective endocarditis with septic pulmonary emboli.',
        decision: 'Draw blood cultures (expecting Staph Aureus) and start prolonged high-dose IV antibiotics (e.g. Vancomycin).',
        pitfall: 'Rushing to surgery prematurely. Right-sided endocarditis often responds remarkably well to medical therapy and recurrent IVDU can destroy a new prosthetic valve.',
        rationale: 'The right side of the heart is low pressure. Even if the valve is destroyed (severe TR), right heart failure is gradual, giving antibiotics time to sterilize the vegetation.',
        closureScenario: 'Blood cultures grew MRSA. Completed 6 weeks of IV Daptomycin; vegetations cleared, valve remained moderately regurgitant but clinically tolerated.',
        nextStepsQuiz: {
          question: 'In contrast to right-sided endocarditis, what finding in LEFT-sided endocarditis (Aortic/Mitral) is an absolute, urgent indication for SURGERY?',
          options: [
            { label: 'Slight fever after 1 day of antibiotics', isCorrect: false },
            { label: 'Development of heart block on ECG', isCorrect: true, explanation: 'Heart block implies the infection has burrowed through the valve annulus into the central cardiac conduction system, forming an aortic root abscess.' },
            { label: 'A soft murmur', isCorrect: false },
            { label: 'Fatigue', isCorrect: false }
          ]
        }
      },
      {
        title: 'Prosthetic Valve Thrombosis',
        microScenario: '60-year-old with a mechanical mitral valve ran out of Warfarin two weeks ago. Presents with acute pulmonary edema and muted metallic clicks.',
        trigger: 'Acute hemodynamic collapse with a muffled mechanical valve and subtherapeutic INR.',
        decision: 'Immediate echocardiography followed by systemic thrombolysis or emergent redo surgery.',
        pitfall: 'Waiting multiple days on IV Heparin "expectant management" for a stuck, massively thrombosed mechanical valve in cardiogenic shock.',
        rationale: 'Mechanical valves that freeze due to clot kill the patient in hours without rapid fibrinolysis to dissolve the jam, or mechanical removal.',
        closureScenario: 'Given TPA directly. Transvalvular gradients normalized immediately, clicks returned crisp and clear.',
        nextStepsQuiz: {
          question: 'What is the only type of oral anticoagulant universally approved and mandated for mechanical heart valves?',
          options: [
            { label: 'Apixaban', isCorrect: false },
            { label: 'Rivaroxaban', isCorrect: false },
            { label: 'Warfarin (Vitamin K Antagonist)', isCorrect: true, explanation: 'DOACs were famously tested against Warfarin in mechanical valves and resulted in excess deaths and clot formation. Warfarin remains the absolute standard.' },
            { label: 'Aspirin', isCorrect: false }
          ]
        }
      },
      {
        title: 'Carcinoid Heart Disease',
        microScenario: 'Patient with metastatic neuroendocrine tumors of the liver complains of severe ascites and leg edema. Echo shows a frozen, retracted tricuspid valve globally open.',
        trigger: 'Right-sided valve destruction (Tricuspid/Pulmonic) in the setting of hepatic metastatic carcinoid tumor.',
        decision: 'Perform tricuspid valve replacement to palliate severe right heart failure.',
        pitfall: 'Prescribing more diuretics infinitely. Carcinoid plaques physically shrink and tether the leaflets tight; the valve must be removed.',
        rationale: 'Vasoactive serotonin from liver mets bathes the right heart only (lungs filter it), creating a toxic fibrotic plaster strictly on the tricuspid and pulmonic valves.',
        closureScenario: 'Bio-prosthetic tricuspid valve implanted. Right-sided mechanics improved rapidly relieving hepatomegaly and ascites.',
        nextStepsQuiz: {
          question: 'Why does Carcinoid heart disease almost entirely spare the left-sided valves (Mitral/Aortic)?',
          options: [
            { label: 'The left side is higher pressure, washing it away', isCorrect: false },
            { label: 'The massive network of pulmonary capillaries completely metabolizes and clears the serotonin before it reaches the left atrium', isCorrect: true, explanation: 'Unless there is a PFO (right-to-left shunt) bypassing the lungs, the left heart is protected from the toxic serotonin peptides.' },
            { label: 'The right side is weaker', isCorrect: false },
            { label: 'Serotonin inherently prefers tricuspid cells', isCorrect: false }
          ]
        }
      },
      {
        title: 'Radiation-Induced Valvular Disease',
        microScenario: 'A 55yo woman who had mantle-field radiation for Hodgkin\'s Lymphoma 20 years ago now has severe, heavily calcified Aortic Stenosis and Mitral Stenosis.',
        trigger: 'Multi-valve severe calcification appearing 10-20 years after high-dose chest radiation.',
        decision: 'Evaluate comprehensively for TAVR or specialized surgical approaches.',
        pitfall: 'Assuming standard redo open-heart surgery is straightforward. The mediastinum is usually a "hostile," completely scarred, fibrotic mass.',
        rationale: 'Radiation creates intense tissue fibrosis and calcification not just in the valves, but in the ascending aorta (porcelain aorta), prohibiting standard clamping.',
        closureScenario: 'Given the hostile chest and porcelain aorta, she was treated with transcatheter TAVR and mitral procedures avoiding sternotomy.',
        nextStepsQuiz: {
          question: 'What other major cardiac structures are frequently entirely fibrosed/destroyed years following mantle radiation?',
          options: [
            { label: 'Only the valves', isCorrect: false },
            { label: 'The pericardium and the coronary ostia', isCorrect: true, explanation: 'Radiation causes severe constrictive pericarditis and aggressive, unique ostial coronary artery stenosis immediately where the arteries branch from the aorta.' },
            { label: 'The inferior vena cava', isCorrect: false },
            { label: 'The atrial septum', isCorrect: false }
          ]
        }
      },
      {
        title: 'Transcatheter vs Surgical Valve Choice',
        microScenario: 'A frail 88-year-old with severe AS and a hostile chest (previous CABG).',
        trigger: 'Severe symptomatic AS in a high-risk or prohibitive-risk surgical candidate.',
        decision: 'TAVR is the overwhelming treatment of choice.',
        pitfall: 'Sending frail, elderly patients to bypass surgery because TAVR is "newer".',
        rationale: 'TAVR has proven superiority or non-inferiority across almost all surgical risk spectrums for AS, drastically reducing hospital stay and brutal recovery.',
        closureScenario: 'TAVR placed successfully in 45 minutes; patient home on day 1.',
        nextStepsQuiz: {
          question: 'In a completely healthy 40-year-old patient with severe AS, which valve type provides the greatest longevity (often 20-30 years)?',
          options: [
            { label: 'Bioprosthetic (Cow/Pig) TAVR', isCorrect: false },
            { label: 'Mechanical Aortic Valve', isCorrect: true, explanation: 'In very young patients who can tolerate Warfarin, mechanical valves offer near-lifelong durability, whereas bioprosthetics rapidly degrade over 10-15 years.' },
            { label: 'Bioprosthetic Surgical Valve', isCorrect: false },
            { label: 'Valve repair without replacement', isCorrect: false }
          ]
        }
      }
    ]
  }
];
