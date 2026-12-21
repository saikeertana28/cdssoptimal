import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Comprehensive16SectionReport from '../components/Comprehensive16SectionReport';
import {
  IconAlert,
  IconCheck,
  IconClipboard,
  IconFileText,
  IconHeart,
  IconLock,
  IconPill,
  IconPrinter,
  IconScale,
  IconShield,
  IconSyringe,
  IconZap
} from '../components/Icons';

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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
            {isForbidden ? <IconLock size={20} /> : <IconAlert size={20} />}
            <strong style={{ fontSize: '1.1rem' }}>
              {isForbidden ? 'Access Restricted: Unauthorized Clinician' : isNotFound ? 'Record Not Found' : 'Clinical Access Error'}
            </strong>
          </div>
          <p style={{ fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>{error}</p>
          {isForbidden && (
            <p style={{ fontSize: '0.85rem', marginTop: '0.75rem', color: '#991b1b' }}>
              You can only open patients assigned to you. Signed in as: <strong>{currentDoctor?.fullName || currentDoctor?.doctorId || 'DOC-101'}</strong>.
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
                  <div style={{ fontSize: '0.78rem', color: isSelected ? '#0f766e' : 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                    <span>A1C: <strong>{a.currentA1c}%</strong></span>
                    <span>·</span>
                    <span>eGFR: {a.egfr}</span>
                    <span>·</span>
                    {a.hasReport ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}><IconFileText size={12} /> Saved</span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', color: '#b45309' }}><IconAlert size={12} /> No Report</span>
                    )}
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
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--primary)' }}>
            <IconClipboard size={40} />
          </div>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', marginBottom: '0.5rem' }}>
            No report yet
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem auto', fontSize: '0.92rem' }}>
            Run an assessment to generate this patient's report.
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
                  <IconPrinter size={15} /> Print Report
                </button>
                <button
                  className="btn btn-primary"
                  style={{ background: '#fef08a', color: '#713f12', fontWeight: 700, fontSize: '0.85rem', border: 'none' }}
                  onClick={() => navigate('/review', { state: { result: currentReport, formData: profile } })}
                >
                  Clinician Authorization &rarr;
                </button>
              </div>
            </div>
          </div>

          {/* Clinical Navigation Tabs */}
          <div className="tab-bar">
            <button className={`tab-btn ${activeTab === 'report16' ? 'active' : ''}`} onClick={() => setActiveTab('report16')}>
              <IconFileText size={14} /> 16-Section Report
            </button>
            <button className={`tab-btn ${activeTab === 'primary' ? 'active' : ''}`} onClick={() => setActiveTab('primary')}>
              <IconZap size={14} /> Primary Plan
            </button>
            <button className={`tab-btn ${activeTab === 'cardio' ? 'active' : ''}`} onClick={() => setActiveTab('cardio')}>
              <IconHeart size={14} /> BP &amp; Lipids
            </button>
            <button className={`tab-btn ${activeTab === 'insulin' ? 'active' : ''}`} onClick={() => setActiveTab('insulin')}>
              <IconSyringe size={14} /> Insulin (Fig. 8)
            </button>
            <button className={`tab-btn ${activeTab === 'obesity' ? 'active' : ''}`} onClick={() => setActiveTab('obesity')}>
              <IconScale size={14} /> Obesity (Fig. 10)
            </button>
            <button className={`tab-btn ${activeTab === 'vaccines' ? 'active' : ''}`} onClick={() => setActiveTab('vaccines')}>
              <IconShield size={14} /> Vaccines (Fig. 11)
            </button>
            <button className={`tab-btn ${activeTab === 'kb' ? 'active' : ''}`} onClick={() => setActiveTab('kb')}>
              <IconPill size={14} /> Drug Profiles (Fig. 9)
            </button>
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: FULL 16-SECTION REPORT (ALL 16 SECTIONS IN ORDER) */}
          {/* ========================================================================= */}
          {activeTab === 'report16' && rep16 && (
            <Comprehensive16SectionReport
              report={rep16}
              assessmentId={selectedAssessmentId}
              onAuthorize={() => navigate('/review', { state: { result: currentReport, formData: profile } })}
            />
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
                  {Object.entries(currentReport.evaluatedComorbidityStates || {}).map(([key, val]) => {
                    const statusText = typeof val === 'string' ? val : (val?.status || 'UNASSESSED');
                    const isPresent = statusText === 'PRESENT' || statusText === 'CONFIRMED';
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '0.65rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          border: isPresent ? '1px solid #0f766e' : '1px solid #e2e8f0',
                          background: isPresent ? '#f0fdfa' : '#f8fafc',
                          fontSize: '0.85rem'
                        }}
                      >
                        <div style={{ fontWeight: 700, color: isPresent ? '#0f766e' : '#334155' }}>
                          {key}
                        </div>
                        <div style={{ fontSize: '0.76rem', fontWeight: 600, color: isPresent ? '#b91c1c' : statusText === 'ABSENT' ? '#15803d' : '#b45309', marginTop: '0.15rem' }}>
                          {statusText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Primary & Alternative Therapy Panels */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
                <div className="card" style={{ borderLeft: '4px solid var(--primary)', margin: 0 }}>
                  <h3 className="card-title">
                    <span>PRIMARY THERAPY OPTIONS</span>
                    <span className="badge badge-teal">Preferred</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {(currentReport.primaryOptionsList || []).length === 0 ? (
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Lifestyle therapy active.</div>
                    ) : (
                      (currentReport.primaryOptionsList || []).map((opt, idx) => (
                        <div key={idx} className="rec-box" style={{ background: '#f0fdfa', border: '1px solid #ccfbf1', fontSize: '0.86rem', color: '#134e4a', display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                          <IconCheck size={15} style={{ color: '#0f766e', marginTop: '2px' }} />
                          <span>{typeof opt === 'string' ? opt : (opt.drugClass || opt.medicationName || opt.guidelineIndication)}</span>
                        </div>
                      ))
                    )}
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.15rem' }}>
              <div className="card" style={{ margin: 0 }}>
                <h3 className="card-title">
                  <span>Dyslipidemia (Fig. 4)</span>
                  {currentReport.module4Dyslipidemia?.riskCategory && (
                    <span className="badge badge-teal">{currentReport.module4Dyslipidemia.riskCategory}</span>
                  )}
                </h3>
                {currentReport.module4Dyslipidemia ? (
                  <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div><strong>LDL-C Target:</strong> {currentReport.module4Dyslipidemia.ldlGoal}</div>
                    <div><strong>Statin:</strong> {currentReport.module4Dyslipidemia.primaryStatinRecommendation}</div>
                    <div><strong>Triglycerides:</strong> {currentReport.module4Dyslipidemia.triglycerideAssessment}</div>
                    {(currentReport.module4Dyslipidemia.nonStatinAddOns || []).length > 0 && (
                      <ul style={{ paddingLeft: '1.1rem', margin: '0.25rem 0 0', color: '#334155' }}>
                        {currentReport.module4Dyslipidemia.nonStatinAddOns.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Lipid assessment not available.</p>
                )}
              </div>

              <div className="card" style={{ margin: 0 }}>
                <h3 className="card-title">
                  <span>Hypertension (Fig. 5)</span>
                  {currentReport.module5Hypertension?.bpClassification && (
                    <span className="badge badge-blue">{currentReport.module5Hypertension.bpClassification}</span>
                  )}
                </h3>
                {currentReport.module5Hypertension ? (
                  <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div><strong>Target BP:</strong> {currentReport.module5Hypertension.targetBp}</div>
                    <div><strong>First-Line:</strong> {currentReport.module5Hypertension.initialTherapyRecommendation}</div>
                    {(currentReport.module5Hypertension.addOnTherapySteps || []).length > 0 && (
                      <ul style={{ paddingLeft: '1.1rem', margin: '0.25rem 0 0', color: '#334155' }}>
                        {currentReport.module5Hypertension.addOnTherapySteps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Hypertension assessment not available.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: INSULIN PATHWAY (FIGURE 8) */}
          {activeTab === 'insulin' && (
            <div className="card">
              <h3 className="card-title">
                <span>Insulin Pathway (Fig. 8)</span>
                <span className={`badge ${currentReport.module8Insulin?.insulinIndicated ? 'badge-red' : 'badge-green'}`}>
                  {currentReport.module8Insulin?.insulinIndicated ? 'Indicated' : 'Not Required'}
                </span>
              </h3>
              {currentReport.module8Insulin ? (
                <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div><strong>Trigger:</strong> {currentReport.module8Insulin.clinicalTrigger}</div>
                  {currentReport.module8Insulin.insulinIndicated && (
                    <>
                      <div><strong>Start Dose:</strong> {currentReport.module8Insulin.calculatedStartingDoseUnits} U/day — {currentReport.module8Insulin.startingBasalRegimen}</div>
                      <div><strong>Overbasalization:</strong> {currentReport.module8Insulin.overbasalizationDetected ? 'Detected (>0.5 U/kg)' : 'None'}</div>
                    </>
                  )}
                  <div><strong>Titration:</strong> {currentReport.module8Insulin.titrationProtocol}</div>
                  {currentReport.module8Insulin.prandialInsulinGuidance && (
                    <div><strong>Prandial:</strong> {currentReport.module8Insulin.prandialInsulinGuidance}</div>
                  )}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Insulin evaluation not available.</p>
              )}
            </div>
          )}

          {/* TAB 5: OBESITY PHARMACOTHERAPY (FIGURE 10) */}
          {activeTab === 'obesity' && (
            <div className="card">
              <h3 className="card-title">
                <span>Obesity Pharmacotherapy (Fig. 10)</span>
                {currentReport.module10Obesity?.bmiClassification && (
                  <span className="badge badge-teal">{currentReport.module10Obesity.bmiClassification}</span>
                )}
              </h3>
              {currentReport.module10Obesity ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div className="alert-box alert-info" style={{ margin: 0 }}>
                    <strong>Goal:</strong> {currentReport.module10Obesity.weightLossTarget}
                  </div>
                  {(currentReport.module10Obesity.rankedMedications || []).map((med, idx) => (
                    <div key={idx} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.7rem 0.9rem', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: 'var(--primary)' }}>{med.drugName}</strong>
                        <span className="badge badge-teal">{med.expectedWeightLossPercent}</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {med.drugClass} · {med.startingAndMaxDose}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Obesity evaluation not available.</p>
              )}
            </div>
          )}

          {/* TAB 6: VACCINES (FIGURE 11) */}
          {activeTab === 'vaccines' && (
            <div className="card">
              <h3 className="card-title">
                <span>Recommended Vaccines (Fig. 11)</span>
                {currentReport.module11Vaccines && (
                  <span className="badge badge-blue">{currentReport.module11Vaccines.vaccinesDueCount} Due</span>
                )}
              </h3>
              {currentReport.module11Vaccines ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.65rem', fontSize: '0.85rem' }}>
                  {(currentReport.module11Vaccines.vaccineSchedule || []).map((vac, idx) => (
                    <div key={idx} style={{ background: '#f8fafc', padding: '0.7rem 0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                        <strong style={{ color: 'var(--primary)' }}>{vac.vaccineName}</strong>
                        <span className={`badge ${vac.status?.includes('STRONGLY') ? 'badge-red' : 'badge-teal'}`}>{vac.status}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '0.25rem' }}>{vac.recommendationText}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>Vaccination evaluation not available.</p>
              )}
            </div>
          )}

          {/* TAB 7: DRUG KNOWLEDGE BASE (FIGURE 9) */}
          {activeTab === 'kb' && (
            <div className="card">
              <h3 className="card-title">
                <span>Drug Profiles (Fig. 9)</span>
                <span className="badge badge-teal">{(currentReport.module9DrugProfiles || []).length} Classes</span>
              </h3>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>A1C</th>
                      <th>MACE</th>
                      <th>HF</th>
                      <th>CKD</th>
                      <th>Weight</th>
                      <th>Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(currentReport.module9DrugProfiles || []).map((drug, idx) => (
                      <tr key={idx}>
                        <td><strong>{drug.className}</strong></td>
                        <td>{drug.glycemicEfficacy}</td>
                        <td style={{ color: drug.maceEffect?.includes('BENEFIT') ? '#0f766e' : 'inherit', fontWeight: drug.maceEffect?.includes('BENEFIT') ? 700 : 400 }}>{drug.maceEffect}</td>
                        <td style={{ color: drug.chfEffect?.includes('CONTRAINDICATED') ? '#b91c1c' : drug.chfEffect?.includes('BENEFIT') ? '#0f766e' : 'inherit', fontWeight: 600 }}>{drug.chfEffect}</td>
                        <td style={{ color: drug.ckdEffect?.includes('BENEFIT') ? '#0f766e' : 'inherit' }}>{drug.ckdEffect}</td>
                        <td>{drug.weightEffect}</td>
                        <td><strong>{drug.costCategory}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Clinical Disclaimer Banner */}
          <div className="disclaimer-banner" style={{ marginTop: '1.5rem' }}>
            <div>
              <strong>Disclaimer:</strong> Advisory only. The treating clinician makes all final decisions.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
