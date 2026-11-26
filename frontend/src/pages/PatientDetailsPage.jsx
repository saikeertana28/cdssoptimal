import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

export default function PatientDetailsPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [activeTab, setActiveTab] = useState('report16');

  useEffect(() => {
    // 1. Resolve logged-in doctor
    let docId = 'DOC-101';
    const stored = localStorage.getItem('doctorUser');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCurrentDoctor(parsed);
        if (parsed.doctorId) {
          docId = parsed.doctorId;
        }
      } catch (e) {}
    }

    setLoading(true);
    setError(null);

    // 2. Fetch Patient Clinical Profile & Assessment History
    fetch(`/api/doctor/patients/${patientId}`, {
      headers: {
        'X-Doctor-Id': docId,
        'Accept': 'application/json'
      }
    })
      .then(async (res) => {
        if (res.status === 401) {
          throw new Error('401: Clinician authentication required. Please log in.');
        }
        if (res.status === 403) {
          throw new Error('403: Access Denied. This patient record is assigned to another attending physician and cannot be viewed without explicit authorization.');
        }
        if (res.status === 404) {
          throw new Error('404: Patient record not found with ID: ' + patientId);
        }
        if (!res.ok) {
          throw new Error(`Server returned status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setProfile(data);
        if (data.assessments && data.assessments.length > 0) {
          setAssessments(data.assessments);
          const initialAssessmentId = data.latestAssessmentId || data.assessments[0].id;
          setSelectedAssessmentId(initialAssessmentId);
          if (data.latestReport) {
            setCurrentReport(data.latestReport);
          } else {
            loadAssessmentReport(initialAssessmentId, docId);
          }
        } else {
          setCurrentReport(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [patientId]);

  const loadAssessmentReport = (assessmentId, docIdParam) => {
    const docId = docIdParam || (currentDoctor?.doctorId || 'DOC-101');
    setReportLoading(true);
    setReportError(null);

    fetch(`/api/doctor/patients/${patientId}/assessments/${assessmentId}/report`, {
      headers: {
        'X-Doctor-Id': docId,
        'Accept': 'application/json'
      }
    })
      .then(async (res) => {
        if (res.status === 404) {
          setCurrentReport(null);
          setReportError('No clinical decision-support report has been generated for this assessment yet.');
          return null;
        }
        if (!res.ok) {
          throw new Error(`Failed to load report (Status ${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setCurrentReport(data);
        }
        setReportLoading(false);
      })
      .catch((err) => {
        setReportError(err.message);
        setCurrentReport(null);
        setReportLoading(false);
      });
  };

  const handleAssessmentChange = (assessmentId) => {
    setSelectedAssessmentId(assessmentId);
    loadAssessmentReport(assessmentId);
  };

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary)' }}>
          Loading Patient Clinical Profile & Decision Support Report...
        </div>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Verifying clinician authorization and retrieving stored records from clinical database...
        </p>
      </div>
    );
  }

  if (error) {
    const isForbidden = error.startsWith('403');
    const isNotFound = error.startsWith('404');
    return (
      <div className="card" style={{ maxWidth: '800px', margin: '2rem auto', padding: '2.5rem' }}>
        <div
          className={`alert-box ${isForbidden ? 'alert-high' : isNotFound ? 'alert-medium' : 'alert-high'}`}
          style={{ marginBottom: '1.5rem', padding: '1.5rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>{isForbidden ? '🔒' : '⚠️'}</span>
            <strong style={{ fontSize: '1.1rem' }}>
              {isForbidden ? 'Access Restricted: Unauthorized Clinician' : isNotFound ? 'Record Not Found' : 'Clinical Access Error'}
            </strong>
          </div>
          <p style={{ fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>{error}</p>
          {isForbidden && (
            <p style={{ fontSize: '0.85rem', marginTop: '0.75rem', color: '#991b1b' }}>
              In accordance with hospital security policy, doctors can only access patients assigned to their panel. Active clinician: <strong>{currentDoctor?.fullName || currentDoctor?.doctorId || 'DOC-101'}</strong>.
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/patients')} className="btn btn-primary">
            &larr; Back to Assigned Patient Directory
          </button>
          <button onClick={() => navigate('/')} className="btn btn-secondary">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const p = profile || {};
  const ca = profile || {};
  const comorbidities = {
    hasCkd: profile?.hasCkd,
    hasHeartFailure: profile?.hasHeartFailure,
    hfNyhaClass: profile?.hfNyhaClass,
    hasAscvd: profile?.hasAscvdOrHighRisk,
    hasStrokeOrTia: profile?.hasStrokeOrTia,
    hasMasldOrMash: profile?.hasMasldOrMash
  };
  const target = {
    targetA1c: profile?.targetA1c,
    a1cGap: profile?.a1cGap
  };
  const activeMeds = profile?.activeMedications || [];
  const medHistory = profile?.medicationHistory || [];
  const rep16 = currentReport?.comprehensive16SectionReport;

  return (
    <div style={{ paddingBottom: '3rem' }}>
      {/* Navigation Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button
          onClick={() => navigate('/patients')}
          className="btn btn-outline"
          style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
        >
          &larr; Back to Patient Directory
        </button>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span className="badge badge-teal" style={{ fontSize: '0.82rem' }}>
            Attending: {profile?.doctorName || p.doctorId || 'Assigned Clinician'}
          </span>
          <button
            onClick={() => navigate('/assessment', { state: { patient: p } })}
            className="btn btn-primary"
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}
          >
            + Launch New Assessment
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION A: PATIENT OVERVIEW */}
      {/* ========================================================================= */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)', color: '#ffffff', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Patient Record: {p.mrn || 'N/A'} (ID: {p.id})
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.2rem 0' }}>
              {p.fullName || 'Unnamed Patient'}
            </h1>
            <p style={{ opacity: 0.92, fontSize: '0.88rem', margin: 0 }}>
              {p.age ? `${p.age} years` : 'Age: Not available'} • {p.sex || 'Sex: Not available'} • BMI: {p.bmi ? `${p.bmi} kg/m²` : 'Not available'} • T2D Duration: {ca.diabetesDurationYears ? `${ca.diabetesDurationYears} years` : 'Not assessed'}
            </p>
          </div>

          <div style={{ textAlign: 'right', minWidth: '220px' }}>
            <div style={{ fontSize: '0.78rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Registration Date
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>
              {profile?.registrationDate ? new Date(profile.registrationDate).toLocaleDateString() : 'Recorded'}
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '0.4rem' }}>
              Latest Assessment Date
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>
              {profile?.latestAssessmentDate ? new Date(profile.latestAssessmentDate).toLocaleString() : 'No assessment yet'}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION B: COMPLETE CLINICAL PROFILE (DATA STORED IN DATABASE) */}
      {/* ========================================================================= */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title" style={{ marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: 0 }}>
              Complete Clinical Profile & Stored Biomarkers
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Verified clinical variables from laboratory assays, physical exam, and EHR history
            </p>
          </div>
          <span className="badge badge-teal">Stored Clinical Data</span>
        </div>

        {/* Clinical Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
          {/* HbA1c Card */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Current HbA1c
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: ca.currentA1c >= 8.5 ? '#b91c1c' : '#0f766e', marginTop: '0.2rem' }}>
              {ca.currentA1c != null ? `${ca.currentA1c}%` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Target: <strong>{target.targetA1c != null ? `${target.targetA1c}%` : 'Not calculated'}</strong>
              {target.a1cGap != null && ` (Gap: +${target.a1cGap}%)`}
            </div>
          </div>

          {/* Blood Glucose */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Blood Glucose
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-dark)', marginTop: '0.2rem' }}>
              {ca.bloodGlucoseMgDl != null ? `${ca.bloodGlucoseMgDl} mg/dL` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Prev A1c: {ca.previousA1c != null ? `${ca.previousA1c}%` : 'Not recorded'}
            </div>
          </div>

          {/* Blood Pressure */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Blood Pressure
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: (ca.systolicBp >= 130 || ca.diastolicBp >= 80) ? '#b45309' : 'var(--text-dark)', marginTop: '0.2rem' }}>
              {ca.systolicBp != null && ca.diastolicBp != null ? `${ca.systolicBp}/${ca.diastolicBp} mmHg` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Target: &lt;130/80 mmHg (AACE Fig. 5)
            </div>
          </div>

          {/* Renal: eGFR & Creatinine */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Renal: eGFR & Creatinine
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: ca.egfr < 60 ? '#b91c1c' : 'var(--text-dark)', marginTop: '0.2rem' }}>
              {ca.egfr != null ? `${ca.egfr} mL/min` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Serum Cr: {ca.serumCreatinineMgDl != null ? `${ca.serumCreatinineMgDl} mg/dL` : 'Not available'}
            </div>
          </div>

          {/* UACR */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              UACR (Albuminuria)
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: ca.uacrMgG >= 30 ? '#b45309' : 'var(--text-dark)', marginTop: '0.2rem' }}>
              {ca.uacrMgG != null ? `${ca.uacrMgG} mg/g` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Stage: {profile?.kdigoStage || 'Not assessed'}
            </div>
          </div>

          {/* Lipid Profile */}
          <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Lipid Panel
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-dark)', marginTop: '0.3rem' }}>
              LDL: {ca.ldlMgDl != null ? `${ca.ldlMgDl} mg/dL` : 'Not available'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              HDL: {ca.hdlMgDl != null ? `${ca.hdlMgDl} mg/dL` : 'N/A'} • TG: {ca.triglyceridesMgDl != null ? `${ca.triglyceridesMgDl} mg/dL` : 'N/A'}
            </div>
          </div>
        </div>

        {/* Detailed Two-Column Clinical Assessment Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {/* Left Column: Comorbidities & Risk Factors */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-sm)', padding: '1rem', background: '#ffffff' }}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Comorbidities & Complications (AACE Fig. 6)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Chronic Kidney Disease (CKD):</span>
                <strong>{comorbidities.hasCkd ? `Yes (eGFR: ${ca.egfr}, UACR: ${ca.uacrMgG})` : 'Not detected / Not assessed'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Heart Failure (HF):</span>
                <strong>{comorbidities.hasHeartFailure ? `Yes (${comorbidities.hfNyhaClass || 'NYHA II-IV'})` : 'No'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Established ASCVD:</span>
                <strong>{comorbidities.hasAscvd ? 'Yes (Confirmed)' : 'No'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Prior Stroke / TIA:</span>
                <strong>{comorbidities.hasStrokeOrTia ? 'Yes (High Stroke Risk)' : 'No'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>MASLD / MASH (Steatotic Liver):</span>
                <strong>{comorbidities.hasMasldOrMash ? 'Yes (Fibrosis risk)' : 'Not assessed'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Hypoglycemia History:</span>
                <strong style={{ color: ca.hypoglycemiaHistory === 'MODERATE' || ca.hypoglycemiaHistory === 'SEVERE' ? '#b91c1c' : 'inherit' }}>
                  {ca.hypoglycemiaHistory || 'NONE'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Catabolic Symptoms:</span>
                <strong>{ca.catabolicSymptoms ? 'Yes (Severe Hyperglycemia / Ketosis Risk)' : 'No'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Medication Adherence:</span>
                <strong>{ca.medicationAdherence || 'HIGH'}</strong>
              </div>
            </div>
          </div>

          {/* Right Column: Medications, Preferences & Cost Barriers */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-sm)', padding: '1rem', background: '#ffffff' }}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Active Medications & Patient Context
            </h4>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                Current Active Medications:
              </div>
              {activeMeds.length === 0 ? (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No active diabetes medications recorded (Treatment Naive or Lifestyle Only).
                </div>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  {activeMeds.map((m, idx) => (
                    <li key={idx}>
                      <strong>{m.medicationName}</strong> ({m.drugClass || 'Unspecified'}) - {m.dosage || 'Standard dose'} {m.frequency ? `(${m.frequency})` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Cost / Access Barrier:</span>
                <strong>{p.costAccessBarrier ? 'Yes (Favor Generic SU / TZD if necessary)' : 'No (Standard access to GLP-1/SGLT2i)'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.35rem', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: 'var(--text-muted)' }}>Height / Weight:</span>
                <strong>{p.heightCm ? `${p.heightCm} cm` : 'N/A'} / {p.weightKg ? `${p.weightKg} kg` : 'N/A'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Patient Preference / Clinical Notes:</div>
                <div style={{ fontSize: '0.85rem', background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0', fontStyle: p.patientPreferenceNotes ? 'normal' : 'italic' }}>
                  {p.patientPreferenceNotes || 'No specific preference notes recorded.'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Longitudinal Medication Adjustment History if Present */}
        {medHistory.length > 0 && (
          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Medication Adjustment History & Clinical Audit Trail ({medHistory.length} Recorded Changes)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {medHistory.map((rec) => (
                <div key={rec.id} style={{ background: '#f8fafc', padding: '0.6rem 0.85rem', borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                    <span>{rec.changeType}: {rec.newMedicationName} ({rec.newDose})</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{rec.changeDate ? new Date(rec.changeDate).toLocaleDateString() : ''}</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                    Reason: {rec.reasonForChange} • Approver: {rec.approvingClinicianName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION C: MULTIPLE ASSESSMENTS & HISTORICAL REPORT SWITCHER */}
      {/* ========================================================================= */}
      <div className="card" style={{ marginBottom: '1.5rem', background: '#f8fafc' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', margin: 0, fontSize: '1.1rem' }}>
              Assessment & CDSS Report History
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Select an assessment below to inspect its exact historical decision support report without re-running rules.
            </p>
          </div>
          <span className="badge badge-teal">
            {assessments.length} {assessments.length === 1 ? 'Assessment' : 'Assessments'} Available
          </span>
        </div>

        {assessments.length === 0 ? (
          <div style={{ padding: '1rem', background: '#ffffff', borderRadius: 'var(--radius-sm)', border: '1px dashed #cbd5e1', textAlign: 'center', color: 'var(--text-muted)' }}>
            No clinical assessments recorded for this patient yet.
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {assessments.map((a, idx) => {
              const isSelected = selectedAssessmentId === a.id;
              const dateStr = a.assessmentDate ? new Date(a.assessmentDate).toLocaleDateString() : `Assessment #${a.id}`;
              const timeStr = a.assessmentDate ? new Date(a.assessmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
              return (
                <button
                  key={a.id}
                  onClick={() => handleAssessmentChange(a.id)}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                    background: isSelected ? '#ccfbf1' : '#ffffff',
                    color: isSelected ? '#0f766e' : 'var(--text-dark)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? '0 2px 4px rgba(15, 118, 110, 0.15)' : 'none'
                  }}
                >
                  <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                    {idx === 0 ? 'Latest: ' : 'Historical: '} {dateStr} {timeStr}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: isSelected ? '#0f766e' : 'var(--text-muted)', marginTop: '0.2rem' }}>
                    A1C: <strong>{a.currentA1c}%</strong> • eGFR: {a.egfr} • {a.hasReport ? '📑 Saved Report' : '⚠️ No Report'}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION D: SAVED 16-SECTION CDSS CLINICAL REPORT */}
      {/* ========================================================================= */}
      {reportLoading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)' }}>
            Retrieving Saved Clinical Decision Support Report...
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
            Loading historical rule outputs, comorbidity trees, and drug profiles...
          </p>
        </div>
      ) : !currentReport ? (
        /* Empty Report State (Requirement 5) */
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 2rem', background: '#ffffff', border: '2px dashed #cbd5e1' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📋</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', marginBottom: '0.5rem' }}>
            No clinical decision-support report has been generated for this patient yet.
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem auto', fontSize: '0.92rem' }}>
            This patient has clinical data recorded in the system, but the 2026 AACE guideline rule engine has not yet been executed for this assessment. Launch a new clinical evaluation to generate their personalized 16-section report.
          </p>
          <button
            onClick={() => navigate('/assessment', { state: { patient: p } })}
            className="btn btn-primary"
            style={{ padding: '0.6rem 1.5rem', fontSize: '0.95rem', fontWeight: 700 }}
          >
            + Launch Clinical Assessment & Run CDSS Engine
          </button>
        </div>
      ) : (
        /* Full 16-Section CDSS Report Component */
        <div>
          {/* Pathway Header Banner */}
          <div className="card" style={{ background: '#0f766e', color: '#ffffff', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
                  AACE 2026 Consensus Clinical Decision Support System • Stored Report
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700, marginTop: '0.3rem', margin: 0 }}>
                  {currentReport.selectedPathwayName || 'Personalized Glycemic & Comorbidity Pathway'}
                </h2>
                <p style={{ opacity: 0.9, fontSize: '0.85rem', margin: '0.3rem 0 0 0' }}>
                  Patient: <strong>{currentReport.patientName || p.fullName}</strong> (MRN: {currentReport.mrn || p.mrn}) • Assessment ID: {selectedAssessmentId}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-outline"
                  style={{ background: '#ffffff', color: '#0f766e', fontWeight: 600, fontSize: '0.85rem' }}
                  onClick={() => window.print()}
                >
                  🖨️ Print Report
                </button>
                <button
                  className="btn btn-primary"
                  style={{ background: '#fef08a', color: '#713f12', fontWeight: 700, fontSize: '0.85rem', border: 'none' }}
                  onClick={() => navigate('/review', { state: { result: currentReport, formData: profile } })}
                >
                  Proceed to Clinician Authorization &rarr;
                </button>
              </div>
            </div>
          </div>

          {/* Clinical Navigation Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <button
              className={`btn ${activeTab === 'report16' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('report16')}
            >
              📑 16-Section CDS Report
            </button>
            <button
              className={`btn ${activeTab === 'primary' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('primary')}
            >
              ⚡ Primary Recommendation & Hierarchy
            </button>
            <button
              className={`btn ${activeTab === 'cardio' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('cardio')}
            >
              ❤️ ASCVD Prevention (BP & Lipids)
            </button>
            <button
              className={`btn ${activeTab === 'insulin' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('insulin')}
            >
              💉 Insulin Pathway (Fig. 8)
            </button>
            <button
              className={`btn ${activeTab === 'obesity' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('obesity')}
            >
              ⚖️ Obesity Pharmacotherapy (Fig. 10)
            </button>
            <button
              className={`btn ${activeTab === 'vaccines' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('vaccines')}
            >
              🛡️ Vaccines (Fig. 11)
            </button>
            <button
              className={`btn ${activeTab === 'kb' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
              onClick={() => setActiveTab('kb')}
            >
              💊 Drug Knowledge Base (Fig. 9)
            </button>
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: FULL 16-SECTION REPORT (ALL 16 SECTIONS IN ORDER) */}
          {/* ========================================================================= */}
          {activeTab === 'report16' && rep16 && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '1.3rem', margin: 0 }}>
                    16-Section Explainable Clinical Decision Support Report
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                    Comprehensive report generated from saved clinical assessment #{selectedAssessmentId}
                  </p>
                </div>
                <button className="btn btn-outline" style={{ fontSize: '0.85rem' }} onClick={() => window.print()}>
                  🖨️ Print / Export Report
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="explain-card">
                  <div className="explain-title">Section 1: Patient Overview & Identifiers</div>
                  <div className="explain-body">{rep16.sec1PatientOverview}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 2: Key Clinical Measurements & Lab History</div>
                  <div className="explain-body">{rep16.sec2KeyClinicalMeasurements}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 3: Diabetes Diagnosis & Classification Considerations (Figure 3)</div>
                  <div className="explain-body">{rep16.sec3DiagnosisAndClassification}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 4: Prediabetes or Glycemic Control Assessment (Figure 2)</div>
                  <div className="explain-body">{rep16.sec4PrediabetesOrGlycemicControl}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 5: ASCVD Risk Reduction - Dyslipidemia (Figure 4 & Table 2)</div>
                  <div className="explain-body">{rep16.sec5CardiovascularRiskAndLipids}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 6: ASCVD Risk Reduction - Hypertension (Figure 5)</div>
                  <div className="explain-body">{rep16.sec6HypertensionAssessment}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 7: Kidney Function & Albuminuria Staging (KDIGO Grid)</div>
                  <div className="explain-body">{rep16.sec7KidneyFunctionKdigo}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 8: Comorbidities & Complications Hierarchy (Figure 6)</div>
                  <div className="explain-body">{rep16.sec8ComorbiditiesHierarchy}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 9: Potential Pharmacological Management Pathways (Figures 6 & 7)</div>
                  <div className="explain-body" style={{ whiteSpace: 'pre-line' }}>{rep16.sec9PotentialPharmacologyPathways}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 10: Insulin Considerations & Titration Workflow (Figure 8)</div>
                  <div className="explain-body">{rep16.sec10InsulinTitrationWorkflow}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 11: Obesity & Lifestyle Management (Figures 10 & 1)</div>
                  <div className="explain-body">{rep16.sec11ObesityAndLifestyle}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 12: Vaccine Recommendations for Adults with DM (Figure 11)</div>
                  <div className="explain-body">{rep16.sec12VaccineRecommendations}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 13: Safety Alerts, Guardrails & Missing Information Audit</div>
                  <div className="explain-body" style={{ whiteSpace: 'pre-line' }}>{rep16.sec13SafetyAlertsAndMissingData}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 14: Evidence Summary & Landmark Trial Citations</div>
                  <div className="explain-body">{rep16.sec14EvidenceSummaryAndLandmarkTrials}</div>
                </div>

                <div className="explain-card">
                  <div className="explain-title">Section 15: Monitoring Schedule & Shared Decision-Making</div>
                  <div className="explain-body">{rep16.sec15MonitoringSchedule}</div>
                </div>

                <div className="explain-card" style={{ borderColor: 'var(--primary)', background: '#f0fdf4' }}>
                  <div className="explain-title" style={{ color: 'var(--primary)' }}>Section 16: Clinician Review & Legal Notice</div>
                  <div className="explain-body">
                    <strong>{rep16.sec16ClinicianReviewAndApprovalNotice}</strong>
                    <div style={{ marginTop: '0.75rem' }}>
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: '0.85rem' }}
                        onClick={() => navigate('/review', { state: { result: currentReport, formData: profile } })}
                      >
                        Open Clinician Authorization Form &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: PRIMARY RECOMMENDATION & DETAILED OPTIONS */}
          {/* ========================================================================= */}
          {activeTab === 'primary' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Comorbidity Evaluation Hierarchy */}
              <div className="card">
                <h3 className="card-title">
                  <span>AACE 2026 COMORBIDITY EVALUATION STATUS</span>
                  <span className="badge badge-teal">Figure 6 Priority Hierarchy</span>
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  {Object.entries(currentReport.evaluatedComorbidityStates || {}).map(([key, val]) => (
                    <div
                      key={key}
                      style={{
                        padding: '0.65rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        border: val.status === 'CONFIRMED' ? '1px solid #0f766e' : '1px solid #e2e8f0',
                        background: val.status === 'CONFIRMED' ? '#f0fdfa' : '#f8fafc',
                        fontSize: '0.85rem'
                      }}
                    >
                      <div style={{ fontWeight: 700, color: val.status === 'CONFIRMED' ? '#0f766e' : '#64748b' }}>
                        {key}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: val.status === 'CONFIRMED' ? '#047857' : '#94a3b8', marginTop: '0.2rem' }}>
                        {val.status} • {val.figure}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Primary & Alternative Therapy Panels */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
                <div className="card" style={{ borderLeft: '4px solid var(--primary)', margin: 0 }}>
                  <h3 className="card-title">
                    <span>PRIMARY THERAPY OPTIONS</span>
                    <span className="badge badge-teal">First-Line Indications</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {(currentReport.primaryOptionsList || []).map((opt, idx) => (
                      <div key={idx} className="rec-box" style={{ background: '#f0fdfa', border: '1px solid #ccfbf1' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f766e' }}>
                          ✓ {opt.drugClass || opt.medicationName || 'Recommended Drug Class'}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginTop: '0.25rem' }}>
                          {opt.guidelineIndication || opt.dosage}
                        </div>
                        {opt.contraindicationWarning && (
                          <div style={{ fontSize: '0.78rem', color: '#b91c1c', marginTop: '0.2rem' }}>
                            Precaution: {opt.contraindicationWarning}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ borderLeft: '4px solid #0284c7', margin: 0 }}>
                  <h3 className="card-title">
                    <span>ALTERNATIVE OPTIONS & INTENSIFICATION</span>
                    <span className="badge badge-blue">Guideline Grounded</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {(currentReport.alternativeOptionsList || []).length === 0 ? (
                      <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.88rem', fontStyle: 'italic' }}>
                        No specific alternative agents required. Primary therapy meets all clinical guidelines.
                      </div>
                    ) : (
                      currentReport.alternativeOptionsList.map((alt, idx) => (
                        <div key={idx} className="rec-box" style={{ background: '#f0f9ff', border: '1px solid #bae6fd' }}>
                          <div style={{ fontSize: '0.88rem', color: '#0369a1', lineHeight: 1.5 }}>
                            • {alt}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Safety Alerts Panel */}
              <div className="card">
                <h3 className="card-title">
                  <span>MEDICATION SAFETY SCREEN & GUARDRAILS</span>
                  <span className={`badge ${(currentReport.safetyAlerts || []).length > 0 ? 'badge-red' : 'badge-teal'}`}>
                    {(currentReport.safetyAlerts || []).length} Safety Alerts
                  </span>
                </h3>
                {(currentReport.safetyAlerts || []).length === 0 ? (
                  <div className="alert-box alert-info">
                    <strong>Safety Clearance:</strong> Zero critical contraindications or incretin duplications detected.
                  </div>
                ) : (
                  currentReport.safetyAlerts.map((alert, idx) => (
                    <div key={idx} className={`alert-box ${alert.severity === 'HIGH' ? 'alert-high' : 'alert-medium'}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                        <strong>[{alert.severity}] Category: {alert.category}</strong>
                        <span className="badge badge-red">{alert.severity}</span>
                      </div>
                      <div style={{ fontSize: '0.88rem', marginBottom: '0.3rem' }}>{alert.message}</div>
                      <div style={{ fontSize: '0.82rem', fontStyle: 'italic', fontWeight: 600 }}>
                        Required Action: {alert.clinicianAction}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: CARDIOVASCULAR PREVENTION (BP & LIPIDS) */}
          {/* ========================================================================= */}
          {activeTab === 'cardio' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
              <div className="card">
                <h3 className="card-title">
                  <span>DYSLIPIDEMIA MANAGEMENT (FIGURE 4 & TABLE 2)</span>
                  <span className="badge badge-teal">AACE Statin Algorithm</span>
                </h3>
                {currentReport.module4Dyslipidemia ? (
                  <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                    <div><strong>AACE ASCVD Risk Tier:</strong> {currentReport.module4Dyslipidemia.ascvdRiskCategory}</div>
                    <div style={{ marginTop: '0.4rem' }}><strong>Recommended Statin Intensity:</strong> {currentReport.module4Dyslipidemia.recommendedStatinIntensity}</div>
                    <div style={{ marginTop: '0.4rem' }}><strong>LDL-C Target:</strong> {currentReport.module4Dyslipidemia.targetLdlGoal}</div>
                    <div style={{ marginTop: '0.4rem' }}><strong>First-Line Regimen:</strong> {currentReport.module4Dyslipidemia.firstLineTherapy}</div>
                    {currentReport.module4Dyslipidemia.combinationTherapyRecommendation && (
                      <div style={{ marginTop: '0.4rem', color: '#0369a1' }}>
                        <strong>Combination Option:</strong> {currentReport.module4Dyslipidemia.combinationTherapyRecommendation}
                      </div>
                    )}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Lipid assessment not available.</p>
                )}
              </div>

              <div className="card">
                <h3 className="card-title">
                  <span>HYPERTENSION MANAGEMENT (FIGURE 5)</span>
                  <span className="badge badge-teal">BP & Renal Protection</span>
                </h3>
                {currentReport.module5Hypertension ? (
                  <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                    <div><strong>BP Staging:</strong> {currentReport.module5Hypertension.bpStage}</div>
                    <div style={{ marginTop: '0.4rem' }}><strong>BP Target:</strong> {currentReport.module5Hypertension.targetBp}</div>
                    <div style={{ marginTop: '0.4rem' }}><strong>Recommended First-Line:</strong> {currentReport.module5Hypertension.recommendedFirstLine}</div>
                    {currentReport.module5Hypertension.aceArbMandatedForAlbuminuria && (
                      <div style={{ marginTop: '0.4rem', color: '#b91c1c' }}>
                        <strong>Albuminuria Mandate:</strong> ACEi or ARB indicated for renal protection. Dual RAAS blockade strictly contraindicated.
                      </div>
                    )}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Hypertension assessment not available.</p>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: INSULIN PATHWAY (FIGURE 8) */}
          {/* ========================================================================= */}
          {activeTab === 'insulin' && (
            <div className="card">
              <h3 className="card-title">
                <span>INSULIN INITIATION & TITRATION ALGORITHM (FIGURE 8)</span>
                <span className="badge badge-teal">AACE Verified Workflow</span>
              </h3>
              {currentReport.module8Insulin ? (
                <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                  <div><strong>Insulin Status:</strong> {currentReport.module8Insulin.insulinIndicated ? 'Basal Insulin Indicated' : 'Not Currently Indicated'}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Clinical Indication Rationale:</strong> {currentReport.module8Insulin.indicationRationale}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Starting Dose:</strong> {currentReport.module8Insulin.startingDoseFormula}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Titration Target:</strong> {currentReport.module8Insulin.titrationTarget}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Titration Step:</strong> {currentReport.module8Insulin.titrationStep}</div>
                  <div style={{ marginTop: '0.4rem', color: '#b91c1c' }}><strong>Hypoglycemia Protocol:</strong> {currentReport.module8Insulin.hypoglycemiaSafetyProtocol}</div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Insulin module evaluation not available.</p>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: OBESITY PHARMACOTHERAPY (FIGURE 10) */}
          {/* ========================================================================= */}
          {activeTab === 'obesity' && (
            <div className="card">
              <h3 className="card-title">
                <span>OBESITY PHARMACOTHERAPY HIERARCHY (FIGURE 10)</span>
                <span className="badge badge-teal">Weight Management</span>
              </h3>
              {currentReport.module10Obesity ? (
                <div style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                  <div><strong>BMI Category:</strong> {currentReport.module10Obesity.bmiCategory}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Weight Loss Target:</strong> {currentReport.module10Obesity.weightLossTargetPercent}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Tier 1 Dual Efficacy (Highest):</strong> {currentReport.module10Obesity.tier1DualEfficacyAgents}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Tier 2 High Efficacy:</strong> {currentReport.module10Obesity.tier2HighEfficacyAgents}</div>
                  <div style={{ marginTop: '0.4rem' }}><strong>Tier 3 Moderate Efficacy:</strong> {currentReport.module10Obesity.tier3ModerateEfficacyAgents}</div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Obesity module evaluation not available.</p>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: VACCINES (FIGURE 11) */}
          {/* ========================================================================= */}
          {activeTab === 'vaccines' && (
            <div className="card">
              <h3 className="card-title">
                <span>RECOMMENDED VACCINES FOR ADULTS WITH DIABETES (FIGURE 11)</span>
                <span className="badge badge-teal">CDC / ACIP Harmonized</span>
              </h3>
              {currentReport.module11Vaccines ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem', fontSize: '0.88rem' }}>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>Influenza:</strong> {currentReport.module11Vaccines.influenzaAnnual}
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>COVID-19:</strong> {currentReport.module11Vaccines.covid19Updated}
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>Pneumococcal:</strong> {currentReport.module11Vaccines.pneumococcalDosing}
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>Hepatitis B:</strong> {currentReport.module11Vaccines.hepatitisBSeries}
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>Herpes Zoster (Shingrix):</strong> {currentReport.module11Vaccines.zosterShingrix}
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                    <strong>Tdap:</strong> {currentReport.module11Vaccines.tdapBooster}
                  </div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Vaccination module evaluation not available.</p>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 7: DRUG KNOWLEDGE BASE (FIGURE 9) */}
          {/* ========================================================================= */}
          {activeTab === 'kb' && (
            <div className="card">
              <h3 className="card-title">
                <span>PHARMACOLOGIC ATTRIBUTES & PROFILES (FIGURE 9)</span>
                <span className="badge badge-teal">Evidence Profiles</span>
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {(currentReport.module9DrugProfiles || []).map((drug, idx) => (
                  <div key={idx} style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
                      {drug.className} ({drug.drugClassCode})
                    </div>
                    <div style={{ marginTop: '0.4rem', color: '#166534' }}>
                      <strong>HbA1c Reduction Efficacy:</strong> {drug.a1cLoweringEfficacy}
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <strong>Weight Effect:</strong> {drug.weightEffect}
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <strong>Hypoglycemia Risk:</strong> {drug.hypoglycemiaRisk}
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <strong>Renal / eGFR Cutoffs:</strong> {drug.renalDosingCutoffs}
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <strong>Cardio / Renal Evidence:</strong> {drug.cardiovascularBenefits}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clinical Disclaimer Banner */}
          <div className="disclaimer-banner" style={{ marginTop: '1.5rem' }}>
            <div>
              <strong>AACE 2026 CLINICAL DECISION SUPPORT DISCLAIMER:</strong> This report is generated based on computerized clinical logic implementing the 2026 AACE Consensus Statement guidelines. Recommendations must be evaluated within the context of the patient's individual clinical presentation, comorbid risk, preferences, and tolerability. The treating physician assumes full medical and legal responsibility for therapeutic decisions.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
