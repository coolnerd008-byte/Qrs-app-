import { AcademiaPathway } from './data';

export const ACADEMIA_PATHWAYS_INTERV: AcademiaPathway[] = [
  {
    id: 'interv-cases-1',
    cluster: 'INTERV',
    title: 'Interventional Cardiology Mastery',
    source: 'SCAI & ACC/AHA STEMI/PCI Guidelines',
    pathways: [
      {
        title: 'Radial Artery Spasm during PCI',
        microScenario: '60-year-old undergoing elective PCI via right radial access. Guidewire meets severe resistance and patient complains of arm pain.',
        trigger: 'Sudden resistance during radial catheter advancement with patient discomfort.',
        decision: 'Administer intra-arterial vasodilators (e.g., verapamil, nitroglycerin) via the sheath immediately.',
        pitfall: 'Forcing the catheter or wire through the spasm, which can lead to radial artery avulsion or perforation.',
        rationale: 'Radial spasm is sympathetically mediated; intra-arterial local vasodilators relieve the constriction without major systemic hypotension.',
        closureScenario: 'Intra-arterial "spasmolytic cocktail" administered. Spasm resolved, allowing smooth completion of PCI.',
        nextStepsQuiz: {
          question: 'The radial spasm resolves, and the PCI is successfully completed. What is the next best step for post-procedure radial access management ?',
          options: [
            { label: 'Immediate tight pressure dressing for 12 hours', isCorrect: false, explanation: 'Prolonged high pressure increases risk of radial artery occlusion.' },
            { label: 'Apply patent hemostasis technique using a radial compression device', isCorrect: true, explanation: 'Patent hemostasis (maintaining radial flow during compression) significantly reduces the rate of radial artery occlusion.' },
            { label: 'Surgical exploration of radial artery', isCorrect: false },
            { label: 'Start systemic IV heparin infusion', isCorrect: false }
          ]
        }
      },
      {
        title: 'Coronary Perforation during Stenting',
        microScenario: '75-year-old undergoing complex PCI of a calcified RCA. Following high-pressure post-dilation, contrast extravasation is seen into the pericardium.',
        trigger: 'Ellis Type III coronary perforation with active contrast extravasation.',
        decision: 'Immediately inflate a balloon proximal to or across the perforation to seal it, call for echocardiogram, and prepare covered stents.',
        pitfall: 'Reversing heparin immediately while leaving the balloon un-inflated, leading to uncontrolled tamponade and guide catheter thrombosis.',
        rationale: 'Balloon tamponade stops the bleeding temporarily, stabilizing hemodynamics while definite equipment (covered stent/coils) is prepped.',
        closureScenario: 'Balloon tamponade achieved hemostasis. A covered stent was subsequently deployed sealing the leak. Minimal effusion noted on echo without tamponade.',
        nextStepsQuiz: {
          question: 'Following deployment of the covered stent, the perforation is sealed. The patient is stable. What should be done regarding anticoagulation?',
          options: [
            { label: 'Administer Protamine immediately', isCorrect: false, explanation: 'Can cause immediate thrombosis of the newly placed stent. With the leak sealed, reversal is generally avoided unless tamponade is unmanageable.' },
            { label: 'Continue standard periprocedural anticoagulation monitoring and consider early discontinuation', isCorrect: true, explanation: 'Avoid acute reversal unless there is unsealing hemorrhage.' },
            { label: 'Switch to a direct thrombin inhibitor', isCorrect: false },
            { label: 'Do nothing and increase heparin dose', isCorrect: false }
          ]
        }
      },
      {
        title: 'No-Reflow Phenomenon',
        microScenario: '55-year-old with anterior STEMI. After deploying a stent in the LAD, TIMI flow drops from 3 to 1 without evidence of dissection or spasm.',
        trigger: 'Abrupt reduction in coronary flow (TIMI ≤ 1) post-intervention without mechanical obstruction.',
        decision: 'Administer intracoronary vasodilators (e.g., adenosine, nitroprusside, or nicardipine) directly into the distal vessel.',
        pitfall: 'Placing another stent downstream, assuming mechanical obstruction, which worsens distal embolization.',
        rationale: 'No-reflow is driven by microvascular spasm and distal athero-thrombotic embolization; powerful microvascular dilators are required.',
        closureScenario: 'Intracoronary adenosine restored TIMI 3 flow. Patient stabilized and transferred to CCU.',
        nextStepsQuiz: {
          question: 'With TIMI 3 flow restored, the patient develops runs of non-sustained VT and is hypotensive (90/60). What is the next best step?',
          options: [
            { label: 'Resume intracoronary adenosine', isCorrect: false, explanation: 'Will worsen hypotension.' },
            { label: 'Support hemodynamics with IV fluids or low-dose vasopressors if needed, and monitor closely', isCorrect: true, explanation: 'Reperfusion arrhythmias and vasodilation from IC meds are common and usually transient.' },
            { label: 'Immediate defibrillation', isCorrect: false },
            { label: 'Deploy a temporary pacemaker', isCorrect: false }
          ]
        }
      },
      {
        title: 'Stent Thrombosis (Acute)',
        microScenario: '65-year-old, 6 hours post-PCI to the LCX. Suddenly develops severe chest pain and ST elevations return.',
        trigger: 'Recurrent STEMI within 24 hours of PCI.',
        decision: 'Emergent return to the cath lab for angiography and aspiration thrombectomy/dilation.',
        pitfall: 'Administering fibrinolysis instead of mechanical intervention when a cath lab is immediately available.',
        rationale: 'Acute stent thrombosis is often driven by mechanical factors (underexpansion, edge dissection) which require balloon/stent correction.',
        closureScenario: 'Angiography revealed thrombotic occlusion. Aspiration thrombectomy and high-pressure balloon dilation restored vessel patency.',
        nextStepsQuiz: {
          question: 'Following restoration of flow, IVUS reveals the stent was under-expanded. Which antiplatelet strategy is most appropriate post-procedure?',
          options: [
            { label: 'Switch to potent DAPT (Prasugrel or Ticagrelor if on Clopidogrel) and ensure optimal stent sizing', isCorrect: true, explanation: 'Mechanical correction is key, but optimizing antiplatelet potency prevents re-thrombosis.' },
            { label: 'Stop DAPT and start Warfarin', isCorrect: false },
            { label: 'Keep Clopidogrel and add a DOAC', isCorrect: false },
            { label: 'Do nothing', isCorrect: false }
          ]
        }
      },
      {
        title: 'Trapped Rotablator Burr',
        microScenario: '70-year-old undergoing rotational atherectomy for heavily calcified RCA. The burr becomes stuck and decelerates completely.',
        trigger: 'Burr entrapment during rotational atherectomy with severe bradycardia/hypotension from ischemia.',
        decision: 'Attempt gentle manual traction; if failed, advance a guidewire alongside and use a small balloon to dislodge, or use a snare.',
        pitfall: 'Activating the burr aggressively in reverse or pulling forcefully, which can cause severe vessel avulsion.',
        rationale: 'Entrapment is a mechanical wedge; creating space along the side of the burr with a balloon is the safest disengagement method.',
        closureScenario: 'A small balloon was inflated parallel to the burr, successfully freeing it. The lesion was subsequently stented.',
        nextStepsQuiz: {
          question: 'After freeing the burr, the patient remains bradycardic. What is the most appropriate routine preventative measure during right coronary atherectomy?',
          options: [
            { label: 'Prophylactic insertion of a temporary transvenous pacemaker', isCorrect: true, explanation: 'RCA atherectomy frequently causes profound bradycardia/heart block.' },
            { label: 'Pre-treatment with high dose Amiodarone', isCorrect: false },
            { label: 'Pre-treatment with IV Metoprolol', isCorrect: false },
            { label: 'Routine intubation', isCorrect: false }
          ]
        }
      },
      {
        title: 'Aortic Valve Crossing in TAVR',
        microScenario: '80-year-old with severe AS undergoing TAVR. Difficulty crossing the native valve with a pigtail catheter and straight wire.',
        trigger: 'Failure to cross severely calcified aortic valve retrogradely.',
        decision: 'Use an AL-1 or AL-2 diagnostic catheter directed toward the orifice with a straight-tipped hydrophilic wire.',
        pitfall: 'Pushing a stiff wire blindly into the ventricle before ensuring standard loop formation, risking LV apical perforation.',
        rationale: 'The Amplatz Left shapes (AL-1/2) naturally point their tip downward to the stenotic orifice in the aortic root.',
        closureScenario: 'AL-1 catheter and Glidewire successfully crossed the valve. Wire was exchanged for a stiff pre-shaped wire in the LV apex.',
        nextStepsQuiz: {
          question: 'Once the stiff wire is in the left ventricle, what must be monitored carefully on the fluoroscopy/ECG?',
          options: [
            { label: 'Premature ventricular contractions (PVCs) indicating the wire is touching the LV myocardium', isCorrect: true, explanation: 'Excessive PVCs warn of wire irritation and risk of perforation or sustained VT.' },
            { label: 'Sinus bradycardia', isCorrect: false },
            { label: 'ST elevations in lead I', isCorrect: false },
            { label: 'Loss of capture in the temporary pacemaker', isCorrect: false }
          ]
        }
      },
      {
        title: 'IABP Placement Timing in Shock',
        microScenario: '65-year-old present with acute anterior STEMI and cardiogenic shock. BP 80/50, lactates rising.',
        trigger: 'Cardiogenic shock complicating acute MI.',
        decision: 'Place mechanical circulatory support (IABP or Impella) PRIOR to primary PCI.',
        pitfall: 'Performing a complex PCI first while the patient continues to spiral down the cardiogenic shock curve.',
        rationale: 'Unloading the ventricle before revascularization (door-to-unload strategy) decreases infarct size and stabilizes hemodynamics during challenging PCI.',
        closureScenario: 'Impella CP inserted via femoral access. Hemodynamics stabilized (MAP 75), enabling a smooth PCI of the LAD.',
        nextStepsQuiz: {
          question: 'Following PCI and Impella placement, the patient shows gross hematuria and falling hemoglobin. What is the likely cause?',
          options: [
            { label: 'Impella-induced hemolysis', isCorrect: true, explanation: 'Shear stress from the micro-axial pump commonly causes intravascular hemolysis.' },
            { label: 'Cardiac tamponade', isCorrect: false },
            { label: 'Gastrointestinal bleeding from DAPT', isCorrect: false },
            { label: 'Retroperitoneal bleed', isCorrect: false, explanation: 'Causes falling Hb but not gross hematuria.' }
          ]
        }
      },
      {
        title: 'Coronary Artery Spasm Verification during Angio',
        microScenario: '45-year-old with rest angina. Angiogram shows normal coronaries without fixed stenoses.',
        trigger: 'High clinical suspicion of vasospastic (Prinzmetal) angina but normal baseline angiogram.',
        decision: 'Perform provocative testing with intracoronary Ergonovine or Acetylcholine.',
        pitfall: 'Discharging the patient with "non-cardiac chest pain" without confirming microvascular or epicardial spasm.',
        rationale: 'Provocative testing safely unmasks the spasm in a controlled environment, confirming the diagnosis to initiate chronic CCB therapy.',
        closureScenario: 'Acetylcholine provocation induced severe focal spasm in the LAD with symptoms. Reversed with IC nitroglycerin.',
        nextStepsQuiz: {
          question: 'Following the procedure, which class of medication must be strictly avoided in this patient?',
          options: [
            { label: 'Non-selective Beta-blockers (e.g. Propranolol)', isCorrect: true, explanation: 'Leaves alpha-receptors unopposed, exacerbating coronary vasospasm.' },
            { label: 'Calcium channel blockers', isCorrect: false },
            { label: 'Long-acting nitrates', isCorrect: false },
            { label: 'Statins', isCorrect: false }
          ]
        }
      },
      {
        title: 'Guidewire Fracture',
        microScenario: 'During complex CTO PCI, the distal 2cm of a polymer-jacketed guidewire snaps and remains in the distal vessel.',
        trigger: 'Retained broken guidewire fragment in a coronary artery.',
        decision: 'If it lies entirely in the distal vessel without protruding into the main branch or aorta, deploy a stent over it to trap it against the vessel wall (crushing).',
        pitfall: 'Aggressively trying to snare a small piece far distally, risking vessel rupture and severe dissection.',
        rationale: 'Stenting over the retained wire safely excludes it from the lumen, preventing thrombosis or embolization.',
        closureScenario: 'A drug-eluting stent was deployed over the broken wire segment, effectively pinning it to the wall without flow limitation.',
        nextStepsQuiz: {
          question: 'The fracture is successfully pinned. The patient asks what this means for their long-term health. What is the appropriate response?',
          options: [
            { label: 'It requires open heart surgery immediately.', isCorrect: false },
            { label: 'The pinned wire fragment is permanently isolated and generally harmless, managed similarly to standard stenting.', isCorrect: true, explanation: 'Crushed wires become endothelialized like the stent struts.' },
            { label: 'They must take Warfarin for the rest of their life.', isCorrect: false },
            { label: 'Do nothing and pretend it did not happen.', isCorrect: false }
          ]
        }
      },
      {
        title: 'Fractional Flow Reserve (FFR) Misinterpretation',
        microScenario: '50-year-old with 60% LAD stenosis. FFR measured at 0.85 during resting state, but drops to 0.75 after IV Adenosine.',
        trigger: 'Intermediate stenosis with positive FFR (≤0.80) after maximal hyperemia.',
        decision: 'Proceed with PCI, as the lesion is hemodynamically significant during stress.',
        pitfall: 'Relying solely on the resting ratio (0.85) without achieving maximal microvascular vasodilation with Adenosine.',
        rationale: 'FFR relies on maximal hyperemia to assess the true pressure drop across a stenosis without microvascular resistance confounding it.',
        closureScenario: 'Stent placed based on FFR 0.75. Post-intervention FFR normalized to 0.94, confirming adequate revascularization.',
        nextStepsQuiz: {
          question: 'What condition might cause a falsely NORMAL FFR (>0.80) despite a truly severe epicardial stenosis?',
          options: [
            { label: 'Severe microvascular dysfunction (e.g., prior infarction in that territory)', isCorrect: true, explanation: 'If the microvasculature cannot dilate to increase flow, the pressure drop across the stenosis will be minimal.' },
            { label: 'Tachycardia', isCorrect: false },
            { label: 'Left ventricular hypertrophy alone', isCorrect: false },
            { label: 'Mild renal impairment', isCorrect: false }
          ]
        }
      }
    ]
  }
];
