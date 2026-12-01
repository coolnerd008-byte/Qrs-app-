import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_FUND_IMAGE: AcademiaPathway[] = [
  {
    id: 'fund-cases-1',
    cluster: 'GEN_FUND',
    title: 'General Fundamentals & Hemodynamics',
    source: 'Braunwald\'s Heart Disease & Clinical Examination',
    pathways: [
      {
        title: 'The Cannon A Wave',
        microScenario: '65-year-old collapses. On exam, HR is 40. Inspection of the neck shows intermittent, massive rapid pulsations in the jugular vein.',
        trigger: 'Intermittent cannon A waves visible in the JVP.',
        decision: 'Suspect complete heart block (AV dissociation) and obtain a 12-lead ECG immediately.',
        pitfall: 'Confusing cannon A waves with the regular prominent v-waves of tricuspid regurgitation.',
        rationale: 'Cannon A waves occur when the right atrium contracts against a closed tricuspid valve during AV dissociation.',
        closureScenario: 'ECG confirmed 3rd-degree AV block. Transcutaneous pacing initiated until PPM placed.',
        nextStepsQuiz: {
          question: 'In addition to complete heart block, which of these arrhythmias can frequently produce steady, regular cannon A waves?',
          options: [
            { label: 'Ventricular Tachycardia (with 1:1 retrograde conduction)', isCorrect: false },
            { label: 'Junctional Rhythm (with simultaneous atrial and ventricular contraction)', isCorrect: true, explanation: 'In a junctional rhythm, the atria and ventricles often depolarize simultaneously, causing the RA to consistently contract against a closed tricuspid valve.' },
            { label: 'Atrial Fibrillation', isCorrect: false },
            { label: 'Sinus Tachycardia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Pulsus Paradoxus',
        microScenario: '45-year-old with shortness of breath. SBP is 110 on expiration but drops to 90 during inspiration.',
        trigger: 'Drop in systolic BP > 10 mmHg during normal inspiration (Pulsus Paradoxus).',
        decision: 'Perform emergent echocardiography to rule out cardiac tamponade.',
        pitfall: 'Attributing the BP drop exclusively to asthma/COPD without ruling out a pericardial effusion.',
        rationale: 'Increased right heart filling during inspiration bows the interventricular septum to the left in a constrained pericardial space, dropping left stroke volume.',
        closureScenario: 'Echo confirmed large effusion with RV diastolic collapse. Pericardiocentesis relieved the tamponade.',
        nextStepsQuiz: {
          question: 'If an echocardiogram is negative for tamponade, what is the most likely pulmonary cause for a massive pulsus paradoxus?',
          options: [
            { label: 'Severe asthma exacerbation or tension pneumothorax', isCorrect: true, explanation: 'Extreme negative intrathoracic swings in asthma or positive pressure in tension PTX dramatically alter venous return and ventricular interdependence.' },
            { label: 'Mild COPD', isCorrect: false },
            { label: 'Pulmonary fibrosis', isCorrect: false },
            { label: 'Primary pulmonary hypertension', isCorrect: false }
          ]
        }
      },
      {
        title: 'The S3 Gallop',
        microScenario: '70-year-old with edema. Auscultation reveals a low-pitched sound just after S2 at the apex (Ken-tuck-y rhythm).',
        trigger: 'Presence of an S3 gallop in an adult > 40 years old.',
        decision: 'Assess for decompensated heart failure and begin diuresis if volume overloaded.',
        pitfall: 'Mistaking an S3 for a split S2. A split S2 is high-pitched and heard best at the base; S3 is low-pitched at the apex with the bell.',
        rationale: 'An S3 is caused by the sudden deceleration of blood into a dilated, non-compliant or overfilled left ventricle (rapid filling phase).',
        closureScenario: 'Diuresis with IV furosemide cleared the pulmonary congestion and the S3 became much softer.',
        nextStepsQuiz: {
          question: 'Are S3 gallops always pathological?',
          options: [
            { label: 'Yes, an S3 always indicates heart failure.', isCorrect: false },
            { label: 'No, they are a normal and common finding in healthy children, young adults, and pregnant women.', isCorrect: true, explanation: 'A physiological S3 is completely normal in states of high flow and healthy, compliant young ventricles.' },
            { label: 'No, they are a sign of athletic bradycardia.', isCorrect: false },
            { label: 'Yes, they are Pathognomonic for mitral regurgitation.', isCorrect: false }
          ]
        }
      },
      {
        title: 'The S4 Gallop',
        microScenario: '60-year-old with severe hypertension. Auscultation at the apex reveals a low-pitched sound just before S1 (Ten-nes-see).',
        trigger: 'Presence of an S4 gallop.',
        decision: 'Manage the underlying cause of ventricular stiffening (hypertension, ischemia, AS, HCM).',
        pitfall: 'Diagnosing an S4 in a patient with atrial fibrillation.',
        rationale: 'An S4 is generated by active atrial contraction forcing blood into a stiff ventricle. It is physically impossible in atrial fibrillation.',
        closureScenario: 'Aggressive blood pressure control instituted. S4 remained present but BP normalized.',
        nextStepsQuiz: {
          question: 'Which of the following conditions is theoretically IMPOSSIBLE to have an S4 gallop?',
          options: [
            { label: 'Aortic Stenosis', isCorrect: false },
            { label: 'Atrial Fibrillation', isCorrect: true, explanation: 'Atrial fibrillation lacks organized atrial contraction, thus no blood is forcefully ejected at end-diastole to create an S4.' },
            { label: 'Hypertrophic Cardiomyopathy', isCorrect: false },
            { label: 'Acute Myocardial Infarction', isCorrect: false }
          ]
        }
      },
      {
        title: 'Pulsus Parvus et Tardus',
        microScenario: '80-year-old with a syncopal episode. Carotid pulses are weak and delayed relative to the apical impulse.',
        trigger: 'Weak (parvus) and late (tardus) carotid upstroke.',
        decision: 'Perform echocardiogram to evaluate for severe Aortic Stenosis.',
        pitfall: 'Assuming the delay is due to carotid artery disease rather than the central aortic valve obstruction.',
        rationale: 'A fixed tight aortic valve limits the rate and volume of blood ejected, dampening and delaying the systemic pulse wave.',
        closureScenario: 'Echo showed AVA 0.6 cm2. Patient evaluated for TAVR.',
        nextStepsQuiz: {
          question: 'In older patients, severe AS may NOT present with pulsus parvus et tardus due to what confounding factor?',
          options: [
            { label: 'Atrial Fibrillation', isCorrect: false },
            { label: 'Severe atherosclerosis and stiffening of the arteries', isCorrect: true, explanation: 'Vascular stiffness in the elderly causes faster wave propagation, which can mask the "late" feel of the AS pulse.' },
            { label: 'Mitral Regurgitation', isCorrect: false },
            { label: 'Anemia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Kussmaul Sign',
        microScenario: '50-year-old with edema. The JVP paradoxically increases (or fails to fall) during inspiration.',
        trigger: 'Positive Kussmaul sign.',
        decision: 'Assess for constrictive pericarditis, restrictive cardiomyopathy, or severe right heart failure.',
        pitfall: 'Confusing Kussmaul sign (JVP) with Pulsus Paradoxus (arterial BP); they often do NOT occur together in classic tamponade.',
        rationale: 'Inspiration normally drops intrathoracic pressure, pulling blood into the RV. If the RV cannot expand (constriction/severe failure), blood backs up in the veins.',
        closureScenario: 'Cardiac Cath confirmed constrictive physiology. Patient referred for pericardiectomy.',
        nextStepsQuiz: {
          question: 'Does classic Cardiac Tamponade typically present with Kussmaul Sign?',
          options: [
            { label: 'Yes, it is the hallmark of tamponade.', isCorrect: false },
            { label: 'No, the JVP typically falls during inspiration in tamponade.', isCorrect: true, explanation: 'In tamponade, the heart can still accommodate inspired blood by bowing the septum into the LV, allowing JVP to fall.' },
            { label: 'Only if there is coexisting asthma.', isCorrect: false },
            { label: 'Yes, because of increased pericardial pressure.', isCorrect: false }
          ]
        }
      },
      {
        title: 'Square Root Sign (Hemodynamics)',
        microScenario: 'Cardiac cath is performing simultaneous right and left heart pressures. The RV/LV diastolic pressure tracings show an early dip followed by a plateau.',
        trigger: 'Dip-and-plateau (square root sign) in ventricular diastolic pressure tracings.',
        decision: 'This confirms restrictive physiology (Constriction or Restriction). Compare RV/LV pressures during respiration to differentiate them.',
        pitfall: 'Ending the cath without checking for ventricular interdependence (discordance during respiration), which tells constriction apart from restriction.',
        rationale: 'The dip represents rapid early filling, and the sudden plateau occurs as the ventricle hits its fixed volume limit (pericardial shell or stiff muscle).',
        closureScenario: 'Simultaneous pressures showed respiratory discordance, confirming constrictive pericarditis natively.',
        nextStepsQuiz: {
          question: 'How do the LV and RV systolic pressures behave during INSPIRATION in Constrictive Pericarditis (Ventricular Interdependence)?',
          options: [
            { label: 'Both rise simultaneously', isCorrect: false },
            { label: 'RV pressure rises while LV pressure falls (Discordance)', isCorrect: true, explanation: 'Because the total volume of the heart is fixed by the pericardium, more filling of the RV (inspiration) pushes the septum left, decreasing LV filling and pressure.' },
            { label: 'Both fall simultaneously', isCorrect: false },
            { label: 'There is no change', isCorrect: false }
          ]
        }
      },
      {
        title: 'Fick Cardiac Output Principle',
        microScenario: 'Cath lab calculates CO based on oxygen consumption (VO2) and the A-V O2 difference. The mixed venous sat (SvO2) is abnormally low (40%).',
        trigger: 'Low mixed venous oxygen saturation (SvO2 < 60%).',
        decision: 'Identify the cause of inadequate oxygen delivery (low CO, severe anemia, hypoxia) or excessively high oxygen extraction (fever, shivering).',
        pitfall: 'Assuming a low SvO2 is always due to heart failure without checking hemoglobin and systemic oxygen saturation.',
        rationale: 'The tissues extract more oxygen from the blood when flow is slow (low CO) or if oxygen carrying capacity is compromised.',
        closureScenario: 'Low SvO2 was due to a massively reduced Cardiac Index of 1.5 L/min/m2; inotropes were started.',
        nextStepsQuiz: {
          question: 'According to the Fick Equation, if oxygen consumption (VO2) remains constant, what happens to the A-V O2 difference if Cardiac Output DROPS?',
          options: [
            { label: 'It decreases', isCorrect: false },
            { label: 'It increases', isCorrect: true, explanation: 'Slower flow gives tissues more time to extract oxygen, causing venous O2 to drop, thus WIDENING the difference between arterial and venous oxygen.' },
            { label: 'It stays the same', isCorrect: false },
            { label: 'It becomes zero', isCorrect: false }
          ]
        }
      },
      {
        title: 'V-Wave in PCWP Tracing',
        microScenario: 'Swan-Ganz catheter placed. The pulmonary capillary wedge pressure (PCWP) tracing shows a massive "giant v-wave" peaking at 60 mmHg.',
        trigger: 'Giant v-waves on PCWP tracing.',
        decision: 'Diagnose severe acute mitral regurgitation (e.g., from a ruptured papillary muscle or flail leaflet).',
        pitfall: 'Misinterpreting the giant v-wave as the systolic pulmonary artery (PA) pressure tracing due to incomplete wedging.',
        rationale: 'In severe MR, ventricular systole ejects blood backward into the relatively small left atrium, causing a massive pressure spike during atrial filling (the v-wave).',
        closureScenario: 'Confirmed flail mitral leaflet on bedside TEE. Patient prepped for urgent valve surgery.',
        nextStepsQuiz: {
          question: 'If you see a giant V-wave on the RIGHT atrial (RA) tracing rather than the PCWP tracing, what valve is regurgitant?',
          options: [
            { label: 'Aortic Valve', isCorrect: false },
            { label: 'Pulmonary Valve', isCorrect: false },
            { label: 'Tricuspid Valve', isCorrect: true, explanation: 'Severe tricuspid regurgitation blasts blood backward into the right atrium and vena cava during systole, creating a giant v-wave on the RA tracing (and often a pulsatile liver).' },
            { label: 'Mitral Valve', isCorrect: false }
          ]
        }
      },
      {
        title: 'Pulsus Bisferiens',
        microScenario: 'Patient with a known heart murmur. Palpation of the carotid artery reveals two distinct systolic peaks.',
        trigger: 'Double-peaked systolic pulse (Pulsus Bisferiens).',
        decision: 'Evaluate for severe Aortic Regurgitation (often mixed with AS) or Hypertrophic Obstructive Cardiomyopathy (HOCM).',
        pitfall: 'Confusing it with a dicrotic pulse, where the second peak occurs in diastole (after S2), often seen in severe heart failure/shock.',
        rationale: 'In AR, large stroke volumes eject rapidly causing an initial peak, followed by a reflected wave. In HOCM, mid-systolic obstruction causes a dip, creating two peaks.',
        closureScenario: 'Echo confirmed severe aortic regurgitation with a massive stroke volume. Patient scheduled for AVR.',
        nextStepsQuiz: {
          question: 'What happens to the pulse pressure (Systolic minus Diastolic) in isolated severe Aortic Regurgitation?',
          options: [
            { label: 'It becomes extremely narrow (e.g. 110/90)', isCorrect: false },
            { label: 'It becomes extremely wide (e.g. 160/40)', isCorrect: true, explanation: 'The massive stroke volume creates a very high systolic peak, but rapid run-off of blood backward into the LV causes diastole to plummet.' },
            { label: 'It remains completely normal', isCorrect: false },
            { label: 'It equalizes', isCorrect: false }
          ]
        }
      }
    ]
  },
  {
    id: 'image-cases-1',
    cluster: 'IMAGE',
    title: 'Imaging & Echo Mastery',
    source: 'ASE & SCMR Guidelines',
    pathways: [
      {
        title: 'McConnell Sign on Echo',
        microScenario: 'Post-op patient develops acute severe hypoxia. Bedside echo shows a dilated RV, and the RV free wall is akinetic but the apex is contracting vigorously.',
        trigger: 'RV free wall akinesis with sparing of the apex (McConnell Sign).',
        decision: 'Administer systemic anticoagulation and initiate massive pulmonary embolism (PE) workup/treatment.',
        pitfall: 'Delaying treatment waiting for a CT scan when the patient is too unstable to leave the ICU.',
        rationale: 'This classic regional wall motion abnormality is highly specific for acute massive PE due to sudden RV overload mechanics.',
        closureScenario: 'A bedside thrombolytic was given given the extreme instability. Hemodynamics improved within 30 minutes.',
        nextStepsQuiz: {
          question: 'What happens to the interventricular septum during diastole in acute massive RV pressure overload (PE)?',
          options: [
            { label: 'It becomes abnormally thickened', isCorrect: false },
            { label: 'It bows leftward into the LV cavity (D-shaped LV)', isCorrect: true, explanation: 'The extreme RV pressure pushes the septum into the LV throughout the cardiac cycle, particularly diastole, creating a "D" shaped LV on short-axis view.' },
            { label: 'It bows rightward', isCorrect: false },
            { label: 'It disappears', isCorrect: false }
          ]
        }
      },
      {
        title: 'Cardiac MRI in Myocarditis',
        microScenario: '30-year-old with chest pain, elevated troponin, but normal coronaries. CMRI requested.',
        trigger: 'Suspected myocarditis undergoing Cardiac MRI.',
        decision: 'Look for Late Gadolinium Enhancement (LGE) specifically in the mid-wall or epicardial layers.',
        pitfall: 'Assuming subendocardial LGE represents myocarditis. Subendocardial patterns indicate ischemic infarction.',
        rationale: 'Non-ischemic conditions (myocarditis, sarcoid) spare the subendocardium and preferentially scar the outer/mid layers of the myocardium.',
        closureScenario: 'CMRI confirmed epicardial LGE in the lateral wall. Diagnosed securely with viral myocarditis; discharged on supportive therapy.',
        nextStepsQuiz: {
          question: 'Which of the following LGE patterns is CLASSIC for Amyloid Cardiomyopathy?',
          options: [
            { label: 'Patchy mid-wall enhancement', isCorrect: false },
            { label: 'Diffuse, global subendocardial or transmural enhancement', isCorrect: true, explanation: 'Amyloid infiltrates between the cells globally, often starting subendocardially, mimicking massive global infarction.' },
            { label: 'Focal epicardial enhancement in the lateral wall', isCorrect: false },
            { label: 'No enhancement at all', isCorrect: false }
          ]
        }
      },
      {
        title: 'Echocardiographic Tamponade',
        microScenario: 'Patient with a pericardial effusion. BP is 100/70. Does this patient have tamponade?',
        trigger: 'Large pericardial effusion present on echo.',
        decision: 'Examine for Right Atrial (RA) systolic collapse and Right Ventricular (RV) diastolic collapse.',
        pitfall: 'Ordering pericardiocentesis just because the effusion is "large" >2cm without seeing chamber collapse or hemodynamic compromise.',
        rationale: 'Tamponade is a physiological continuum. RA collapse is highly sensitive (early); RV diastolic collapse is highly specific (late and severe).',
        closureScenario: 'No RV/RA collapse observed. IVC was small and respiratory variant. Patient monitored safely natively.',
        nextStepsQuiz: {
          question: 'Which echocardiographic sign of tamponade correlates most closely with clinical Pulsus Paradoxus?',
          options: [
            { label: 'RA collapse', isCorrect: false },
            { label: 'Massive respiratory variation (>25%) in mitral/tricuspid inflow velocities', isCorrect: true, explanation: 'Because the total cardiac volume is fixed, inspiration dramatically increases tricuspid velocity and dramatically decreases mitral velocity.' },
            { label: 'RV diastolic collapse', isCorrect: false },
            { label: 'A swinging heart', isCorrect: false }
          ]
        }
      },
      {
        title: 'SAM in Hypertrophic Cardiomyopathy',
        microScenario: 'Echo on a young athlete shows Systolic Anterior Motion (SAM) of the mitral valve.',
        trigger: 'The anterior leaflet of the mitral valve gets pulled into the LVOT during systole.',
        decision: 'Assess the peak LVOT gradient. Recommend avoidance of dehydration and vasodilators.',
        pitfall: 'Diagnosing the resulting mitral regurgitation as primary valve disease and advising surgical mitral repair.',
        rationale: 'SAM occurs because high flow velocities in the narrowed LVOT "drag" the valve leaflet forward (Venturi effect). The MR is secondary and often resolves if the LVOT gradient is reduced.',
        closureScenario: 'Patient started on high-dose beta blocker; repeat echo showed abolition of SAM and the secondary MR.',
        nextStepsQuiz: {
          question: 'What direction is the Mitral Regurgitation jet typically directed in classic SAM-induced MR?',
          options: [
            { label: 'Anteriorly, wrapping around the aorta', isCorrect: false },
            { label: 'Posteriorly and laterally', isCorrect: true, explanation: 'Because the anterior leaflet is pulled forward into the LVOT, a gap is left behind, causing blood to shoot backward and posteriorly into the LA.' },
            { label: 'Centrally into the deep LA', isCorrect: false },
            { label: 'Downwards into the pulmonary veins', isCorrect: false }
          ]
        }
      },
      {
        title: 'Apical Sparing Strain in Amyloid',
        microScenario: 'Elderly patient with HFpEF. Global Longitudinal Strain (GLS) on echo shows a "cherry-on-top" pattern.',
        trigger: 'Severely reduced basal/mid ventricular strain with preserved apical strain.',
        decision: 'Proceed directly with a Pyrophosphate (PYP) scan to confirm ATTR amyloidosis or serum free light chains to rule out AL.',
        pitfall: 'Ignoring the stain pattern and managing purely as "idiopathic HFpEF" with diuretics alone.',
        rationale: 'This classic "apical sparing" is highly specific for cardiac amyloidosis, as amyloid preferentially severely restricts the base of the heart.',
        closureScenario: 'PYP scan was positive. Tafamidis therapy was eventually approved.',
        nextStepsQuiz: {
          question: 'If the strain pattern showed a severe decrease specifically in the basal and mid LATERAL and POSTERIOR walls with sparing elsewhere, what is the most likely diagnosis?',
          options: [
            { label: 'Cardiac Amyloidosis', isCorrect: false },
            { label: 'Left Circumflex (LCX) Territory Infarction', isCorrect: true, explanation: 'Strain elegantly localizes regional ischemia/infarct to specific coronary artery territories.' },
            { label: 'Hypertrophic Cardiomyopathy', isCorrect: false },
            { label: 'Aortic Stenosis', isCorrect: false }
          ]
        }
      },
      {
        title: 'Vegetation vs Fibroelastoma',
        microScenario: 'Echo shows a 10mm mobile mass on the aortic valve in an asymptomatic patient. No fever, no leukocytosis.',
        trigger: 'Mobile mass on a valve in a completely afebrile, asymptomatic patient.',
        decision: 'Consider Papillary Fibroelastoma. Schedule transesophageal echo (TEE) and possible surgical excision to prevent stroke.',
        pitfall: 'Administering 6 weeks of empiric IV antibiotics for "culture-negative endocarditis" without checking for indolent primary cardiac tumors.',
        rationale: 'Papillary fibroelastomas are the most common benign valve tumors, but they carry a high risk of systemic embolization.',
        closureScenario: 'Surgical excision performed. Pathology confirmed benign papillary fibroelastoma.',
        nextStepsQuiz: {
          question: 'Which of the following locations is classic for a Myxoma?',
          options: [
            { label: 'Left atrium, attached to the interatrial septum', isCorrect: true, explanation: 'Myxomas predominantly occur in the LA, often dangling from the fossa ovalis into the mitral valve.' },
            { label: 'Aortic valve leaflets', isCorrect: false },
            { label: 'Right ventricular apex', isCorrect: false },
            { label: 'Coronary sinus', isCorrect: false }
          ]
        }
      },
      {
        title: 'Assessing For PFO',
        microScenario: 'Young stroke patient undergoing TEE with a bubble study. Bubbles cross from the RA to the LA within 3 cardiac cycles.',
        trigger: 'Microbubbles seen in the left atrium within 3 beats of right atrial opacification.',
        decision: 'Diagnose an intracardiac right-to-left shunt (e.g., PFO or ASD).',
        pitfall: 'Seeing bubbles in the LA after 8-10 beats and diagnosing a PFO.',
        rationale: 'If bubbles take >5 cycles to reach the left atrium, the shunt is likely intrapulmonary (e.g., AVMs passing through the lungs), not intracardiac.',
        closureScenario: 'Amplatzer occluder placed to seal the PFO. Patient maintained strictly on aspirin preventing further strokes.',
        nextStepsQuiz: {
          question: 'What physical maneuver is essential during a bubble study to maximize the sensitivity of detecting a PFO?',
          options: [
            { label: 'Carotid massage', isCorrect: false },
            { label: 'Valsalva maneuver release', isCorrect: true, explanation: 'The release of the Valsalva maneuver causes a sudden surge of venous return to the RA, elevating RA pressure above LA pressure, popping open the PFO flap.' },
            { label: 'Hyperventilation', isCorrect: false },
            { label: 'Squatting', isCorrect: false }
          ]
        }
      },
      {
        title: 'HFrEF and Apical Thrombus',
        microScenario: 'Patient with a massive anterior STEMI 3 months ago. Echo shows an akinetic apex and a 2x3cm echodense mass inside the apex.',
        trigger: 'Akinetic/aneurysmal LV apex containing a mass with clear borders distinct from myocardium.',
        decision: 'Initiate oral anticoagulation (Warfarin preferred) for 3-6 months to resolve the LV thrombus.',
        pitfall: 'Ignoring it or only giving antiplatelets, placing the patient at imminent risk for a massive embolic stroke.',
        rationale: 'Stagnant blood in an akinetic apex forms clot rapidly. DOACs are increasingly used off-label, but Warfarin remains the classical standard here.',
        closureScenario: 'Started on Warfarin. Repeat echo 3 months later demonstrated complete resolution of the apical thrombus.',
        nextStepsQuiz: {
          question: 'Besides apical thrombus, what other major cardiovascular complication is classically associated with an LV apical aneurysm?',
          options: [
            { label: 'Aortic Regurgitation', isCorrect: false },
            { label: 'Ventricular Arrhythmias (VT)', isCorrect: true, explanation: 'The scarred border zone of an aneurysm is a prime substrate for re-entrant ventricular tachycardia circuits.' },
            { label: 'Mitral Stenosis', isCorrect: false },
            { label: 'Aortic Dissection', isCorrect: false }
          ]
        }
      },
      {
        title: 'Coronary CT Angiography (CCTA)',
        microScenario: '45-year-old with atypical chest pain and intermediate risk. CCTA demonstrates entirely clean coronaries (Calcium Score 0).',
        trigger: 'Calcium score 0 and no soft plaque seen on high-quality CCTA.',
        decision: 'Reassure patient and discharge. No further ischemia testing required.',
        pitfall: 'Following up a clean CCTA with a nuclear stress test "just to be sure." A normal CCTA has a near 100% negative predictive value for ruling out CAD.',
        rationale: 'CCTA is an anatomical test that perfectly rules out the presence of obstructive epicardial disease in good candidates.',
        closureScenario: 'Patient reassured. Managed entirely conservatively with diet/lifestyle advice.',
        nextStepsQuiz: {
          question: 'What factor most severely degrades the image quality and accuracy of a Coronary CTA?',
          options: [
            { label: 'A completely stable resting heart rate of 55 bpm', isCorrect: false },
            { label: 'Severe coronary calcification (Agatston score > 1000) or high heart rates', isCorrect: true, explanation: 'Heavy calcium causes "blooming artifacts" that make the lumen invisible, and high or irregular heart rates cause motion blurring.' },
            { label: 'Mild hypertension', isCorrect: false },
            { label: 'Diabetes', isCorrect: false }
          ]
        }
      },
      {
        title: 'Low-Gradient Severe AS Evaluation',
        microScenario: 'Echo estimates aortic valve area as 0.8 cm2, but the mean gradient is only 25 mmHg, and the LVEF is normal (65%).',
        trigger: 'Paradoxical low-flow, low-gradient severe AS with preserved ejection fraction.',
        decision: 'Calculate Stroke Volume Index (SVi). Confirm severity with CT Calcium Scoring of the aortic valve (Agatston >2000 in men indicates severe AS).',
        pitfall: 'Dismissing it as "moderate AS" without confirming flow states. Paradoxical LF-LG AS is caused by a tiny, hyper-thickened LV cavity ejecting very little blood per beat.',
        rationale: 'If stroke volume is low (<35 ml/m2), the heart cannot generate a high gradient across the valve even if it is severely stenotic. CT calcium definitively arbitrates the true severity.',
        closureScenario: 'CT Calcium score returned at 3500. True severe AS confirmed; patient proceeded to successful TAVR.',
        nextStepsQuiz: {
          question: 'If the patient instead had a heavily reduced LVEF (e.g. 20%), what test is used to arbitrate if it is truly severe AS versus pseudo-severe AS?',
          options: [
            { label: 'Adenosine Stress MRI', isCorrect: false },
            { label: 'Low-Dose Dobutamine Stress Echo', isCorrect: true, explanation: 'Dobutamine stimulates the failing ventricle. If the valve opens >1.0 cm2 with Dobutamine, it was merely pseudo-severe (weak ventricle). If it stays <1.0cm2, it is true severe AS.' },
            { label: 'Coronary Angiogram', isCorrect: false },
            { label: 'Exercise Treadmill Test', isCorrect: false }
          ]
        }
      }
    ]
  }
];
