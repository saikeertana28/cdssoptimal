import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IconAlert,
  IconBook,
  IconClipboard,
  IconPlus,
  IconPlusCircle,
  IconRefresh,
  IconShield,
  IconSyringe,
  IconTrendingUp,
  IconX,
  IconZap
} from '../components/Icons';
import '../components/PageShell.css';

const humanEnum = (val = '') =>
  String(val)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function FollowUpHistoryPage() {
  const location = useLocation();
  const preselectedPatientId = location.state?.patientId;

  const [currentDoctor] = useState(() => {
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

  const [adjustmentResult, setAdjustmentResult] = useState(null);
  const [evaluatingAdjustments, setEvaluatingAdjustments] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL');
  const [showPrescribingModal, setShowPrescribingModal] = useState(false);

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

  useEffect(() => {
    fetch('/api/patients')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setPatients(Array.isArray(data) ? data : []);
        if (!selectedPatientId && Array.isArray(data) && data.length > 0) {
          setSelectedPatientId(data[0].id);
        }
      })
      .catch(() => {});

    fetch('/api/cdss/medications/prescribing-guide')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setPrescribingGuides(Array.isArray(data) ? data : []))
      .catch(() => setPrescribingGuides([]));
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      loadPatientDetails(selectedPatientId);
    }
  }, [selectedPatientId]);

  const loadPatientDetails = async (patientId) => {
    setLoading(true);
    setAdjustmentResult(null);
    try {
      const [medsRes, followRes, histRes] = await Promise.all([
        fetch(`/api/cdss/medications/active/patient/${patientId}`),
        fetch(`/api/cdss/followup/patient/${patientId}`),
        fetch(`/api/cdss/medications/history/patient/${patientId}`)
      ]);
      const meds = medsRes.ok ? await medsRes.json() : [];
      const follows = followRes.ok ? await followRes.json() : [];
      const history = histRes.ok ? await histRes.json() : [];
      setActiveMeds(Array.isArray(meds) ? meds : []);
      setFollowups(Array.isArray(follows) ? follows : []);
      setTreatmentHistory(Array.isArray(history) ? history : []);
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
  const latestFollowup = followups.length > 0 ? followups[0] : null;

  const handleEvaluateAdjustments = async () => {
    if (!selectedPatient) return;
    setEvaluatingAdjustments(true);
    setAdjustmentResult(null);

    const payload = {
      patientId: parseInt(selectedPatientId),
      updatedA1c: latestFollowup ? latestFollowup.newA1c : selectedPatient.currentA1c || 8.4,
      targetA1c: latestFollowup?.targetA1c || 6.5,
      currentEgfr: latestFollowup?.newEgfr || 52,
      currentWeightKg: latestFollowup?.newWeightKg || selectedPatient.weightKg,
      currentUacrMgG: latestFollowup?.uacrMgG || 45,
      adherenceStatus: latestFollowup?.adherenceStatus || 'HIGH',
      tolerabilityNotes: latestFollowup?.sideEffectsReported || '',
      hypoglycemiaEvents: latestFollowup?.hypoglycemiaEventsCount || 0,
      activeComorbidities: [selectedPatient.patientPreferenceNotes || ''],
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
      alert('Follow-up visit recorded.');
    } catch (err) {
      alert('Error saving follow-up: ' + err.message);
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const handleOpenApprovalModal = (option) => {
    setSelectedAdjustment(option);
    const today = new Date();
    today.setMonth(today.getMonth() + (option.category === 'INSULIN_TITRATION' ? 1 : 3));
    setApprovalForm({
      changeType: option.category,
      previousMedicationName: option.medicationTarget || '',
      previousDose: option.currentRegimen || '',
      previousFrequency: '',
      newMedicationName: (option.proposedRegimen || '').split(' ')[0] || option.medicationTarget,
      newDose: option.proposedDose || '',
      newFrequency: option.proposedFrequency || 'Once daily',
      reasonForChange: option.clinicalRationale,
      nextReassessmentDate: today.toISOString().split('T')[0],
      clinicianNotes: `Approved per AACE/ADA 2026: ${option.title}`
    });
  };

  const handleConfirmAdjustment = async (e) => {
    e.preventDefault();
    setSubmittingApproval(true);
    const clinicalSnapshot = `HbA1c: ${latestFollowup?.newA1c || newA1c}%, Target: ${latestFollowup?.targetA1c || 6.5}%, eGFR: ${latestFollowup?.newEgfr || newEgfr} mL/min, Weight: ${latestFollowup?.newWeightKg || newWeight}kg`;

    const payload = {
      patientId: parseInt(selectedPatientId),
      followupId: latestFollowup?.id || null,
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
      alert('Adjustment authorized and treatment history updated.');
      setSelectedAdjustment(null);
      await loadPatientDetails(selectedPatientId);
      if (adjustmentResult) handleEvaluateAdjustments();
    } catch (err) {
      alert('Error applying adjustment: ' + err.message);
    } finally {
      setSubmittingApproval(false);
    }
  };

  const totalOptions = adjustmentResult
    ? (adjustmentResult.doseOptimizationOptions?.length || 0) +
      (adjustmentResult.classAdditionOptions?.length || 0) +
      (adjustmentResult.medicationSwitchOptions?.length || 0) +
      (adjustmentResult.safetyReductionDiscontinuationOptions?.length || 0) +
      (adjustmentResult.insulinPathwayOptions?.length || 0)
    : 0;

  return (
    <div className="pg">
      {/* Hero Banner */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconClipboard size={12} /> Longitudinal Care
          </span>
          <h1 className="pg-hero-title">Follow-Up &amp; Dose Adjustments</h1>
        </div>
        <div className="pg-hero-actions">
          <button type="button" className="pg-btn-hero-ghost" onClick={() => setShowPrescribingModal(true)}>
            <IconBook size={15} /> Prescribing Limits
          </button>
          <button
            type="button"
            className="pg-btn-hero"
            onClick={handleEvaluateAdjustments}
            disabled={evaluatingAdjustments || !selectedPatient}
          >
            <IconZap size={15} /> {evaluatingAdjustments ? 'Evaluating...' : 'Evaluate Adjustments'}
          </button>
        </div>
      </section>

      {/* Patient Selector Bar */}
      <div className="pg-toolbar">
        <div style={{ flex: 1, minWidth: '260px', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <label className="form-label" style={{ whiteSpace: 'nowrap', margin: 0 }}>Patient</label>
          <select
            className="form-select"
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            style={{ flex: 1, minWidth: '220px', fontWeight: 600, color: 'var(--primary)' }}
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName} ({p.mrn}) · {p.age} yrs · BMI {p.bmi}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className={`btn ${showAddFollowUp ? 'btn-secondary' : 'btn-primary'}`}
          onClick={() => setShowAddFollowUp(!showAddFollowUp)}
        >
          {showAddFollowUp ? <><IconX size={14} /> Close Form</> : <><IconPlus size={14} /> Record Visit</>}
        </button>
      </div>

      {/* Add Follow-Up Form */}
      {showAddFollowUp && (
        <section className="pg-card pg-card-accent pg-tone-teal">
          <div className="pg-card-head">
            <h2 className="pg-card-title">Record Follow-Up Findings</h2>
          </div>
          <form onSubmit={handleSaveFollowUp}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">HbA1c (%) *</label>
                <input type="number" step="0.1" className="form-input" value={newA1c} onChange={(e) => setNewA1c(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input type="number" step="0.5" className="form-input" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">eGFR (mL/min)</label>
                <input type="number" className="form-input" value={newEgfr} onChange={(e) => setNewEgfr(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">UACR (mg/g)</label>
                <input type="number" className="form-input" value={newUacr} onChange={(e) => setNewUacr(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Adherence</label>
                <select className="form-select" value={adherence} onChange={(e) => setAdherence(e.target.value)}>
                  <option value="HIGH">High (&gt;80%)</option>
                  <option value="MODERATE">Moderate (60–80%)</option>
                  <option value="LOW">Low (&lt;60%)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Hypoglycemia Events</label>
                <input type="number" className="form-input" value={hypoEvents} onChange={(e) => setHypoEvents(e.target.value)} />
              </div>
            </div>
            <div className="pg-grid-2" style={{ marginTop: '0.9rem' }}>
              <div className="form-group">
                <label className="form-label">Side Effects / Tolerability</label>
                <input type="text" className="form-input" value={sideEffects} onChange={(e) => setSideEffects(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Clinical Notes</label>
                <input type="text" className="form-input" placeholder="Barriers, plan, next steps..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddFollowUp(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submittingFollowUp}>
                {submittingFollowUp ? 'Saving...' : 'Save Visit'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* KPI Strip */}
      {selectedPatient && (
        <section className="pg-kpis">
          <div className="pg-kpi pg-tone-teal">
            <div className="pg-kpi-lbl">Latest A1C</div>
            <div className="pg-kpi-val is-tone">{latestFollowup ? `${latestFollowup.newA1c}%` : selectedPatient.currentA1c ? `${selectedPatient.currentA1c}%` : '—'}</div>
          </div>
          <div className="pg-kpi pg-tone-info">
            <div className="pg-kpi-lbl">Target A1C</div>
            <div className="pg-kpi-val">≤{latestFollowup?.targetA1c || 6.5}%</div>
          </div>
          <div className={`pg-kpi pg-tone-${(latestFollowup?.a1cGap || 0) > 0 ? 'bad' : 'good'}`}>
            <div className="pg-kpi-lbl">A1C Gap</div>
            <div className="pg-kpi-val is-tone">
              {latestFollowup?.a1cGap != null ? (latestFollowup.a1cGap > 0 ? `+${latestFollowup.a1cGap}%` : `${latestFollowup.a1cGap}%`) : '—'}
            </div>
          </div>
          <div className={`pg-kpi pg-tone-${(latestFollowup?.newEgfr || 50) < 30 ? 'bad' : (latestFollowup?.newEgfr || 50) < 60 ? 'warn' : 'good'}`}>
            <div className="pg-kpi-lbl">eGFR</div>
            <div className="pg-kpi-val">
              {latestFollowup?.newEgfr || '—'} {latestFollowup?.newEgfr && <span style={{ fontSize: '0.78rem', fontWeight: 500, color: '#64748b' }}>mL/min</span>}
            </div>
          </div>
          <div className="pg-kpi pg-tone-purple">
            <div className="pg-kpi-lbl">Weight · Adherence</div>
            <div className="pg-kpi-val">{latestFollowup?.newWeightKg || selectedPatient.weightKg || '—'} {((latestFollowup?.newWeightKg || selectedPatient.weightKg) != null) && <span style={{ fontSize: '0.78rem', fontWeight: 500, color: '#64748b' }}>kg</span>}</div>
            <div className="pg-kpi-sub">{humanEnum(latestFollowup?.adherenceStatus || 'HIGH')} adherence</div>
          </div>
        </section>
      )}

      {/* Inertia Alert */}
      {latestFollowup?.therapeuticInertiaWarning && (
        <div className="pg-card pg-tone-bad" style={{ background: '#fef2f2', borderColor: '#fecaca', borderLeft: '4px solid #dc2626', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#991b1b' }}>
            <IconAlert size={18} />
            <div>
              <strong style={{ fontSize: '0.9rem' }}>Therapeutic inertia flagged</strong>
              <div style={{ fontSize: '0.8rem' }}>
                A1C {latestFollowup.newA1c}% vs target ≤{latestFollowup.targetA1c}% — evaluate dose optimization or add-on therapy.
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-danger" onClick={handleEvaluateAdjustments}>
            <IconZap size={14} /> Evaluate Now
          </button>
        </div>
      )}

      {/* Active Medications */}
      <section className="pg-card">
        <div className="pg-card-head">
          <h2 className="pg-card-title">Active Medications ({activeMeds.length})</h2>
          {loading && <span className="pg-badge pg-tone-neutral">Loading...</span>}
        </div>
        {activeMeds.length === 0 ? (
          <div className="pg-empty" style={{ padding: '1.25rem' }}>No active medications recorded.</div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Class</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeMeds.map((med) => (
                  <tr key={med.id}>
                    <td><strong>{med.medicationName}</strong></td>
                    <td><span className="pg-badge pg-tone-info">{humanEnum(med.drugClass)}</span></td>
                    <td>{med.dosage || 'Standard'}</td>
                    <td>{med.frequency || 'Daily'}</td>
                    <td><span className="pg-badge pg-tone-good">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Adjustment Pathways Results */}
      {adjustmentResult && (
        <section className="pg-card pg-card-accent pg-tone-warn">
          <div className="pg-card-head">
            <div>
              <h2 className="pg-card-title">Recommended Adjustment Pathways</h2>
              {adjustmentResult.clinicalSummary && <div className="pg-sub">{adjustmentResult.clinicalSummary}</div>}
            </div>
            <span className="pg-badge pg-tone-teal">AACE 2026</span>
          </div>

          <div className="tab-bar">
            <button className={`tab-btn ${activeTab === 'ALL' ? 'active' : ''}`} onClick={() => setActiveTab('ALL')}>
              All ({totalOptions})
            </button>
            <button className={`tab-btn ${activeTab === 'OPTIMIZATION' ? 'active' : ''}`} onClick={() => setActiveTab('OPTIMIZATION')}>
              <IconTrendingUp size={13} /> Optimize ({adjustmentResult.doseOptimizationOptions.length})
            </button>
            <button className={`tab-btn ${activeTab === 'ADDITION' ? 'active' : ''}`} onClick={() => setActiveTab('ADDITION')}>
              <IconPlusCircle size={13} /> Add ({adjustmentResult.classAdditionOptions.length})
            </button>
            <button className={`tab-btn ${activeTab === 'SWITCH' ? 'active' : ''}`} onClick={() => setActiveTab('SWITCH')}>
              <IconRefresh size={13} /> Switch ({adjustmentResult.medicationSwitchOptions.length})
            </button>
            <button className={`tab-btn ${activeTab === 'SAFETY' ? 'active' : ''}`} onClick={() => setActiveTab('SAFETY')}>
              <IconShield size={13} /> Safety ({adjustmentResult.safetyReductionDiscontinuationOptions.length})
            </button>
            <button className={`tab-btn ${activeTab === 'INSULIN' ? 'active' : ''}`} onClick={() => setActiveTab('INSULIN')}>
              <IconSyringe size={13} /> Insulin ({adjustmentResult.insulinPathwayOptions.length})
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { key: 'OPTIMIZATION', label: 'Dose optimization', tone: 'good', Icon: IconTrendingUp, items: adjustmentResult.doseOptimizationOptions, cta: 'Approve titration' },
              { key: 'ADDITION', label: 'Class addition', tone: 'info', Icon: IconPlusCircle, items: adjustmentResult.classAdditionOptions, cta: 'Approve addition' },
              { key: 'SWITCH', label: 'Medication switch', tone: 'warn', Icon: IconRefresh, items: adjustmentResult.medicationSwitchOptions, cta: 'Approve switch' },
              { key: 'SAFETY', label: 'Safety stop', tone: 'bad', Icon: IconShield, items: adjustmentResult.safetyReductionDiscontinuationOptions, cta: 'Authorize stop', danger: true },
              { key: 'INSULIN', label: 'Insulin protocol', tone: 'purple', Icon: IconSyringe, items: adjustmentResult.insulinPathwayOptions, cta: 'Authorize insulin' }
            ]
              .filter((g) => activeTab === 'ALL' || activeTab === g.key)
              .flatMap((g) =>
                (g.items || []).map((opt, idx) => (
                  <div
                    key={`${g.key}-${idx}`}
                    className={`pg-tone-${g.tone}`}
                    style={{
                      background: 'var(--tone-bg)',
                      border: '1px solid var(--tone-border)',
                      borderLeft: '4px solid var(--tone)',
                      borderRadius: '9px',
                      padding: '0.9rem 1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <strong style={{ color: 'var(--text-dark)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.95rem' }}>
                        <g.Icon size={15} /> {opt.title}
                      </strong>
                      <span className={`pg-badge pg-tone-${g.tone}`}>{opt.urgency ? humanEnum(opt.urgency) : g.label}</span>
                    </div>

                    <div style={{ fontSize: '0.84rem', color: '#1e293b' }}>
                      {opt.currentRegimen && <><span>{opt.currentRegimen}</span> <strong>→</strong> </>}
                      <strong>{opt.proposedRegimen}</strong>
                    </div>

                    <div style={{ fontSize: '0.82rem', color: '#475569' }}>{opt.clinicalRationale}</div>

                    {opt.authoritativeGuidance && (
                      <div style={{ fontSize: '0.78rem', background: '#ffffff', border: '1px solid var(--tone-border)', padding: '0.42rem 0.65rem', borderRadius: '6px', color: '#334155' }}>
                        {opt.authoritativeGuidance}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.2rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--tone)', fontWeight: 600 }}>{opt.safetyNotice}</span>
                      <button
                        type="button"
                        className={`btn ${g.danger ? 'btn-danger' : 'btn-primary'}`}
                        style={{ padding: '0.34rem 0.85rem', fontSize: '0.8rem' }}
                        onClick={() => handleOpenApprovalModal(opt)}
                      >
                        {g.cta} →
                      </button>
                    </div>
                  </div>
                ))
              )}
          </div>
        </section>
      )}

      {/* Chronological Treatment History */}
      <section className="pg-card">
        <div className="pg-card-head">
          <h2 className="pg-card-title">Treatment History</h2>
          <span className="pg-badge pg-tone-teal">{treatmentHistory.length} records</span>
        </div>
        {treatmentHistory.length === 0 ? (
          <div className="pg-empty" style={{ padding: '1.5rem' }}>
            No adjustments recorded yet for {selectedPatient?.fullName || 'this patient'}.
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Previous</th>
                  <th>New Regimen</th>
                  <th>Reason</th>
                  <th>Clinician</th>
                  <th>Reassess</th>
                </tr>
              </thead>
              <tbody>
                {treatmentHistory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{new Date(item.changeDate).toLocaleDateString()}</strong>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        {new Date(item.changeDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td>
                      <span className={`pg-badge pg-tone-${
                        item.changeType === 'DOSE_OPTIMIZATION' ? 'teal' :
                        item.changeType === 'CLASS_ADDITION' ? 'info' :
                        item.changeType === 'MEDICATION_SWITCH' ? 'warn' :
                        item.changeType === 'INSULIN_TITRATION' ? 'purple' : 'bad'
                      }`}>
                        {humanEnum(item.changeType)}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                      {item.previousMedicationName} {item.previousDose ? `(${item.previousDose})` : ''}
                    </td>
                    <td>
                      <strong style={{ color: 'var(--primary)' }}>
                        {item.newMedicationName} {item.newDose ? `(${item.newDose} ${item.newFrequency || ''})` : ''}
                      </strong>
                    </td>
                    <td style={{ maxWidth: '220px', fontSize: '0.8rem' }}>{item.reasonForChange}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      <strong>{item.approvingClinicianName}</strong>
                    </td>
                    <td>
                      <span className="pg-badge pg-tone-teal">{item.nextReassessmentDate || '3 months'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Visit Timeline */}
      <section className="pg-card">
        <div className="pg-card-head">
          <h2 className="pg-card-title">Visit Timeline</h2>
          <span className="pg-badge pg-tone-info">{followups.length} visits</span>
        </div>
        {followups.length === 0 ? (
          <div className="pg-empty" style={{ padding: '1.5rem' }}>No follow-up visits recorded yet.</div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>A1C</th>
                  <th>Target / Gap</th>
                  <th>Weight</th>
                  <th>eGFR</th>
                  <th>Adherence</th>
                  <th>Status</th>
                  <th>Clinician</th>
                </tr>
              </thead>
              <tbody>
                {followups.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{new Date(f.followupDate).toLocaleDateString()}</strong></td>
                    <td><strong style={{ color: 'var(--primary)' }}>{f.newA1c}%</strong></td>
                    <td style={{ fontSize: '0.82rem' }}>
                      ≤{f.targetA1c || 6.5}%{' '}
                      <span style={{ color: (f.a1cGap || 0) > 0 ? '#b91c1c' : '#15803d', fontWeight: 700 }}>
                        ({f.a1cGap != null ? (f.a1cGap > 0 ? `+${f.a1cGap}%` : `${f.a1cGap}%`) : '—'})
                      </span>
                    </td>
                    <td>{f.newWeightKg ? `${f.newWeightKg} kg` : '—'}</td>
                    <td>{f.newEgfr ? `${f.newEgfr} mL/min` : '—'}</td>
                    <td>
                      <span className={`pg-badge pg-tone-${f.adherenceStatus === 'HIGH' ? 'good' : 'warn'}`}>
                        {humanEnum(f.adherenceStatus)}
                      </span>
                    </td>
                    <td>
                      {f.therapeuticInertiaWarning ? (
                        <span className="pg-badge pg-tone-bad">Intensify</span>
                      ) : (
                        <span className="pg-badge pg-tone-good">On target</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{f.doctorName || 'Attending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Clinician Approval Modal */}
      {selectedAdjustment && (
        <div className="pg-modal-backdrop" onClick={() => setSelectedAdjustment(null)}>
          <div className="pg-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="pg-card-head">
              <div>
                <h3 className="pg-card-title">Authorize Adjustment</h3>
                <div className="pg-sub">{selectedPatient?.fullName} ({selectedPatient?.mrn})</div>
              </div>
              <button type="button" className="btn btn-outline" style={{ padding: '0.28rem 0.5rem' }} onClick={() => setSelectedAdjustment(null)}>
                <IconX size={15} />
              </button>
            </div>
            <form onSubmit={handleConfirmAdjustment}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Previous Medication</label>
                  <input type="text" className="form-input" value={approvalForm.previousMedicationName} onChange={(e) => setApprovalForm({ ...approvalForm, previousMedicationName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">New Medication *</label>
                  <input type="text" className="form-input" value={approvalForm.newMedicationName} onChange={(e) => setApprovalForm({ ...approvalForm, newMedicationName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">New Dose *</label>
                  <input type="text" className="form-input" value={approvalForm.newDose} onChange={(e) => setApprovalForm({ ...approvalForm, newDose: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Frequency *</label>
                  <input type="text" className="form-input" value={approvalForm.newFrequency} onChange={(e) => setApprovalForm({ ...approvalForm, newFrequency: e.target.value })} required />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '0.85rem' }}>
                <label className="form-label">Reason for Change *</label>
                <textarea className="form-textarea" rows={2} value={approvalForm.reasonForChange} onChange={(e) => setApprovalForm({ ...approvalForm, reasonForChange: e.target.value })} required />
              </div>
              <div className="form-grid" style={{ marginTop: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Next Reassessment *</label>
                  <input type="date" className="form-input" value={approvalForm.nextReassessmentDate} onChange={(e) => setApprovalForm({ ...approvalForm, nextReassessmentDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Clinician</label>
                  <input type="text" className="form-input" disabled value={currentDoctor.fullName} />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '0.85rem' }}>
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" rows={2} value={approvalForm.clinicianNotes} onChange={(e) => setApprovalForm({ ...approvalForm, clinicianNotes: e.target.value })} />
              </div>
              <div style={{ marginTop: '1.15rem', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedAdjustment(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submittingApproval}>
                  {submittingApproval ? 'Saving...' : 'Confirm & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescribing Limits Modal */}
      {showPrescribingModal && (
        <div className="pg-modal-backdrop" onClick={() => setShowPrescribingModal(false)}>
          <div className="pg-modal" style={{ maxWidth: '860px' }} onClick={(e) => e.stopPropagation()}>
            <div className="pg-card-head">
              <div>
                <h3 className="pg-card-title">Prescribing Limits &amp; Titration Reference</h3>
                <div className="pg-sub">FDA Prescribing Information · ADA/AACE 2026</div>
              </div>
              <button type="button" className="btn btn-outline" style={{ padding: '0.28rem 0.5rem' }} onClick={() => setShowPrescribingModal(false)}>
                <IconX size={15} />
              </button>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Drug</th>
                    <th>Initial</th>
                    <th>Titration</th>
                    <th>Max Dose</th>
                    <th>Renal / Safety</th>
                  </tr>
                </thead>
                <tbody>
                  {prescribingGuides.map((guide, idx) => (
                    <tr key={idx}>
                      <td>
                        <strong>{guide.drugName}</strong>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{humanEnum(guide.drugClass)}</div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{guide.initialDose}</td>
                      <td style={{ fontSize: '0.82rem' }}>{guide.titrationSchedule}</td>
                      <td><span className="pg-badge pg-tone-teal">{guide.maxApprovedDose}</span></td>
                      <td style={{ fontSize: '0.8rem', color: '#475569' }}>{guide.renalConsiderations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
              <button type="button" className="btn btn-primary" onClick={() => setShowPrescribingModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
