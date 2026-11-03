import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function FollowUpHistoryPage() {
  const location = useLocation();
  const preselectedPatientId = location.state?.patientId;

  // Active Clinician from session
  const [currentDoctor, setCurrentDoctor] = useState(() => {
    try {
      const saved = localStorage.getItem('doctorUser');
      return saved ? JSON.parse(saved) : { fullName: 'Dr. Sarah Jenkins, MD', doctorId: 'DOC-101', licenseNumber: 'MD-883921' };
    } catch (e) {
      return { fullName: 'Dr. Sarah Jenkins, MD', doctorId: 'DOC-101', licenseNumber: 'MD-883921' };
    }
  });

  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState(preselectedPatientId || '');
  const [activeMeds, setActiveMeds] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [treatmentHistory, setTreatmentHistory] = useState([]);
  const [prescribingGuides, setPrescribingGuides] = useState([]);
  const [loading, setLoading] = useState(false);

  // New Follow-Up Assessment Form State
  const [showAddFollowUp, setShowAddFollowUp] = useState(false);
  const [newA1c, setNewA1c] = useState(8.2);
  const [newWeight, setNewWeight] = useState(85);
  const [newEgfr, setNewEgfr] = useState(52);
  const [newUacr, setNewUacr] = useState(48);
  const [adherence, setAdherence] = useState('HIGH');
  const [sideEffects, setSideEffects] = useState('Mild nausea, no hypoglycemia');
  const [hypoEvents, setHypoEvents] = useState(0);
  const [notes, setNotes] = useState('');
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);

  // CDSS Adjustment Evaluation State
  const [adjustmentResult, setAdjustmentResult] = useState(null);
  const [evaluatingAdjustments, setEvaluatingAdjustments] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, OPTIMIZATION, ADDITION, SWITCH, SAFETY, INSULIN
  const [showPrescribingModal, setShowPrescribingModal] = useState(false);

  // Clinician Approval Modal State
  const [selectedAdjustment, setSelectedAdjustment] = useState(null);
  const [approvalForm, setApprovalForm] = useState({
    changeType: 'DOSE_OPTIMIZATION',
    previousMedicationName: '',
    previousDose: '',
    previousFrequency: '',
    newMedicationName: '',
    newDose: '',
    newFrequency: '',
    reasonForChange: '',
    nextReassessmentDate: '',
    clinicianNotes: ''
  });
  const [submittingApproval, setSubmittingApproval] = useState(false);

  // Fetch Patients on Load
  useEffect(() => {
    fetch('/api/patients')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setPatients(data);
        if (!selectedPatientId && data.length > 0) {
          setSelectedPatientId(data[0].id);
        }
      });

    // Fetch prescribing guidelines
    fetch('/api/cdss/medications/prescribing-guide')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setPrescribingGuides(data))
      .catch(() => setPrescribingGuides([]));
  }, []);

  // When selected patient changes, fetch their active meds, follow-up history, and treatment history
  useEffect(() => {
    if (selectedPatientId) {
      loadPatientDetails(selectedPatientId);
    }
  }, [selectedPatientId]);

  const loadPatientDetails = async (patientId) => {
    setLoading(true);
    setAdjustmentResult(null);
    try {
      // 1. Active medications
      const medsRes = await fetch(`/api/cdss/medications/active/patient/${patientId}`);
      const meds = medsRes.ok ? await medsRes.json() : [];
      setActiveMeds(meds);

      // 2. Follow-up visits
      const followRes = await fetch(`/api/cdss/followup/patient/${patientId}`);
      const follows = followRes.ok ? await followRes.json() : [];
      setFollowups(follows);

      // 3. Chronological treatment history
      const histRes = await fetch(`/api/cdss/medications/history/patient/${patientId}`);
      const history = histRes.ok ? await histRes.json() : [];
      setTreatmentHistory(history);

      if (follows.length > 0) {
        setNewA1c(follows[0].newA1c || 8.0);
        setNewWeight(follows[0].newWeightKg || 85);
        setNewEgfr(follows[0].newEgfr || 50);
      }
    } catch (err) {
      console.error('Error loading patient data:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedPatient = patients.find((p) => String(p.id) === String(selectedPatientId));

  // Trigger CDSS Medication Adjustment Evaluation
  const handleEvaluateAdjustments = async () => {
    if (!selectedPatient) return;
    setEvaluatingAdjustments(true);
    setAdjustmentResult(null);

    const latestFollow = followups.length > 0 ? followups[0] : null;

    const payload = {
      patientId: parseInt(selectedPatientId),
      updatedA1c: latestFollow ? latestFollow.newA1c : (selectedPatient.currentA1c || 8.4),
      targetA1c: latestFollow?.targetA1c || 6.5,
      currentEgfr: latestFollow?.newEgfr || 52,
      currentWeightKg: latestFollow?.newWeightKg || selectedPatient.weightKg,
      currentUacrMgG: latestFollow?.uacrMgG || 45,
      adherenceStatus: latestFollow?.adherenceStatus || 'HIGH',
      tolerabilityNotes: latestFollow?.sideEffectsReported || '',
      hypoglycemiaEvents: latestFollow?.hypoglycemiaEventsCount || 0,
      activeComorbidities: [
        selectedPatient.patientPreferenceNotes || ''
      ],
      currentMedications: activeMeds.map((m) => ({
        medicationName: m.medicationName,
        drugClass: m.drugClass,
        dosage: m.dosage,
        frequency: m.frequency
      }))
    };

    try {
      const response = await fetch('/api/cdss/medications/evaluate-adjustments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('CDSS Adjustment Engine returned an error');

      const data = await response.json();
      setAdjustmentResult(data);
    } catch (err) {
      alert('Error evaluating adjustments: ' + err.message);
    } finally {
      setEvaluatingAdjustments(false);
    }
  };

  // Record a New Follow-Up Visit
  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    setSubmittingFollowUp(true);

    const payload = {
      patientId: parseInt(selectedPatientId),
      newA1c: parseFloat(newA1c),
      newWeightKg: parseFloat(newWeight),
      newEgfr: parseFloat(newEgfr),
      uacrMgG: parseFloat(newUacr),
      adherenceStatus: adherence,
      sideEffectsReported: sideEffects,
      hypoglycemiaEventsCount: parseInt(hypoEvents) || 0,
      doctorName: currentDoctor.fullName,
      doctorId: currentDoctor.doctorId,
      notes
    };

    try {
      const response = await fetch('/api/cdss/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to record follow-up');

      await loadPatientDetails(selectedPatientId);
      setShowAddFollowUp(false);
      alert('Follow-up visit successfully recorded.');
    } catch (err) {
      alert('Error saving follow-up: ' + err.message);
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  // Open Approval Modal for a specific CDSS Adjustment Option
  const handleOpenApprovalModal = (option) => {
    setSelectedAdjustment(option);

    // Calculate default next reassessment date (1 month for insulin, 3 months for oral)
    const today = new Date();
    const monthsToAdd = option.category === 'INSULIN_TITRATION' ? 1 : 3;
    today.setMonth(today.getMonth() + monthsToAdd);
    const defaultNextDate = today.toISOString().split('T')[0];

    setApprovalForm({
      changeType: option.category,
      previousMedicationName: option.medicationTarget || '',
      previousDose: option.currentRegimen || '',
      previousFrequency: '',
      newMedicationName: option.proposedRegimen.split(' ')[0] || option.medicationTarget,
      newDose: option.proposedDose || '',
      newFrequency: option.proposedFrequency || 'Once daily',
      reasonForChange: option.clinicalRationale,
      nextReassessmentDate: defaultNextDate,
      clinicianNotes: `Approved based on AACE/ADA 2026 guidance: ${option.title}`
    });
  };

  // Submit Clinician Approval of Medication Adjustment
  const handleConfirmAdjustment = async (e) => {
    e.preventDefault();
    setSubmittingApproval(true);

    const latestFollow = followups.length > 0 ? followups[0] : null;
    const clinicalSnapshot = `HbA1c: ${latestFollow?.newA1c || newA1c}%, Target: ${latestFollow?.targetA1c || 6.5}%, eGFR: ${latestFollow?.newEgfr || newEgfr} mL/min, Weight: ${latestFollow?.newWeightKg || newWeight}kg`;

    const payload = {
      patientId: parseInt(selectedPatientId),
      followupId: latestFollow?.id || null,
      changeType: approvalForm.changeType,
      previousMedicationName: approvalForm.previousMedicationName,
      previousDose: approvalForm.previousDose,
      previousFrequency: approvalForm.previousFrequency,
      newMedicationName: approvalForm.newMedicationName,
      newDose: approvalForm.newDose,
      newFrequency: approvalForm.newFrequency,
      reasonForChange: approvalForm.reasonForChange,
      clinicalMetricsSnapshot: clinicalSnapshot,
      approvingClinicianName: currentDoctor.fullName,
      approvingClinicianId: `${currentDoctor.doctorId} (${currentDoctor.licenseNumber || 'Verified'})`,
      nextReassessmentDate: approvalForm.nextReassessmentDate,
      clinicianNotes: approvalForm.clinicianNotes
    };

    try {
      const response = await fetch('/api/cdss/medications/apply-adjustment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to apply medication adjustment');

      alert('Clinician decision authorized! Treatment history updated and active medications refreshed.');
      setSelectedAdjustment(null);
      await loadPatientDetails(selectedPatientId);
      if (adjustmentResult) {
        handleEvaluateAdjustments(); // Re-run adjustments against updated meds
      }
    } catch (err) {
      alert('Error applying adjustment: ' + err.message);
    } finally {
      setSubmittingApproval(false);
    }
  };

  const latestFollowup = followups.length > 0 ? followups[0] : null;

  return (
    <div>
      {/* Top Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)', color: '#ffffff', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Longitudinal Treatment Management
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 700, marginTop: '0.4rem' }}>
              Medication Dose Adjustment & Treatment History Engine
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.9rem' }}>
              Authoritative prescribing limits, titration schedules, comorbidity add-ons, and chronological audit trail
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary"
              style={{ background: '#ffffff', color: '#0f766e', border: 'none', fontWeight: 600 }}
              onClick={() => setShowPrescribingModal(true)}
            >
              📖 Prescribing Limits Guide
            </button>
            <button
              className="btn btn-primary"
              style={{ background: '#fef08a', color: '#713f12', border: 'none', fontWeight: 700 }}
              onClick={handleEvaluateAdjustments}
              disabled={evaluatingAdjustments}
            >
              {evaluatingAdjustments ? 'Evaluating Options...' : '⚡ Evaluate CDSS Dose Adjustments'}
            </button>
          </div>
        </div>
      </div>

      {/* Patient Selector Card */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <label className="form-label" style={{ marginBottom: '0.35rem' }}>
              Select Patient for Follow-up & Medication Review
            </label>
            <select
              className="form-select"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--primary)' }}
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} (MRN: {p.mrn}) — Age: {p.age} yrs | BMI: {p.bmi} kg/m²
                </option>
              ))}
            </select>
          </div>
          <div>
            <button className="btn btn-secondary" onClick={() => setShowAddFollowUp(!showAddFollowUp)}>
              {showAddFollowUp ? 'Close Follow-up Form' : '+ Record New Follow-up Visit'}
            </button>
          </div>
        </div>
      </div>

      {/* NEW FOLLOW-UP FORM ACCORDION */}
      {showAddFollowUp && (
        <div className="card" style={{ borderLeft: '4px solid var(--primary)', marginBottom: '1.5rem' }}>
          <h3 className="card-title">Record Follow-Up Clinical Findings</h3>
          <form onSubmit={handleSaveFollowUp}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Updated HbA1c (%) *</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={newA1c}
                  onChange={(e) => setNewA1c(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Current Weight (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  className="form-input"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Updated eGFR (mL/min)</label>
                <input
                  type="number"
                  className="form-input"
                  value={newEgfr}
                  onChange={(e) => setNewEgfr(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">UACR (mg/g)</label>
                <input
                  type="number"
                  className="form-input"
                  value={newUacr}
                  onChange={(e) => setNewUacr(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Medication Adherence</label>
                <select className="form-select" value={adherence} onChange={(e) => setAdherence(e.target.value)}>
                  <option value="HIGH">High Adherence (&gt;80% doses taken)</option>
                  <option value="MODERATE">Moderate Adherence (60-80%)</option>
                  <option value="LOW">Low Adherence (&lt;60%)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Hypoglycemia Events Count</label>
                <input
                  type="number"
                  className="form-input"
                  value={hypoEvents}
                  onChange={(e) => setHypoEvents(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Tolerability & Side Effects Reported</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Mild nausea with GLP-1, no hypoglycemia, diarrhea with metformin"
                value={sideEffects}
                onChange={(e) => setSideEffects(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Clinical Visit Notes</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Record lifestyle compliance, patient barriers, or planned adjustments..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddFollowUp(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submittingFollowUp}>
                {submittingFollowUp ? 'Saving...' : 'Save Follow-Up & Evaluate Target'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PATIENT CURRENT STATUS & METRICS CARD */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">
          <span>Patient Follow-Up Metrics & Current Regimen</span>
          <span className="badge badge-teal">Clinician: {currentDoctor.fullName}</span>
        </div>

        {selectedPatient && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LATEST A1C</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--primary)' }}>
                {latestFollowup ? latestFollowup.newA1c : (selectedPatient.currentA1c || '—')}%
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>INDIVIDUALIZED TARGET</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#0369a1' }}>
                &le; {latestFollowup?.targetA1c || 6.5}%
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>A1C GAP</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: (latestFollowup?.a1cGap || 0) > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                {latestFollowup?.a1cGap ? (latestFollowup.a1cGap > 0 ? `+${latestFollowup.a1cGap}%` : `${latestFollowup.a1cGap}%`) : '+1.9%'}
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>KIDNEY FUNCTION (eGFR)</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: (latestFollowup?.newEgfr || 50) < 30 ? 'var(--accent-red)' : 'var(--text-dark)' }}>
                {latestFollowup?.newEgfr || 50} <span style={{ fontSize: '0.75rem' }}>mL/min</span>
              </div>
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>WEIGHT / ADHERENCE</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-dark)', marginTop: '0.2rem' }}>
                {latestFollowup?.newWeightKg || selectedPatient.weightKg} kg
              </div>
              <span className={`badge ${latestFollowup?.adherenceStatus === 'HIGH' ? 'badge-teal' : 'badge-amber'}`} style={{ marginTop: '0.2rem' }}>
                {latestFollowup?.adherenceStatus || 'HIGH'} Adherence
              </span>
            </div>
          </div>
        )}

        {/* Therapeutic Inertia Alert */}
        {latestFollowup?.therapeuticInertiaWarning && (
          <div className="alert-box alert-high" style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
              ⚠️ THERAPEUTIC INERTIA WARNING — 3-MONTH TREATMENT INTENSIFICATION MANDATE
            </div>
            <div style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
              HbA1c remains above individualized target ({latestFollowup.newA1c}% vs target &le;{latestFollowup.targetA1c}%).
              AACE 2026 guidelines mandate prompt treatment adjustment (dose titration, class addition, or switch) to prevent diabetic vascular complications.
            </div>
          </div>
        )}

        {/* Current Active Medications Table */}
        <div style={{ marginTop: '1rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Current Active Medications ({activeMeds.length})</span>
            <button className="btn btn-primary" style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }} onClick={handleEvaluateAdjustments}>
              ⚡ Evaluate Adjustments for These Meds
            </button>
          </div>

          {activeMeds.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No active medications recorded for this patient.</p>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Medication Name</th>
                    <th>Drug Class</th>
                    <th>Current Dosage</th>
                    <th>Frequency</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeMeds.map((med) => (
                    <tr key={med.id}>
                      <td><strong>{med.medicationName}</strong></td>
                      <td><span className="badge badge-blue">{med.drugClass}</span></td>
                      <td>{med.dosage || 'Standard'}</td>
                      <td>{med.frequency || 'Daily'}</td>
                      <td><span className="badge badge-teal">Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* CDSS MEDICATION ADJUSTMENT EVALUATION RESULTS */}
      {adjustmentResult && (
        <div className="card" style={{ borderTop: '4px solid var(--accent-amber)', marginBottom: '1.5rem' }}>
          <div className="card-title">
            <div>
              <span style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>
                CDSS Source-Supported Treatment Adjustment Pathways
              </span>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {adjustmentResult.clinicalSummary}
              </p>
            </div>
            <span className="badge badge-teal">AACE 2026 Protocol</span>
          </div>

          {/* Navigation Filter Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
            <button
              className={`btn ${activeTab === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('ALL')}
            >
              All Options ({
                adjustmentResult.doseOptimizationOptions.length +
                adjustmentResult.classAdditionOptions.length +
                adjustmentResult.medicationSwitchOptions.length +
                adjustmentResult.safetyReductionDiscontinuationOptions.length +
                adjustmentResult.insulinPathwayOptions.length
              })
            </button>
            <button
              className={`btn ${activeTab === 'OPTIMIZATION' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('OPTIMIZATION')}
            >
              📈 Dose Optimization ({adjustmentResult.doseOptimizationOptions.length})
            </button>
            <button
              className={`btn ${activeTab === 'ADDITION' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('ADDITION')}
            >
              ➕ Add Suitable Class ({adjustmentResult.classAdditionOptions.length})
            </button>
            <button
              className={`btn ${activeTab === 'SWITCH' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('SWITCH')}
            >
              🔄 Switch Medication ({adjustmentResult.medicationSwitchOptions.length})
            </button>
            <button
              className={`btn ${activeTab === 'SAFETY' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('SAFETY')}
            >
              🛡️ Safety De-escalation ({adjustmentResult.safetyReductionDiscontinuationOptions.length})
            </button>
            <button
              className={`btn ${activeTab === 'INSULIN' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
              onClick={() => setActiveTab('INSULIN')}
            >
              💉 Insulin Pathway ({adjustmentResult.insulinPathwayOptions.length})
            </button>
          </div>

          {/* Render Option Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* 1. DOSE OPTIMIZATION */}
            {(activeTab === 'ALL' || activeTab === 'OPTIMIZATION') &&
              adjustmentResult.doseOptimizationOptions.map((opt, i) => (
                <div key={'opt-' + i} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#166534' }}>
                      📈 1. {opt.title}
                    </div>
                    <span className="badge badge-teal">Dose Optimization</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#14532d', marginBottom: '0.5rem' }}>
                    <strong>Current Regimen:</strong> {opt.currentRegimen} &rarr; <strong>Proposed Target Dose:</strong> {opt.proposedRegimen}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                    <strong>Clinical Rationale:</strong> {opt.clinicalRationale}
                  </div>
                  <div style={{ fontSize: '0.82rem', background: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #dcfce7', color: '#334155', marginBottom: '0.75rem' }}>
                    <strong>Authoritative Prescribing Schedule:</strong> {opt.authoritativeGuidance}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: '#15803d' }}>Safety Note: {opt.safetyNotice}</span>
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={() => handleOpenApprovalModal(opt)}>
                      Review & Approve Dose Titration &rarr;
                    </button>
                  </div>
                </div>
              ))}

            {/* 2. CLASS ADDITION */}
            {(activeTab === 'ALL' || activeTab === 'ADDITION') &&
              adjustmentResult.classAdditionOptions.map((opt, i) => (
                <div key={'add-' + i} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e40af' }}>
                      ➕ 2. {opt.title}
                    </div>
                    <span className="badge badge-blue">Class Addition</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#1e3a8a', marginBottom: '0.5rem' }}>
                    <strong>Proposed Initiation:</strong> {opt.proposedRegimen}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                    <strong>Comorbidity & Glycemic Rationale:</strong> {opt.clinicalRationale}
                  </div>
                  <div style={{ fontSize: '0.82rem', background: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #dbeafe', color: '#334155', marginBottom: '0.75rem' }}>
                    <strong>Guideline Evidence:</strong> {opt.authoritativeGuidance}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: '#1d4ed8' }}>Safety Note: {opt.safetyNotice}</span>
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={() => handleOpenApprovalModal(opt)}>
                      Review & Approve Class Addition &rarr;
                    </button>
                  </div>
                </div>
              ))}

            {/* 3. MEDICATION SWITCH */}
            {(activeTab === 'ALL' || activeTab === 'SWITCH') &&
              adjustmentResult.medicationSwitchOptions.map((opt, i) => (
                <div key={'switch-' + i} style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#92400e' }}>
                      🔄 3. {opt.title}
                    </div>
                    <span className="badge badge-amber">Medication Switch</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#78350f', marginBottom: '0.5rem' }}>
                    <strong>Current Regimen:</strong> {opt.currentRegimen} &rarr; <strong>Switch To:</strong> {opt.proposedRegimen}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                    <strong>Justification:</strong> {opt.clinicalRationale}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#b45309' }}>Caution: {opt.safetyNotice}</span>
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={() => handleOpenApprovalModal(opt)}>
                      Review & Approve Medication Switch &rarr;
                    </button>
                  </div>
                </div>
              ))}

            {/* 4. SAFETY REDUCTION & DISCONTINUATION */}
            {(activeTab === 'ALL' || activeTab === 'SAFETY') &&
              adjustmentResult.safetyReductionDiscontinuationOptions.map((opt, i) => (
                <div key={'safe-' + i} style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#991b1b' }}>
                      🛡️ 4. {opt.title}
                    </div>
                    <span className="badge badge-red">{opt.urgency}</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#7f1d1d', marginBottom: '0.5rem' }}>
                    <strong>Required Action:</strong> {opt.proposedRegimen}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                    <strong>Clinical Safety Hazard:</strong> {opt.clinicalRationale}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#b91c1c', fontWeight: 600 }}>Source: {opt.authoritativeGuidance}</span>
                    <button className="btn btn-danger" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={() => handleOpenApprovalModal(opt)}>
                      Authorize Safety De-escalation &rarr;
                    </button>
                  </div>
                </div>
              ))}

            {/* 5. VERIFIED INSULIN PATHWAY */}
            {(activeTab === 'ALL' || activeTab === 'INSULIN') &&
              adjustmentResult.insulinPathwayOptions.map((opt, i) => (
                <div key={'ins-' + i} style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#6b21a8' }}>
                      💉 5. {opt.title}
                    </div>
                    <span className="badge badge-blue">Verified Insulin Protocol</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#581c87', marginBottom: '0.5rem' }}>
                    <strong>Protocol:</strong> {opt.proposedRegimen}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                    <strong>Rationale:</strong> {opt.clinicalRationale}
                  </div>
                  <div style={{ fontSize: '0.82rem', background: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #f3e8ff', color: '#334155', marginBottom: '0.75rem' }}>
                    <strong>Titration Algorithm:</strong> {opt.authoritativeGuidance}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: '#7e22ce' }}>Safety: {opt.safetyNotice}</span>
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }} onClick={() => handleOpenApprovalModal(opt)}>
                      Authorize Insulin Initiation / Titration &rarr;
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <div className="disclaimer-banner" style={{ marginTop: '1.25rem', fontSize: '0.82rem' }}>
            <div>{adjustmentResult.disclaimer}</div>
          </div>
        </div>
      )}

      {/* CLINICIAN APPROVAL MODAL */}
      {selectedAdjustment && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card" style={{ maxWidth: '650px', width: '100%', maxHeight: '90vh', overflowY: 'auto', borderTop: '5px solid var(--primary)', margin: 0 }}>
            <div className="card-title">
              <div>
                <span style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>Clinician Treatment Adjustment Authorization</span>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Review and authorize clinical prescription modification</div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedAdjustment(null)}>✕</button>
            </div>

            <form onSubmit={handleConfirmAdjustment}>
              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>
                <div><strong>Patient:</strong> {selectedPatient?.fullName} (MRN: {selectedPatient?.mrn})</div>
                <div><strong>Approving Clinician:</strong> {currentDoctor.fullName} ({currentDoctor.licenseNumber || currentDoctor.doctorId})</div>
                <div><strong>Selected Pathway:</strong> {selectedAdjustment.title}</div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Previous Medication & Dose</label>
                  <input
                    type="text"
                    className="form-input"
                    value={approvalForm.previousMedicationName}
                    onChange={(e) => setApprovalForm({ ...approvalForm, previousMedicationName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Medication Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={approvalForm.newMedicationName}
                    onChange={(e) => setApprovalForm({ ...approvalForm, newMedicationName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Authorized New Dose</label>
                  <input
                    type="text"
                    className="form-input"
                    value={approvalForm.newDose}
                    onChange={(e) => setApprovalForm({ ...approvalForm, newDose: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Frequency / Timing</label>
                  <input
                    type="text"
                    className="form-input"
                    value={approvalForm.newFrequency}
                    onChange={(e) => setApprovalForm({ ...approvalForm, newFrequency: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '0.85rem' }}>
                <label className="form-label">Clinical Reason for Change (Required)</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  value={approvalForm.reasonForChange}
                  onChange={(e) => setApprovalForm({ ...approvalForm, reasonForChange: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid" style={{ marginTop: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Next Reassessment Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={approvalForm.nextReassessmentDate}
                    onChange={(e) => setApprovalForm({ ...approvalForm, nextReassessmentDate: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Approving Clinician Signature</label>
                  <input
                    type="text"
                    className="form-input"
                    disabled
                    value={`${currentDoctor.fullName} — ${currentDoctor.licenseNumber || 'Verified'}`}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '0.85rem' }}>
                <label className="form-label">Clinician Notes & Counseling Instructions</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Record dietary counseling, titration dates, or adverse effect safety warnings..."
                  value={approvalForm.clinicianNotes}
                  onChange={(e) => setApprovalForm({ ...approvalForm, clinicianNotes: e.target.value })}
                />
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedAdjustment(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingApproval}>
                  {submittingApproval ? 'Authorizing & Saving...' : 'Confirm & Execute Treatment Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHRONOLOGICAL TREATMENT HISTORY TIMELINE */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">
          <div>
            <span>Chronological Treatment History & Dose Audit Trail</span>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Complete audit log of clinician-approved medication modifications and clinical responses
            </div>
          </div>
          <span className="badge badge-teal">{treatmentHistory.length} Recorded Adjustments</span>
        </div>

        {treatmentHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No treatment adjustments recorded yet for {selectedPatient?.fullName}.
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Click <strong>"⚡ Evaluate CDSS Dose Adjustments"</strong> above to generate and approve evidence-based treatment changes.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Change Type</th>
                  <th>Previous Regimen</th>
                  <th>New Prescribed Regimen</th>
                  <th>Clinical Reason</th>
                  <th>Vitals Snapshot</th>
                  <th>Approving Clinician</th>
                  <th>Next Reassessment</th>
                </tr>
              </thead>
              <tbody>
                {treatmentHistory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{new Date(item.changeDate).toLocaleDateString()}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {new Date(item.changeDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        item.changeType === 'DOSE_OPTIMIZATION' ? 'badge-teal' :
                        item.changeType === 'CLASS_ADDITION' ? 'badge-blue' :
                        item.changeType === 'MEDICATION_SWITCH' ? 'badge-amber' :
                        item.changeType === 'INSULIN_TITRATION' ? 'badge-blue' : 'badge-red'
                      }`}>
                        {item.changeType}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {item.previousMedicationName} {item.previousDose ? `(${item.previousDose})` : ''}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                        {item.newMedicationName} {item.newDose ? `(${item.newDose} ${item.newFrequency || ''})` : ''}
                      </div>
                    </td>
                    <td style={{ maxWidth: '240px', fontSize: '0.82rem' }}>
                      {item.reasonForChange}
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#475569' }}>
                      {item.clinicalMetricsSnapshot || 'Baseline'}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.approvingClinicianName}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.approvingClinicianId}</div>
                    </td>
                    <td>
                      <span className="badge badge-teal" style={{ fontSize: '0.78rem' }}>
                        {item.nextReassessmentDate || '3 Months'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* LONGITUDINAL FOLLOW-UP VISITS TABLE */}
      <div className="card">
        <div className="card-title">
          <span>Longitudinal Visit Timeline ({followups.length} Visits)</span>
          <span className="badge badge-blue">Reassessment Audit</span>
        </div>

        {followups.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No follow-up visits recorded yet.</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Visit Date</th>
                  <th>Follow-Up A1C</th>
                  <th>A1C Target / Gap</th>
                  <th>Weight</th>
                  <th>eGFR</th>
                  <th>Adherence</th>
                  <th>Side Effects / Tolerability</th>
                  <th>Therapeutic Inertia</th>
                  <th>Clinician</th>
                </tr>
              </thead>
              <tbody>
                {followups.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{new Date(f.followupDate).toLocaleDateString()}</strong></td>
                    <td><strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>{f.newA1c}%</strong></td>
                    <td>
                      &le;{f.targetA1c || 6.5}%
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: (f.a1cGap || 0) > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        Gap: {f.a1cGap ? (f.a1cGap > 0 ? `+${f.a1cGap}%` : `${f.a1cGap}%`) : 'N/A'}
                      </div>
                    </td>
                    <td>{f.newWeightKg ? `${f.newWeightKg} kg` : 'N/A'}</td>
                    <td>{f.newEgfr ? `${f.newEgfr} mL/min` : 'N/A'}</td>
                    <td>
                      <span className={`badge ${f.adherenceStatus === 'HIGH' ? 'badge-teal' : 'badge-amber'}`}>
                        {f.adherenceStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{f.sideEffectsReported || 'None'}</td>
                    <td>
                      {f.therapeuticInertiaWarning ? (
                        <span className="badge badge-red">Inertia Warning (Intensify)</span>
                      ) : (
                        <span className="badge badge-teal">On Target</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{f.doctorName || 'Dr. Attending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* AUTHORITATIVE PRESCRIBING LIMITS MODAL */}
      {showPrescribingModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card" style={{ maxWidth: '850px', width: '100%', maxHeight: '85vh', overflowY: 'auto', borderTop: '5px solid var(--primary)', margin: 0 }}>
            <div className="card-title">
              <div>
                <span style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>
                  Authoritative Antidiabetic Prescribing Limits & Titration Reference
                </span>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  FDA Prescribing Information & ADA/AACE 2026 Standards of Care
                </div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowPrescribingModal(false)}>✕</button>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Medication Class & Name</th>
                    <th>Approved Initial Dose</th>
                    <th>Titration Schedule</th>
                    <th>Maximum Approved Dose</th>
                    <th>Renal & Safety Precautions</th>
                  </tr>
                </thead>
                <tbody>
                  {prescribingGuides.map((guide, idx) => (
                    <tr key={idx}>
                      <td>
                        <strong>{guide.drugName}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Class: {guide.drugClass}</div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{guide.initialDose}</td>
                      <td style={{ fontSize: '0.82rem' }}>{guide.titrationSchedule}</td>
                      <td><span className="badge badge-teal">{guide.maxApprovedDose}</span></td>
                      <td style={{ fontSize: '0.8rem', color: '#475569' }}>{guide.renalConsiderations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={() => setShowPrescribingModal(false)}>
                Close Reference Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
