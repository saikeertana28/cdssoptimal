import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

export default function CDSSRecommendationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('primary');
  const result = location.state?.result;
  const formData = location.state?.formData;

  if (!result) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>No Assessment Evaluation Data Found</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Please complete a clinical assessment to generate an evidence-based recommendation.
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
    uacr,
    systolicBp,
    diastolicBp,
    ldl,
    triglycerides,
    currentMedicationsSummary,
    dominantComorbidity,
    activeComorbiditiesList = [],
    evaluatedComorbidityStates = {},
    overlappingBenefits = [],
    clinicalConflicts = [],
    missingDataAudits = [],
    executedRuleIds = [],
    pathwayType,
    selectedPathwayName,
    primaryOptionsList = [],
    alternativeOptionsList = [],
    earlyCombinationRecommended,
    safetyAlerts = [],
    explanationBreakdown,
    module1Principles,
    module2Prediabetes,
    module3Classification,
    module4Dyslipidemia,
    module5Hypertension,
    module8Insulin,
    module9DrugProfiles = [],
    module10Obesity,
    module11Vaccines,
    comprehensive16SectionReport,
    disclaimer
  } = result;

  return (
    <div>
      {/* Top Banner Header */}
      <div className="card" style={{ background: '#0f766e', color: '#ffffff', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              AACE 2026 Consensus Clinical Decision Support System
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: '700', marginTop: '0.3rem' }}>
              {selectedPathwayName}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.85rem' }}>
              Patient: <strong>{patientName}</strong> (MRN: {mrn}) | Evidence-Based Rule Engine
            </p>
          </div>
          <div>
            <button
              className="btn btn-primary"
              style={{ background: '#ffffff', color: '#0f766e', fontWeight: '700' }}
              onClick={() => navigate('/review', { state: { result, formData } })}
            >
              Proceed to Clinician Authorization Review &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Clinical Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          className={`btn ${activeTab === 'primary' ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
          onClick={() => setActiveTab('primary')}
        >
          ⚡ Primary Recommendation
        </button>
        <button
          className={`btn ${activeTab === 'report16' ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
          onClick={() => setActiveTab('report16')}
        >
          📑 16-Section CDS Report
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
      {/* TAB 1: PRIMARY CDSS RECOMMENDATION & COMORBIDITY HIERARCHY */}
      {/* ========================================================================= */}
      {activeTab === 'primary' && (
        <>
          {/* Patient KPI Metrics Summary */}
          <div className="card">
            <h3 className="card-title">
              <span>PATIENT CLINICAL METRICS SUMMARY</span>
              <span className="badge badge-teal">AACE Intake Profile</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>CURRENT A1C</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--primary)' }}>{currentA1c}%</div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>INDIVIDUALIZED TARGET</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: '#0369a1' }}>&le; {targetA1c}%</div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>A1C GAP</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: a1cGap > 1.5 ? 'var(--accent-red)' : a1cGap > 0 ? 'var(--accent-amber)' : 'var(--accent-green)' }}>
                  +{a1cGap}%
                </div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>BODY MASS INDEX</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text-dark)' }}>{bmi || '--'} kg/m²</div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>eGFR (RENAL)</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: egfr < 45 ? 'var(--accent-red)' : 'var(--text-dark)' }}>
                  {egfr} <span style={{ fontSize: '0.75rem' }}>mL/min</span>
                </div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)' }}>BLOOD PRESSURE</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: (systolicBp >= 140 || diastolicBp >= 90) ? 'var(--accent-red)' : 'var(--text-dark)' }}>
                  {systolicBp && diastolicBp ? `${systolicBp}/${diastolicBp}` : 'Unassessed'}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.88rem' }}>
              <strong>Current Active Regimen:</strong> {currentMedicationsSummary}
            </div>
          </div>

          {/* Comorbidity Hierarchy Card */}
          <div className="card">
            <h3 className="card-title">
              <span>MULTI-COMORBIDITY & CLINICAL STATUS EVALUATION (FIGURE 6)</span>
              <span className="badge badge-blue">Drools Rule Engine</span>
            </h3>

            <div style={{ fontSize: '0.88rem', marginBottom: '0.85rem' }}>
              <strong>Evaluated Clinical Route:</strong>{' '}
              <span className="badge badge-teal" style={{ fontSize: '0.85rem' }}>
                {selectedPathwayName}
              </span>
              {activeComorbiditiesList.length > 1 && (
                <span className="badge badge-red" style={{ marginLeft: '0.5rem', fontSize: '0.82rem' }}>
                  ⚡ Multi-Morbid Patient ({activeComorbiditiesList.length} Coexisting Conditions)
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {Object.keys(evaluatedComorbidityStates).length > 0 ? (
                Object.entries(evaluatedComorbidityStates).map(([condition, state], i) => (
                  <div key={i} className={`checkbox-group ${state === 'PRESENT' ? 'alert-high' : state === 'UNKNOWN' || state === 'NOT_ASSESSED' ? 'alert-medium' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>{condition}:</strong>{' '}
                    <span style={{ fontWeight: '700', color: state === 'PRESENT' ? 'var(--accent-red)' : state === 'ABSENT' ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
                      {state}
                    </span>
                  </div>
                ))
              ) : (
                <>
                  <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Heart Failure')) ? 'alert-high' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>1. Heart Failure:</strong> {activeComorbiditiesList.some(c => c.includes('Heart Failure')) ? 'PRESENT (Priority 1: SGLT2i)' : 'Absent'}
                  </div>
                  <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Kidney') || c.includes('CKD')) ? 'alert-medium' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>2. CKD:</strong> {activeComorbiditiesList.some(c => c.includes('Kidney') || c.includes('CKD')) ? 'PRESENT (Priority 2: SGLT2i / GLP-1)' : 'Absent'}
                  </div>
                  <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('ASCVD')) ? 'alert-medium' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>3. ASCVD / High Risk:</strong> {activeComorbiditiesList.some(c => c.includes('ASCVD')) ? 'PRESENT (Priority 3: GLP-1 RA)' : 'Absent'}
                  </div>
                  <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('Stroke')) ? 'alert-medium' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>4. Stroke / TIA:</strong> {activeComorbiditiesList.some(c => c.includes('Stroke')) ? 'PRESENT (Priority 4: GLP-1 / Pio)' : 'Absent'}
                  </div>
                  <div className={`checkbox-group ${activeComorbiditiesList.some(c => c.includes('MASLD')) ? 'alert-medium' : ''}`} style={{ margin: 0, padding: '0.6rem' }}>
                    <strong>5. MASLD / MASH:</strong> {activeComorbiditiesList.some(c => c.includes('MASLD')) ? 'PRESENT (Priority 5: Incretin)' : 'Absent'}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Overlapping Treatment Benefits Panel */}
          {overlappingBenefits && overlappingBenefits.length > 0 && (
            <div className="card" style={{ borderLeft: '5px solid #0f766e', background: '#f0fdfa' }}>
              <h3 className="card-title" style={{ color: '#0f766e' }}>
                <span>OVERLAPPING TREATMENT SYNERGIES & MULTI-ORGAN BENEFITS</span>
                <span className="badge badge-teal">Consolidated Action</span>
              </h3>
              <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.88rem', lineHeight: '1.6', color: '#134e4a' }}>
                {overlappingBenefits.map((benefit, i) => (
                  <li key={i} style={{ marginBottom: '0.4rem' }}>
                    <strong>{benefit}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Unresolved Clinical Conflicts Panel (Clinician Review Required) */}
          {clinicalConflicts && clinicalConflicts.length > 0 && (
            <div className="card" style={{ borderLeft: '5px solid var(--accent-amber)', background: '#fffbeb' }}>
              <h3 className="card-title" style={{ color: '#b45309' }}>
                <span>⚠️ UNRESOLVED CLINICAL CONFLICTS (CLINICIAN REVIEW REQUIRED)</span>
                <span className="badge badge-amber" style={{ background: '#fef3c7', color: '#b45309' }}>Action Required</span>
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#92400e', marginBottom: '0.6rem' }}>
                The Drools engine identified competing clinical considerations across coexisting conditions. Per clinical decision support requirements, these considerations are presented for explicit clinician review rather than resolved autonomously:
              </p>
              {clinicalConflicts.map((conflict, i) => (
                <div key={i} className="alert-box alert-medium" style={{ margin: '0.4rem 0', fontSize: '0.86rem' }}>
                  {conflict}
                </div>
              ))}
            </div>
          )}

          {/* Missing Clinical Information Audit */}
          {missingDataAudits && missingDataAudits.length > 0 && (
            <div className="card" style={{ borderLeft: '5px solid #64748b', background: '#f8fafc' }}>
              <h3 className="card-title" style={{ color: '#475569' }}>
                <span>🔍 MISSING CLINICAL INFORMATION & UNASSESSED CONDITIONS AUDIT</span>
                <span className="badge badge-blue">Audit Check</span>
              </h3>
              <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.85rem', lineHeight: '1.5', color: '#334155' }}>
                {missingDataAudits.map((item, i) => (
                  <li key={i} style={{ marginBottom: '0.35rem' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Therapy Options Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div className="card" style={{ borderTop: '4px solid var(--primary)', margin: 0 }}>
              <h3 className="card-title" style={{ color: 'var(--primary)', fontSize: '1rem' }}>
                <span>PRIMARY THERAPY OPTIONS</span>
                <span className="badge badge-teal">Preferred Evidence</span>
              </h3>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-dark)' }}>
                {primaryOptionsList.map((opt, i) => (
                  <li key={i} style={{ marginBottom: '0.45rem' }}>
                    <strong>{opt}</strong>
                  </li>
                ))}
              </ul>
              {earlyCombinationRecommended && (
                <div className="alert-box alert-medium" style={{ marginTop: '0.75rem', fontSize: '0.82rem' }}>
                  <strong>EARLY COMBINATION MANDATED:</strong> Baseline A1C is &ge;7.5% or A1C gap &gt;1.5%. AACE guidelines recommend starting 2 or more combination therapies at outset.
                </div>
              )}
            </div>

            <div className="card" style={{ borderTop: '4px solid var(--secondary)', margin: 0 }}>
              <h3 className="card-title" style={{ color: 'var(--secondary)', fontSize: '1rem' }}>
                <span>ALTERNATIVE OPTIONS & INTENSIFICATION</span>
                <span className="badge badge-blue">Secondary / Step-Up</span>
              </h3>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: '1.5', color: 'var(--text-dark)' }}>
                {alternativeOptionsList.map((opt, i) => (
                  <li key={i} style={{ marginBottom: '0.45rem' }}>
                    {opt}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Safety Alerts Panel */}
          <div className="card">
            <h3 className="card-title">
              <span>MEDICATION SAFETY SCREEN & GUARDRAILS</span>
              <span className={`badge ${safetyAlerts.length > 0 ? 'badge-red' : 'badge-teal'}`}>
                {safetyAlerts.length} Safety Alerts
              </span>
            </h3>

            {safetyAlerts.length === 0 ? (
              <div className="alert-box alert-info">
                <strong>Safety Engine Clearance:</strong> Zero critical contraindications, renal safety breaches, or incretin combination duplications detected.
              </div>
            ) : (
              safetyAlerts.map((alert, idx) => (
                <div key={idx} className={`alert-box ${alert.severity === 'HIGH' ? 'alert-high' : 'alert-medium'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <strong>[{alert.severity}] Category: {alert.category}</strong>
                    <span className="badge badge-red">{alert.severity}</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', marginBottom: '0.3rem' }}>{alert.message}</div>
                  <div style={{ fontSize: '0.82rem', fontStyle: 'italic', fontWeight: '600' }}>
                    Required Action: {alert.clinicianAction}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Structured Clinical Rationale */}
          {explanationBreakdown && (
            <div className="card">
              <h3 className="card-title">
                <span>EXPLANATION ENGINE - TRANSPARENT RATIONALE</span>
                <span className="badge badge-teal">Auditable Evidence</span>
              </h3>
              <div className="explain-card">
                <div className="explain-title">Patient Clinical Metrics & Context</div>
                <div className="explain-body">{explanationBreakdown.patientFactor}</div>
              </div>
              <div className="explain-card">
                <div className="explain-title">Individualized Glycemic Target & Gap Calculation</div>
                <div className="explain-body">
                  {explanationBreakdown.individualizedTargetRationale}
                  <br />
                  <strong>Gap Analysis:</strong> {explanationBreakdown.a1cGapCalculation}
                </div>
              </div>
              <div className="explain-card">
                <div className="explain-title">Comorbidity Hierarchy Selection</div>
                <div className="explain-body">{explanationBreakdown.dominantConditionRationale}</div>
              </div>
              <div className="explain-card">
                <div className="explain-title">Recommended Pathway Step-by-Step Rationale</div>
                <div className="explain-body" style={{ whiteSpace: 'pre-line' }}>{explanationBreakdown.recommendedPathwayRationale}</div>
              </div>
              {executedRuleIds && executedRuleIds.length > 0 && (
                <div className="explain-card" style={{ background: '#f8fafc', border: '1px solid #cbd5e1' }}>
                  <div className="explain-title" style={{ color: '#0f766e' }}>Drools Rule Engine Execution Trace</div>
                  <div className="explain-body" style={{ fontSize: '0.8rem', fontFamily: 'monospace', color: '#334155' }}>
                    <strong>Active Rules Fired:</strong> {executedRuleIds.join(', ')}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COMPREHENSIVE 16-SECTION CLINICAL CDS REPORT */}
      {/* ========================================================================= */}
      {activeTab === 'report16' && comprehensive16SectionReport && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '1.3rem', margin: 0 }}>
                16-Section Explainable Clinical Decision Support Report
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                Structured audit summary formatted in accordance with clinical decision support standards
              </p>
            </div>
            <button
              className="btn btn-outline"
              style={{ fontSize: '0.85rem' }}
              onClick={() => window.print()}
            >
              🖨️ Print / Export Report
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="explain-card">
              <div className="explain-title">Section 1: Patient Overview & Identifiers</div>
              <div className="explain-body">{comprehensive16SectionReport.sec1PatientOverview}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 2: Key Clinical Measurements & Lab History</div>
              <div className="explain-body">{comprehensive16SectionReport.sec2KeyClinicalMeasurements}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 3: Diabetes Diagnosis & Classification Considerations (Figure 3)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec3DiagnosisAndClassification}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 4: Prediabetes or Glycemic Control Assessment (Figure 2)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec4PrediabetesOrGlycemicControl}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 5: ASCVD Risk Reduction - Dyslipidemia (Figure 4 & Table 2)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec5CardiovascularRiskAndLipids}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 6: ASCVD Risk Reduction - Hypertension (Figure 5)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec6HypertensionAssessment}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 7: Kidney Function & Albuminuria Staging (KDIGO Grid)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec7KidneyFunctionKdigo}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 8: Comorbidities & Complications Hierarchy (Figure 6)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec8ComorbiditiesHierarchy}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 9: Potential Pharmacological Management Pathways (Figures 6 & 7)</div>
              <div className="explain-body" style={{ whiteSpace: 'pre-line' }}>{comprehensive16SectionReport.sec9PotentialPharmacologyPathways}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 10: Insulin Considerations & Titration Workflow (Figure 8)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec10InsulinTitrationWorkflow}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 11: Obesity & Lifestyle Management (Figures 10 & 1)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec11ObesityAndLifestyle}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 12: Vaccine Recommendations for Adults with DM (Figure 11)</div>
              <div className="explain-body">{comprehensive16SectionReport.sec12VaccineRecommendations}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 13: Safety Alerts, Guardrails & Missing Information Audit</div>
              <div className="explain-body" style={{ whiteSpace: 'pre-line' }}>{comprehensive16SectionReport.sec13SafetyAlertsAndMissingData}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 14: Evidence Summary & Landmark Trial Citations</div>
              <div className="explain-body">{comprehensive16SectionReport.sec14EvidenceSummaryAndLandmarkTrials}</div>
            </div>

            <div className="explain-card">
              <div className="explain-title">Section 15: Monitoring Schedule & Shared Decision-Making</div>
              <div className="explain-body">{comprehensive16SectionReport.sec15MonitoringSchedule}</div>
            </div>

            <div className="explain-card" style={{ borderColor: 'var(--primary)', background: '#f0fdf4' }}>
              <div className="explain-title" style={{ color: 'var(--primary)' }}>Section 16: Clinician Review & Legal Notice</div>
              <div className="explain-body">
                <strong>{comprehensive16SectionReport.sec16ClinicianReviewAndApprovalNotice}</strong>
                <div style={{ marginTop: '0.75rem' }}>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => navigate('/review', { state: { result, formData } })}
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
      {/* TAB 3: CARDIOVASCULAR PREVENTION (BP & LIPIDS - FIGURES 4 & 5) */}
      {/* ========================================================================= */}
      {activeTab === 'cardio' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Dyslipidemia Module 4 */}
          {module4Dyslipidemia && (
            <div className="card">
              <h3 className="card-title">
                <span>ASCVD RISK REDUCTION: DYSLIPIDEMIA (FIGURE 4 & TABLE 2)</span>
                <span className="badge badge-teal">{module4Dyslipidemia.riskCategory}</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>LDL-C TARGET</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>{module4Dyslipidemia.ldlGoal}</div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>RECOMMENDED STATIN INTENSITY</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0369a1' }}>{module4Dyslipidemia.primaryStatinRecommendation}</div>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong>Non-Statin Intensification Steps:</strong>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  {module4Dyslipidemia.nonStatinAddOns.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '0.3rem' }}>{item}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong>Triglyceride Evaluation: {module4Dyslipidemia.triglycerideAssessment}</strong>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  {module4Dyslipidemia.triglycerideActions.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '0.3rem' }}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Hypertension Module 5 */}
          {module5Hypertension && (
            <div className="card">
              <h3 className="card-title">
                <span>ASCVD RISK REDUCTION: HYPERTENSION (FIGURE 5)</span>
                <span className="badge badge-blue">{module5Hypertension.bpClassification}</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>BLOOD PRESSURE TARGET</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--primary)' }}>{module5Hypertension.targetBp}</div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>FIRST-LINE DIRECTIVE</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0369a1' }}>{module5Hypertension.initialTherapyRecommendation}</div>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong>Stepwise Add-on Titration Sequence:</strong>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', marginTop: '0.35rem' }}>
                  {module5Hypertension.addOnTherapySteps.map((step, idx) => (
                    <li key={idx} style={{ marginBottom: '0.3rem' }}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="alert-box alert-high" style={{ fontSize: '0.85rem' }}>
                <strong>Hypertension Safety Guardrails:</strong>
                <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                  {module5Hypertension.cautionsAndContraindications.map((caution, idx) => (
                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{caution}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: INSULIN INITIATION & TITRATION (FIGURE 8) */}
      {/* ========================================================================= */}
      {activeTab === 'insulin' && module8Insulin && (
        <div className="card">
          <h3 className="card-title">
            <span>INITIATING AND TITRATING INSULIN (FIGURE 8)</span>
            <span className={`badge ${module8Insulin.insulinIndicated ? 'badge-red' : 'badge-teal'}`}>
              {module8Insulin.insulinIndicated ? 'Insulin Indicated' : 'Non-Insulin Indicated'}
            </span>
          </h3>

          <div className="alert-box alert-info" style={{ marginBottom: '1rem' }}>
            <strong>Trigger Status:</strong> {module8Insulin.clinicalTrigger}
          </div>

          {module8Insulin.insulinIndicated && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>CALCULATED STARTING BASAL DOSE</div>
                <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--primary)' }}>
                  {module8Insulin.calculatedStartingDoseUnits} Units/day
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{module8Insulin.startingBasalRegimen}</div>
              </div>

              <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)' }}>OVERBASALIZATION STATUS</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: module8Insulin.overbasalizationDetected ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                  {module8Insulin.overbasalizationDetected ? 'OVERBASALIZED (>0.5 U/kg)' : 'Standard Basal'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>BeAM Score &gt;50 mg/dL trigger</div>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <strong>Titration Protocol (Every 2 to 5 Days to Target FBG 80-130 mg/dL):</strong>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', marginTop: '0.35rem' }}>
              {module8Insulin.adjustableTitrationSteps.map((step, idx) => (
                <li key={idx} style={{ marginBottom: '0.3rem' }}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="alert-box alert-medium" style={{ marginBottom: '1rem' }}>
            <strong>Fasting Hypoglycemia Safety De-escalation:</strong>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', marginTop: '0.35rem' }}>
              {module8Insulin.hypoglycemiaSafetyRules.map((rule, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{rule}</li>
              ))}
            </ul>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <strong>Prandial Insulin Guidance:</strong>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-dark)', marginTop: '0.3rem' }}>
              {module8Insulin.prandialInsulinGuidance}
            </p>
          </div>

          <div>
            <strong>Co-Therapy Directives & Guardrails:</strong>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', marginTop: '0.35rem' }}>
              {module8Insulin.coTherapyDirectives.map((dir, idx) => (
                <li key={idx} style={{ marginBottom: '0.3rem' }}>{dir}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: OBESITY PHARMACOTHERAPY (FIGURE 10) */}
      {/* ========================================================================= */}
      {activeTab === 'obesity' && module10Obesity && (
        <div className="card">
          <h3 className="card-title">
            <span>PROFILES OF PHARMACOTHERAPY FOR OBESITY (FIGURE 10)</span>
            <span className="badge badge-teal">{module10Obesity.bmiClassification}</span>
          </h3>

          <div className="alert-box alert-info" style={{ marginBottom: '1.25rem' }}>
            <strong>Weight Loss Goal:</strong> {module10Obesity.weightLossTarget}
            <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>{module10Obesity.lifestyleFoundationSummary}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
            {module10Obesity.rankedMedications.map((med, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.85rem', background: idx === 0 ? '#f0fdfa' : '#ffffff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--primary)' }}>{med.drugName}</strong>
                  <span className={`badge ${med.tierRanking.includes('TIER_1') ? 'badge-teal' : 'badge-blue'}`}>
                    {med.expectedWeightLossPercent}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Class: <strong>{med.drugClass}</strong> | Dose Schedule: <strong>{med.startingAndMaxDose}</strong>
                </div>
                <div style={{ fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                  <strong>Cardiometabolic Benefits:</strong> {med.cardiometabolicBenefits}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--accent-red)' }}>
                  <strong>Safety Warnings / Contraindications:</strong> {med.contraindicationsSummary}
                </div>
              </div>
            ))}
          </div>

          <div className="alert-box alert-high" style={{ fontSize: '0.85rem' }}>
            <strong>Mandatory Safety Screen:</strong>
            <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
              {module10Obesity.mandatorySafetyContraindications.map((contra, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{contra}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: VACCINE RECOMMENDATIONS (FIGURE 11) */}
      {/* ========================================================================= */}
      {activeTab === 'vaccines' && module11Vaccines && (
        <div className="card">
          <h3 className="card-title">
            <span>VACCINE RECOMMENDATIONS FOR ADULTS WITH DIABETES (FIGURE 11)</span>
            <span className="badge badge-blue">{module11Vaccines.vaccinesDueCount} Vaccines Due / Indicated</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {module11Vaccines.vaccineSchedule.map((vac, idx) => (
              <div key={idx} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '0.98rem', color: 'var(--primary)' }}>{vac.vaccineName}</strong>
                  <span className={`badge ${vac.status.includes('STRONGLY') ? 'badge-red' : 'badge-teal'}`}>
                    {vac.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                  <strong>Recommendation:</strong> {vac.recommendationText}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {vac.rationaleAndSchedule}
                </div>
              </div>
            ))}
          </div>

          <div className="alert-box alert-info" style={{ fontSize: '0.85rem' }}>
            <strong>Standards for Adult Immunization Practice:</strong>
            <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
              {module11Vaccines.clinicalPracticeStandards.map((std, idx) => (
                <li key={idx} style={{ marginBottom: '0.2rem' }}>{std}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: AACE PHARMACOTHERAPY PROFILES KNOWLEDGE BASE (FIGURE 9) */}
      {/* ========================================================================= */}
      {activeTab === 'kb' && (
        <div className="card">
          <h3 className="card-title">
            <span>PROFILES OF PHARMACOTHERAPY FOR TYPE 2 DIABETES (FIGURE 9)</span>
            <span className="badge badge-teal">10 Drug Classes</span>
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '0.65rem' }}>Class</th>
                  <th style={{ padding: '0.65rem' }}>A1C Efficacy</th>
                  <th style={{ padding: '0.65rem' }}>MACE</th>
                  <th style={{ padding: '0.65rem' }}>CHF</th>
                  <th style={{ padding: '0.65rem' }}>CKD</th>
                  <th style={{ padding: '0.65rem' }}>Renal Cutoff</th>
                  <th style={{ padding: '0.65rem' }}>Weight</th>
                  <th style={{ padding: '0.65rem' }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {module9DrugProfiles.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', background: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                    <td style={{ padding: '0.65rem', fontWeight: '700' }}>{p.className}</td>
                    <td style={{ padding: '0.65rem' }}>{p.glycemicEfficacy}</td>
                    <td style={{ padding: '0.65rem', color: p.maceEffect.includes('BENEFIT') ? '#0f766e' : 'inherit', fontWeight: p.maceEffect.includes('BENEFIT') ? '700' : 'normal' }}>
                      {p.maceEffect}
                    </td>
                    <td style={{ padding: '0.65rem', color: p.chfEffect.includes('CONTRAINDICATED') ? '#dc2626' : p.chfEffect.includes('BENEFIT') ? '#0f766e' : 'inherit' }}>
                      {p.chfEffect}
                    </td>
                    <td style={{ padding: '0.65rem', color: p.ckdEffect.includes('BENEFIT') ? '#0f766e' : 'inherit' }}>
                      {p.ckdEffect}
                    </td>
                    <td style={{ padding: '0.65rem' }}>{p.renalConsiderations}</td>
                    <td style={{ padding: '0.65rem' }}>{p.weightEffect}</td>
                    <td style={{ padding: '0.65rem', fontWeight: '700' }}>{p.costCategory}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Clinician Review & Authorization Footer Banner */}
      <div className="disclaimer-banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534', marginTop: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: '0.98rem' }}>{disclaimer}</strong>
          <div style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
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
