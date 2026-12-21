import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SYNTHETIC_ARCHETYPES } from '../data/syntheticArchetypes.js';
import KdigoHeatmap from '../components/KdigoHeatmap.jsx';
import { IconAlert, IconCheckCircle, IconInfo, IconZap } from '../components/Icons.jsx';

export default function AssessmentWizardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const existingPatient = location.state?.patient;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState('');

  // Form State: Initialize cleanly for new patient; only populate if existingPatient exists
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

    // Step 2: Clinical Metrics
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

    // Step 3: Comorbidities
    hasHeartFailure: patient?.hasHeartFailure || false,
    hfNyhaClass: patient?.hfNyhaClass || 'CLASS_II',
    hasCkd: patient?.hasCkd || false,
    hasAscvdOrHighRisk: patient?.hasAscvdOrHighRisk || false,
    hasStrokeOrTia: patient?.hasStrokeOrTia || false,
    hasMasldOrMash: patient?.hasMasldOrMash || false,

    // Step 4: Active Medications
    activeMedications: patient?.activeMedications ? [...patient.activeMedications] : []
  });

  const [formData, setFormData] = useState(() => getInitialFormData(existingPatient));

  const [newMed, setNewMed] = useState({
    medicationName: '',
    drugClass: 'SGLT2I',
    dosage: '',
    frequency: 'QD'
  });

  // Calculate Real-Time KPIs ONLY when height and weight are valid positive numbers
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

  // Reset form to clean state
  const handleResetForm = () => {
    setSelectedArchetypeId('');
    setFormData(getInitialFormData());
    setStep(1);
  };

  // Load Synthetic Archetype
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
      ['age', 'heightCm', 'weightKg', 'diabetesDurationYears', 'currentA1c', 'previousA1c', 'bloodGlucoseMgDl', 'egfr', 'uacrMgG', 'systolicBp', 'diastolicBp', 'ldlMgDl', 'hdlMgDl', 'triglyceridesMgDl'].forEach((k) => {
        if (payload[k] === '' || payload[k] == null) {
          payload[k] = null;
        } else {
          payload[k] = Number(payload[k]);
        }
      });

      if (payload.heightCm && payload.weightKg) {
        payload.bmi = Number((payload.weightKg / Math.pow(payload.heightCm / 100, 2)).toFixed(1));
      } else {
        payload.bmi = null;
      }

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

  // Audit Missing Data & Safety Warning Flags (only when relevant data is entered)
  const auditWarnings = [];
  if (formData.currentA1c && (formData.uacrMgG === '' || formData.uacrMgG == null)) {
    auditWarnings.push({
      type: 'warning',
      field: 'UACR',
      msg: 'Missing UACR — KDIGO albuminuria stage incomplete.'
    });
  }
  if (formData.sex === 'FEMALE' && formData.age && formData.age >= 15 && formData.age <= 49 && formData.pregnancyStatus === 'NOT_APPLICABLE') {
    auditWarnings.push({
      type: 'caution',
      field: 'Pregnancy Status',
      msg: 'Verify before starting RAASi, SGLT2i, or anti-obesity drugs.'
    });
  }
  // Check Metformin safety cutoff
  const hasMetformin = formData.activeMedications.some((m) => m.drugClass === 'METFORMIN');
  if (hasMetformin && formData.egfr !== '' && formData.egfr != null && Number(formData.egfr) < 30) {
    auditWarnings.push({
      type: 'danger',
      field: 'Metformin',
      msg: 'eGFR <30 mL/min — contraindicated (lactic acidosis risk).'
    });
  }
  // Check Incretin Duplication
  const hasDpp4 = formData.activeMedications.some((m) => m.drugClass === 'DPP4I');
  const hasGlp1 = formData.activeMedications.some((m) => m.drugClass === 'GLP1_RA' || m.drugClass === 'GIP_GLP1_RA');
  if (hasDpp4 && hasGlp1) {
    auditWarnings.push({
      type: 'danger',
      field: 'Incretin Duplication',
      msg: 'DPP-4i + GLP-1 RA together — stop DPP-4i.'
    });
  }

  return (
    <div>
      {/* Top Banner Header & Archetype Selector */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)', color: '#ffffff', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Dashboard A: Patient Overview & Structured Intake
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '700', marginTop: '0.4rem' }}>
              Clinical Intake & CDSS Assessment Wizard
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Evidence-based structured variable collection mapped to 2026 AACE Consensus Algorithm Modules 1–11
            </p>
          </div>

          {/* Quick-Load 18 Archetypes */}
          <div style={{ background: 'rgba(255,255,255,0.15)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', backdropFilter: 'blur(4px)', minWidth: '340px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#fef08a' }}>
                <IconZap size={13} /> Case Simulator
              </span>
              {(selectedArchetypeId || formData.fullName) && (
                <button
                  type="button"
                  onClick={handleResetForm}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  Clear / Start Fresh
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select
                className="form-select"
                style={{ fontSize: '0.82rem', padding: '0.4rem 0.6rem', background: '#ffffff', color: '#0f172a', flex: 1, minWidth: '200px' }}
                value={selectedArchetypeId}
                onChange={(e) => handleLoadArchetype(e.target.value)}
              >
                <option value="">-- Choose Synthetic Case (CASE-01 to CASE-18) --</option>
                {SYNTHETIC_ARCHETYPES.map((arch) => (
                  <option key={arch.id} value={arch.id}>
                    {arch.name}
                  </option>
                ))}
              </select>
              {selectedArchetypeId && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ background: '#fef08a', color: '#713f12', border: 'none', fontWeight: 700, fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                  onClick={handleSubmitEvaluation}
                  disabled={submitting}
                  title="Directly evaluate this archetype"
                >
                  {submitting ? 'Running...' : (<><IconZap size={14} /> Quick Run</>)}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Clinical KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div className="card" style={{ margin: 0, padding: '0.85rem 1rem', borderLeft: '3px solid #0f766e' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Calculated BMI
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: calculatedBmi ? 'var(--primary)' : '#94a3b8', marginTop: '0.2rem' }}>
            {calculatedBmi ? `${calculatedBmi} kg/m²` : '--'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            {calculatedBmi
              ? calculatedBmi >= 30
                ? <span style={{ color: '#b45309', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><IconAlert size={12} /> Obesity Range</span>
                : calculatedBmi >= 25
                ? <span style={{ color: '#0369a1', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><IconInfo size={12} /> Overweight</span>
                : <span style={{ color: '#15803d', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><IconCheckCircle size={12} /> Normal Weight</span>
              : 'Enter height & weight'}
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '0.85rem 1rem', borderLeft: '3px solid #0284c7' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Current A1C
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: formData.currentA1c ? (Number(formData.currentA1c) > 9.0 ? '#b91c1c' : Number(formData.currentA1c) > 7.0 ? '#c2410c' : '#15803d') : '#94a3b8', marginTop: '0.2rem' }}>
            {formData.currentA1c ? `${formData.currentA1c}%` : '--'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            {formData.currentA1c ? (Number(formData.currentA1c) > 7.0 ? 'Elevated (Target ≤6.5–7.0%)' : 'At Guideline Target') : 'Enter lab value'}
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '0.85rem 1rem', borderLeft: '3px solid #d97706' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            eGFR / Renal
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: formData.egfr ? (Number(formData.egfr) < 30 ? '#b91c1c' : Number(formData.egfr) < 60 ? '#c2410c' : '#15803d') : '#94a3b8', marginTop: '0.2rem' }}>
            {formData.egfr ? `${formData.egfr} mL/min` : '--'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            {formData.egfr ? (Number(formData.egfr) < 30 ? 'Stage G4/G5 (Severe)' : Number(formData.egfr) < 60 ? 'Stage G3 (Moderate)' : 'Stage G1/G2') : 'Enter lab value'}
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '0.85rem 1rem', borderLeft: '3px solid #7c3aed' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Blood Pressure
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: (formData.systolicBp && formData.diastolicBp) ? ((Number(formData.systolicBp) >= 140 || Number(formData.diastolicBp) >= 90) ? '#b91c1c' : '#15803d') : '#94a3b8', marginTop: '0.2rem' }}>
            {formData.systolicBp && formData.diastolicBp ? `${formData.systolicBp}/${formData.diastolicBp} mmHg` : '--'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            {formData.systolicBp && formData.diastolicBp ? (Number(formData.systolicBp) >= 130 || Number(formData.diastolicBp) >= 80 ? 'Elevated / Stage 1 HTN' : 'Normal (<120/80)') : 'Enter blood pressure'}
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '0.85rem 1rem', borderLeft: '3px solid #dc2626' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Active Comorbidities
          </div>
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
            {formData.hasHeartFailure && <span className="p16-pill" style={{ background: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>HF</span>}
            {formData.hasCkd && <span className="p16-pill" style={{ background: '#fef3c7', color: '#b45309', borderColor: '#fde68a', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>CKD</span>}
            {formData.hasAscvdOrHighRisk && <span className="p16-pill" style={{ background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>ASCVD</span>}
            {formData.hasStrokeOrTia && <span className="p16-pill" style={{ background: '#f0fdf4', color: '#047857', borderColor: '#a7f3d0', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>Stroke</span>}
            {formData.hasMasldOrMash && <span className="p16-pill" style={{ background: '#f0fdf4', color: '#047857', borderColor: '#a7f3d0', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>MASLD</span>}
            {!formData.hasHeartFailure && !formData.hasCkd && !formData.hasAscvdOrHighRisk && !formData.hasStrokeOrTia && !formData.hasMasldOrMash && (
              <span className="p16-pill p16-pill-muted" style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>None Selected</span>
            )}
          </div>
        </div>
      </div>

      {/* Missing Data & Clinical Safety Audit Alert Box */}
      {auditWarnings.length > 0 && (
        <div style={{ marginBottom: '1.25rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-sm)', padding: '0.85rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#92400e', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <IconAlert size={15} /> Intake Warnings ({auditWarnings.length})
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8rem', color: '#78350f', lineHeight: '1.5' }}>
            {auditWarnings.map((w, i) => (
              <li key={i}>
                <strong>{w.field}:</strong> {w.msg}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Step Wizard Bar */}
      <div className="step-nav">
        <div className={`step-item ${step === 1 ? 'active' : ''}`} onClick={() => setStep(1)}>
          1. Patient & Lifestyle Foundation
        </div>
        <div className={`step-item ${step === 2 ? 'active' : ''}`} onClick={() => setStep(2)}>
          2. Glycemic, Renal & Biomarkers
        </div>
        <div className={`step-item ${step === 3 ? 'active' : ''}`} onClick={() => setStep(3)}>
          3. Comorbidity Screening
        </div>
        <div className={`step-item ${step === 4 ? 'active' : ''}`} onClick={() => setStep(4)}>
          4. Current Medications & Submit
        </div>
      </div>

      {/* STEP 1: PATIENT DEMOGRAPHICS & LIFESTYLE */}
      {step === 1 && (
        <div className="card">
          <h3 className="card-title">1. Patient Registration & Lifestyle Foundation</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            AACE 2026 Mandate: Healthy eating, physical activity, weight management, and smoking cessation form the foundation for all T2D management.
          </p>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Medical Record Number (MRN)</label>
              <input
                type="text"
                className="form-input"
                value={formData.mrn}
                onChange={(e) => handleChange('mrn', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Patient Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. John Doe"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Age (years)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 58"
                value={formData.age !== undefined && formData.age !== null ? formData.age : ''}
                onChange={(e) => handleChange('age', e.target.value === '' ? '' : parseInt(e.target.value) || '')}
              />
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
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 175"
                value={formData.heightCm !== undefined && formData.heightCm !== null ? formData.heightCm : ''}
                onChange={(e) => handleChange('heightCm', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 82"
                value={formData.weightKg !== undefined && formData.weightKg !== null ? formData.weightKg : ''}
                onChange={(e) => handleChange('weightKg', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Pregnancy Status</label>
              <select
                className="form-select"
                value={formData.pregnancyStatus}
                onChange={(e) => handleChange('pregnancyStatus', e.target.value)}
              >
                <option value="NOT_APPLICABLE">Not Applicable (Male / Post-Menopausal)</option>
                <option value="NOT_PREGNANT">Confirmed Non-Pregnant (Using Contraception)</option>
                <option value="PREGNANT">Active Pregnancy (Transition to Insulin)</option>
                <option value="PLANNING_PREGNANCY">Actively Planning Pregnancy</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Cost / Medication Access Barrier</label>
              <select
                className="form-select"
                value={formData.costAccessBarrier ? 'YES' : 'NO'}
                onChange={(e) => handleChange('costAccessBarrier', e.target.value === 'YES')}
              >
                <option value="NO">No Barrier (Standard Formularies Available)</option>
                <option value="YES">Yes - Significant Financial / Access Barriers Exist</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1.25rem' }}>
            <label className="form-label">Patient Preferences & Lifestyle Notes</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Record dietary pattern, physical activity, weight goals, smoking status, or specific drug preferences..."
              value={formData.patientPreferenceNotes}
              onChange={(e) => handleChange('patientPreferenceNotes', e.target.value)}
            />
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Proceed to Clinical Metrics &rarr;
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: GLYCEMIC, RENAL & BIOMARKERS */}
      {step === 2 && (
        <div className="card">
          <h3 className="card-title">2. Glycemic, Renal & Cardiovascular Biomarkers</h3>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Current A1C (%) *</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                placeholder="e.g. 8.2"
                value={formData.currentA1c !== undefined && formData.currentA1c !== null ? formData.currentA1c : ''}
                onChange={(e) => handleChange('currentA1c', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Previous A1C (%) (Optional)</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                placeholder="e.g. 8.8"
                value={formData.previousA1c !== undefined && formData.previousA1c !== null ? formData.previousA1c : ''}
                onChange={(e) => handleChange('previousA1c', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Random / Fasting Blood Glucose (mg/dL)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 165"
                value={formData.bloodGlucoseMgDl !== undefined && formData.bloodGlucoseMgDl !== null ? formData.bloodGlucoseMgDl : ''}
                onChange={(e) => handleChange('bloodGlucoseMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Diabetes Duration (years)</label>
              <input
                type="number"
                step="0.5"
                className="form-input"
                placeholder="e.g. 5.0"
                value={formData.diabetesDurationYears !== undefined && formData.diabetesDurationYears !== null ? formData.diabetesDurationYears : ''}
                onChange={(e) => handleChange('diabetesDurationYears', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">eGFR (mL/min/1.73m²) *</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 58"
                value={formData.egfr !== undefined && formData.egfr !== null ? formData.egfr : ''}
                onChange={(e) => handleChange('egfr', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">UACR (Urine Albumin-to-Creatinine Ratio mg/g)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 45"
                value={formData.uacrMgG !== undefined && formData.uacrMgG !== null ? formData.uacrMgG : ''}
                onChange={(e) => handleChange('uacrMgG', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Systolic Blood Pressure (mmHg)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 132"
                value={formData.systolicBp !== undefined && formData.systolicBp !== null ? formData.systolicBp : ''}
                onChange={(e) => handleChange('systolicBp', e.target.value === '' ? '' : parseInt(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Diastolic Blood Pressure (mmHg)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 82"
                value={formData.diastolicBp !== undefined && formData.diastolicBp !== null ? formData.diastolicBp : ''}
                onChange={(e) => handleChange('diastolicBp', e.target.value === '' ? '' : parseInt(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">LDL-C (mg/dL)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 95"
                value={formData.ldlMgDl !== undefined && formData.ldlMgDl !== null ? formData.ldlMgDl : ''}
                onChange={(e) => handleChange('ldlMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Triglycerides (mg/dL)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 160"
                value={formData.triglyceridesMgDl !== undefined && formData.triglyceridesMgDl !== null ? formData.triglyceridesMgDl : ''}
                onChange={(e) => handleChange('triglyceridesMgDl', e.target.value === '' ? '' : parseFloat(e.target.value) || '')}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hypoglycemia History & Unawareness</label>
              <select
                className="form-select"
                value={formData.hypoglycemiaHistory}
                onChange={(e) => handleChange('hypoglycemiaHistory', e.target.value)}
              >
                <option value="NONE">No History of Severe Hypoglycemia</option>
                <option value="MODERATE">Occasional Mild/Moderate Hypoglycemia</option>
                <option value="SEVERE">History of Severe Hypoglycemia (Assistance Required)</option>
                <option value="UNAWARENESS">Hypoglycemia Unawareness Present</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Medication Adherence Level</label>
              <select
                className="form-select"
                value={formData.medicationAdherence}
                onChange={(e) => handleChange('medicationAdherence', e.target.value)}
              >
                <option value="HIGH">High Adherence (&gt;80% doses taken)</option>
                <option value="MODERATE">Moderate Adherence</option>
                <option value="LOW">Low Adherence (Frequent missed doses)</option>
              </select>
            </div>
          </div>

          {/* Embedded KDIGO 2D CKD Risk Heatmap Grid */}
          <KdigoHeatmap egfr={formData.egfr} uacr={formData.uacrMgG} />

          <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label className="checkbox-group">
              <input
                type="checkbox"
                checked={formData.catabolicSymptoms}
                onChange={(e) => handleChange('catabolicSymptoms', e.target.checked)}
              />
              <div>
                <strong>Catabolic Symptoms / Acute Decompensation Present</strong>
                <div className="form-hint">Unexplained weight loss, polyuria, polydipsia, or ketosis</div>
              </div>
            </label>

            <label className="checkbox-group">
              <input
                type="checkbox"
                checked={formData.limitedLifeExpectancy}
                onChange={(e) => handleChange('limitedLifeExpectancy', e.target.checked)}
              />
              <div>
                <strong>Limited Life Expectancy / Major Health Limitations</strong>
                <div className="form-hint">Advanced frailty, terminal illness, or severe cognitive impairment</div>
              </div>
            </label>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              &larr; Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(3)}>
              Proceed to Comorbidity Screening &rarr;
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: COMORBIDITY SCREENING */}
      {step === 3 && (
        <div className="card">
          <h3 className="card-title">3. Major Comorbidities & Complication Screening</h3>
          <div className="alert-box alert-info">
            <strong>AACE 2026 Decision Rule:</strong> Screen for all active conditions. If multiple major comorbidities exist, CDSS evaluates the dominant comorbidity using the clinical priority hierarchy:
            <br />
            <strong>Heart Failure (HF) &gt; CKD &gt; ASCVD / High Risk &gt; Stroke / TIA &gt; MASLD / MASH</strong>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Heart Failure */}
            <div style={{ background: '#f8fafc', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <label className="checkbox-group" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                <input
                  type="checkbox"
                  checked={formData.hasHeartFailure}
                  onChange={(e) => handleChange('hasHeartFailure', e.target.checked)}
                />
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>1. Heart Failure (HF)</strong>
                  <div className="form-hint">HFrEF, HFpEF, or history of HF hospitalization (Priority 1 in AACE 2026)</div>
                </div>
              </label>
              {formData.hasHeartFailure && (
                <div style={{ marginTop: '0.75rem', paddingLeft: '1.8rem' }}>
                  <label className="form-label">NYHA Functional Class</label>
                  <select
                    className="form-select"
                    style={{ maxWidth: '280px' }}
                    value={formData.hfNyhaClass}
                    onChange={(e) => handleChange('hfNyhaClass', e.target.value)}
                  >
                    <option value="CLASS_I">Class I (No limitation of physical activity)</option>
                    <option value="CLASS_II">Class II (Slight limitation of physical activity)</option>
                    <option value="CLASS_III">Class III (Marked limitation of physical activity)</option>
                    <option value="CLASS_IV">Class IV (Inability to carry on physical activity)</option>
                  </select>
                </div>
              )}
            </div>

            {/* Chronic Kidney Disease */}
            <div style={{ background: '#f8fafc', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <label className="checkbox-group" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                <input
                  type="checkbox"
                  checked={formData.hasCkd}
                  onChange={(e) => handleChange('hasCkd', e.target.checked)}
                />
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>2. Chronic Kidney Disease (CKD)</strong>
                  <div className="form-hint">eGFR &lt;60 mL/min/1.73m² or persistent Albuminuria UACR ≥30 mg/g (Priority 2 in AACE 2026)</div>
                </div>
              </label>
            </div>

            {/* ASCVD */}
            <div style={{ background: '#f8fafc', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <label className="checkbox-group" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                <input
                  type="checkbox"
                  checked={formData.hasAscvdOrHighRisk}
                  onChange={(e) => handleChange('hasAscvdOrHighRisk', e.target.checked)}
                />
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>3. Established ASCVD or High ASCVD Risk</strong>
                  <div className="form-hint">Prior MI, CAD, Angina, CABG, PAD, or high ASCVD risk factors (Priority 3 in AACE 2026)</div>
                </div>
              </label>
            </div>

            {/* Stroke / TIA */}
            <div style={{ background: '#f8fafc', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <label className="checkbox-group" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                <input
                  type="checkbox"
                  checked={formData.hasStrokeOrTia}
                  onChange={(e) => handleChange('hasStrokeOrTia', e.target.checked)}
                />
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>4. Prior Stroke / TIA</strong>
                  <div className="form-hint">History of ischemic stroke or Transient Ischemic Attack (Priority 4 in AACE 2026)</div>
                </div>
              </label>
            </div>

            {/* MASLD / MASH */}
            <div style={{ background: '#f8fafc', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <label className="checkbox-group" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                <input
                  type="checkbox"
                  checked={formData.hasMasldOrMash}
                  onChange={(e) => handleChange('hasMasldOrMash', e.target.checked)}
                />
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>5. MASLD / MASH</strong>
                  <div className="form-hint">Metabolic Dysfunction-Associated Steatotic Liver Disease or Steatohepatitis (Priority 5 in AACE 2026)</div>
                </div>
              </label>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>
              &larr; Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(4)}>
              Proceed to Medications &rarr;
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: CURRENT MEDICATIONS & SUBMIT */}
      {step === 4 && (
        <div className="card">
          <h3 className="card-title">4. Current Active Diabetes Medications</h3>

          <div style={{ marginBottom: '1.25rem' }}>
            {formData.activeMedications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No current medications entered (Newly Diagnosed / Treatment Naive).</p>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medication Name</th>
                      <th>Drug Class</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.activeMedications.map((med, idx) => (
                      <tr key={idx}>
                        <td><strong>{med.medicationName}</strong></td>
                        <td><span className="badge badge-blue">{med.drugClass}</span></td>
                        <td>{med.dosage || 'N/A'}</td>
                        <td>{med.frequency || 'N/A'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.78rem' }}
                            onClick={() => handleRemoveMedication(idx)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Add Medication Box */}
          <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: '600', fontSize: '0.88rem', marginBottom: '0.5rem' }}>Add Current Active Medication</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Medication Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Semaglutide 0.5mg"
                  value={newMed.medicationName}
                  onChange={(e) => setNewMed({ ...newMed, medicationName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Drug Class</label>
                <select
                  className="form-select"
                  value={newMed.drugClass}
                  onChange={(e) => setNewMed({ ...newMed, drugClass: e.target.value })}
                >
                  <option value="METFORMIN">Metformin (Biguanide)</option>
                  <option value="SGLT2I">SGLT2 Inhibitor (Empa/Dapa/Cana)</option>
                  <option value="GLP1_RA">GLP-1 RA (Sema/Dula/Lira)</option>
                  <option value="GIP_GLP1_RA">GIP/GLP-1 RA (Tirzepatide)</option>
                  <option value="DPP4I">DPP-4 Inhibitor (Sita/Lina/Saxa)</option>
                  <option value="TZD">Thiazolidinedione (Pioglitazone)</option>
                  <option value="SULFONYLUREA">Sulfonylurea (Glimepiride/Gliclazide)</option>
                  <option value="INSULIN">Basal / Prandial Insulin</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Dosage</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 10mg"
                  value={newMed.dosage}
                  onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Frequency</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Once daily"
                  value={newMed.frequency}
                  onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                />
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: '0.75rem' }}
              onClick={handleAddMedication}
            >
              + Add Medication to List
            </button>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setStep(3)}>
              &larr; Back
            </button>
            <button
              className="btn btn-primary"
              style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}
              onClick={handleSubmitEvaluation}
              disabled={submitting}
            >
              {submitting ? 'Running CDSS Rules Engine...' : 'Generate CDSS Treatment Pathway & Rationale'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
