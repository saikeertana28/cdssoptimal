import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SYNTHETIC_ARCHETYPES } from '../data/syntheticArchetypes.js';
import KdigoHeatmap from '../components/KdigoHeatmap.jsx';
import { IconAlert, IconCheck, IconPlus, IconZap } from '../components/Icons.jsx';
import '../components/PageShell.css';

const STEPS = [
  { num: 1, title: 'Patient Profile', sub: 'Demographics & lifestyle' },
  { num: 2, title: 'Labs & Vitals', sub: 'A1C, renal, BP & lipids' },
  { num: 3, title: 'Comorbidities', sub: 'Priority screening' },
  { num: 4, title: 'Medications', sub: 'Active regimen & submit' }
];

const COMORBIDITY_OPTIONS = [
  {
    field: 'hasHeartFailure',
    priority: 'P1',
    tone: 'bad',
    title: 'Heart Failure (HF)',
    desc: 'HFrEF, HFpEF, or prior HF hospitalization'
  },
  {
    field: 'hasCkd',
    priority: 'P2',
    tone: 'warn',
    title: 'Chronic Kidney Disease (CKD)',
    desc: 'eGFR <60 mL/min or UACR ≥30 mg/g'
  },
  {
    field: 'hasAscvdOrHighRisk',
    priority: 'P3',
    tone: 'info',
    title: 'Established ASCVD / High Risk',
    desc: 'Prior MI, CAD, CABG, PAD, or high CV risk'
  },
  {
    field: 'hasStrokeOrTia',
    priority: 'P4',
    tone: 'teal',
    title: 'Prior Stroke / TIA',
    desc: 'History of ischemic stroke or TIA'
  },
  {
    field: 'hasMasldOrMash',
    priority: 'P5',
    tone: 'good',
    title: 'MASLD / MASH',
    desc: 'Steatotic liver disease or steatohepatitis'
  }
];

const humanClass = (c = '') =>
  String(c)
    .replace(/_/g, ' ')
    .replace(/SGLT2I/g, 'SGLT2i')
    .replace(/GLP1/g, 'GLP-1')
    .replace(/DPP4I/g, 'DPP-4i');

export default function AssessmentWizardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const existingPatient = location.state?.patient;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState('');

  const getInitialFormData = (patient = null) => ({
    patientId: patient?.id || null,
    mrn: patient?.mrn || 'MRN-' + Math.floor(100000 + Math.random() * 900000),
    fullName: patient?.fullName || '',
    age: patient?.age != null ? patient.age : '',
    sex: patient?.sex || 'MALE',
    heightCm: patient?.heightCm != null ? patient.heightCm : '',
    weightKg: patient?.weightKg != null ? patient.weightKg : '',
    pregnancyStatus: patient?.pregnancyStatus || 'NOT_APPLICABLE',
    costAccessBarrier: patient?.costAccessBarrier || false,
    patientPreferenceNotes: patient?.patientPreferenceNotes || '',

    diabetesDurationYears: patient?.diabetesDurationYears != null ? patient.diabetesDurationYears : '',
    currentA1c: patient?.currentA1c != null ? patient.currentA1c : '',
    previousA1c: patient?.previousA1c != null ? patient.previousA1c : '',
    bloodGlucoseMgDl: patient?.bloodGlucoseMgDl != null ? patient.bloodGlucoseMgDl : '',
    egfr: patient?.egfr != null ? patient.egfr : '',
    uacrMgG: patient?.uacrMgG != null ? patient.uacrMgG : '',
    systolicBp: patient?.systolicBp != null ? patient.systolicBp : '',
    diastolicBp: patient?.diastolicBp != null ? patient.diastolicBp : '',
    ldlMgDl: patient?.ldlMgDl != null ? patient.ldlMgDl : '',
    hdlMgDl: patient?.hdlMgDl != null ? patient.hdlMgDl : '',
    triglyceridesMgDl: patient?.triglyceridesMgDl != null ? patient.triglyceridesMgDl : '',
    hypoglycemiaHistory: patient?.hypoglycemiaHistory || 'NONE',
    medicationAdherence: patient?.medicationAdherence || 'HIGH',
    catabolicSymptoms: patient?.catabolicSymptoms || false,
    limitedLifeExpectancy: patient?.limitedLifeExpectancy || false,

    hasHeartFailure: patient?.hasHeartFailure || false,
    hfNyhaClass: patient?.hfNyhaClass || 'CLASS_II',
    hasCkd: patient?.hasCkd || false,
    hasAscvdOrHighRisk: patient?.hasAscvdOrHighRisk || false,
    hasStrokeOrTia: patient?.hasStrokeOrTia || false,
    hasMasldOrMash: patient?.hasMasldOrMash || false,

    activeMedications: patient?.activeMedications ? [...patient.activeMedications] : []
  });

  const [formData, setFormData] = useState(() => getInitialFormData(existingPatient));
  const [newMed, setNewMed] = useState({
    medicationName: '',
    drugClass: 'SGLT2I',
    dosage: '',
    frequency: 'QD'
  });

  const calculatedBmi =
    formData.heightCm &&
    formData.weightKg &&
    parseFloat(formData.heightCm) > 0 &&
    parseFloat(formData.weightKg) > 0
      ? (parseFloat(formData.weightKg) / Math.pow(parseFloat(formData.heightCm) / 100, 2)).toFixed(1)
      : null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetForm = () => {
    setSelectedArchetypeId('');
    setFormData(getInitialFormData());
    setStep(1);
  };

  const handleLoadArchetype = (archetypeId) => {
    setSelectedArchetypeId(archetypeId);
    if (!archetypeId) {
      handleResetForm();
      return;
    }
    const archetype = SYNTHETIC_ARCHETYPES.find((a) => a.id === archetypeId);
    if (!archetype) return;
    setFormData((prev) => ({
      ...prev,
      ...archetype.data,
      patientId: null,
      activeMedications: archetype.data.activeMedications ? [...archetype.data.activeMedications] : []
    }));
  };

  const handleAddMedication = () => {
    if (!newMed.medicationName) return;
    setFormData((prev) => ({
      ...prev,
      activeMedications: [...prev.activeMedications, { ...newMed }]
    }));
    setNewMed({ medicationName: '', drugClass: 'SGLT2I', dosage: '', frequency: 'QD' });
  };

  const handleRemoveMedication = (index) => {
    setFormData((prev) => ({
      ...prev,
      activeMedications: prev.activeMedications.filter((_, i) => i !== index)
    }));
  };

  const handleSubmitEvaluation = async () => {
    if (!formData.fullName && !selectedArchetypeId) {
      alert('Please enter Patient Full Name before evaluating.');
      setStep(1);
      return;
    }
    if ((formData.currentA1c === '' || formData.currentA1c == null) && !selectedArchetypeId) {
      alert('Please enter Current A1C (%) in Step 2 to evaluate glycemic targets.');
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...formData };
      [
        'age',
        'heightCm',
        'weightKg',
        'diabetesDurationYears',
        'currentA1c',
        'previousA1c',
        'bloodGlucoseMgDl',
        'egfr',
        'uacrMgG',
        'systolicBp',
        'diastolicBp',
        'ldlMgDl',
        'hdlMgDl',
        'triglyceridesMgDl'
      ].forEach((k) => {
        if (payload[k] === '' || payload[k] == null) {
          payload[k] = null;
        } else {
          payload[k] = Number(payload[k]);
        }
      });

      payload.bmi =
        payload.heightCm && payload.weightKg
          ? Number((payload.weightKg / Math.pow(payload.heightCm / 100, 2)).toFixed(1))
          : null;

      const storedDoc = localStorage.getItem('doctorUser');
      if (storedDoc) {
        try {
          const docObj = JSON.parse(storedDoc);
          if (docObj.doctorId) payload.doctorId = docObj.doctorId;
        } catch (e) {}
      }

      const response = await fetch('/api/cdss/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('CDSS Evaluation Engine Server Error: ' + response.statusText);
      }

      const resultDTO = await response.json();
      navigate('/recommendation', { state: { result: resultDTO, formData: payload } });
    } catch (err) {
      alert('Error connecting to CDSS Evaluation Engine: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Real-time audit warnings
  const auditWarnings = [];
  if (formData.currentA1c && (formData.uacrMgG === '' || formData.uacrMgG == null)) {
    auditWarnings.push({ field: 'UACR', msg: 'Missing UACR — KDIGO albuminuria stage incomplete.' });
  }
  if (formData.sex === 'FEMALE' && formData.age && formData.age >= 15 && formData.age <= 49 && formData.pregnancyStatus === 'NOT_APPLICABLE') {
    auditWarnings.push({ field: 'Pregnancy status', msg: 'Verify before starting RAASi, SGLT2i, or obesity drugs.' });
  }
  const hasMetformin = formData.activeMedications.some((m) => m.drugClass === 'METFORMIN');
  if (hasMetformin && formData.egfr !== '' && formData.egfr != null && Number(formData.egfr) < 30) {
    auditWarnings.push({ field: 'Metformin', msg: 'eGFR <30 mL/min — contraindicated (lactic acidosis risk).' });
  }
  const hasDpp4 = formData.activeMedications.some((m) => m.drugClass === 'DPP4I');
  const hasGlp1 = formData.activeMedications.some((m) => m.drugClass === 'GLP1_RA' || m.drugClass === 'GIP_GLP1_RA');
  if (hasDpp4 && hasGlp1) {
    auditWarnings.push({ field: 'Incretin duplication', msg: 'DPP-4i + GLP-1 RA together — stop DPP-4i.' });
  }

  const bmiTone = !calculatedBmi ? 'neutral' : calculatedBmi >= 30 ? 'warn' : calculatedBmi >= 25 ? 'info' : 'good';
  const a1cTone = !formData.currentA1c ? 'neutral' : Number(formData.currentA1c) > 9 ? 'bad' : Number(formData.currentA1c) > 7 ? 'warn' : 'good';
  const egfrTone = !formData.egfr ? 'neutral' : Number(formData.egfr) < 30 ? 'bad' : Number(formData.egfr) < 60 ? 'warn' : 'good';
  const bpTone =
    !(formData.systolicBp && formData.diastolicBp)
      ? 'neutral'
      : Number(formData.systolicBp) >= 140 || Number(formData.diastolicBp) >= 90
        ? 'bad'
        : Number(formData.systolicBp) >= 130 || Number(formData.diastolicBp) >= 80
          ? 'warn'
          : 'good';

  const activeTags = [
    formData.hasHeartFailure && { lbl: 'HF', tone: 'bad' },
    formData.hasCkd && { lbl: 'CKD', tone: 'warn' },
    formData.hasAscvdOrHighRisk && { lbl: 'ASCVD', tone: 'info' },
    formData.hasStrokeOrTia && { lbl: 'Stroke', tone: 'teal' },
    formData.hasMasldOrMash && { lbl: 'MASLD', tone: 'good' }
  ].filter(Boolean);

  return (
    <div className="pg">
      {/* Hero Banner with Case Simulator */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconPlus size={12} /> AACE 2026 Intake
          </span>
          <h1 className="pg-hero-title">New Clinical Assessment</h1>
        </div>

        <div className="pg-hero-widget" style={{ minWidth: '330px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#ccfbf1' }}>
              <IconZap size={12} /> Case Simulator
            </span>
            {(selectedArchetypeId || formData.fullName) && (
              <button
                type="button"
                onClick={handleResetForm}
                style={{ background: 'transparent', border: 'none', color: '#ffffff', fontSize: '0.72rem', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Clear
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <select
              className="form-select"
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem', background: '#ffffff', color: '#0f172a', flex: 1, minWidth: '190px' }}
              value={selectedArchetypeId}
              onChange={(e) => handleLoadArchetype(e.target.value)}
            >
              <option value="">Load synthetic case (01–18)...</option>
              {SYNTHETIC_ARCHETYPES.map((arch) => (
                <option key={arch.id} value={arch.id}>
                  {arch.name}
                </option>
              ))}
            </select>
            {selectedArchetypeId && (
              <button
                type="button"
                className="pg-btn-hero"
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
                onClick={handleSubmitEvaluation}
                disabled={submitting}
              >
                <IconZap size={13} /> {submitting ? 'Running...' : 'Quick Run'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Live KPI Strip */}
      <section className="pg-kpis">
        <div className={`pg-kpi pg-tone-${bmiTone}`}>
          <div className="pg-kpi-lbl">BMI</div>
          <div className="pg-kpi-val is-tone">{calculatedBmi ? `${calculatedBmi}` : '—'}</div>
          <div className="pg-kpi-sub">
            {calculatedBmi ? (calculatedBmi >= 30 ? 'Obesity' : calculatedBmi >= 25 ? 'Overweight' : 'Normal') : 'kg/m²'}
          </div>
        </div>
        <div className={`pg-kpi pg-tone-${a1cTone}`}>
          <div className="pg-kpi-lbl">Current A1C</div>
          <div className="pg-kpi-val is-tone">{formData.currentA1c ? `${formData.currentA1c}%` : '—'}</div>
          <div className="pg-kpi-sub">
            {formData.currentA1c ? (Number(formData.currentA1c) > 7 ? 'Above target' : 'At target') : 'Enter lab'}
          </div>
        </div>
        <div className={`pg-kpi pg-tone-${egfrTone}`}>
          <div className="pg-kpi-lbl">eGFR</div>
          <div className="pg-kpi-val is-tone">{formData.egfr || '—'}</div>
          <div className="pg-kpi-sub">
            {formData.egfr ? (Number(formData.egfr) < 30 ? 'Stage G4/G5' : Number(formData.egfr) < 60 ? 'Stage G3' : 'Stage G1/G2') : 'mL/min'}
          </div>
        </div>
        <div className={`pg-kpi pg-tone-${bpTone}`}>
          <div className="pg-kpi-lbl">Blood Pressure</div>
          <div className="pg-kpi-val is-tone">
            {formData.systolicBp && formData.diastolicBp ? `${formData.systolicBp}/${formData.diastolicBp}` : '—'}
          </div>
          <div className="pg-kpi-sub">mmHg</div>
        </div>
        <div className="pg-kpi pg-tone-teal">
          <div className="pg-kpi-lbl">Comorbidities</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.28rem', marginTop: '0.35rem' }}>
            {activeTags.length > 0 ? (
              activeTags.map((t) => (
                <span key={t.lbl} className={`pg-badge pg-tone-${t.tone}`}>
                  {t.lbl}
                </span>
              ))
            ) : (
              <span className="pg-badge pg-tone-neutral">None</span>
            )}
          </div>
        </div>
      </section>

      {/* Intake Warnings */}
      {auditWarnings.length > 0 && (
        <div className="pg-card pg-tone-warn" style={{ background: '#fffbeb', borderColor: '#fde68a', borderLeft: '4px solid #d97706', padding: '0.8rem 1.05rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: '#92400e', fontSize: '0.84rem', marginBottom: '0.35rem' }}>
            <IconAlert size={15} /> Intake Warnings ({auditWarnings.length})
          </div>
          <ul style={{ paddingLeft: '1.15rem', fontSize: '0.8rem', color: '#78350f', lineHeight: 1.5 }}>
            {auditWarnings.map((w, i) => (
              <li key={i}>
                <strong>{w.field}:</strong> {w.msg}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Modern 4-Step Stepper */}
      <nav className="pg-stepper" aria-label="Assessment steps">
        {STEPS.map((s) => {
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              className={`pg-step-btn${isActive ? ' active' : isDone ? ' done' : ''}`}
              onClick={() => setStep(s.num)}
            >
              <span className="pg-step-num">{isDone ? <IconCheck size={14} /> : `0${s.num}`}</span>
              <div>
                <div className="pg-step-label">{s.title}</div>
                <div className="pg-step-sub">{s.sub}</div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* STEP 1 */}
      {step === 1 && (
        <section className="pg-card pg-card-accent pg-tone-teal">
          <div className="pg-card-head">
            <h2 className="pg-card-title">Patient Profile</h2>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">MRN</label>
              <input type="text" className="form-input" value={formData.mrn} onChange={(e) => handleChange('mrn', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input type="text" className="form-input" placeholder="e.g. John Doe" value={formData.fullName} onChange={(e) => handleChange('fullName', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Age (years)</label>
              <input type="number" className="form-input" placeholder="e.g. 58" value={formData.age} onChange={(e) => handleChange('age', e.target.value === '' ? '' : parseInt(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Sex</label>
              <select className="form-select" value={formData.sex} onChange={(e) => handleChange('sex', e.target.value)}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="PREGNANT_FEMALE">Pregnant Female</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Height (cm)</label>
              <input type="number" className="form-input" placeholder="e.g. 175" value={formData.heightCm} onChange={(e) => handleChange('heightCm', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input type="number" className="form-input" placeholder="e.g. 82" value={formData.weightKg} onChange={(e) => handleChange('weightKg', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Pregnancy Status</label>
              <select className="form-select" value={formData.pregnancyStatus} onChange={(e) => handleChange('pregnancyStatus', e.target.value)}>
                <option value="NOT_APPLICABLE">Not Applicable</option>
                <option value="NOT_PREGNANT">Not Pregnant</option>
                <option value="PREGNANT">Pregnant</option>
                <option value="PLANNING_PREGNANCY">Planning Pregnancy</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Cost / Access Barrier</label>
              <select className="form-select" value={formData.costAccessBarrier ? 'YES' : 'NO'} onChange={(e) => handleChange('costAccessBarrier', e.target.value === 'YES')}>
                <option value="NO">No Barrier</option>
                <option value="YES">Significant Barrier</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Lifestyle &amp; Preferences Notes</label>
            <textarea className="form-textarea" rows={2} placeholder="Diet, activity, weight goals, smoking status..." value={formData.patientPreferenceNotes} onChange={(e) => handleChange('patientPreferenceNotes', e.target.value)} />
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
              Next: Labs &amp; Vitals →
            </button>
          </div>
        </section>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <section className="pg-card pg-card-accent pg-tone-teal">
          <div className="pg-card-head">
            <h2 className="pg-card-title">Labs &amp; Vitals</h2>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Current A1C (%) *</label>
              <input type="number" step="0.1" className="form-input" placeholder="e.g. 8.2" value={formData.currentA1c} onChange={(e) => handleChange('currentA1c', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Previous A1C (%)</label>
              <input type="number" step="0.1" className="form-input" placeholder="e.g. 8.8" value={formData.previousA1c} onChange={(e) => handleChange('previousA1c', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Blood Glucose (mg/dL)</label>
              <input type="number" className="form-input" placeholder="e.g. 165" value={formData.bloodGlucoseMgDl} onChange={(e) => handleChange('bloodGlucoseMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">T2D Duration (years)</label>
              <input type="number" step="0.5" className="form-input" placeholder="e.g. 5" value={formData.diabetesDurationYears} onChange={(e) => handleChange('diabetesDurationYears', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">eGFR (mL/min/1.73m²) *</label>
              <input type="number" className="form-input" placeholder="e.g. 58" value={formData.egfr} onChange={(e) => handleChange('egfr', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} required />
            </div>
            <div className="form-group">
              <label className="form-label">UACR (mg/g)</label>
              <input type="number" className="form-input" placeholder="e.g. 45" value={formData.uacrMgG} onChange={(e) => handleChange('uacrMgG', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Systolic BP (mmHg)</label>
              <input type="number" className="form-input" placeholder="e.g. 132" value={formData.systolicBp} onChange={(e) => handleChange('systolicBp', e.target.value === '' ? '' : parseInt(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Diastolic BP (mmHg)</label>
              <input type="number" className="form-input" placeholder="e.g. 82" value={formData.diastolicBp} onChange={(e) => handleChange('diastolicBp', e.target.value === '' ? '' : parseInt(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">LDL-C (mg/dL)</label>
              <input type="number" className="form-input" placeholder="e.g. 95" value={formData.ldlMgDl} onChange={(e) => handleChange('ldlMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Triglycerides (mg/dL)</label>
              <input type="number" className="form-input" placeholder="e.g. 160" value={formData.triglyceridesMgDl} onChange={(e) => handleChange('triglyceridesMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')} />
            </div>
            <div className="form-group">
              <label className="form-label">Hypoglycemia History</label>
              <select className="form-select" value={formData.hypoglycemiaHistory} onChange={(e) => handleChange('hypoglycemiaHistory', e.target.value)}>
                <option value="NONE">None</option>
                <option value="MODERATE">Mild / Moderate</option>
                <option value="SEVERE">Severe</option>
                <option value="UNAWARENESS">Unawareness</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Adherence</label>
              <select className="form-select" value={formData.medicationAdherence} onChange={(e) => handleChange('medicationAdherence', e.target.value)}>
                <option value="HIGH">High (&gt;80%)</option>
                <option value="MODERATE">Moderate</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <KdigoHeatmap egfr={formData.egfr} uacr={formData.uacrMgG} />

          <div className="pg-grid-2" style={{ marginTop: '1.15rem' }}>
            <label className="checkbox-group">
              <input type="checkbox" checked={formData.catabolicSymptoms} onChange={(e) => handleChange('catabolicSymptoms', e.target.checked)} />
              <div>
                <strong>Catabolic symptoms</strong>
                <div className="form-hint">Weight loss, polyuria, polydipsia, or ketosis</div>
              </div>
            </label>
            <label className="checkbox-group">
              <input type="checkbox" checked={formData.limitedLifeExpectancy} onChange={(e) => handleChange('limitedLifeExpectancy', e.target.checked)} />
              <div>
                <strong>Limited life expectancy / frailty</strong>
                <div className="form-hint">Relaxes individualized glycemic &amp; BP goals</div>
              </div>
            </label>
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Next: Comorbidities →</button>
          </div>
        </section>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <section className="pg-card pg-card-accent pg-tone-teal">
          <div className="pg-card-head">
            <div>
              <h2 className="pg-card-title">Comorbidity Screening</h2>
              <div className="pg-sub">Priority: HF &gt; CKD &gt; ASCVD &gt; Stroke / TIA &gt; MASLD / MASH</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {COMORBIDITY_OPTIONS.map((opt) => {
              const checked = !!formData[opt.field];
              return (
                <div key={opt.field} className={`pg-choice-card${checked ? ' is-selected' : ''}`}>
                  <label className="pg-choice-label">
                    <div className="pg-choice-left">
                      <input type="checkbox" checked={checked} onChange={(e) => handleChange(opt.field, e.target.checked)} />
                      <div>
                        <strong style={{ color: 'var(--text-dark)', fontSize: '0.94rem' }}>{opt.title}</strong>
                        <div className="form-hint">{opt.desc}</div>
                      </div>
                    </div>
                    <span className={`pg-badge pg-tone-${opt.tone}`}>{opt.priority}</span>
                  </label>

                  {opt.field === 'hasHeartFailure' && checked && (
                    <div style={{ marginTop: '0.7rem', paddingLeft: '1.75rem' }}>
                      <label className="form-label" style={{ display: 'block', marginBottom: '0.25rem' }}>NYHA Class</label>
                      <select
                        className="form-select"
                        style={{ maxWidth: '280px' }}
                        value={formData.hfNyhaClass}
                        onChange={(e) => handleChange('hfNyhaClass', e.target.value)}
                      >
                        <option value="CLASS_I">Class I (No limitation)</option>
                        <option value="CLASS_II">Class II (Slight limitation)</option>
                        <option value="CLASS_III">Class III (Marked limitation)</option>
                        <option value="CLASS_IV">Class IV (Severe / at rest)</option>
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>Next: Medications →</button>
          </div>
        </section>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <section className="pg-card pg-card-accent pg-tone-teal">
          <div className="pg-card-head">
            <h2 className="pg-card-title">Current Medications</h2>
            <span className="pg-badge pg-tone-info">{formData.activeMedications.length} active</span>
          </div>

          {formData.activeMedications.length === 0 ? (
            <div className="pg-empty" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
              No current medications added (treatment-naive).
            </div>
          ) : (
            <div className="table-container" style={{ marginBottom: '1.1rem' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Class</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.activeMedications.map((med, idx) => (
                    <tr key={idx}>
                      <td><strong>{med.medicationName}</strong></td>
                      <td><span className="pg-badge pg-tone-info">{humanClass(med.drugClass)}</span></td>
                      <td>{med.dosage || '—'}</td>
                      <td>{med.frequency || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button type="button" className="btn btn-danger" style={{ padding: '0.24rem 0.6rem', fontSize: '0.76rem' }} onClick={() => handleRemoveMedication(idx)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-dark)', marginBottom: '0.65rem' }}>
              Add Medication
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input type="text" className="form-input" placeholder="e.g. Semaglutide 0.5 mg" value={newMed.medicationName} onChange={(e) => setNewMed({ ...newMed, medicationName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Class</label>
                <select className="form-select" value={newMed.drugClass} onChange={(e) => setNewMed({ ...newMed, drugClass: e.target.value })}>
                  <option value="METFORMIN">Metformin</option>
                  <option value="SGLT2I">SGLT2i</option>
                  <option value="GLP1_RA">GLP-1 RA</option>
                  <option value="GIP_GLP1_RA">GIP/GLP-1 RA (Tirzepatide)</option>
                  <option value="DPP4I">DPP-4i</option>
                  <option value="TZD">TZD (Pioglitazone)</option>
                  <option value="SULFONYLUREA">Sulfonylurea</option>
                  <option value="INSULIN">Insulin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Dosage</label>
                <input type="text" className="form-input" placeholder="e.g. 10 mg" value={newMed.dosage} onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Frequency</label>
                <input type="text" className="form-input" placeholder="e.g. QD" value={newMed.frequency} onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })} />
              </div>
            </div>
            <button type="button" className="btn btn-secondary" style={{ marginTop: '0.75rem' }} onClick={handleAddMedication}>
              <IconPlus size={14} /> Add to Regimen
            </button>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>← Back</button>
            <button type="button" className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontSize: '0.94rem' }} onClick={handleSubmitEvaluation} disabled={submitting}>
              <IconZap size={16} /> {submitting ? 'Evaluating...' : 'Generate Treatment Plan'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
