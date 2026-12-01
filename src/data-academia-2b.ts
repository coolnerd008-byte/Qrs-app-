import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_2B: AcademiaPathway[] = [
  {
    id: 'batch2-peri-1', cluster: 'PERI', title: 'Pericardial and Effusion Syndromes', source: 'ESC Guidelines',
    pathways: [
      {
        title: 'Cardiac Tamponade (Medical)',
        microScenario: '55-year-old with known lung cancer presents with BP 80/60, JVP 12cm, pulsus paradoxus 20 mmHg.',
        trigger: 'Beck’s Triad (hypotension, JVD, muffled heart sounds) plus pulsus paradoxus.',
        decision: 'Emergent echocardiography-guided pericardiocentesis.',
        pitfall: 'Giving diuretics to "treat the high JVP." This drops the critical right-sided filling pressures needed to overcome the pericardial fluid pressure.',
        rationale: 'The RV is compressed and needs maximum volume/preload to force blood into the lungs. Only mechanical drainage solves the underlying issue.',
        closureScenario: '500cc of hemorrhagic fluid drained; BP instantly normalized to 120/80.',
        nextStepsQuiz: {
          question: 'In addition to drainage, what temporary medical maneuver can be used to support systemic blood pressure in a tamponade patient awaiting pericardiocentesis?',
          options: [
            { label: 'High-dose loop diuretics', isCorrect: false },
            { label: 'Rapid IV fluid bolus administration', isCorrect: true, explanation: 'A fluid bolus maximizes the right-sided filling pressure, helping overcome the external pericardial pressure compressing the heart.' },
            { label: 'Nitroglycerin infusion', isCorrect: false },
            { label: 'Positive pressure ventilation (BiPAP)', isCorrect: false }
          ]
        }
      },
      {
        title: 'Constrictive Pericarditis',
        microScenario: '45-year-old with history of chest radiation for Hodgkins disease. Presents with severe ascites and Kussmaul sign.',
        trigger: 'Right-sided heart failure out of proportion to LV disease, history of radiation/TB/surgery, and Kussmaul sign.',
        decision: 'Cardiac catheterization to demonstrate equalization of diastolic pressures and ventricular interdependence (discordance), then pericardiectomy.',
        pitfall: 'Misdiagnosing as restrictive cardiomyopathy and denying the patient a potentially curative surgical procedure.',
        rationale: 'Pericardiectomy directly removes the rigid shell preventing ventricular filling, reliably curing or alleviating the constriction.',
        closureScenario: 'Successful radical pericardiectomy. Central venous pressure normalized and massive ascites resolved over weeks.',
        nextStepsQuiz: {
          question: 'Which echocardiographic finding robustly supports constrictive pericarditis over restrictive cardiomyopathy?',
          options: [
            { label: 'Global longitudinal strain reduction', isCorrect: false },
            { label: 'Exaggerated respiratory variation (>25%) in mitral inflow velocity', isCorrect: true, explanation: 'The fixed total cardiac volume in constriction leads to prominent ventricular interdependence driven by respiration.' },
            { label: 'Prominent late gadolinium enhancement', isCorrect: false },
            { label: 'Massive biatrial enlargement', isCorrect: false }
          ]
        }
      },
      {
        title: 'Recurrent Idiopathic Pericarditis',
        microScenario: '40-year-old with their third flare of pleuritic chest pain and rub. Currently tapering Corticosteroids.',
        trigger: 'Multiple recurrences of pericarditis, often becoming steroid-dependent.',
        decision: 'Start Anakinra (IL-1 receptor antagonist) and carefully taper off the steroids.',
        pitfall: 'Repeatedly increasing the dose of corticosteroids, which entrenches the cycle of dependency and exacerbates the risk of recurrence.',
        rationale: 'Interleukin-1 is a key mediator of autoinflammatory pericarditis; its blockade provides targeted relief without steroidal side effects.',
        closureScenario: 'Anakinra initiated. Steroids completely stopped after 4 weeks. No subsequent flares measured over 1 year.',
        nextStepsQuiz: {
          question: 'Before prescribing Anakinra, you must rigorously screen the patient for which condition?',
          options: [
            { label: 'Peptic ulcer disease', isCorrect: false },
            { label: 'Latent Tuberculosis (TB) and chronic infections', isCorrect: true, explanation: 'As an IL-1 blocker, Anakinra potently suppresses the immune system and can trigger catastrophic reactivation of latent TB or other chronic infections.' },
            { label: 'Hyperkalemia', isCorrect: false },
            { label: 'Atrial fibrillation', isCorrect: false }
          ]
        }
      },
      {
        title: 'Purulent Pericarditis',
        microScenario: '60-year-old on hemodialysis presents with high fever, bacteremia, and a large pericardial effusion.',
        trigger: 'Fever and sepsis in the setting of a new, rapidly accumulating pericardial effusion.',
        decision: 'Urgent surgical drainage (pericardial window) and broad-spectrum IV antibiotics.',
        pitfall: 'Attempting needle pericardiocentesis alone. Purulent fluid is loculated and thick, rendering needles ineffective and risking inadequate source control.',
        rationale: 'Source control of a closed-space infection requires surgical evacuation and washout.',
        closureScenario: 'Subxiphoid pericardial window performed, yielding 400cc of frank pus (MRSA). Patient recovered fully on targeted IV therapy.',
        nextStepsQuiz: {
          question: 'Following surgical drainage of purulent pericarditis, what is the most significant long-term anatomical complication the patient is at risk of developing?',
          options: [
            { label: 'Severe aortic stenosis', isCorrect: false },
            { label: 'Constrictive pericarditis', isCorrect: true, explanation: 'The intense inflammation and scarring from the purulent infection frequently lead to a rigid, thickened pericardial shell (constriction) later in life.' },
            { label: 'Coronary artery aneurysms', isCorrect: false },
            { label: 'Left ventricular aneurysm', isCorrect: false }
          ]
        }
      },
      {
        title: 'Uremic Pericarditis',
        microScenario: '65-year-old with BUN of 120 mg/dL presents with a loud, scratchy triphasic friction rub. No ST-elevations.',
        trigger: 'Pericardial friction rub in a patient with advanced, untreated renal failure. ECG often lacks typical diffuse ST elevation.',
        decision: 'Urgent initiation of Hemodialysis.',
        pitfall: 'Prescribing NSAIDs and Colchicine. NSAIDs are ineffective in uremic pericarditis and further compromise whatever residual renal function exists.',
        rationale: 'The inflammation is driven by toxic uremic metabolites, which must be cleared mechanically from the blood.',
        closureScenario: 'Patient underwent continuous renal replacement therapy; the friction rub and chest pain disappeared within 48 hours.',
        nextStepsQuiz: {
          question: 'Why does Uremic Pericarditis typically lack the classic diffuse ST-elevations seen in acute viral pericarditis?',
          options: [
            { label: 'The uremia suppresses the SA node', isCorrect: false },
            { label: 'The inflammation is purely fibrinous and rarely deeply involves the superficial epicardium', isCorrect: true, explanation: 'Classic ST elevation requires superficial epicardial inflammation (myopericarditis). Uremic disease is primarily a chemical, fibrinous irritation of the parietal layer.' },
            { label: 'Uremia blocks calcium channels', isCorrect: false },
            { label: 'The typical patient is heavily beta-blocked', isCorrect: false }
          ]
        }
      },
      {
        title: 'Aortic Dissection causing Tamponade',
        microScenario: '70-year-old with tearing chest pain. Bedside echo shows a pericardial effusion with RV collapse and an intimal flap in the root.',
        trigger: 'Tamponade physiology as a direct consequence of a ruptured Type A aortic dissection.',
        decision: 'Immediate transfer to the operating room for surgical repair of the aorta.',
        pitfall: 'Performing a therapeutic pericardiocentesis in the ER. Draining the pericardium increases the transmural pressure across the aortic tear, worsening the bleeding.',
        rationale: 'The pericardial fluid is keeping the aortic bleeding temporarily in check. Drainage without surgical control is often immediately fatal.',
        closureScenario: 'Patient rushed to OR; controlled decompression performed concurrently with aortic graft repair.',
        nextStepsQuiz: {
          question: 'If the patient is in extreme extremis (PEA arrest) from the tamponade before reaching the OR, what is the absolute last resort maneuver?',
          options: [
            { label: 'Administer tPA', isCorrect: false },
            { label: 'Controlled, low-volume (e.g. 10-20cc) pericardiocentesis just enough to restore a pulse', isCorrect: true, explanation: 'While generally contraindicated, draining a tiny amount of fluid to achieve a salvage blood pressure is acceptable exclusively during active cardiac arrest.' },
            { label: 'High dose milrinone', isCorrect: false },
            { label: 'Chest compressions alone', isCorrect: false }
          ]
        }
      },
      {
        title: 'Post-Cardiac Injury Syndrome (Dressler’s)',
        microScenario: '55-year-old returns to the hospital 3 weeks post-CABG with pleuritic chest pain, fever, and a friction rub.',
        trigger: 'Pericarditis occurring weeks to months after myocardial infarction or cardiac surgery.',
        decision: 'Treat with high-dose Aspirin (or other NSAID) and Colchicine.',
        pitfall: 'Assuming the chest pain is new ischemia and erroneously administering anticoagulation/heparin, which can precipitate hemorrhagic tamponade.',
        rationale: 'Dresslers is an immune-mediated pericarditis responding robustly to anti-inflammatory protocols.',
        closureScenario: 'Started on high-dose aspirin and colchicine. Symptoms dramatically improved by the next morning.',
        nextStepsQuiz: {
          question: 'What is the primary pathophysiological trigger for Dressler\'s syndrome?',
          options: [
            { label: 'Direct bacterial infection of the sternum', isCorrect: false },
            { label: 'Autoimmune cross-reactivity against myocardial/pericardial antigens exposed during the initial injury', isCorrect: true, explanation: 'The body forms antibodies against cardiac tissue proteins released during the MI or surgery, leading to a delayed immune attack.' },
            { label: 'Allergic reaction to the CABG grafts', isCorrect: false },
            { label: 'Viral reactivation', isCorrect: false }
          ]
        }
      },
      {
        title: 'Radiation-Induced Pericardial Effusion',
        microScenario: '50-year-old female who had mediastinal radiation 5 years ago now presents with a chronic large, asymptomatic effusion.',
        trigger: 'Incidentally discovered large pericardial effusion in a post-radiation patient without signs of tamponade.',
        decision: 'Conservative management and close observation/serial echocardiograms if absolutely asymptomatic.',
        pitfall: 'Rushing to perform a pericardiocentesis just because the effusion is "large". It is likely chronic, and the risk of entering a right ventricle pulled outward by adhesions is very high.',
        rationale: 'Chronic slow-growing effusions allow the pericardium to stretch vastly without hemodynamic compromise.',
        closureScenario: 'Echocardiogram every 6 months recommended; effusion remained stable and asymptomatic over years.',
        nextStepsQuiz: {
          question: 'If this patient requires surgical intervention in the future (e.g. CABG), what complicating factor caused by the radiation will the surgeon face?',
          options: [
            { label: 'Severe mediastinal fibrosis and "frozen" chest', isCorrect: true, explanation: 'Radiation causes massive scarring, obliterating the normal planes and heavily adhering the heart to the sternum and lungs.' },
            { label: 'Extremely brittle coronary arteries that shatter', isCorrect: false },
            { label: 'Complete absence of the pericardium natively', isCorrect: false },
            { label: 'Excessive bleeding tendency', isCorrect: false }
          ]
        }
      },
      {
        title: 'Effusive-Constrictive Pericarditis',
        microScenario: '45-year-old with TB pericarditis undergoes pericardiocentesis for tamponade. Right atrial pressure remains elevated at 18 mmHg post-drainage.',
        trigger: 'Persistent elevation of right-sided filling pressures despite completely emptying the pericardial effusion.',
        decision: 'Identify via invasive hemodynamics and treat the underlying constriction, often eventually requiring pericardiectomy.',
        pitfall: 'Assuming the pericardiocentesis "failed" or the catheter is blocked when the true pathology is the thickened visceral pericardial peel.',
        rationale: 'The visceral pericardium binds the heart; removing fluid from the parietal space does not relieve this constriction.',
        closureScenario: 'Patient managed medically for active TB, followed by a planned pericardiectomy which relieved the constriction.',
        nextStepsQuiz: {
          question: 'Which layer of the pericardium is primarily responsible for the pathophysiology of effusive-constrictive disease?',
          options: [
            { label: 'The parietal pleura', isCorrect: false },
            { label: 'The visceral pericardium (epicardium)', isCorrect: true, explanation: 'The visceral layer becomes heavily inflamed, thickened, and rigid, directly shrinking the heart regardless of fluid in the parietal sac.' },
            { label: 'The fibrous outer pericardium', isCorrect: false },
            { label: 'The endocardium', isCorrect: false }
          ]
        }
      },
      {
        title: 'Post-Myocardial Infarction Early Pericarditis',
        microScenario: '60-year-old on day 2 post-STEMI develops pleuritic chest pain radiating to the trapezius ridge.',
        trigger: 'Pericarditis developing within hours to days of a transmural myocardial infarction (epistenocardiac pericarditis).',
        decision: 'Use high-dose Aspirin as the sole anti-inflammatory agent.',
        pitfall: 'Administering Ibuprofen or Indomethacin, which can interfere with myocardial scar formation and increase the risk of ventricular wall rupture.',
        rationale: 'Aspirin provides analgesia without the detrimental effects on collagen deposition seen with other NSAIDs in the acute post-MI setting.',
        closureScenario: 'Symptoms controlled with Aspirin 650mg q6h; resolved within 48 hours without complications.',
        nextStepsQuiz: {
          question: 'Which physical exam finding is classically associated with acute epistenocardiac pericarditis?',
          options: [
            { label: 'A blowing diastolic murmur', isCorrect: false },
            { label: 'A superficial, scratchy, high-pitched friction rub heard best at the left lower sternal border', isCorrect: true, explanation: 'The rub is caused by the inflamed, fibrinous epicardium sliding over the parietal pericardium during the cardiac cycle.' },
            { label: 'An S3 gallop', isCorrect: false },
            { label: 'A mid-systolic click', isCorrect: false }
          ]
        }
      }
    ]
  },
  {
    id: 'batch2-cong-1', cluster: 'CONG', title: 'Adult Congenital Heart Disease', source: 'ACC/AHA ACHD Guidelines',
    pathways: [
      {
        title: 'Eisenmenger Syndrome Management',
        microScenario: '35-year-old with a large uncorrected VSD now presents with cyanosis (Sat 85%), clubbing, and severe pulmonary hypertension.',
        trigger: 'Reversal of a left-to-right shunt due to irreversible pulmonary vascular resistance exceeding systemic resistance.',
        decision: 'Initiate advanced pulmonary vasodilator therapy (Bosentan, Sildenafil) and refer for heart-lung transplant evaluation. AVOID surgical closure.',
        pitfall: 'Surgically closing the defect. Closing the "pop-off" valve causes acute, fatal right heart failure because the right ventricle cannot pump against the fixed pulmonary resistance.',
        rationale: 'The shunt acts as a vital decompression mechanism for the right ventricle. Survival depends on maintaining this pop-off.',
        closureScenario: 'Started on dual pulmonary vasodilator therapy. Exercise tolerance improved, managed symptomatically as outpatient.',
        nextStepsQuiz: {
          question: 'What happens to the level of cyanosis in an Eisenmenger patient if they are placed on an aggressive, unregulated systemic vasodilator drug (e.g. high dose nitroprusside)?',
          options: [
            { label: 'It improves dramatically', isCorrect: false },
            { label: 'It worsens dramatically', isCorrect: true, explanation: 'Dropping systemic resistance allows blood to flow even more readily from the right ventricle (high resistance) to the left ventricle (now low resistance), massively increasing the right-to-left shunting and driving oxygen saturation down.' },
            { label: 'It remains completely unchanged', isCorrect: false },
            { label: 'The patient goes into immediate pulmonary edema', isCorrect: false }
          ]
        }
      },
      {
        title: 'Coarctation of the Aorta',
        microScenario: '25-year-old male with resistant hypertension in the arms, very weak femoral pulses, and rib notching on CXR.',
        trigger: 'Upper extremity hypertension alongside lower extremity claudication or diminished pulses in a young adult.',
        decision: 'Confirm with CTA/MRA of the chest and refer for surgical or transcatheter stent repair.',
        pitfall: 'Treating the patient with heavy anti-hypertensives without imaging the aorta, leading to renal malperfusion and failure to cure the primary anatomical defect.',
        rationale: 'Relieving the mechanical obstruction prevents premature stroke, heart failure, and aortic rupture.',
        closureScenario: 'Percutaneous stenting of the coarctation was performed safely. Blood pressure medications discontinued entirely at 3 months.',
        nextStepsQuiz: {
          question: 'Which associated congenital valvular anomaly is found in 50-80% of patients with aortic coarctation?',
          options: [
            { label: 'Mitral valve prolapse', isCorrect: false },
            { label: 'Bicuspid Aortic Valve (BAV)', isCorrect: true, explanation: 'BAV and coarctation frequently co-occur as part of a generalized developmental abnormality of the ascending aorta.' },
            { label: 'Ebstein Anomaly', isCorrect: false },
            { label: 'Pulmonary stenosis', isCorrect: false }
          ]
        }
      },
      {
        title: 'Ebstein Anomaly',
        microScenario: '40-year-old with a history of WPW syndrome presents with progressively worsening right-sided heart failure and severe TR.',
        trigger: 'Apical displacement of the tricuspid valve leading to "atrialized" right ventricle, associated with WPW and severe TR.',
        decision: 'Comprehensive electrophysiological study mapping followed by surgical tricuspid valve repair/replacement (e.g., Cone procedure).',
        pitfall: 'Overlooking accessory pathways prior to surgery. Ebsteins carries a high burden of right-sided bypass tracts that must be ablated to prevent sudden death.',
        rationale: 'Concomitant treatment of both the structural and electrical abnormalities is critical for long-term survival.',
        closureScenario: 'Successful ablation of two right-sided pathways followed by the Cone procedure. Heart failure symptoms resolved entirely.',
        nextStepsQuiz: {
          question: 'What specific maternal exposure during pregnancy is historically (though controversially) linked to the development of Ebstein anomaly in the fetus?',
          options: [
            { label: 'Thalidomide', isCorrect: false },
            { label: 'Lithium', isCorrect: true, explanation: 'Maternal lithium use (typically for bipolar disorder) has a recognized association with an increased risk of Ebstein anomaly.' },
            { label: 'Warfarin', isCorrect: false },
            { label: 'ACE Inhibitors', isCorrect: false }
          ]
        }
      },
      {
        title: 'Ebstein Anomaly and Cyanosis',
        microScenario: '25-year-old with Ebstein anomaly presents with new-onset cyanosis and hypoxia on exertion. Echo shows right-to-left shunting.',
        trigger: 'Development of cyanosis in Ebsteins without pulmonary hypertension.',
        decision: 'Evaluate for interatrial shunting (PFO/ASD) and consider closure if TR is not prohibitive.',
        pitfall: 'Assuming the cyanosis is due to heart failure. The severely regurgitant tricuspid valve forces right atrial pressures so high that blood shunts right-to-left across a PFO.',
        rationale: 'Closing the PFO can eliminate cyanosis and paradoxical emboli, provided the RV can handle the added preload.',
        closureScenario: 'Device closure of the PFO dramatically improved oxygen saturations from 86% to 98%.',
        nextStepsQuiz: {
          question: 'Before closing the PFO in an Ebstein patient, what hemodynamic vulnerability MUST the right ventricle be evaluated for?',
          options: [
            { label: 'Coronary ischemia', isCorrect: false },
            { label: 'Right Ventricular failure due to preload overload', isCorrect: true, explanation: 'The PFO acts as a "pop-off" valve reducing volume in the right heart. Closing it forces the entire volume into the diseased right ventricle, which may precipitate acute right heart failure.' },
            { label: 'Aortic dissection', isCorrect: false },
            { label: 'Left ventricular hypertrophy', isCorrect: false }
          ]
        }
      },
      {
        title: 'Patent Foramen Ovale (PFO) and Cryptogenic Stroke',
        microScenario: '45-year-old healthy male suffers a cortical stroke. Thorough workup reveals no AFib. Bubble echo positive for large shunt at rest.',
        trigger: 'Embolic stroke of undetermined source (ESUS) in a younger patient with a high-risk PFO (e.g., atrial septal aneurysm).',
        decision: 'Percutaneous PFO closure coupled with antiplatelet therapy.',
        pitfall: 'Closing PFOs blindly for migraines or unprovoked syncope, indications for which there is strong evidence against any benefit.',
        rationale: 'Device closure significantly reduces the risk of recurrent stroke in patients with proven cryptogenic cerebrovascular accidents.',
        closureScenario: 'Amplatzer PFO occluder placed. Patient maintained on aspirin alone with no further neurological events over 5 years.',
        nextStepsQuiz: {
          question: 'During a transesophageal echo bubble study, what maneuver is utilized to confirm right-to-left flow through a PFO?',
          options: [
            { label: 'Carotid massage', isCorrect: false },
            { label: 'Valsalva maneuver (sniff/release)', isCorrect: true, explanation: 'Releasing the Valsalva maneuver rapidly increases venous return to the right atrium, transiently raising RA pressure higher than LA pressure and pushing bubbles across the PFO.' },
            { label: 'Hyperventilation', isCorrect: false },
            { label: 'Knee-to-chest positioning', isCorrect: false }
          ]
        }
      },
      {
        title: 'Anomalous Coronary Artery from the Opposite Sinus (ACAOS)',
        microScenario: '17-year-old athlete revived from sudden cardiac arrest during a track meet. RCA found originating from the left cusp, coursing between aorta and PA.',
        trigger: 'Interarterial course of an anomalous coronary artery presenting with exertional syncope or cardiac arrest.',
        decision: 'Surgical unroofing or reimplantation of the anomalous coronary artery.',
        pitfall: 'Allowing return to competitive sports after a "negative" stress test. Strenuous exercise can compress the interarterial segment catastrophically regardless of rest testing.',
        rationale: 'Surgical correction is the only definitive way to remove the risk of compression between the great vessels during exertional vasodilation.',
        closureScenario: 'Surgical unroofing of the RCA was successful. Patient cleared to return to athletics 6 months post-op.',
        nextStepsQuiz: {
          question: 'Which anatomical variant of ACAOS carries the highest risk of sudden cardiac death?',
          options: [
            { label: 'Retroaortic course', isCorrect: false },
            { label: 'Interarterial course (between the Aorta and Pulmonary Artery)', isCorrect: true, explanation: 'During exercise, both the aorta and pulmonary artery expand, functioning like a "nutcracker" that mechanically pinches the coronary artery closed.' },
            { label: 'Pre-pulmonic course', isCorrect: false },
            { label: 'Sub-pulmonic course', isCorrect: false }
          ]
        }
      },
      {
        title: 'Bicuspid Aortic Valve and Pregnancy',
        microScenario: '30-year-old female with BAV and an ascending aorta of 47mm desires to become pregnant.',
        trigger: 'Pre-pregnancy counseling for a woman with BAV and significant ascending aortic dilation.',
        decision: 'Advise against pregnancy or suggest prophylactic aortic surgery prior to conception if aorta is >50mm (or >45mm if rapid growth). Establish strict multi-disciplinary monitoring.',
        pitfall: 'Allowing the pregnancy to proceed without aggressive BP control and serial imaging; the hemodynamic burden and hormonal changes of pregnancy exponentially increase dissection risk.',
        rationale: 'Prophylactic surgery eliminates the catastrophic risk of Type A dissection during the third trimester or labor.',
        closureScenario: 'Patient opted for valve-sparing aortic root replacement prior to conception; successfully delivered a healthy child 2 years later.',
        nextStepsQuiz: {
          question: 'What physiological change in normal pregnancy drastically increases the risk of aortic dissection in women with pre-existing aortopathy?',
          options: [
            { label: 'Severe hypercalcemia', isCorrect: false },
            { label: 'Increased cardiac output combined with hormonal weakening of the aortic media', isCorrect: true, explanation: 'Pregnancy increases blood volume and cardiac output by 50%, while relaxin/estrogen restructure the connective tissue of the aortic wall, a dangerous combination for an already widened aorta.' },
            { label: 'Profound bradycardia', isCorrect: false },
            { label: 'Hypovolemia', isCorrect: false }
          ]
        }
      },
      {
        title: 'Transposition of the Great Arteries (Mustard/Senning Repair)',
        microScenario: '40-year-old with prior atrial switch procedure presents with fatigue, progressive TR, and right ventricular dysfunction.',
        trigger: 'Systemic Right Ventricular failure in an adult who underwent atrial switch repair for d-TGA in infancy.',
        decision: 'Initiate heart failure GDMT, strict rhythm control, and refer early for heart transplant evaluation.',
        pitfall: 'Waiting for standard signs of left ventricular failure. The right ventricle is the systemic pump and intrinsically fails over decades under systemic pressures.',
        rationale: 'Systemic RVs are not built for lifelong 120mmHg pressures. Transplant is often the only definitive cure for terminal systemic right heart failure.',
        closureScenario: 'Referred to transplant center. Listed and received a donor heart at age 42, returning to a fully active lifestyle.',
        nextStepsQuiz: {
          question: 'In a patient with a Mustard/Senning "atrial switch", which chamber pumps fully oxygenated blood primarily to the body?',
          options: [
            { label: 'The anatomical Left Ventricle', isCorrect: false },
            { label: 'The anatomical Right Ventricle', isCorrect: true, explanation: 'The surgery redirects oxygenated blood from the lungs into the right ventricle, which still connects to the systemic aorta.' },
            { label: 'The right atrium', isCorrect: false },
            { label: 'Both ventricles equally', isCorrect: false }
          ]
        }
      },
      {
        title: 'Patent Ductus Arteriosus (PDA)',
        microScenario: '25-year-old female with a continuous "machinery" murmur below the left clavicle. Echo shows left heart enlargement.',
        trigger: 'A hemodynamically significant, isolated PDA exhibiting left-to-right shunting, leading to left heart volume overload.',
        decision: 'Percutaneous umbrella, coil, or device closure.',
        pitfall: 'Ignoring the anomaly because the patient is asymptomatic. Chronic left heart volume overload eventually leads to heart failure and arrhythmias.',
        rationale: 'Device closure is remarkably safe and permanently arrests the volume burden on the left ventricle.',
        closureScenario: 'Transcatheter coil closure of the PDA successfully performed as an outpatient procedure.',
        nextStepsQuiz: {
          question: 'A large PDA presents with bounding peripheral pulses. Why?',
          options: [
            { label: 'Massive right ventricular hypertrophy', isCorrect: false },
            { label: 'A widened pulse pressure caused by rapid diastolic run-off into the pulmonary artery', isCorrect: true, explanation: 'Blood rapidly escapes the high-pressure aorta backwards into the lower-pressure pulmonary artery during diastole, causing the diastolic pressure to plummet and widening the pulse difference.' },
            { label: 'Extreme tachycardia', isCorrect: false },
            { label: 'An associated coarctation of the aorta', isCorrect: false }
          ]
        }
      },
      {
        title: 'Fontan Circulation and Protein-Losing Enteropathy',
        microScenario: '30-year-old with a Fontan circuit path presents with severe edema, diarrhea, and a critically low serum albumin.',
        trigger: 'Severe hypoproteinemia and edema in a patient with a Fontan circulation, indicating protein-losing enteropathy (PLE).',
        decision: 'Optimize hemodynamics, consider pulmonary vasodilators (Sildenafil), early heart transplant eval, and high-protein diet.',
        pitfall: 'Assuming standard diuretic therapy will resolve the edema, ignoring that the Fontan circuit is entirely passive and reliant on systemic venous pressures.',
        rationale: 'PLE is driven by chronically elevated central venous pressures disrupting intestinal lymphatics. Lowering pulmonary vascular resistance is the primary maneuver.',
        closureScenario: 'Sildenafil initiated. Central venous pressures decreased, PLE symptoms remarkably stabilized over 6 months.',
        nextStepsQuiz: {
          question: 'What is the fundamental mechanical difference between a normal circulation and a Fontan circulation?',
          options: [
            { label: 'The Fontan relies entirely on gravity', isCorrect: false },
            { label: 'The Fontan circuit has no ventricular pump pushing blood into the lungs', isCorrect: true, explanation: 'In a Fontan loop, systemic venous return simply flows passively without a dedicated right-sided pump directly into the pulmonary arteries.' },
            { label: 'The Fontan uses pacing to force pulmonary flow', isCorrect: false },
            { label: 'The Fontan relies on extremely high pulmonary vascular resistance', isCorrect: false }
          ]
        }
      }
    ]
  }
];
