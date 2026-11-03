import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

export default function CDSSRecommendationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const formData = location.state?.formData;

  if (!result) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>No Assessment Evaluation Data Found</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Please complete a clinical assessment to generate a recommendation.
        </p>
        <Link to="/assessment" className="btn btn-primary">
          Go to Clinical Assessment Form
        </Link>
      </div>
    );
  }

  const {
    patientName,
    mrn,
    currentA1c,
    targetA1c,
    a1cGap,
    bmi,
    egfr,
    currentMedicationsSummary,
    dominantComorbidity,
    activeComorbiditiesList,
    pathwayType,
    selectedPathwayName,
    primaryOptionsList,
    alternativeOptionsList,
    earlyCombinationRecommended,
    safetyAlerts,
    explanationBreakdown,
    disclaimer
  } = result;

  return (
    <div>
      {/* Top Banner Header */}
      <div className="card" style={{ background: '#0f766e', color: '#ffffff', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              CDSS Clinical Recommendation Output
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '700', marginTop: '0.4rem' }}>
              {selectedPathwayName}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Patient: <strong>{patientName}</strong> (MRN: {mrn}) | AACE 2026 Consensus Protocol
            </p>
          </div>
          <div>
            <button
              className="btn btn-primary"
              style={{ background: '#ffffff', color: '#0f766e', fontWeight: '700' }}
              onClick={() => navigate('/review', { state: { result, formData } })}
            >
              Proceed to Clinician Authorization Review Portal &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* 1. PATIENT SUMMARY & METRICS CARD */}
      <div className="card">
        <h3 className="card-title">
          <span>PATIENT SUMMARY</span>
          <span className="badge badge-teal">Clinical Metrics</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>CURRENT A1C</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>{currentA1c}%</div>
          </div>

          <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>INDIVIDUALIZED A1C TARGET</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0369a1' }}>&le; {targetA1c}%</div>
          </div>

          <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>A1C GAP</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: a1cGap > 1.5 ? 'var(--accent-red)' : a1cGap > 0 ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
              +{a1cGap}%
            </div>
          </div>

          <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>BODY MASS INDEX (BMI)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-dark)' }}>{bmi} kg/m²</div>
          </div>

          <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>KIDNEY FUNCTION (eGFR)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: egfr < 45 ? 'var(--accent-red)' : 'var(--text-dark)' }}>
              {egfr} <span style={{ fontSize: '0.8rem' }}>mL/min</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
          <strong>Current Active Medications:</strong> {currentMedicationsSummary}
        </div>
      </div>

      {/* 2. COMORBIDITY SCREENING & HIERARCHY EVALUATION */}
      <div className="card">
        <h3 className="card-title">
          <span>COMORBIDITIES SCREENING & AACE 2026 HIERARCHY</span>
          <span className="badge badge-blue">Priority Algorithm</span>
        </h3>

        <div style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
          <strong>Dominant Comorbidity Pathway Selected:</strong>{' '}
          <span className="badge badge-teal" style={{ fontSize: '0.88rem' }}>
            {dominantComorbidity === 'NONE' ? 'None Dominant (Glucose-Centric Algorithm)' : dominantComorbidity}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
          <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Heart Failure')) ? 'alert-high' : ''}`} style={{ margin: 0 }}>
            <strong>Heart Failure (HF):</strong> {activeComorbiditiesList.some(c => c.includes('Heart Failure')) ? 'PRESENT (Priority 1)' : 'Absent'}
          </div>
          <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Kidney')) ? 'alert-medium' : ''}`} style={{ margin: 0 }}>
            <strong>CKD:</strong> {activeComorbiditiesList.some(c => c.includes('Kidney')) ? 'PRESENT (Priority 2)' : 'Absent'}
          </div>
          <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('ASCVD')) ? 'alert-medium' : ''}`} style={{ margin: 0 }}>
            <strong>Established ASCVD:</strong> {activeComorbiditiesList.some(c => c.includes('ASCVD')) ? 'PRESENT (Priority 3)' : 'Absent'}
          </div>
          <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Stroke')) ? 'alert-medium' : ''}`} style={{ margin: 0 }}>
            <strong>Prior Stroke / TIA:</strong> {activeComorbiditiesList.some(c => c.includes('Stroke')) ? 'PRESENT (Priority 4)' : 'Absent'}
          </div>
          <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('MASLD')) ? 'alert-medium' : ''}`} style={{ margin: 0 }}>
            <strong>MASLD / MASH:</strong> {activeComorbiditiesList.some(c => c.includes('MASLD')) ? 'PRESENT (Priority 5)' : 'Absent'}
          </div>
        </div>
      </div>

      {/* 3. THERAPY PATHWAY & OPTIONS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* PRIMARY THERAPY OPTIONS */}
        <div className="card" style={{ borderTop: '4px solid var(--primary)', margin: 0 }}>
          <h3 className="card-title" style={{ color: 'var(--primary)' }}>
            <span>PRIMARY THERAPY OPTIONS</span>
            <span className="badge badge-teal">Preferred First-Line</span>
          </h3>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.95rem', lineHeight: '1.7', color: 'var(--text-dark)' }}>
            {primaryOptionsList.map((opt, i) => (
              <li key={i} style={{ marginBottom: '0.5rem' }}>
                <strong>{opt}</strong>
              </li>
            ))}
          </ul>
          {earlyCombinationRecommended && (
            <div className="alert-box alert-medium" style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
              <strong>EARLY COMBINATION THERAPY RECOMMENDED:</strong> Baseline A1C is &ge;7.5% or A1C gap &gt;1.5%. AACE guidelines recommend starting 2 or more combination therapies at diagnosis.
            </div>
          )}
        </div>

        {/* ALTERNATIVE OPTIONS */}
        <div className="card" style={{ borderTop: '4px solid var(--secondary)', margin: 0 }}>
          <h3 className="card-title" style={{ color: 'var(--secondary)' }}>
            <span>ALTERNATIVE OPTIONS & INTENSIFICATION</span>
            <span className="badge badge-blue">Secondary / Step-Up</span>
          </h3>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.92rem', lineHeight: '1.6', color: 'var(--text-dark)' }}>
            {alternativeOptionsList.map((opt, i) => (
              <li key={i} style={{ marginBottom: '0.5rem' }}>
                {opt}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. SAFETY CONSIDERATIONS & ALERTS */}
      <div className="card">
        <h3 className="card-title">
          <span>SAFETY CONSIDERATIONS & CONTRAINDICATION ENGINE</span>
          <span className="badge badge-red">{safetyAlerts.length} Safety Alerts</span>
        </h3>

        {safetyAlerts.length === 0 ? (
          <div className="alert-box alert-info">
            <strong>Renal & Drug Interaction Clearance:</strong> No severe contraindications, renal safety breaches, or incretin combination errors detected.
          </div>
        ) : (
          safetyAlerts.map((alert, idx) => (
            <div key={idx} className={`alert-box ${alert.severity === 'HIGH' ? 'alert-high' : 'alert-medium'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <strong>[{alert.severity} SEVERITY] Category: {alert.category}</strong>
                <span className="badge badge-red">{alert.severity} ALERT</span>
              </div>
              <div style={{ fontSize: '0.9rem', marginBottom: '0.35rem' }}>{alert.message}</div>
              <div style={{ fontSize: '0.85rem', fontStyle: 'italic', fontWeight: '600' }}>
                Required Clinician Action: {alert.clinicianAction}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 5. STRUCTURED EXPLANABILITY & RATIONALE ("Why is this pathway being suggested?") */}
      <div className="card">
        <h3 className="card-title">
          <span>EXPLANATION ENGINE - CLINICAL RATIONALE</span>
          <span className="badge badge-teal">Transparent Logic</span>
        </h3>

        {explanationBreakdown && (
          <div>
            <div className="explain-card">
              <div className="explain-title">Patient Clinical Metrics & Context</div>
              <div className="explain-body">{explanationBreakdown.patientFactor}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Individualized Target & A1C Gap Calculation</div>
              <div className="explain-body">
                {explanationBreakdown.individualizedTargetRationale}
                <br />
                <strong>Gap Analysis:</strong> {explanationBreakdown.a1cGapCalculation}
              </div>
            </div>

            <div className="explain-card">
              <div className="explain-title">AACE 2026 Dominant Condition & Hierarchy Evaluation</div>
              <div className="explain-body">{explanationBreakdown.dominantConditionRationale}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Recommended Pathway Step-by-Step Rationale</div>
              <div className="explain-body">{explanationBreakdown.recommendedPathwayRationale}</div>
            </div>
          </div>
        )}
      </div>

      {/* 6. CLINICIAN REVIEW & AUTHORIZATION FOOTER */}
      <div className="disclaimer-banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }}>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: '1rem' }}>{disclaimer}</strong>
          <div style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
            The system provides clinical decision support recommendations. Final prescribing and treatment authorization remains strictly with the clinician.
          </div>
        </div>
        <button
          className="btn btn-primary"
          style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}
          onClick={() => navigate('/review', { state: { result, formData } })}
        >
          Proceed to Clinician Authorization Review &rarr;
        </button>
      </div>
    </div>
  );
}
