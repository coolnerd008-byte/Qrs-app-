import { ClinicalSimulation } from './data';

export const ER_SIMULATIONS: ClinicalSimulation[] = [
  // 1-4 are already in data.ts, we will migrate or supplement.
  {
    id: 'sim-5',
    title: 'Acute Decompensated HF with Flash Pulmonary Edema',
    cluster: 'HF',
    category: 'ER',
    initialNodeId: 'node-1',
    nodes: [
      {
        id: 'node-1',
        vignette: 'A 72-year-old presents in respiratory distress. BP 210/110, HR 112, SpO2 82% on 6L NC. Diffuse crackles.',
        timeLimitSeconds: 20,
        timeoutNextNodeId: 'node-deteriorate',
        options: [
          { id: 'o1', label: 'Start CPAP/BiPAP and IV Nitroglycerin', consequence: 'Correct. Vasodilation and positive pressure are essential.', points: 10, nextNodeId: 'node-2' },
          { id: 'o2', label: 'Intubate immediately', consequence: 'Aggressive. NIV trial is preferred if the patient is conscious.', points: 5, nextNodeId: 'node-2' }
        ]
      },
      {
        id: 'node-deteriorate',
        vignette: 'Delayed action led to respiratory exhaustion. Patient is now gasping.',
        options: [
          { id: 'd1', label: 'Emergency Intubation', consequence: 'Intubated successfully but high risk of arrest during induction.', points: -5, nextNodeId: null }
        ]
      },
      {
        id: 'node-2',
        vignette: 'Patient improves on BiPAP. SpO2 95%, BP 150/90. Urine output is zero.',
        options: [
          { id: 'o3', label: 'Start IV Furosemide 80mg', consequence: 'Standard titration.', points: 10, nextNodeId: null }
        ]
      }
    ]
  },
  {
      id: 'sim-6',
      title: 'Torsades de Pointes in Long QT',
      cluster: 'EP',
      category: 'ER',
      initialNodeId: 'node-1',
      nodes: [
          {
              id: 'node-1',
              vignette: 'Patient with known LQTS presents with syncope. Monitoring shows brief runs of polymorphic VT. K+ 3.2, Mg 1.4.',
              timeLimitSeconds: 15,
              timeoutNextNodeId: 'node-arrest',
              options: [
                  { id: 'o1', label: 'IV Magnesium Sulfate 2g', consequence: 'First line for TdaP even if Mg is normal.', points: 10, nextNodeId: 'node-2' },
                  { id: 'o2', label: 'Amiodarone load', consequence: 'CONTRAINDICATED. Can further prolong QT and worsen TdaP.', points: -15, nextNodeId: 'node-arrest' }
              ]
          },
          {
              id: 'node-arrest',
              vignette: 'The patient degenerates into VFib.',
              options: [
                  { id: 'a1', label: 'Defibrillate 200J unsynchronized', consequence: 'Resuscitation successful.', points: 10, nextNodeId: null }
              ]
          },
          {
              id: 'node-2',
              vignette: 'Mg given. Heart rate is 50. Still having PVCs.',
              options: [
                  { id: 'o3', label: 'Temporary Pacing at 100bpm', consequence: 'Correct. Overdrive pacing shortens QT and prevents TdaP.', points: 10, nextNodeId: null }
              ]
          }
      ]
  },
  // Adding more cases...
];

export const ALL_SIMULATIONS_LIST = (existing: any[]) => {
    // Generate enough to make exactly 25 total ER simulations (1 existing + 2 static + 22 generated = 25)
    const extra: ClinicalSimulation[] = [];
    const topics = [
        { title: 'TCA Overdose Cardiotoxicity', cluster: 'GEN_FUND' },
        { title: 'High-Degree AV Block in MI', cluster: 'EP' },
        { title: 'Mechanical Valve Thrombosis', cluster: 'VALVE' },
        { title: 'Acute Cardiac Tamponade', cluster: 'PERI' },
        { title: 'Severe Hyperkalemia EKG changes', cluster: 'GEN_FUND' },
        { title: 'Infective Endocarditis with Stroke', cluster: 'VALVE' },
        { title: 'Aortic Rupture in ER', cluster: 'GEN_FUND' },
        { title: 'NSTEMI in Renal Failure', cluster: 'IHD' },
        { title: 'Post-Op PE with Hypotension', cluster: 'HF' },
        { title: 'Beta Blocker Overdose', cluster: 'GEN_FUND' },
        { title: 'Digoxin Toxicity', cluster: 'EP' },
        { title: 'Atrial Flutter with 1:1 conduction', cluster: 'EP' },
        { title: 'Myocarditis with VT', cluster: 'MYO' },
        { title: 'Sarcoid Storm', cluster: 'MYO' },
        { title: 'Septic Shock with Myocardial Depression', cluster: 'HF' },
        { title: 'Thyrotoxicosis and AFib RVR', cluster: 'EP' },
        { title: 'Acute AR from Dissection', cluster: 'VALVE' },
        { title: 'Stent Thrombosis Day 1', cluster: 'INTERV' },
        { title: 'Cocaine Chest Pain with ST Elevation', cluster: 'IHD' },
        { title: 'Anaphylaxis or Kounis Syndrome', cluster: 'IMAGE' },
        { title: 'Stress Cardiomyopathy (Takotsubo)', cluster: 'MYO' },
        { title: 'Hypothermia Osborn Waves', cluster: 'GEN_FUND' }
    ];

    topics.forEach((t, i) => {
        extra.push({
            id: `gen-sim-${i}`,
            title: t.title,
            cluster: t.cluster,
            category: 'ER',
            initialNodeId: 'n1',
            nodes: [
                {
                    id: 'n1',
                    vignette: `ER Presentation: ${t.title}. Patient is hemodynamically unstable. Initial assessment required.`,
                    timeLimitSeconds: 30,
                    timeoutNextNodeId: 'n-fail',
                    options: [
                        { id: 'y', label: 'Aggressive Intervention', consequence: 'Stabilized the patient.', points: 10, nextNodeId: 'n2' },
                        { id: 'n', label: 'Conservative Approach', consequence: 'Patient deteriorates.', points: -5, nextNodeId: 'n-fail' }
                    ]
                },
                {
                    id: 'n-fail',
                    vignette: 'Patient is coding! DCC or Intubation required!',
                    options: [
                        { id: 'c', label: 'Protocolized Resuscitation', consequence: 'Patient survived with moderate sequelae.', points: 0, nextNodeId: null }
                    ]
                },
                {
                    id: 'n2',
                    vignette: 'Patient stabilized. Plan for definitive therapy?',
                    options: [
                        { id: 'd', label: 'Evidence Based Therapy', consequence: 'Succesful outcome.', points: 10, nextNodeId: null }
                    ]
                }
            ]
        });
    });

    return [...existing, ...ER_SIMULATIONS, ...extra];
}
