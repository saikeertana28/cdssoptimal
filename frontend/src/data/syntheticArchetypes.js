// 18 Synthetic Clinical Archetypes matching AACE 2026 Validation Criteria
export const SYNTHETIC_ARCHETYPES = [
  {
    id: 'CASE-01',
    name: 'CASE-01: Glycemic Target Achieved (A1C ≤6.5%)',
    description: 'Adult T2D patient with A1C 6.2% on metformin monotherapy; no cardiovascular or renal comorbidities.',
    data: {
      mrn: 'MRN-SYN-001',
      fullName: 'Arthur Dent',
      age: 52,
      sex: 'MALE',
      heightCm: 175,
      weightKg: 78,
      bmi: 25.5,
      diabetesDurationYears: 3,
      currentA1c: 6.2,
      previousA1c: 6.4,
      bloodGlucoseMgDl: 110,
      egfr: 92,
      uacrMgG: 12,
      systolicBp: 122,
      diastolicBp: 78,
      ldlMgDl: 68,
      triglyceridesMgDl: 135,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-02',
    name: 'CASE-02: Suboptimal Control on Monotherapy (A1C 7.8%)',
    description: 'Patient on submaximal metformin with persistent mild glycemic elevation.',
    data: {
      mrn: 'MRN-SYN-002',
      fullName: 'Brenda Vance',
      age: 58,
      sex: 'FEMALE',
      heightCm: 162,
      weightKg: 76,
      bmi: 29.0,
      diabetesDurationYears: 4,
      currentA1c: 7.8,
      previousA1c: 7.6,
      bloodGlucoseMgDl: 155,
      egfr: 85,
      uacrMgG: 18,
      systolicBp: 128,
      diastolicBp: 82,
      ldlMgDl: 84,
      triglyceridesMgDl: 165,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-03',
    name: 'CASE-03: Newly Diagnosed T2D (A1C ≥7.5% - Early Combination)',
    description: 'Drug-naive patient diagnosed with A1C 7.9%; triggers early dual-combination therapy rule.',
    data: {
      mrn: 'MRN-SYN-003',
      fullName: 'Carlos Mendez',
      age: 46,
      sex: 'MALE',
      heightCm: 178,
      weightKg: 94,
      bmi: 29.7,
      diabetesDurationYears: 0.2,
      currentA1c: 7.9,
      bloodGlucoseMgDl: 168,
      egfr: 98,
      uacrMgG: 15,
      systolicBp: 132,
      diastolicBp: 84,
      ldlMgDl: 110,
      triglyceridesMgDl: 190,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: []
    }
  },
  {
    id: 'CASE-04',
    name: 'CASE-04: Substantial Glycemic Gap (A1C >9.0% / Multi-Drug)',
    description: 'A1C 9.4% (>1.5% above target); triggers multi-agent combination initiation at outset.',
    data: {
      mrn: 'MRN-SYN-004',
      fullName: 'Diana Prince',
      age: 51,
      sex: 'FEMALE',
      heightCm: 168,
      weightKg: 88,
      bmi: 31.2,
      diabetesDurationYears: 2,
      currentA1c: 9.4,
      previousA1c: 9.1,
      bloodGlucoseMgDl: 215,
      egfr: 88,
      uacrMgG: 22,
      systolicBp: 136,
      diastolicBp: 86,
      ldlMgDl: 125,
      triglyceridesMgDl: 220,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-05',
    name: 'CASE-05: Heart Failure with A1C at Target (SGLT2i Priority)',
    description: 'Patient with HFrEF and A1C 6.4%; proves SGLT2i is prioritized independent of baseline A1C.',
    data: {
      mrn: 'MRN-SYN-005',
      fullName: 'Edward Norton',
      age: 64,
      sex: 'MALE',
      heightCm: 172,
      weightKg: 82,
      bmi: 27.7,
      diabetesDurationYears: 6,
      currentA1c: 6.4,
      bloodGlucoseMgDl: 118,
      egfr: 58,
      uacrMgG: 25,
      systolicBp: 124,
      diastolicBp: 76,
      hasHeartFailure: true,
      hfNyhaClass: 'CLASS_II',
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-06',
    name: 'CASE-06: CKD with Missing UACR (Missing Data Audit)',
    description: 'Patient with known reduced eGFR but missing albuminuria record; triggers missing data audit.',
    data: {
      mrn: 'MRN-SYN-006',
      fullName: 'Fiona Gallagher',
      age: 67,
      sex: 'FEMALE',
      heightCm: 160,
      weightKg: 70,
      bmi: 27.3,
      diabetesDurationYears: 8,
      currentA1c: 7.3,
      bloodGlucoseMgDl: 142,
      egfr: 44,
      uacrMgG: null, // Missing!
      systolicBp: 138,
      diastolicBp: 82,
      hasHeartFailure: false,
      hasCkd: true,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-07',
    name: 'CASE-07: Dual Comorbidity - Heart Failure + CKD',
    description: 'Coexisting HF and CKD; tests dual-benefit SGLT2i assignment and GLP-1 RA renal add-on.',
    data: {
      mrn: 'MRN-SYN-007',
      fullName: 'George Bailey',
      age: 71,
      sex: 'MALE',
      heightCm: 170,
      weightKg: 85,
      bmi: 29.4,
      diabetesDurationYears: 10,
      currentA1c: 7.7,
      bloodGlucoseMgDl: 150,
      egfr: 38,
      uacrMgG: 180,
      systolicBp: 134,
      diastolicBp: 80,
      hasHeartFailure: true,
      hfNyhaClass: 'CLASS_III',
      hasCkd: true,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-08',
    name: 'CASE-08: Dual Comorbidity - CKD + ASCVD',
    description: 'Patient with prior myocardial infarction and albuminuric CKD; requires SGLT2i + GLP-1 RA dual protection.',
    data: {
      mrn: 'MRN-SYN-008',
      fullName: 'Helen Troy',
      age: 63,
      sex: 'FEMALE',
      heightCm: 165,
      weightKg: 78,
      bmi: 28.6,
      diabetesDurationYears: 7,
      currentA1c: 8.1,
      bloodGlucoseMgDl: 165,
      egfr: 52,
      uacrMgG: 240,
      systolicBp: 142,
      diastolicBp: 86,
      hasHeartFailure: false,
      hasCkd: true,
      hasAscvdOrHighRisk: true,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-09',
    name: 'CASE-09: Triple Comorbidity (HF + CKD + ASCVD)',
    description: 'High-risk patient with Heart Failure, Stage 3 CKD, and Coronary Artery Disease.',
    data: {
      mrn: 'MRN-SYN-009',
      fullName: 'Ian Malcolm',
      age: 69,
      sex: 'MALE',
      heightCm: 180,
      weightKg: 92,
      bmi: 28.4,
      diabetesDurationYears: 12,
      currentA1c: 8.4,
      bloodGlucoseMgDl: 175,
      egfr: 41,
      uacrMgG: 320,
      systolicBp: 145,
      diastolicBp: 88,
      hasHeartFailure: true,
      hfNyhaClass: 'CLASS_II',
      hasCkd: true,
      hasAscvdOrHighRisk: true,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-10',
    name: 'CASE-10: Severe Hypoglycemia History (Target 7.0-8.0%)',
    description: 'Patient with documented hypoglycemia unawareness; relaxes A1C target to 7.0-8.0%.',
    data: {
      mrn: 'MRN-SYN-010',
      fullName: 'Julia Roberts',
      age: 74,
      sex: 'FEMALE',
      heightCm: 158,
      weightKg: 64,
      bmi: 25.6,
      diabetesDurationYears: 15,
      currentA1c: 7.2,
      bloodGlucoseMgDl: 130,
      egfr: 55,
      uacrMgG: 20,
      hypoglycemiaHistory: 'SEVERE',
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Glimepiride 2mg', drugClass: 'SULFONYLUREA', dosage: '2mg', frequency: 'QD' }
      ]
    }
  },
  {
    id: 'CASE-11',
    name: 'CASE-11: Missing Pregnancy Status Screen',
    description: 'Female patient aged 31 with childbearing potential; verifies pregnancy safety screen.',
    data: {
      mrn: 'MRN-SYN-011',
      fullName: 'Kendra Adams',
      age: 31,
      sex: 'FEMALE',
      heightCm: 165,
      weightKg: 82,
      bmi: 30.1,
      diabetesDurationYears: 1,
      currentA1c: 7.6,
      bloodGlucoseMgDl: 148,
      egfr: 105,
      pregnancyStatus: 'UNKNOWN',
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: []
    }
  },
  {
    id: 'CASE-12',
    name: 'CASE-12: Safety Failure - Metformin with eGFR <30',
    description: 'eGFR declined to 24 mL/min while on Metformin; mandates immediate discontinuation alert.',
    data: {
      mrn: 'MRN-SYN-012',
      fullName: 'Lawrence Talbot',
      age: 76,
      sex: 'MALE',
      heightCm: 174,
      weightKg: 79,
      bmi: 26.1,
      diabetesDurationYears: 14,
      currentA1c: 8.2,
      bloodGlucoseMgDl: 180,
      egfr: 24, // Severe CKD!
      uacrMgG: 450,
      hasHeartFailure: false,
      hasCkd: true,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-13',
    name: 'CASE-13: Urgent Hyperglycemic Presentation (DKA Risk)',
    description: 'Acute hyperglycemia with blood glucose 380 mg/dL and catabolic ketosis symptoms.',
    data: {
      mrn: 'MRN-SYN-013',
      fullName: 'Martin Riggs',
      age: 38,
      sex: 'MALE',
      heightCm: 182,
      weightKg: 72,
      bmi: 21.7, // Lean habitus!
      diabetesDurationYears: 0.1,
      currentA1c: 11.2,
      bloodGlucoseMgDl: 380,
      egfr: 95,
      catabolicSymptoms: true,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: []
    }
  },
  {
    id: 'CASE-14',
    name: 'CASE-14: Severe Stable Hyperglycemia (A1C >10% / Insulin)',
    description: 'Stable patient with A1C 10.8%; tests weight-based basal insulin calculation (0.2-0.3 U/kg/d).',
    data: {
      mrn: 'MRN-SYN-014',
      fullName: 'Natasha Romanoff',
      age: 55,
      sex: 'FEMALE',
      heightCm: 168,
      weightKg: 84,
      bmi: 29.8,
      diabetesDurationYears: 5,
      currentA1c: 10.8,
      bloodGlucoseMgDl: 260,
      egfr: 82,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-15',
    name: 'CASE-15: Therapeutic Inertia Follow-Up',
    description: 'A1C remaining at 8.6% across 2 visits despite dual oral therapy; flags therapeutic inertia alert.',
    data: {
      mrn: 'MRN-SYN-015',
      fullName: 'Oscar Martinez',
      age: 61,
      sex: 'MALE',
      heightCm: 175,
      weightKg: 89,
      bmi: 29.1,
      diabetesDurationYears: 6,
      currentA1c: 8.6,
      previousA1c: 8.5,
      bloodGlucoseMgDl: 185,
      egfr: 78,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' },
        { medicationName: 'Glimepiride 2mg', drugClass: 'SULFONYLUREA', dosage: '2mg', frequency: 'QD' }
      ]
    }
  },
  {
    id: 'CASE-16',
    name: 'CASE-16: Treatment Success (A1C 6.1% - Maintenance)',
    description: 'Patient optimized on Metformin + SGLT2i with A1C down to 6.1%; reinforces therapy maintenance.',
    data: {
      mrn: 'MRN-SYN-016',
      fullName: 'Patricia Neal',
      age: 57,
      sex: 'FEMALE',
      heightCm: 164,
      weightKg: 73,
      bmi: 27.1,
      diabetesDurationYears: 4,
      currentA1c: 6.1,
      previousA1c: 7.4,
      bloodGlucoseMgDl: 108,
      egfr: 88,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' },
        { medicationName: 'Empagliflozin 10mg', drugClass: 'SGLT2I', dosage: '10mg', frequency: 'QD' }
      ]
    }
  },
  {
    id: 'CASE-17',
    name: 'CASE-17: Inappropriate Incretin Duplication (DPP-4i + GLP-1 RA)',
    description: 'Active Sitagliptin with proposed/active Semaglutide; tests non-negotiable incretin guardrail block.',
    data: {
      mrn: 'MRN-SYN-017',
      fullName: 'Quentin Coldwater',
      age: 53,
      sex: 'MALE',
      heightCm: 176,
      weightKg: 95,
      bmi: 30.7,
      diabetesDurationYears: 5,
      currentA1c: 8.3,
      bloodGlucoseMgDl: 170,
      egfr: 82,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: true,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Sitagliptin 100mg', drugClass: 'DPP4I', dosage: '100mg', frequency: 'QD' }
      ]
    }
  },
  {
    id: 'CASE-18',
    name: 'CASE-18: Unassessed / Unknown Comorbidities Audit',
    description: 'Patient with unknown comorbidity status; verifies that missing data is never assumed absent.',
    data: {
      mrn: 'MRN-SYN-018',
      fullName: 'Rachel Green',
      age: 49,
      sex: 'FEMALE',
      heightCm: 166,
      weightKg: 80,
      bmi: 29.0,
      diabetesDurationYears: 2,
      currentA1c: 7.7,
      bloodGlucoseMgDl: 152,
      egfr: 75,
      uacrMgG: null,
      hasHeartFailure: false,
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: false,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-19',
    name: 'CASE-19: Clinical Conflict - Prior Stroke/TIA + Heart Failure',
    description: 'Stroke indicates Pioglitazone consideration, but Heart Failure strictly contraindicates TZDs; tests Drools conflict flagging.',
    data: {
      mrn: 'MRN-SYN-019',
      fullName: 'Steven Strange',
      age: 66,
      sex: 'MALE',
      heightCm: 178,
      weightKg: 82,
      bmi: 25.9,
      diabetesDurationYears: 8,
      currentA1c: 8.2,
      bloodGlucoseMgDl: 160,
      egfr: 58,
      uacrMgG: 45,
      hasHeartFailure: true,
      hfNyhaClass: 'CLASS_II',
      hasCkd: false,
      hasAscvdOrHighRisk: false,
      hasStrokeOrTia: true,
      hasMasldOrMash: false,
      activeMedications: [
        { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
      ]
    }
  },
  {
    id: 'CASE-20',
    name: 'CASE-20: Pentad Multi-Comorbidity (HF + CKD + ASCVD + Stroke + MASLD)',
    description: 'Complex patient with all 5 source comorbidities; tests simultaneous evaluation without discarding conditions, multi-organ synergies, and safety exclusions.',
    data: {
      mrn: 'MRN-SYN-020',
      fullName: 'Thomas Wayne',
      age: 72,
      sex: 'MALE',
      heightCm: 175,
      weightKg: 96,
      bmi: 31.3,
      diabetesDurationYears: 11,
      currentA1c: 8.7,
      bloodGlucoseMgDl: 195,
      egfr: 42,
      uacrMgG: 280,
      systolicBp: 148,
      diastolicBp: 90,
      ldlMgDl: 105,
      triglyceridesMgDl: 220,
      hasHeartFailure: true,
      hfNyhaClass: 'CLASS_III',
      hasCkd: true,
      hasAscvdOrHighRisk: true,
      hasStrokeOrTia: true,
      hasMasldOrMash: true,
      activeMedications: [
        { medicationName: 'Metformin 500mg', drugClass: 'METFORMIN', dosage: '500mg', frequency: 'BID' }
      ]
    }
  }
];
