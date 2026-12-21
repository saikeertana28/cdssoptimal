import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { IconUser } from '../components/Icons';

export default function ClinicianReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const formData = location.state?.formData;

  const [clinicianName, setClinicianName] = useState(
    localStorage.getItem('clinicianName') || 'Dr. Treating Clinician, MD'
  );
  const [decisionStatus, setDecisionStatus] = useState('ACCEPTED'); // ACCEPTED, MODIFIED, REJECTED
  const [finalRegimen, setFinalRegimen] = useState(
    result?.primaryOptionsList ? result.primaryOptionsList.join('\n') : ''
  );
  const [clinicianNotes, setClinicianNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedDecision, setSavedDecision] = useState(null);

  if (!result) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>No Assessment Recommendation Found</h3>
        <Link to="/assessment" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Start New Patient Assessment
        </Link>
      </div>
    );
  }

  const handleRecordDecision = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      recommendationId: result.recommendationId,
      clinicianName,
      decisionStatus,
      finalPrescribedRegimen: finalRegimen,
      clinicianNotes
    };

    try {
      const response = await fetch('/api/cdss/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to record clinician decision');
      }

      const decisionData = await response.json();
      setSavedDecision(decisionData);
    } catch (err) {
      alert('Error recording decision: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="card" style={{ borderTop: '5px solid var(--primary)' }}>
        <div className="card-title">
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
              Clinician Authorization & Review Portal
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Record final clinical prescribing decisions and clinical notes for patient profile
            </p>
          </div>
          <span className="badge badge-teal">Decision Verification</span>
        </div>

        <div className="alert-box alert-high" style={{ marginBottom: '1.25rem' }}>
          <strong>Advisory only:</strong> The treating clinician retains final prescribing authority.
        </div>

        {/* Patient & CDSS Summary Context */}
        <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            CDSS Pathway Recommendation
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary)', margin: '0.25rem 0 0.75rem 0' }}>
            {result.selectedPathwayName}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="p16-pill" style={{ background: '#ffffff', color: '#0f766e', fontWeight: 700 }}>
              <IconUser size={13} /> {result.patientName}
            </span>
            <span className="p16-pill" style={{ background: '#fef3c7', color: '#b45309', borderColor: '#fde68a' }}>
              Current A1C: {result.currentA1c}%
            </span>
            <span className="p16-pill" style={{ background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd' }}>
              Target: &le;{result.targetA1c}%
            </span>
            <span className="p16-pill" style={{ background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
              eGFR: {result.egfr} mL/min
            </span>
          </div>
        </div>

        {!savedDecision ? (
          <form onSubmit={handleRecordDecision}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Reviewing Clinician Name & Credentials</label>
              <input
                type="text"
                className="form-input"
                value={clinicianName}
                onChange={(e) => setClinicianName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Clinician Action Decision</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                <label className={`checkbox-group ${decisionStatus === 'ACCEPTED' ? 'alert-info' : ''}`}>
                  <input
                    type="radio"
                    name="decisionStatus"
                    value="ACCEPTED"
                    checked={decisionStatus === 'ACCEPTED'}
                    onChange={() => setDecisionStatus('ACCEPTED')}
                  />
                  <div>
                    <strong>Accept Recommendation</strong>
                    <div className="form-hint">Prescribe CDSS preferred pathway</div>
                  </div>
                </label>

                <label className={`checkbox-group ${decisionStatus === 'MODIFIED' ? 'alert-medium' : ''}`}>
                  <input
                    type="radio"
                    name="decisionStatus"
                    value="MODIFIED"
                    checked={decisionStatus === 'MODIFIED'}
                    onChange={() => setDecisionStatus('MODIFIED')}
                  />
                  <div>
                    <strong>Modify Regimen</strong>
                    <div className="form-hint">Adjust medication or dosing</div>
                  </div>
                </label>

                <label className={`checkbox-group ${decisionStatus === 'REJECTED' ? 'alert-high' : ''}`}>
                  <input
                    type="radio"
                    name="decisionStatus"
                    value="REJECTED"
                    checked={decisionStatus === 'REJECTED'}
                    onChange={() => setDecisionStatus('REJECTED')}
                  />
                  <div>
                    <strong>Reject Pathway</strong>
                    <div className="form-hint">Select custom alternative treatment</div>
                  </div>
                </label>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Final Authorized Medication Regimen</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={finalRegimen}
                onChange={(e) => setFinalRegimen(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Clinician Rationale & Notes</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Record clinical justification, patient discussion, follow-up plan, or reasons for modifying CDSS recommendation..."
                value={clinicianNotes}
                onChange={(e) => setClinicianNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
                &larr; Back to Recommendation
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Recording Authorization...' : 'Authorize & Save Final Clinician Decision'}
              </button>
            </div>
          </form>
        ) : (
          <div className="alert-box alert-info" style={{ textAlign: 'center', padding: '2rem' }}>
            <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>
              Clinician Decision Recorded & Saved
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
              Authorized by <strong>{savedDecision.clinicianName}</strong> on{' '}
              {new Date(savedDecision.decisionTimestamp).toLocaleString()}
            </p>

            <div style={{ background: '#ffffff', padding: '1rem', borderRadius: 'var(--radius-sm)', textAlign: 'left', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
              <div><strong>Decision Status:</strong> <span className="badge badge-teal">{savedDecision.decisionStatus}</span></div>
              <div style={{ marginTop: '0.5rem' }}><strong>Authorized Regimen:</strong></div>
              <pre style={{ background: 'var(--bg-subtle)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.88rem', whiteSpace: 'pre-wrap', marginTop: '0.25rem' }}>
                {savedDecision.finalPrescribedRegimen}
              </pre>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <Link to="/followup" state={{ patientId: result.patientId }} className="btn btn-primary">
                Proceed to Longitudinal Follow-Up & Inertia Tracking &rarr;
              </Link>
              <Link to="/" className="btn btn-secondary">
                Return to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
