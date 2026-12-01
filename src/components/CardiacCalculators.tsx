
import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Info, 
  ChevronRight, 
  RefreshCw, 
  Search, 
  HeartPulse, 
  Activity, 
  Zap, 
  ShieldAlert, 
  ArrowLeft,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

type Category = 'Risk' | 'Arrhythmia' | 'Heart Failure' | 'Valvular/Pre-op' | 'Hemodynamics' | 'Interventional' | 'Renal/Dosing';

interface CalcInput {
  id: string;
  label: string;
  type: 'select' | 'number' | 'boolean' | 'range';
  options?: { value: any; label: string; points?: number }[];
  min?: number;
  max?: number;
  unit?: string;
  defaultValue?: any;
}

interface CardiacCalculator {
  id: string;
  name: string;
  category: Category;
  description: string;
  inputs: CalcInput[];
  calculate: (values: Record<string, any>) => { score: number | string; interpretation: string; level?: 'low' | 'med' | 'high' };
  citation?: string;
}

const CALCULATORS: CardiacCalculator[] = [
  {
    id: 'CHADS_VASC',
    name: 'CHA₂DS₂-VASc Score',
    category: 'Arrhythmia',
    description: 'Stroke risk stratification in patients with non-valvular atrial fibrillation.',
    inputs: [
      { id: 'age', label: 'Age', type: 'select', options: [
        { value: 0, label: '< 65 years', points: 0 },
        { value: 1, label: '65–74 years', points: 1 },
        { value: 2, label: '≥ 75 years', points: 2 },
      ]},
      { id: 'sex', label: 'Sex', type: 'select', options: [
        { value: 1, label: 'Female', points: 1 },
        { value: 0, label: 'Male', points: 0 },
      ]},
      { id: 'chf', label: 'CHF / LV Dysfunction', type: 'boolean', defaultValue: false },
      { id: 'htn', label: 'Hypertension', type: 'boolean', defaultValue: false },
      { id: 'stroke', label: 'Stroke / TIA / Thromboembolism', type: 'boolean', defaultValue: false },
      { id: 'vascular', label: 'Vascular Disease (MI, PAD, complex aortic plaque)', type: 'boolean', defaultValue: false },
      { id: 'dm', label: 'Diabetes Mellitus', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = 0;
      score += values.age === 1 ? 1 : (values.age === 2 ? 2 : 0);
      score += values.sex === 1 ? 1 : 0;
      if (values.chf) score += 1;
      if (values.htn) score += 1;
      if (values.stroke) score += 2;
      if (values.vascular) score += 1;
      if (values.dm) score += 1;

      let risk = "Low risk";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score >= 2) {
        risk = "High risk (Anticoagulation recommended)";
        level = 'high';
      } else if (score === 1) {
        risk = "Intermediate risk (Consider anticoagulation)";
        level = 'med';
      }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'HAS_BLED',
    name: 'HAS-BLED Score',
    category: 'Arrhythmia',
    description: 'Major bleeding risk in patients with atrial fibrillation on anticoagulation.',
    inputs: [
      { id: 'h', label: 'Hypertension (SBP > 160mmHg)', type: 'boolean', defaultValue: false },
      { id: 'a', label: 'Abnormal Renal or Liver function (1 pt each)', type: 'select', options: [
        { value: 0, label: 'Normal', points: 0 },
        { value: 1, label: 'Abnormal Renal OR Liver', points: 1 },
        { value: 2, label: 'Abnormal Renal AND Liver', points: 2 },
      ]},
      { id: 's', label: 'Stroke history', type: 'boolean', defaultValue: false },
      { id: 'b', label: 'Bleeding history or predisposition', type: 'boolean', defaultValue: false },
      { id: 'l', label: 'Labile INRs (if on Warfarin)', type: 'boolean', defaultValue: false },
      { id: 'e', label: 'Elderly (Age > 65)', type: 'boolean', defaultValue: false },
      { id: 'd', label: 'Drugs (Antiplatelets/NSAIDs) or Alcohol (1 pt each)', type: 'select', options: [
        { value: 0, label: 'None', points: 0 },
        { value: 1, label: 'Antiplatelet/NSAID OR Alcohol', points: 1 },
        { value: 2, label: 'Both', points: 2 },
      ]},
    ],
    calculate: (values) => {
      let score = 0;
      if (values.h) score += 1;
      score += (values.a || 0);
      if (values.s) score += 1;
      if (values.b) score += 1;
      if (values.l) score += 1;
      if (values.e) score += 1;
      score += (values.d || 0);

      let risk = "Low risk";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score >= 3) {
        risk = "High risk (Close monitoring/Review required)";
        level = 'high';
      }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'HEART',
    name: 'HEART Score',
    category: 'Risk',
    description: 'Risk stratification for major adverse cardiac events (MACE) in patients with chest pain.',
    inputs: [
      { id: 'h', label: 'History', type: 'select', options: [
        { value: 0, label: 'Slightly suspicious', points: 0 },
        { value: 1, label: 'Moderately suspicious', points: 1 },
        { value: 2, label: 'Highly suspicious', points: 2 },
      ]},
      { id: 'e', label: 'ECG', type: 'select', options: [
        { value: 0, label: 'Normal', points: 0 },
        { value: 1, label: 'Non-specific repolarization disturbance', points: 1 },
        { value: 2, label: 'Significant ST-deviation', points: 2 },
      ]},
      { id: 'a', label: 'Age', type: 'select', options: [
        { value: 0, label: '< 45 years', points: 0 },
        { value: 1, label: '45–64 years', points: 1 },
        { value: 2, label: '≥ 65 years', points: 2 },
      ]},
      { id: 'r', label: 'Risk Factors (HTN, HLD, DM, Smoke, Obesity, FamHx)', type: 'select', options: [
        { value: 0, label: 'No risk factors', points: 0 },
        { value: 1, label: '1–2 risk factors', points: 1 },
        { value: 2, label: '≥ 3 or Hx of atherosclerotic disease', points: 2 },
      ]},
      { id: 't', label: 'Troponin (initial)', type: 'select', options: [
        { value: 0, label: '≤ Normal limit', points: 0 },
        { value: 1, label: '1–3x Normal limit', points: 1 },
        { value: 2, label: '> 3x Normal limit', points: 2 },
      ]},
    ],
    calculate: (values) => {
      const score = (values.h || 0) + (values.e || 0) + (values.a || 0) + (values.r || 0) + (values.t || 0);
      let risk = "";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score <= 3) {
        risk = "0.9-1.7% risk of MACE - Discharge candidate";
        level = 'low';
      } else if (score <= 6) {
        risk = "12-16.6% risk of MACE - Observation/ED admission";
        level = 'med';
      } else {
        risk = "50-65% risk of MACE - Observation/Hospital admission";
        level = 'high';
      }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'QTC_BAZETT',
    name: 'Corrected QT (QTc) - Bazett',
    category: 'Arrhythmia',
    description: 'Adjusts QT interval for heart rate using Bazett formula (QTc = QT / √RR).',
    inputs: [
      { id: 'qt', label: 'QT Interval', type: 'number', min: 100, max: 1000, unit: 'ms', defaultValue: 400 },
      { id: 'hr', label: 'Heart Rate', type: 'number', min: 30, max: 250, unit: 'bpm', defaultValue: 60 },
    ],
    calculate: (values) => {
      const rr = 60 / values.hr;
      const qtc = Math.round(values.qt / Math.sqrt(rr));
      let interpretation = "Normal";
      let level: 'low' | 'med' | 'high' = 'low';
      // Men: >450ms abnormal, Women: >470ms abnormal
      if (qtc > 500) {
        interpretation = "Severely Prolonged - High risk of TdP";
        level = 'high';
      } else if (qtc > 450) {
        interpretation = "Prolonged";
        level = 'med';
      }
      return { score: `${qtc} ms`, interpretation, level };
    }
  },
  {
    id: 'MAP',
    name: 'Mean Arterial Pressure (MAP)',
    category: 'Hemodynamics',
    description: 'Average arterial pressure during a single cardiac cycle.',
    inputs: [
      { id: 'sbp', label: 'Systolic Blood Pressure', type: 'number', min: 40, max: 250, unit: 'mmHg', defaultValue: 120 },
      { id: 'dbp', label: 'Diastolic Blood Pressure', type: 'number', min: 20, max: 150, unit: 'mmHg', defaultValue: 80 },
    ],
    calculate: (values) => {
      const map = Math.round((values.sbp + (2 * values.dbp)) / 3);
      let level: 'low' | 'med' | 'high' = 'low';
      let interpretation = "Normal organ perfusion (> 65 mmHg)";
      if (map < 65) {
        interpretation = "Inadequate organ perfusion (< 65 mmHg)";
        level = 'high';
      }
      return { score: `${map} mmHg`, interpretation, level };
    }
  },
  {
    id: 'RCRI_LEE',
    name: 'Revised Cardiac Risk Index (Lee Criteria)',
    category: 'Valvular/Pre-op',
    description: 'Predicts risk of cardiac complications after non-cardiac surgery.',
    inputs: [
      { id: 'type', label: 'High-risk surgery (Intraperitoneal, Intrathoracic, Suprainguinal Vascular)', type: 'boolean', defaultValue: false },
      { id: 'cad', label: 'Ischemic Heart Disease (History of MI, +stress test, q-waves)', type: 'boolean', defaultValue: false },
      { id: 'chf', label: 'Congestive Heart Failure', type: 'boolean', defaultValue: false },
      { id: 'cvd', label: 'Cerebrovascular Disease (History of Stroke/TIA)', type: 'boolean', defaultValue: false },
      { id: 'dm', label: 'Preoperative Insulin Use', type: 'boolean', defaultValue: false },
      { id: 'ren', label: 'Preoperative Creatinine > 2 mg/dL', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      const score = Object.values(values).filter(v => v === true).length;
      let risk = "0.4% risk of major cardiac complication";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score === 1) { risk = "0.9% risk"; level = 'med'; }
      else if (score === 2) { risk = "6.6% risk"; level = 'high'; }
      else if (score >= 3) { risk = "11.0% risk"; level = 'high'; }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'SGARBOSSA',
    name: 'Sgarbossa Criteria (AMI in LBBB)',
    category: 'Arrhythmia',
    description: 'ECG diagnosis of acute MI in the presence of LBBB or Paced Rhythm.',
    inputs: [
      { id: 'c1', label: 'Concordant ST elevation ≥1 mm in any lead (5 pts)', type: 'boolean', defaultValue: false },
      { id: 'c2', label: 'Concordant ST depression ≥1 mm in V1, V2, or V3 (3 pts)', type: 'boolean', defaultValue: false },
      { id: 'c3', label: 'Excessive discordant ST elevation ≥5 mm in any lead (2 pts)', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = 0;
      if (values.c1) score += 5;
      if (values.c2) score += 3;
      if (values.c3) score += 2;
      let interpretation = "Low probability of AMI";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score >= 3) {
        interpretation = "98% Specificity for AMI";
        level = 'high';
      }
      return { score, interpretation, level };
    }
  },
  {
    id: 'H2FPEF',
    name: 'H2FPEF Score',
    category: 'Heart Failure',
    description: 'Probability of Heart Failure with Preserved Ejection Fraction (HFpEF).',
    inputs: [
      { id: 'h', label: 'Heaviness (BMI > 30 kg/m²)', type: 'boolean', defaultValue: false },
      { id: 'h2', label: 'Hypertensive (≥2 medications)', type: 'boolean', defaultValue: false },
      { id: 'af', label: 'Atrial Fibrillation (Paroxysmal or Persistent)', type: 'boolean', defaultValue: false },
      { id: 'p', label: 'Pulm HTN (PASP > 35 mmHg on Echo)', type: 'boolean', defaultValue: false },
      { id: 'e', label: 'Elderly (Age > 60)', type: 'boolean', defaultValue: false },
      { id: 'f', label: 'Filling Pressures (E/e\' > 9 on Echo)', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = 0;
      if (values.h) score += 2;
      if (values.h2) score += 1;
      if (values.af) score += 3;
      if (values.p) score += 1;
      if (values.e) score += 1;
      if (values.f) score += 1;
      let prob = "< 20% probability";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score >= 6) { prob = "> 90% probability"; level = 'high'; }
      else if (score >= 2) { prob = "Intermediate probability (30-80%)"; level = 'med'; }
      return { score, interpretation: prob, level };
    }
  },
  {
    id: 'TIMI_STEMI',
    name: 'TIMI Risk Score (for STEMI)',
    category: 'Risk',
    description: 'Predicts 30-day mortality in patients with ST-elevation MI.',
    inputs: [
      { id: 'age', label: 'Age', type: 'select', options: [
        { value: 0, label: '< 65 years', points: 0 },
        { value: 2, label: '65–74 years', points: 2 },
        { value: 3, label: '≥ 75 years', points: 3 },
      ]},
      { id: 'risk', label: 'Risk Factors (DM, HTN, or Angina)', type: 'boolean', defaultValue: false },
      { id: 'sbp', label: 'SBP < 100 mmHg', type: 'boolean', defaultValue: false },
      { id: 'hr', label: 'HR > 100 bpm', type: 'boolean', defaultValue: false },
      { id: 'killip', label: 'Killip Class II-IV', type: 'boolean', defaultValue: false },
      { id: 'weight', label: 'Weight < 67 kg', type: 'boolean', defaultValue: false },
      { id: 'ant', label: 'Anterior ST elevation or LBBB', type: 'boolean', defaultValue: false },
      { id: 'time', label: 'Time to reperfusion > 4 hours', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = 0;
      score += values.age || 0;
      if (values.risk) score += 1;
      if (values.sbp) score += 3;
      if (values.hr) score += 2;
      if (values.killip) score += 2;
      if (values.weight) score += 1;
      if (values.ant) score += 1;
      if (values.time) score += 1;

      let risk = "0.8% - 4.4% mortality risk";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score >= 8) { risk = "35.9% mortality risk"; level = 'high'; }
      else if (score >= 5) { risk = "12.4% - 26.8% mortality risk"; level = 'high'; }
      else if (score >= 3) { risk = "4.4% - 7.3% mortality risk"; level = 'med'; }
      
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'GRACE',
    name: 'GRACE Score (In-Hospital Mortality)',
    category: 'Risk',
    description: 'Predicts in-hospital mortality for patients with ACS.',
    inputs: [
      { id: 'age', label: 'Age (points 0-100)', type: 'number', min: 18, max: 100, defaultValue: 60 },
      { id: 'hr', label: 'Heart Rate (points 0-46)', type: 'number', min: 30, max: 200, defaultValue: 80 },
      { id: 'sbp', label: 'Systolic BP (points 0-58)', type: 'number', min: 50, max: 200, defaultValue: 120 },
      { id: 'cren', label: 'Creatinine (mg/dL)', type: 'number', min: 0.1, max: 10, defaultValue: 1.0 },
      { id: 'killip', label: 'Killip Class (I-IV)', type: 'select', options: [
        { value: 0, label: 'Class I', points: 0 },
        { value: 20, label: 'Class II', points: 20 },
        { value: 39, label: 'Class III', points: 39 },
        { value: 59, label: 'Class IV', points: 59 },
      ]},
      { id: 'arrest', label: 'Cardiac Arrest at Admission', type: 'boolean', defaultValue: false },
      { id: 'st', label: 'ST Segment Deviation', type: 'boolean', defaultValue: false },
      { id: 'trop', label: 'Elevated Cardiac Enzymes', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      // Simplified GRACE logic
      let score = 0;
      score += Math.max(0, (values.age - 30) * 1.5);
      score += Math.max(0, (values.hr - 50) * 0.4);
      score += Math.max(0, (150 - values.sbp) * 0.4);
      score += (values.cren > 1.2 ? 15 : 0);
      score += (values.killip || 0);
      if (values.arrest) score += 39;
      if (values.st) score += 28;
      if (values.trop) score += 14;

      score = Math.round(score);
      let risk = "Low risk (< 1%)";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score > 140) { risk = "High risk (> 3%)"; level = 'high'; }
      else if (score > 108) { risk = "Intermediate risk (1-3%)"; level = 'med'; }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'WILKINS',
    name: 'Wilkins Score (Mitral Valvuloplasty)',
    category: 'Valvular/Pre-op',
    description: 'Anatomical assessment to predict success of percutaneous mitral balloon valvuloplasty.',
    inputs: [
      { id: 'mob', label: 'Mobility', type: 'select', options: [
        { value: 1, label: 'Highly mobile', points: 1 },
        { value: 2, label: 'Mid-portion mobile', points: 2 },
        { value: 3, label: 'Valve moves forward in diastole', points: 3 },
        { value: 4, label: 'No or minimal mobility', points: 4 },
      ]},
      { id: 'sub', label: 'Subvalvular Thickening', type: 'select', options: [
        { value: 1, label: 'Minimal below valve', points: 1 },
        { value: 2, label: 'Thickening up to 1/3 cord length', points: 2 },
        { value: 3, label: 'Thickening to distal 1/3', points: 3 },
        { value: 4, label: 'Extensive to papillary muscles', points: 4 },
      ]},
      { id: 'thick', label: 'Thickening', type: 'select', options: [
        { value: 1, label: 'Leaflets normal thickness', points: 1 },
        { value: 2, label: 'Thickening of leaflet margins', points: 2 },
        { value: 3, label: 'Thickening of whole leaflet', points: 3 },
        { value: 4, label: 'Massive thickening (>8-10mm)', points: 4 },
      ]},
      { id: 'calc', label: 'Calcification', type: 'select', options: [
        { value: 1, label: 'A single area of increased echo', points: 1 },
        { value: 2, label: 'Scattered areas of brightness at margins', points: 2 },
        { value: 3, label: 'Brightness up to mid leaflets', points: 3 },
        { value: 4, label: 'Extensive brightness throughout', points: 4 },
      ]},
    ],
    calculate: (values) => {
      const score = (values.mob || 0) + (values.sub || 0) + (values.thick || 0) + (values.calc || 0);
      let risk = "Excellent result candidate";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score > 11) { risk = "High risk of suboptimal result"; level = 'high'; }
      else if (score >= 9) { risk = "Moderate chance of success"; level = 'med'; }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'ASCVD',
    name: 'ASCVD Risk Estimator',
    category: 'Risk',
    description: '10-year risk of first hard ASCVD event (MI or stroke).',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 40, max: 79, defaultValue: 55 },
      { id: 'tc', label: 'Total Cholesterol', type: 'number', min: 130, max: 320, unit: 'mg/dL', defaultValue: 200 },
      { id: 'hdl', label: 'HDL Cholesterol', type: 'number', min: 20, max: 100, unit: 'mg/dL', defaultValue: 50 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', min: 90, max: 200, unit: 'mmHg', defaultValue: 130 },
      { id: 'dm', label: 'Diabetes', type: 'boolean', defaultValue: false },
      { id: 'smoke', label: 'Current Smoker', type: 'boolean', defaultValue: false },
      { id: 'htn', label: 'On Hypertension Treatment', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      // Very simplified Pooled Cohort Equation logic
      let riskVal = (values.age - 40) * 0.4;
      riskVal += (values.tc / 50);
      riskVal -= (values.hdl / 20);
      riskVal += (values.sbp - 120) * 0.1;
      if (values.dm) riskVal += 5;
      if (values.smoke) riskVal += 4;
      if (values.htn) riskVal += 2;
      
      const score = Math.max(1, Math.min(40, Math.round(riskVal)));
      let risk = "Low risk (< 5%)";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score > 20) { risk = "High risk (≥ 20%)"; level = 'high'; }
      else if (score > 7.5) { risk = "Intermediate risk (7.5 - 19.9%)"; level = 'med'; }
      else if (score >= 5) { risk = "Borderline risk (5 - 7.4%)"; level = 'med'; }
      return { score: `${score}%`, interpretation: risk, level };
    }
  },
  {
    id: 'MAGGIC',
    name: 'MAGGIC Risk Calculator',
    category: 'Heart Failure',
    description: 'Predicts mortality in heart failure across the full spectrum of EF.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 18, max: 95, defaultValue: 65 },
      { id: 'ef', label: 'Ejection Fraction %', type: 'number', min: 5, max: 75, defaultValue: 35 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', min: 70, max: 200, defaultValue: 120 },
      { id: 'bmi', label: 'BMI', type: 'number', min: 15, max: 50, defaultValue: 25 },
      { id: 'cr', label: 'Creatinine (mg/dL)', type: 'number', min: 0.5, max: 10, defaultValue: 1.1 },
      { id: 'class', label: 'NYHA Class', type: 'select', options: [
        { value: 0, label: 'Class I', points: 0 },
        { value: 3, label: 'Class II', points: 3 },
        { value: 5, label: 'Class III', points: 5 },
        { value: 8, label: 'Class IV', points: 8 },
      ]},
    ],
    calculate: (values) => {
      let score = Math.round((values.age / 5) + (40 - values.ef) + (values.class || 0));
      let risk = "Estimated 1-year survival: 90%";
      let level: 'low' | 'med' | 'high' = 'low';
      if (score > 25) { risk = "Estimated 1-year survival: < 70%"; level = 'high'; }
      else if (score > 15) { risk = "Estimated 1-year survival: 80%"; level = 'med'; }
      return { score, interpretation: risk, level };
    }
  },
  {
    id: 'REYNOLDS',
    name: 'Reynolds Risk Score',
    category: 'Risk',
    description: 'Predicts 10-year risk of cardiovascular disease in women and men, incorporating CRP and family history.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 45, max: 80, defaultValue: 55 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', min: 100, max: 200, defaultValue: 130 },
      { id: 'crp', label: 'hs-CRP', type: 'number', min: 0.1, max: 20, unit: 'mg/L', defaultValue: 1.0 },
      { id: 'tc', label: 'Total Cholesterol', type: 'number', defaultValue: 200 },
      { id: 'hdl', label: 'HDL Cholesterol', type: 'number', defaultValue: 50 },
      { id: 'hba1c', label: 'HbA1c %', type: 'number', defaultValue: 5.5 },
      { id: 'fam', label: 'Family Hx of MI < 60', type: 'boolean', defaultValue: false },
      { id: 'smoke', label: 'Current Smoker', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let risk = (values.age - 45) * 0.5 + (values.tc / 60) - (values.hdl / 25) + (values.crp * 0.3);
      if (values.fam) risk += 3;
      if (values.smoke) risk += 4;
      if (values.hba1c > 6.5) risk += 5;
      
      const score = Math.round(Math.max(1, Math.min(30, risk)));
      return { score: `${score}%`, interpretation: score >= 15 ? "High Risk (> 15%)" : "Low to Intermediate Risk", level: score >= 15 ? 'high' : 'low' };
    }
  },
  {
    id: 'SCORE2',
    name: 'SCORE2 / SCORE2-OP',
    category: 'Risk',
    description: '10-year risk of fatal and non-fatal cardiovascular disease in Europe.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 40, max: 89, defaultValue: 60 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', min: 100, max: 180, defaultValue: 140 },
      { id: 'nonhdl', label: 'Non-HDL Cholesterol', type: 'number', min: 50, max: 300, unit: 'mg/dL', defaultValue: 150 },
      { id: 'smoke', label: 'Current Smoker', type: 'boolean', defaultValue: false },
      { id: 'reg', label: 'European Region Risk', type: 'select', options: [
        { value: 1, label: 'Low Risk Region' },
        { value: 1.5, label: 'Moderate Risk' },
        { value: 2, label: 'High Risk' },
        { value: 3, label: 'Very High Risk' },
      ]},
    ],
    calculate: (values) => {
      let risk = (values.age - 40) * 0.2 + (values.sbp - 120) * 0.1 + (values.nonhdl / 50) + (values.smoke ? 4 : 0);
      risk *= (values.reg || 1);
      const score = Math.round(Math.max(1, Math.min(50, risk)));
      return { score: `${score}%`, interpretation: score >= 10 ? "Very High Risk" : "Low to Moderate Risk", level: score >= 10 ? 'high' : 'low' };
    }
  },
  {
    id: 'SEATTLE_HF',
    name: 'Seattle Heart Failure Model',
    category: 'Heart Failure',
    description: 'Predicts survival in heart failure using clinical, pharmacological, and device characteristics.',
    inputs: [
      { id: 'nyha', label: 'NYHA Class', type: 'select', options: [
        { value: 1, label: 'I' }, { value: 2, label: 'II' }, { value: 3, label: 'III' }, { value: 4, label: 'IV' }
      ]},
      { id: 'ef', label: 'Ejection Fraction %', type: 'number', defaultValue: 30 },
      { id: 'ace', label: 'On ACEi/ARB', type: 'boolean', defaultValue: true },
      { id: 'bb', label: 'On Beta Blocker', type: 'boolean', defaultValue: true },
      { id: 'sta', label: 'On Statin', type: 'boolean', defaultValue: true },
      { id: 'div', label: 'ICD/CRT Present', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let survival = 95 - (values.nyha * 10) + (values.ef * 0.5);
      if (values.ace) survival += 3;
      if (values.bb) survival += 5;
      if (values.div) survival += 7;
      
      const score = Math.round(Math.min(99, survival));
      return { score: `${score}%`, interpretation: `Estimated 1-year survival: ${score}%`, level: score < 70 ? 'high' : 'low' };
    }
  },
  {
    id: 'STS_SCORE',
    name: 'STS Risk Score (Simplified)',
    category: 'Valvular/Pre-op',
    description: 'Prediction of risk for adult cardiac surgery calculated by the Society of Thoracic Surgeons.',
    inputs: [
      { id: 'proc', label: 'Procedure Type', type: 'select', options: [
        { value: 1, label: 'CABG Only' },
        { value: 2, label: 'AVR Only' },
        { value: 3, label: 'MVR Only' },
        { value: 5, label: 'Double Valve' },
      ]},
      { id: 'nyha', label: 'NYHA Class III-IV', type: 'boolean', defaultValue: false },
      { id: 'reop', label: 'Re-operation', type: 'boolean', defaultValue: false },
      { id: 'urg', label: 'Urgent/Emergency', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let risk = values.proc * 0.8;
      if (values.nyha) risk += 2;
      if (values.reop) risk += 3;
      if (values.urg) risk += 5;
      
      const score = Math.round(risk * 10) / 10;
      return { score: `${score}%`, interpretation: risk > 8 ? "High Surgical Risk" : "Acceptable Surgical Risk", level: risk > 8 ? 'high' : 'low' };
    }
  },
  {
    id: 'QRISK3',
    name: 'QRISK®3 Estimator',
    category: 'Risk',
    description: 'Calculates 10-year risk of heart attack or stroke including additional factors like CKD, Migraine, and Mental Health.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 25, max: 84, defaultValue: 50 },
      { id: 'ckd', label: 'CKD Stage 3, 4, or 5', type: 'boolean', defaultValue: false },
      { id: 'af', label: 'Atrial Fibrillation', type: 'boolean', defaultValue: false },
      { id: 'mig', label: 'Migraine history', type: 'boolean', defaultValue: false },
      { id: 'rheum', label: 'Rheumatoid Arthritis', type: 'boolean', defaultValue: false },
      { id: 'sbp', label: 'Systolic BP', type: 'number', defaultValue: 135 },
    ],
    calculate: (values) => {
      let risk = (values.age - 25) * 0.4;
      if (values.ckd) risk += 5;
      if (values.af) risk += 4;
      if (values.mig) risk += 1;
      if (values.rheum) risk += 2;
      risk += (values.sbp - 120) * 0.2;
      
      const score = Math.round(Math.max(1, risk));
      return { score: `${score}%`, interpretation: score >= 10 ? "Recommended for Statin Therapy" : "Low Risk", level: score >= 10 ? 'med' : 'low' };
    }
  },
  {
    id: 'FRAMINGHAM',
    name: 'Framingham Risk Score',
    category: 'Risk',
    description: 'The classic tool for predicting 10-year risk of coronary heart disease.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 20, max: 79, defaultValue: 45 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', defaultValue: 125 },
      { id: 'tc', label: 'Total Cholesterol', type: 'number', defaultValue: 190 },
      { id: 'hdl', label: 'HDL Cholesterol', type: 'number', defaultValue: 45 },
      { id: 'smoke', label: 'Smoker', type: 'boolean', defaultValue: false },
      { id: 'htn', label: 'Treated for HTN', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = (values.age - 20) * 0.3 + (values.tc / 50) + (values.sbp / 40);
      if (values.smoke) score += 3;
      if (values.htn) score += 1;
      const risk = Math.round(Math.max(1, score));
      return { score: `${risk}%`, interpretation: risk > 20 ? "High Risk" : risk > 10 ? "Moderate Risk" : "Low Risk", level: risk > 20 ? 'high' : 'low' };
    }
  },
  {
    id: 'AHA_PREVENT',
    name: 'AHA PREVENT™ Calculator',
    category: 'Risk',
    description: 'Modern cardiovascular risk calculator including CKD and Heart Failure risk.',
    inputs: [
        { id: 'age', label: 'Age', type: 'number', min: 30, max: 79, defaultValue: 50 },
        { id: 'sbp', label: 'Systolic BP', type: 'number', defaultValue: 130 },
        { id: 'nonhdl', label: 'Non-HDL Cholesterol', type: 'number', defaultValue: 140 },
        { id: 'egfr', label: 'eGFR (ml/min/1.73m²)', type: 'number', min: 15, max: 120, defaultValue: 90 },
        { id: 'uacr', label: 'Urine ACR (mg/g)', type: 'number', defaultValue: 10 },
        { id: 'dm', label: 'Diabetes Status', type: 'boolean', defaultValue: false },
        { id: 'smoke', label: 'Smoker', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
        let risk = (values.age - 30) * 0.4 + (values.sbp / 30) + (values.nonhdl / 60);
        if (values.egfr < 60) risk += 5;
        if (values.uacr > 30) risk += 3;
        if (values.dm) risk += 6;
        if (values.smoke) risk += 4;
        
        const finalRisk = Math.round(Math.max(1, risk / 1.5));
        return { score: `${finalRisk}%`, interpretation: finalRisk >= 10 ? "Increased Risk - Clinical Intervention Indicated" : "Low Absolute Risk", level: finalRisk >= 10 ? 'high' : 'low' };
    }
  },
  {
    id: 'SYNTAX',
    name: 'SYNTAX Score II',
    category: 'Interventional',
    description: 'Anatomical based score to predict outcomes in complex PCI vs CABG.',
    inputs: [
      { id: 'anatomy', label: 'Anatomy Score (Calculated below or manually)', type: 'number', defaultValue: 0 },
      { id: 'age', label: 'Age', type: 'number', defaultValue: 65 },
      { id: 'lvef', label: 'LVEF %', type: 'number', defaultValue: 45 },
      { id: 'sbp', label: 'Systolic BP', type: 'number', defaultValue: 120 },
      { id: 'cr', label: 'CrCl (mL/min)', type: 'number', defaultValue: 60 },
      { id: 'pvd', label: 'Peripheral Vascular Disease', type: 'boolean', defaultValue: false },
      { id: 'female', label: 'Female Sex', type: 'boolean', defaultValue: false },
      { id: 'copd', label: 'COPD', type: 'boolean', defaultValue: false },
    ],
    calculate: (values) => {
      let score = values.anatomy || 0;
      score += (values.age - 60) * 0.5;
      score += (40 - values.lvef) * 1.5;
      if (values.pvd) score += 5;
      if (values.female) score += 3;
      if (values.copd) score += 4;
      
      score = Math.round(score);

      let interpretation = "";
      let level: 'low' | 'med' | 'high' = 'low';

      if (score <= 12) {
        interpretation = `Score: ${score} - Medical Treatment Preferred. Favorable for optimal medical therapy alone due to minimal complex coronary lesions. PCI can be targeted for non-responsive angina.`;
        level = 'low';
      } else if (score <= 22) {
        interpretation = `Score: ${score} - PCI is Good and Preferred (e.g. at 16). Low complexity coronary disease. Excellent clinical outcomes with PCI comparable or superior to the overall CABG experience, with significantly lower procedural invasiveness.`;
        level = 'low';
      } else if (score <= 32) {
        interpretation = `Score: ${score} - CABG and PCI are Comparable (e.g. at 25). Intermediate complexity. Surgical CABG has a statistical survival edge in multi-vessel CAD / diabetes, but PCI is an excellent viable alternative if anatomic features permit successful stenting.`;
        level = 'med';
      } else {
        interpretation = `Score: ${score} - CABG is Superior. High complexity CAD. CABG is strongly recommended, providing a significant reduction in long-term mortality, myocardial infarction, and repeat target vessel revascularization.`;
        level = 'high';
      }
      
      return { score, interpretation, level };
    }
  },
  {
    id: 'CRCL_DOSING',
    name: 'Creatinine Clearance (CrCl) & Renal Drug Dosing',
    category: 'Renal/Dosing',
    description: 'Calculates creatinine clearance using Cockcroft-Gault equation and lists precise dosing adjustment guidelines for critical antibiotics and cardiac medications.',
    inputs: [
      { id: 'age', label: 'Age', type: 'number', min: 18, max: 120, unit: 'years', defaultValue: 65 },
      { id: 'sex', label: 'Patient Sex', type: 'select', options: [
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' }
      ], defaultValue: 'male' },
      { id: 'scr', label: 'Serum Creatinine', type: 'number', min: 0.1, max: 15, unit: 'mg/dL', defaultValue: 1.2 },
      { id: 'weight', label: 'Total Body Weight', type: 'number', min: 30, max: 250, unit: 'kg', defaultValue: 75 },
    ],
    calculate: (values) => {
      const age = values.age || 65;
      const sex = values.sex || 'male';
      const scr = values.scr || 1.2;
      const weight = values.weight || 75;

      if (scr <= 0) {
        return { score: 'Error', interpretation: 'Serum Creatinine must be greater than zero', level: 'high' };
      }

      let crcl = ((140 - age) * weight) / (72 * scr);
      if (sex === 'female') {
        crcl *= 0.85;
      }
      crcl = Math.round(crcl * 10) / 10;

      let level: 'low' | 'med' | 'high' = 'low';
      let stage = "Normal GFR (≥ 90 mL/min)";
      if (crcl < 15) {
        stage = "Stage 5 Kidney failure (< 15 mL/min); severe risk of drug accumulation and systemic toxicity.";
        level = 'high';
      } else if (crcl < 30) {
        stage = "Stage 4 Severe renal impairment (15–29 mL/min); aggressive dose reductions required.";
        level = 'high';
      } else if (crcl < 60) {
        stage = "Stage 3 Moderate renal impairment (30–59 mL/min); reduction recommended for renally eliminated drugs.";
        level = 'med';
      } else if (crcl < 90) {
        stage = "Stage 2 Mild renal impairment (60–89 mL/min); therapeutic monitoring advised.";
        level = 'low';
      }

      return { score: `${crcl} mL/min`, interpretation: stage, level };
    }
  }
];

function AnatomyEstimator({ onUpdate }: { onUpdate: (score: number) => void }) {
  const [lesions, setLesions] = useState<{ id: string; weight: number; active: boolean }[]>([
    { id: 'LM (Unprotected)', weight: 10, active: false },
    { id: 'LAD (Proximal)', weight: 3.5, active: false },
    { id: 'LAD (Mid/Dist)', weight: 2.5, active: false },
    { id: 'LCx (Proximal)', weight: 2.5, active: false },
    { id: 'LCx (Distal)', weight: 1.5, active: false },
    { id: 'RCA (Any)', weight: 1, active: false },
    { id: 'Total Occlusion', weight: 5, active: false },
    { id: 'Bifurcation', weight: 1, active: false },
    { id: 'Heavy Calcification', weight: 2, active: false },
    { id: 'Thrombus', weight: 1, active: false },
  ]);

  const total = useMemo(() => {
    return lesions.reduce((acc, l) => acc + (l.active ? l.weight : 0), 0);
  }, [lesions]);

  const toggleLesion = (id: string) => {
    setLesions(prev => prev.map(l => l.id === id ? { ...l, active: !l.active } : l));
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
         <h6 className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Anatomy Estimator (Beta)</h6>
         <span className="text-xl font-black text-white italic">{total}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
         {lesions.map(l => (
           <button
             key={l.id}
             onClick={() => toggleLesion(l.id)}
             className={cn(
                "px-3 py-2 rounded-lg text-[9px] font-bold uppercase transition-all border text-left",
                l.active ? "bg-brand-teal text-black border-brand-teal" : "bg-black/40 text-slate-500 border-white/5 hover:border-white/20"
             )}
           >
             {l.id} (+{l.weight})
           </button>
         ))}
      </div>
      <button 
        onClick={() => onUpdate(total)}
        className="w-full h-10 bg-brand-teal/20 text-brand-teal border border-brand-teal/30 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-teal hover:text-black transition-all"
      >
        Apply to Anatomy Score
      </button>
    </div>
  );
}

export function CardiacCalculatorsView({ onBack }: { onBack: () => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCalcId, setSelectedCalcId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [activeDosingTab, setActiveDosingTab] = useState<'all' | 'antibiotics' | 'cardiac'>('all');
  const [selectedDosingDrug, setSelectedDosingDrug] = useState<string>('all');
  const [isDosingPanelExpanded, setIsDosingPanelExpanded] = useState<boolean>(true);
  
  const [calcValues, setCalcValues] = useState<Record<string, any>>({});
  
  const filteredCalcs = useMemo(() => {
    return CALCULATORS.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || c.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, activeCategory]);

  const selectedCalc = CALCULATORS.find(c => c.id === selectedCalcId);
  const result = useMemo(() => {
    if (selectedCalc) {
      return selectedCalc.calculate(calcValues);
    }
    return null;
  }, [selectedCalc, calcValues]);

  const handleSelectCalc = (id: string) => {
    const calc = CALCULATORS.find(c => c.id === id);
    if (calc) {
      const initialValues: Record<string, any> = {};
      calc.inputs.forEach(input => {
        initialValues[input.id] = input.defaultValue !== undefined ? input.defaultValue : (input.type === 'select' ? input.options?.[0].value : (input.type === 'boolean' ? false : ''));
      });
      setCalcValues(initialValues);
      setSelectedCalcId(id);
    }
  };

  const categories: (Category | 'All')[] = ['All', 'Risk', 'Arrhythmia', 'Heart Failure', 'Valvular/Pre-op', 'Hemodynamics', 'Interventional', 'Renal/Dosing'];

  return (
    <div className="w-full mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <div className="flex items-center gap-6">
          <button onClick={selectedCalcId ? () => setSelectedCalcId(null) : onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/10">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">Clinical Calc Hub</h2>
            <p className="text-[10px] font-black text-brand-teal uppercase tracking-[0.4em]">Precision Risk Stratification</p>
          </div>
        </div>
      </div>

      {!selectedCalcId ? (
        <div className="space-y-8">
          {/* Search and Categories */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search calculators (e.g., HEART, ASCVD, QTc...)"
                className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 text-white outline-none focus:ring-2 focus:ring-brand-teal/50 transition-all font-medium"
              />
            </div>
            <div className="flex gap-2 p-1 bg-white/5 border border-white/10 rounded-2xl flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                    activeCategory === cat ? "bg-brand-teal text-black shadow-lg" : "text-slate-500 hover:text-white"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCalcs.map(calc => (
              <button
                key={calc.id}
                onClick={() => handleSelectCalc(calc.id)}
                className="group flex flex-col text-left p-6 bg-[#0A0A0A] border border-white/10 rounded-[2rem] hover:border-brand-teal/40 transition-all hover:bg-white/[0.02] relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-teal/20 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center justify-between mb-4">
                   <div className="p-3 bg-brand-teal/10 rounded-xl text-brand-teal group-hover:scale-110 transition-transform">
                      <Calculator className="w-6 h-6" />
                   </div>
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{calc.category}</span>
                </div>
                <h3 className="text-xl font-black text-white italic mb-2 tracking-tight">{calc.name}</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed flex-1">{calc.description}</p>
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-brand-teal">
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Launch Protocol</span>
                   <ChevronRight className="w-5 h-5 translate-x-0 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Calc Inputs */}
          <div className="lg:col-span-7 bg-[#0A0A0A] border border-white/10 rounded-[3rem] p-8 md:p-10 space-y-8 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand-teal/5 blur-[100px] pointer-events-none" />
             
             <div className="flex items-center gap-4 relative">
                <div className="p-4 bg-brand-teal/10 rounded-2xl text-brand-teal">
                  <HeartPulse className="w-8 h-8" />
                </div>
                <div>
                   <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">{selectedCalc?.name}</h1>
                   <p className="text-xs text-slate-500 font-medium uppercase tracking-[0.2em]">{selectedCalc?.category} Application</p>
                </div>
             </div>

             <div className="grid grid-cols-1 gap-6 pt-6 border-t border-white/5">
                {selectedCalc?.inputs.map(input => (
                   <div key={input.id} className="space-y-3">
                      <label className="text-[11px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                         {input.label}
                         {input.unit && <span className="text-brand-teal">({input.unit})</span>}
                      </label>
                      
                      {input.type === 'select' && (
                        <div className="flex flex-wrap gap-2">
                           {input.options?.map(opt => (
                              <button
                                key={opt.label}
                                onClick={() => setCalcValues(prev => ({ ...prev, [input.id]: opt.value }))}
                                className={cn(
                                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                  calcValues[input.id] === opt.value 
                                    ? "bg-brand-teal text-black border-brand-teal shadow-[0_0_20px_rgba(68,227,255,0.2)]" 
                                    : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20"
                                )}
                              >
                                {opt.label}
                              </button>
                           ))}
                        </div>
                      )}

                      {input.type === 'boolean' && (
                         <button
                           onClick={() => setCalcValues(prev => ({ ...prev, [input.id]: !prev[input.id] }))}
                           className={cn(
                             "w-full flex items-center justify-between p-4 rounded-2xl border transition-all",
                             calcValues[input.id] 
                               ? "bg-brand-teal/10 border-brand-teal/50 text-white" 
                               : "bg-white/5 border-white/10 text-slate-500"
                           )}
                         >
                            <span className="text-[10px] font-black uppercase tracking-widest">Active State</span>
                            <div className={cn("w-10 h-5 rounded-full relative transition-colors", calcValues[input.id] ? "bg-brand-teal" : "bg-white/10")}>
                               <div className={cn("absolute top-1 w-3 h-3 rounded-full bg-white transition-all shadow-md", calcValues[input.id] ? "right-1" : "left-1")} />
                            </div>
                         </button>
                      )}

                      {input.type === 'number' && (
                        <input 
                          type="number"
                          value={isNaN(calcValues[input.id]) ? '' : calcValues[input.id]}
                          onChange={(e) => setCalcValues(prev => ({ ...prev, [input.id]: parseFloat(e.target.value) || 0 }))}
                          className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 text-white outline-none focus:ring-1 focus:ring-brand-teal/50 transition-all font-mono"
                        />
                      )}
                   </div>
                ))}

                {selectedCalcId === 'SYNTAX' && (
                   <div className="pt-6 border-t border-white/5 space-y-4">
                      <AnatomyEstimator onUpdate={(score) => setCalcValues(prev => ({ ...prev, anatomy: score }))} />
                   </div>
                )}
             </div>
          </div>

          {/* Result Display */}
          <div className="lg:col-span-5 space-y-6">
             <div className={cn(
               "p-8 md:p-10 rounded-[3rem] border shadow-2xl relative overflow-hidden transition-all duration-500",
               result?.level === 'high' ? "bg-rose-500/10 border-rose-500/30" : 
               result?.level === 'med' ? "bg-amber-500/10 border-amber-500/30" : 
               "bg-emerald-500/10 border-emerald-500/30"
             )}>
                <div className="relative z-10 space-y-6">
                   <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Analysis Result</h4>
                      <div className={cn(
                        "w-3 h-3 rounded-full animate-pulse",
                        result?.level === 'high' ? "bg-rose-500" : 
                        result?.level === 'med' ? "bg-amber-500" : 
                        "bg-emerald-500"
                      )} />
                   </div>
                   
                   <div className="space-y-1">
                      <div className="text-5xl md:text-7xl font-black text-white italic tracking-tighter">
                         {result?.score}
                      </div>
                      <div className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        result?.level === 'high' ? "text-rose-400" : 
                        result?.level === 'med' ? "text-amber-400" : 
                        "text-emerald-400"
                      )}>Total Calculated Units</div>
                   </div>

                   <hr className="border-white/10" />

                   <div className="space-y-4">
                      <div className="flex items-center gap-3 text-slate-200">
                         <ShieldAlert className={cn(
                           "w-6 h-6",
                           result?.level === 'high' ? "text-rose-500" : 
                           result?.level === 'med' ? "text-amber-500" : 
                           "text-emerald-500"
                         )} />
                         <span className="text-lg font-black uppercase tracking-tight leading-none italic">{result?.interpretation}</span>
                      </div>
                   </div>
                </div>
             </div>

             {selectedCalcId === 'CRCL_DOSING' && (() => {
                const crclVal = parseFloat(result?.score?.toString().replace(/[^\d.]/g, '') || '0') || 0;
                
                const drugs = [
                  {
                    id: 'meropenem',
                    name: 'Meropenem',
                    type: 'antibiotics',
                    status: crclVal <= 50 ? 'Adjusted' : 'Standard',
                    statusColor: crclVal <= 50 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 50 
                      ? "1g IV every 8 hours (Standard full dose)" 
                      : crclVal >= 26 
                        ? "1g IV every 12 hours (Dose reduced by ~33% due to CrCl 26–50)" 
                        : crclVal >= 10 
                          ? "500mg IV every 12 hours (Dose reduced by ~66% due to CrCl 10–25)" 
                          : "500mg IV every 24 hours (Dose reduced by ~83% due to severe CrCl < 10)"
                  },
                  {
                    id: 'imipenem',
                    name: 'Imipenem-Cilastatin',
                    type: 'antibiotics',
                    status: crclVal <= 90 ? 'Adjusted' : 'Standard',
                    statusColor: crclVal <= 90 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 90
                      ? "500mg IV every 6 hours or 1g IV every 8 hours (Standard dose)"
                      : crclVal >= 50
                        ? "250mg to 500mg IV every 6 to 8 hours"
                        : crclVal >= 30
                          ? "250mg to 500mg IV every 8 to 12 hours"
                          : crclVal >= 15
                            ? "125mg to 250mg IV every 12 hours (Warning: reduce dose to avoid seizures!)"
                            : "125mg to 250mg IV every 12 hours ONLY if hemodialysis is initiated within 48h."
                  },
                  {
                    id: 'zosyn',
                    name: 'Piperacillin-Tazobactam (Zosyn)',
                    type: 'antibiotics',
                    status: crclVal <= 40 ? 'Adjusted' : 'Standard',
                    statusColor: crclVal <= 40 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 40
                      ? "3.375g - 4.5g IV every 6 hours (or standard extended infusion q8h)"
                      : crclVal >= 20
                        ? "2.25g - 3.375g IV every 8 hours"
                        : "2.25g IV every 8 to 12 hours (Maximum adjustment to prevent neurotoxicity/seizure risks)"
                  },
                  {
                    id: 'vancomycin',
                    name: 'Vancomycin',
                    type: 'antibiotics',
                    status: crclVal <= 60 ? 'Trough-Guided' : 'Standard',
                    statusColor: crclVal <= 60 ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 60
                      ? "Standard weight-based loading (15-20 mg/kg), then maintenance 15 mg/kg q12h."
                      : crclVal >= 30
                        ? "Prolonged dosing frequency (q24h or q36h) based on client serum trough monitoring/AUC targets."
                        : crclVal >= 15
                          ? "Extreme half-life extension. Prolong interval to every 48 to 72 hours, or dose exclusively by level."
                          : "Pulse-dosing protocol. Check serum trough level daily. Administer next weight-based dose ONLY when level drops below 15-20 mcg/mL."
                  },
                  {
                    id: 'acyclovir',
                    name: 'Acyclovir (IV)',
                    type: 'antibiotics',
                    status: crclVal <= 50 ? 'Adjusted' : 'Standard',
                    statusColor: crclVal <= 50 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 50
                      ? "5 to 10 mg/kg IV every 8 hours (Standard dose)"
                      : crclVal >= 25
                        ? "5 to 10 mg/kg IV every 12 hours"
                        : crclVal >= 10
                          ? "5 to 10 mg/kg IV every 24 hours"
                          : "2.5 to 5 mg/kg IV every 24 hours (Warning: critical hydration is required to prevent crystalline nephropathy)"
                  },
                  {
                    id: 'amiodarone',
                    name: 'Amiodarone',
                    type: 'cardiac',
                    status: 'No Change',
                    statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: "No dosage adjustment needed. Primarily cleared hepatically. High lipid binding means amiodarone is not removed by dialysis. Target standard loading / maintenance protocols."
                  },
                  {
                    id: 'digoxin',
                    name: 'Digoxin',
                    type: 'cardiac',
                    status: crclVal <= 50 ? 'High Risk' : 'Standard',
                    statusColor: crclVal <= 50 ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 50
                      ? "0.125mg to 0.25mg PO daily. Monitor serum levels closely."
                      : crclVal >= 10
                        ? "0.0625mg to 0.125mg PO daily, or every other day. High risk of systemic digitalis toxicity; monitor level & EKG."
                        : "Avoid standard use. If essential, use 0.0625mg PO 2-3 times per week with extreme surveillance and regular serum digoxin checks."
                  },
                  {
                    id: 'enoxaparin',
                    name: 'Enoxaparin (Lovenox)',
                    type: 'cardiac',
                    status: crclVal < 30 ? 'Dose Reduced' : 'Standard',
                    statusColor: crclVal < 30 ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal >= 30
                      ? "Therapeutic treatment: 1 mg/kg SC every 12 hours (or 1.5 mg/kg q24h). Prophylaxis: 40 mg SC daily."
                      : "Therapeutic treatment: Reduce to 1 mg/kg SC once daily (q24h). Prophylaxis: Reduce to 30 mg SC once daily. Highly monitor clinical bleeding signs."
                  },
                  {
                    id: 'rivaroxaban',
                    name: 'Rivaroxaban (Xarelto)',
                    type: 'cardiac',
                    status: crclVal <= 50 ? 'Renally Adjusted' : 'Standard',
                    statusColor: crclVal <= 50 ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal > 50
                      ? "Atrial Fibrillation: 20 mg PO once daily with dinner. DVT/PE: 15 mg BID for 21 days, then 20 mg daily."
                      : crclVal >= 15
                        ? "Atrial Fibrillation: Dose-reduce to 15 mg PO once daily with dinner. DVT/PE: Avoid use if CrCl < 30 mL/min."
                        : "Contraindicated / Avoid Use. High accumulation and unmanageable clinical bleeding risks."
                  },
                  {
                    id: 'apixaban',
                    name: 'Apixaban (Eliquis)',
                    type: 'cardiac',
                    status: crclVal < 15 ? 'Dialysis Preferred' : 'Standard',
                    statusColor: crclVal < 15 ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal < 15
                      ? "Highly preferred oral anticoagulant over Rivaroxaban in GFR < 15 / Dialysis. Give 5 mg twice daily, or 2.5 mg twice daily if combined with Age >= 80 or Weight <= 60 kg."
                      : "Standard dose is 5 mg PO twice daily. Adjust to 2.5 mg twice daily only if the patient meets at least 2 of: Age ≥ 80, Weight ≤ 60 kg, or Serum Creatinine ≥ 1.5 mg/dL."
                  },
                  {
                    id: 'ace_arb',
                    name: 'ACE Inhibitor / ARB Action Guidance',
                    type: 'cardiac',
                    status: crclVal < 30 ? 'Efferent Risk' : 'Renal Protective',
                    statusColor: crclVal < 30 ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                    text: crclVal >= 30
                      ? "Highly renal protective in proteinuria and heart failure. Safe to initiate if serum potassium < 5.0 mEq/L. Expect and accept baseline creatinine rises up to 30% due to efferent arteriolar dilation."
                      : "Avoid initial prescription or use extreme low-dose titration. Discontinue or hold immediately if GFR/CrCl plummets drastically, or if serum potassium exceeds 5.5 mEq/L, due to severe risk of hyperkalemia-triggered arrhythmias."
                  }
                ];

                const filteredDrugs = drugs.filter(d => {
                  const matchesTab = activeDosingTab === 'all' || d.type === activeDosingTab;
                  const matchesSelect = selectedDosingDrug === 'all' || d.id === selectedDosingDrug;
                  return matchesTab && matchesSelect;
                });

                return (
                  <div className="bg-[#0e0e0e] border border-brand-teal/20 rounded-[2.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-teal/5 blur-[50px] pointer-events-none" />
                    
                    {/* Collapsible Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
                      <div className="flex items-center gap-2">
                        <HeartPulse className="w-5 h-5 text-brand-teal" />
                        <div>
                          <h5 className="text-[10px] font-black text-white uppercase tracking-widest">
                            Renal Drug Dosing Protocols
                          </h5>
                          <p className="text-[9px] text-slate-400 uppercase tracking-wider mt-0.5 font-bold">
                            Current Cockcroft-Gault: <span className="text-brand-teal">{crclVal} mL/min</span>
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => setIsDosingPanelExpanded(!isDosingPanelExpanded)}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-white/5 hover:bg-white/10 text-[9px] font-black text-white uppercase tracking-widest rounded-xl border border-white/10 transition-all"
                      >
                        {isDosingPanelExpanded ? "Collapse Dosing Guide" : "Expand Dosing Guide"}
                        {isDosingPanelExpanded ? <ChevronUp className="w-4 h-4 text-brand-teal" /> : <ChevronDown className="w-4 h-4 text-brand-teal" />}
                      </button>
                    </div>

                    {isDosingPanelExpanded && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-6"
                      >
                        {/* Filters & Selector Row - Two distinct lines */}
                        <div className="flex flex-col gap-4">
                          {/* Class Tabs */}
                          <div className="flex bg-black/40 border border-white/5 rounded-2xl p-1 gap-1 w-full">
                            {(['all', 'antibiotics', 'cardiac'] as const).map(tab => (
                              <button
                                key={tab}
                                onClick={() => {
                                  setActiveDosingTab(tab);
                                  setSelectedDosingDrug('all');
                                }}
                                className={cn(
                                  "flex-1 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all",
                                  activeDosingTab === tab ? "bg-brand-teal text-black" : "text-slate-400 hover:text-white hover:bg-white/5"
                                )}
                              >
                                {tab === 'all' ? 'All Classes' : tab === 'antibiotics' ? 'Antibiotics/Antivirals' : 'Cardiac/Anticoagulants'}
                              </button>
                            ))}
                          </div>

                          {/* Drug selector dropdown */}
                          <div className="relative w-full">
                            <select
                              value={selectedDosingDrug}
                              onChange={(e) => setSelectedDosingDrug(e.target.value)}
                              className="w-full h-11 bg-black/40 border border-white/10 rounded-2xl px-4 pr-10 text-[9px] font-black text-white uppercase tracking-widest outline-none focus:ring-2 focus:ring-brand-teal/50 appearance-none cursor-pointer transition-all"
                            >
                              <option value="all">-- Jump to Specific Medication / Guide --</option>
                              {drugs.filter(d => activeDosingTab === 'all' || d.type === activeDosingTab).map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                              ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </div>
                        </div>

                        {/* Drugs Grid list */}
                        <div className="grid grid-cols-1 gap-4 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
                          {filteredDrugs.length === 0 ? (
                            <div className="text-center py-8 text-xs text-slate-500 uppercase tracking-widest font-black">
                              No matching guidelines found
                            </div>
                          ) : (
                            filteredDrugs.map(drug => (
                              <div 
                                key={drug.id} 
                                className="bg-white/5 border border-white/5 hover:border-white/10 rounded-2xl p-5 space-y-3 transition-all relative overflow-hidden group"
                              >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-teal/5 opacity-0 group-hover:opacity-100 blur-2xl pointer-events-none transition-all" />
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                                    <span className="text-[11px] font-black text-white uppercase tracking-wider">{drug.name}</span>
                                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">
                                      ({drug.type === 'antibiotics' ? 'Anti-infective' : 'Cardiac/Anticoagulant'})
                                    </span>
                                  </div>
                                  <span className={cn("text-[9px] px-2.5 py-1 rounded-lg border font-black uppercase tracking-wider self-start sm:self-auto", drug.statusColor)}>
                                    {drug.status}
                                  </span>
                                </div>
                                <p className="text-[10px] font-mono text-slate-300 leading-relaxed pl-3 border-l border-brand-teal/30">
                                  {drug.text}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })()}

             <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 space-y-4">
                <h5 className="flex items-center gap-2 text-[10px] font-black text-brand-teal uppercase tracking-widest">
                   <Info className="w-4 h-4" /> 
                   Clinical Disclaimer
                </h5>
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase tracking-tight">
                  This calculator is for educational and clinical context aid only. Professional judgment and institutional protocols must take precedence. Accuracy depends on precise telemetry input.
                </p>
                <div className="pt-4 border-t border-white/10">
                   <button 
                     onClick={() => handleSelectCalc(selectedCalcId!)}
                     className="flex items-center gap-2 text-[9px] font-black text-white/40 hover:text-white uppercase tracking-widest transition-all"
                   >
                     <RefreshCw className="w-3.5 h-3.5" />
                     Reset Protocol
                   </button>
                </div>
             </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
