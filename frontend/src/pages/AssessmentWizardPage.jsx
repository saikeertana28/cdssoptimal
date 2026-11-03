import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AssessmentWizardPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const existingPatient = location.state?.patient;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    patientId: existingPatient?.id || null,
    mrn: existingPatient?.mrn || 'MRN-' + Math.floor(100000 + Math.random() * 900000),
    fullName: existingPatient?.fullName || '',
    age: existingPatient?.age || 55,
    sex: existingPatient?.sex || 'MALE',
    heightCm: existingPatient?.heightCm || 172,
    weightKg: existingPatient?.weightKg || 88,
    pregnancyStatus: existingPatient?.pregnancyStatus || 'NOT_APPLICABLE',
    costAccessBarrier: existingPatient?.costAccessBarrier || false,
    patientPreferenceNotes: existingPatient?.patientPreferenceNotes || '',

    // Step 2: Clinical Metrics
    diabetesDurationYears: 4.5,
    currentA1c: 8.4,
    previousA1c: 8.9,
    bloodGlucoseMgDl: 185,
    egfr: 52,
    uacrMgG: 45,
    systolicBp: 138,
    diastolicBp: 84,
    ldlMgDl: 110,
    hdlMgDl: 42,
    triglyceridesMgDl: 190,
    hypoglycemiaHistory: 'NONE', // NONE, MODERATE, SEVERE, UNAWARENESS
    medicationAdherence: 'HIGH', // HIGH, MODERATE, LOW
    catabolicSymptoms: false,
    limitedLifeExpectancy: false,

    // Step 3: Comorbidities
    hasHeartFailure: false,
    hfNyhaClass: 'CLASS_II',
    hasCkd: true,
    hasAscvdOrHighRisk: false,
    hasStrokeOrTia: false,
    hasMasldOrMash: false,

    // Step 4: Active Medications
    activeMedications: [
      { medicationName: 'Metformin 1000mg', drugClass: 'METFORMIN', dosage: '1000mg', frequency: 'BID' }
    ]
  });

  const [newMed, setNewMed] = useState({
    medicationName: '',
    drugClass: 'SGLT2I',
    dosage: '',
    frequency: 'QD'
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
    setSubmitting(true);
    try {
      const response = await fetch('/api/cdss/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('CDSS Evaluation Engine Server Error');
      }

      const resultDTO = await response.json();
      navigate('/recommendation', { state: { result: resultDTO, formData } });
    } catch (err) {
      alert('Error connecting to CDSS Evaluation Engine: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="card-title">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
            Clinical Assessment & CDSS Pathway Evaluation
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Step-by-step patient clinical evaluation following AACE 2026 Consensus Guidelines
          </p>
        </div>
        <span className="badge badge-teal">Step {step} of 4</span>
      </div>

      {/* Step Wizard Bar */}
      <div className="step-nav">
        <div className={`step-item ${step === 1 ? 'active' : ''}`} onClick={() => setStep(1)}>
          1. Patient & Lifestyle Foundation
        </div>
        <div className={`step-item ${step === 2 ? 'active' : ''}`} onClick={() => setStep(2)}>
          2. Glycemic & Clinical Metrics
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
                value={formData.age}
                onChange={(e) => handleChange('age', parseInt(e.target.value) || 0)}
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
                value={formData.heightCm}
                onChange={(e) => handleChange('heightCm', parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                className="form-input"
                value={formData.weightKg}
                onChange={(e) => handleChange('weightKg', parseFloat(e.target.value) || 0)}
              />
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

      {/* STEP 2: GLYCEMIC & CLINICAL METRICS */}
      {step === 2 && (
        <div className="card">
          <h3 className="card-title">2. Glycemic & Renal Clinical Metrics</h3>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Current A1C (%) *</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={formData.currentA1c}
                onChange={(e) => handleChange('currentA1c', parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Previous A1C (%) (Optional)</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={formData.previousA1c || ''}
                onChange={(e) => handleChange('previousA1c', parseFloat(e.target.value) || null)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Random / Fasting Blood Glucose (mg/dL)</label>
              <input
                type="number"
                className="form-input"
                value={formData.bloodGlucoseMgDl || ''}
                onChange={(e) => handleChange('bloodGlucoseMgDl', parseFloat(e.target.value) || null)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Diabetes Duration (years)</label>
              <input
                type="number"
                step="0.5"
                className="form-input"
                value={formData.diabetesDurationYears}
                onChange={(e) => handleChange('diabetesDurationYears', parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">eGFR (mL/min/1.73m²) *</label>
              <input
                type="number"
                className="form-input"
                value={formData.egfr}
                onChange={(e) => handleChange('egfr', parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">UACR (Urine Albumin-to-Creatinine Ratio mg/g)</label>
              <input
                type="number"
                className="form-input"
                value={formData.uacrMgG || ''}
                onChange={(e) => handleChange('uacrMgG', parseFloat(e.target.value) || null)}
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
