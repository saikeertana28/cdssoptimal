import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { IconSearch, IconX } from '../components/Icons';

export default function AlgorithmsExplorerPage() {
  const location = useLocation();
  const patientResult = location.state?.result;
  const [selectedModule, setSelectedModule] = useState('mod6');
  const [activeEvidenceModal, setActiveEvidenceModal] = useState(null);

  const dominantComorbidity = patientResult?.dominantComorbidity || null;
  const currentA1c = patientResult?.currentA1c || null;

  const modulesList = [
    { id: 'mod1', name: 'Module 1: Principles of Management', figure: 'Algorithm Fig. 1' },
    { id: 'mod2', name: 'Module 2: Prediabetes Assessment', figure: 'Algorithm Fig. 2' },
    { id: 'mod3', name: 'Module 3: Diagnosis & Classification', figure: 'Algorithm Fig. 3' },
    { id: 'mod4', name: 'Module 4: Dyslipidemia Management', figure: 'Algorithm Fig. 4 & Table 2' },
    { id: 'mod5', name: 'Module 5: Hypertension Management', figure: 'Algorithm Fig. 5' },
    { id: 'mod6', name: 'Module 6: Comorbidity-Centric Control', figure: 'Algorithm Fig. 6 (Priority Hierarchy)' },
    { id: 'mod7', name: 'Module 7: Glucose-Centric Control', figure: 'Algorithm Fig. 7' },
    { id: 'mod8', name: 'Module 8: Insulin Titration & BeAM', figure: 'Algorithm Fig. 8' },
    { id: 'mod9', name: 'Module 9: Drug Class Profiles (10 Classes)', figure: 'Algorithm Fig. 9' },
    { id: 'mod10', name: 'Module 10: Obesity Pharmacotherapy', figure: 'Algorithm Fig. 10' },
    { id: 'mod11', name: 'Module 11: Vaccine Schedule', figure: 'Algorithm Fig. 11' }
  ];

  return (
    <div>
      {/* Header Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #1e40af 100%)', color: '#ffffff', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Dashboard B: Interactive Clinical Algorithms
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, marginTop: '0.4rem' }}>
              AACE 2026 Consensus Decision Flowcharts
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Deterministic decision tree logic across all 11 consensus modules with active patient path highlighting
            </p>
          </div>
          {patientResult ? (
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#fef08a' }}>
                Active Patient Context
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                {patientResult.patientName} (MRN: {patientResult.mrn})
              </div>
              <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>
                Dominant: {patientResult.dominantComorbidity || 'None'} • A1C: {patientResult.currentA1c}%
              </div>
            </div>
          ) : (
            <Link to="/assessment" className="btn btn-secondary" style={{ background: '#ffffff', color: '#0f766e', fontWeight: 700, border: 'none' }}>
              + Load Patient into Algorithm
            </Link>
          )}
        </div>
      </div>

      {/* Module Selector Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
        {modulesList.map((m) => (
          <button
            key={m.id}
            className={`btn ${selectedModule === m.id ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', whiteSpace: 'nowrap' }}
            onClick={() => setSelectedModule(m.id)}
          >
            {m.name.split(':')[0]}
          </button>
        ))}
      </div>

      {/* MODULE CONTENT CONTAINER */}
      <div className="card">
        {/* Module Header Bar */}
        <div className="card-title">
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '1.25rem' }}>
              {modulesList.find((m) => m.id === selectedModule)?.name}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Source Reference: {modulesList.find((m) => m.id === selectedModule)?.figure} • Samson SL et al., Endocrine Practice 2026;32:473–518
            </p>
          </div>
          <span className="badge badge-teal">AACE 2026 Validated</span>
        </div>

        {/* ========================================================================= */}
        {/* MODULE 6: COMORBIDITIES-CENTRIC GLYCEMIC CONTROL (FIGURE 6) */}
        {/* ========================================================================= */}
        {selectedModule === 'mod6' && (
          <div>
            <div className="alert-box alert-info" style={{ marginBottom: '1.5rem' }}>
              <strong>AACE 2026 Core Mandate:</strong> Organ-protective therapies (SGLT2i, GLP-1 RA, Tirzepatide, Pioglitazone) are initiated for organ protection <strong>independent of baseline HbA1c and background metformin</strong>. If multiple conditions coexist, evaluate in order of hierarchy:
              <br />
              <strong>Heart Failure &gt; Chronic Kidney Disease &gt; ASCVD / High Risk &gt; Prior Stroke / TIA &gt; MASLD / MASH</strong>
            </div>

            {/* Interactive Flowchart Visualizer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Branch 1: Heart Failure */}
              <div
                style={{
                  border: dominantComorbidity === 'HEART_FAILURE' ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: dominantComorbidity === 'HEART_FAILURE' ? '#f0fdfa' : '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: dominantComorbidity === 'HEART_FAILURE' ? '0 0 12px rgba(15,118,110,0.2)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-red" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Priority 1</span>
                    <strong style={{ fontSize: '1.05rem', color: '#b91c1c' }}>Heart Failure (HFrEF / HFpEF / History of HF)</strong>
                  </div>
                  {dominantComorbidity === 'HEART_FAILURE' && (
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>● ACTIVE PATIENT PATHWAY</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '0.75rem' }}>
                  <strong>Trigger Criteria:</strong> Documented clinical heart failure (NYHA I–IV) or reduced/preserved ejection fraction.
                </p>
                <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Primary Recommendation: SGLT2 Inhibitor (Dapagliflozin 10mg / Empagliflozin 10mg)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    • Demonstrated 25–35% reduction in HF hospitalization and CV death (DAPA-HF, EMPEROR, DELIVER).
                    <br />
                    • If obesity-related HFpEF is present, add GLP-1 RA (Semaglutide; STEP-HFpEF) or Tirzepatide (SUMMIT).
                    <br />
                    • <strong style={{ color: '#b91c1c' }}>Contraindication:</strong> Pioglitazone (TZD) and Saxagliptin contraindicated in HF.
                  </div>
                </div>
                <button
                  className="btn btn-outline"
                  style={{ marginTop: '0.75rem', fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
                  onClick={() =>
                    setActiveEvidenceModal({
                      title: 'Heart Failure Evidence & Footnotes',
                      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518, Fig. 6 & Footnotes 1–4',
                      body: 'SGLT2 inhibitors provide rapid and sustained hemodynamic and renal decongestion, reducing hospitalizations across HFrEF, HFmrEF, and HFpEF. Finerenone may be considered for additive cardiorenal benefit if eGFR ≥25 mL/min/1.73m² and serum K+ ≤5.0 mEq/L. Pioglitazone causes sodium reabsorption in the collecting duct and is strictly contraindicated in symptomatic heart failure.'
                    })
                  }
                >
                  <IconSearch size={13} /> Evidence &amp; Footnotes
                </button>
              </div>

              {/* Branch 2: Chronic Kidney Disease */}
              <div
                style={{
                  border: dominantComorbidity === 'CKD' ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: dominantComorbidity === 'CKD' ? '#f0fdfa' : '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: dominantComorbidity === 'CKD' ? '0 0 12px rgba(15,118,110,0.2)' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-amber" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Priority 2</span>
                    <strong style={{ fontSize: '1.05rem', color: '#c2410c' }}>Chronic Kidney Disease (CKD: eGFR &lt;60 or UACR ≥30)</strong>
                  </div>
                  {dominantComorbidity === 'CKD' && (
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>● ACTIVE PATIENT PATHWAY</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '0.75rem' }}>
                  <strong>Trigger Criteria:</strong> Persistent eGFR &lt;60 mL/min/1.73m² and/or UACR ≥30 mg/g.
                </p>
                <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Primary Recommendation: Dual Cardiorenal Protection (SGLT2i + GLP-1 RA)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    • SGLT2i: Empagliflozin/Dapagliflozin/Canagliflozin (slows eGFR decline; CREDENCE, DAPA-CKD, EMPA-KIDNEY).
                    <br />
                    • GLP-1 RA: Semaglutide/Dulaglutide (proven renal endpoints; FLOW trial demonstrated 24% reduction in kidney disease progression).
                    <br />
                    • Non-steroidal MRA: Finerenone (FIDELIO-DKD) if UACR ≥30 mg/g and eGFR ≥25 with normal K+.
                  </div>
                </div>
                <button
                  className="btn btn-outline"
                  style={{ marginTop: '0.75rem', fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
                  onClick={() =>
                    setActiveEvidenceModal({
                      title: 'CKD Evidence & Footnotes',
                      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518, Fig. 6 & Footnotes 5–8',
                      body: 'In CKD, SGLT2 inhibitors provide primary renal tubuloglomerular feedback benefits, initiated down to eGFR ≥20 mL/min/1.73m² and continued until dialysis. GLP-1 RA preserves residual glomerular filtration and reduces albuminuria. Metformin must be adjusted: max 1000 mg/d if eGFR 30–44; contraindicated if eGFR <30 mL/min/1.73m².'
                    })
                  }
                >
                  <IconSearch size={13} /> Evidence &amp; Footnotes
                </button>
              </div>

              {/* Branch 3: Established ASCVD */}
              <div
                style={{
                  border: dominantComorbidity === 'ASCVD' ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: dominantComorbidity === 'ASCVD' ? '#f0fdfa' : '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: dominantComorbidity === 'ASCVD' ? '0 0 12px rgba(15,118,110,0.2)' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-blue" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Priority 3</span>
                    <strong style={{ fontSize: '1.05rem', color: '#1e40af' }}>Established ASCVD or Very High Risk</strong>
                  </div>
                  {dominantComorbidity === 'ASCVD' && (
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>● ACTIVE PATIENT PATHWAY</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '0.75rem' }}>
                  <strong>Trigger Criteria:</strong> History of MI, CAD, CABG, carotid stenosis, PAD, or multiple major risk factors.
                </p>
                <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Primary Recommendation: GLP-1 RA with proven MACE benefit (Semaglutide, Dulaglutide) OR SGLT2i
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    • Demonstrated reduction in 3-point MACE (CV death, nonfatal MI, nonfatal stroke) in LEADER, SUSTAIN-6, REWIND, SELECT.
                    <br />
                    • If A1C remains above target, combine GLP-1 RA + SGLT2i for synergistic cardioprotection.
                  </div>
                </div>
                <button
                  className="btn btn-outline"
                  style={{ marginTop: '0.75rem', fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
                  onClick={() =>
                    setActiveEvidenceModal({
                      title: 'ASCVD Evidence & Footnotes',
                      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518, Fig. 6 & Footnotes 9–11',
                      body: 'GLP-1 receptor agonists with proven CVD benefit significantly reduce atherosclerotic progression, plaque rupture, and fatal vascular events. Dual GIP/GLP-1 RA (Tirzepatide) has demonstrated non-inferiority/superiority for MACE outcomes. SGLT2 inhibitors provide complementary secondary prevention.'
                    })
                  }
                >
                  <IconSearch size={13} /> Evidence &amp; Footnotes
                </button>
              </div>

              {/* Branch 4: Stroke / TIA */}
              <div
                style={{
                  border: dominantComorbidity === 'STROKE_TIA' ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: dominantComorbidity === 'STROKE_TIA' ? '#f0fdfa' : '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: dominantComorbidity === 'STROKE_TIA' ? '0 0 12px rgba(15,118,110,0.2)' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Priority 4</span>
                    <strong style={{ fontSize: '1.05rem', color: '#0f766e' }}>Prior Ischemic Stroke / Transient Ischemic Attack (TIA)</strong>
                  </div>
                  {dominantComorbidity === 'STROKE_TIA' && (
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>● ACTIVE PATIENT PATHWAY</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '0.75rem' }}>
                  <strong>Trigger Criteria:</strong> History of cerebral infarction or documented TIA.
                </p>
                <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Primary Recommendation: GLP-1 RA (Semaglutide/Dulaglutide) OR Pioglitazone (IRIS Trial)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    • GLP-1 RAs reduce ischemic stroke incidence by ~14–16% in CVOT meta-analyses.
                    <br />
                    • Pioglitazone (15–45 mg/d) demonstrated significant reduction in secondary stroke and MI in the IRIS trial.
                    <br />
                    • Ensure patient has no history of heart failure before initiating Pioglitazone.
                  </div>
                </div>
              </div>

              {/* Branch 5: MASLD / MASH */}
              <div
                style={{
                  border: dominantComorbidity === 'MASLD_MASH' ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: dominantComorbidity === 'MASLD_MASH' ? '#f0fdfa' : '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: dominantComorbidity === 'MASLD_MASH' ? '0 0 12px rgba(15,118,110,0.2)' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-teal" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Priority 5</span>
                    <strong style={{ fontSize: '1.05rem', color: '#0f766e' }}>MASLD / MASH (Steatotic Liver Disease)</strong>
                  </div>
                  {dominantComorbidity === 'MASLD_MASH' && (
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>● ACTIVE PATIENT PATHWAY</span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '0.75rem' }}>
                  <strong>Trigger Criteria:</strong> Hepatic steatosis, elevated liver enzymes, FIB-4 &gt;1.3, or biopsy-proven steatohepatitis.
                </p>
                <div style={{ background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Primary Recommendation: Tirzepatide (SYNERGY-NASH) OR Semaglutide 2.4mg OR Pioglitazone
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    • Tirzepatide achieved MASH resolution in up to 74% of patients and improved fibrosis without worsening.
                    <br />
                    • Semaglutide provides resolution of steatohepatitis and substantial weight reduction.
                    <br />
                    • Pioglitazone has biopsy-proven efficacy in resolving NASH and fibrosis in randomized trials.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE 7: GLUCOSE-CENTRIC CONTROL (FIGURE 7) */}
        {/* ========================================================================= */}
        {selectedModule === 'mod7' && (
          <div>
            <div className="alert-box alert-info" style={{ marginBottom: '1.5rem' }}>
              <strong>Algorithm Fig. 7 Entry Tiers:</strong> For patients with NO overriding organ-protective comorbidity, pharmacotherapy is selected based on entry HbA1c level:
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              <div
                style={{
                  border: currentA1c && currentA1c < 7.5 ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: currentA1c && currentA1c < 7.5 ? '#f0fdfa' : '#ffffff',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <span className="badge badge-green" style={{ marginBottom: '0.5rem' }}>Entry A1C &lt; 7.5%</span>
                <h4 style={{ color: 'var(--primary)', margin: '0.35rem 0' }}>Monotherapy Tier</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Lifestyle therapy plus single agent:
                </p>
                <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                  <li><strong>Preferred:</strong> Metformin, GLP-1 RA, SGLT2i, or Tirzepatide.</li>
                  <li><strong>Alternative:</strong> DPP-4i, TZD.</li>
                  <li>If not at goal in 3 months, advance to dual therapy.</li>
                </ul>
              </div>

              <div
                style={{
                  border: currentA1c && currentA1c >= 7.5 && currentA1c <= 9.0 ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: currentA1c && currentA1c >= 7.5 && currentA1c <= 9.0 ? '#f0fdfa' : '#ffffff',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <span className="badge badge-amber" style={{ marginBottom: '0.5rem' }}>Entry A1C 7.5% – 9.0%</span>
                <h4 style={{ color: 'var(--primary)', margin: '0.35rem 0' }}>Early Combination Therapy</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  VERIFY trial mandate: Initial dual therapy provides greater glycemic durability:
                </p>
                <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                  <li><strong>Regimen:</strong> Metformin + GLP-1 RA / Tirzepatide / SGLT2i.</li>
                  <li>Avoid therapeutic inertia; reassess every 3 months.</li>
                </ul>
              </div>

              <div
                style={{
                  border: currentA1c && currentA1c > 9.0 && currentA1c < 10.0 ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: currentA1c && currentA1c > 9.0 && currentA1c < 10.0 ? '#f0fdfa' : '#ffffff',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <span className="badge badge-red" style={{ marginBottom: '0.5rem' }}>Entry A1C &gt; 9.0%</span>
                <h4 style={{ color: 'var(--primary)', margin: '0.35rem 0' }}>Multi-Drug Regimen</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Substantial glycemic elevation without acute catabolism:
                </p>
                <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                  <li>Initial dual or triple non-insulin combination.</li>
                  <li>Metformin + SGLT2i + GLP-1 RA or Tirzepatide.</li>
                </ul>
              </div>

              <div
                style={{
                  border: currentA1c && currentA1c >= 10.0 ? '3px solid #0f766e' : '1px solid var(--border-color)',
                  background: currentA1c && currentA1c >= 10.0 ? '#f0fdfa' : '#ffffff',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <span className="badge badge-red" style={{ marginBottom: '0.5rem' }}>A1C ≥10% or BG ≥300 mg/dL</span>
                <h4 style={{ color: '#b91c1c', margin: '0.35rem 0' }}>Severe Hyperglycemia / Insulin</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Symptomatic or acute catabolic presentation:
                </p>
                <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                  <li>Initiate Basal Insulin (10 U or 0.1–0.2 U/kg/d) + GLP-1 RA or Metformin.</li>
                  <li>Overcomes severe glucotoxicity rapidly.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE 3: DIAGNOSIS & CLASSIFICATION (FIGURE 3) */}
        {/* ========================================================================= */}
        {selectedModule === 'mod3' && (
          <div>
            <div className="alert-box alert-info" style={{ marginBottom: '1.25rem' }}>
              <strong>5-Step Diagnostic & Classification Tree (Steps A through E):</strong>
              <br />
              Corrigendum Note: LADA C-peptide threshold is <strong>300 pmol/L = 0.9 ng/mL</strong> (with concomitant BG &gt;72 mg/dL).
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: 'var(--primary)' }}>Step A: Diagnostic Confirmation</strong>
                <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                  FPG ≥126 mg/dL, 2h-OGTT ≥200 mg/dL, A1C ≥6.5%, or random BG ≥200 mg/dL with classic hyperglycemic symptoms. Repeat test to confirm in asymptomatic patients.
                </p>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: 'var(--primary)' }}>Step B: Phenotype Assessment</strong>
                <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                  Evaluate for classic insulin resistance features: central adiposity, acanthosis nigricans, hypertension, dyslipidemia, positive family history of T2D.
                </p>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#b91c1c' }}>Step C: Atypical Red Flags Screening</strong>
                <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                  Screen for lean body habitus (BMI &lt;25 or &lt;23 in Asian adults), rapid progression to insulin dependence within 1 year, spontaneous ketosis/DKA, or onset age &lt;35 years.
                </p>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#0f766e' }}>Step D: Autoantibodies & C-Peptide (LADA vs. T1D)</strong>
                <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                  If atypical flags exist, order Islet autoantibodies (GAD65, IA-2, ZnT8) and C-peptide. C-peptide &lt;0.9 ng/mL indicates absolute insulin deficiency requiring immediate insulin initiation.
                </p>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                <strong style={{ color: '#6b21a8' }}>Step E: Secondary Diabetes Causes</strong>
                <p style={{ fontSize: '0.85rem', margin: '0.35rem 0' }}>
                  Evaluate for Pancreatogenic diabetes (Type 3c; chronic pancreatitis), Glucocorticoid-induced diabetes, Immune Checkpoint Inhibitor-induced diabetes (anti-PD-1), and MODY (young onset, multi-generational autosomal dominant).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* OTHER MODULES (1, 2, 4, 5, 8, 9, 10, 11) */}
        {/* ========================================================================= */}
        {selectedModule === 'mod1' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Principles of Diabetes Management (Algorithm Fig. 1)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              1. <strong>Lifestyle Foundation:</strong> Plant-forward/Mediterranean diet, 150+ min/wk aerobic exercise, 2–3 sessions resistance training, 7–9h sleep, smoking cessation.
              <br />
              2. <strong>Weight Management:</strong> 5–15% weight loss improves glycemia, BP, lipids, and can induce T2D remission.
              <br />
              3. <strong>CGM & DSMES:</strong> Continuous Glucose Monitoring recommended for all insulin-treated patients (TIR goal &gt;70%, TBR &lt;4%). Schedule Diabetes Self-Management Education.
              <br />
              4. <strong>Overcoming Therapeutic Inertia:</strong> Re-evaluate treatment every 3 months; do not delay intensification when A1C is above target.
            </p>
          </div>
        )}

        {selectedModule === 'mod2' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Prediabetes Assessment & Prevention (Algorithm Fig. 2)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Diagnostic Criteria:</strong> A1C 5.7–6.4%, IFG 100–125 mg/dL, or IGT 140–199 mg/dL.
              <br />
              • <strong>Prevention Pharmacotherapy:</strong> Metformin (especially if age &lt;60, BMI ≥35, prior GDM), Semaglutide, Tirzepatide, or Pioglitazone.
              <br />
              • <strong>Metabolic Surgery:</strong> Indicated for BMI ≥40 or BMI ≥35 with persistent comorbidities.
            </p>
          </div>
        )}

        {selectedModule === 'mod4' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>ASCVD Risk Reduction: Dyslipidemia (Algorithm Fig. 4 & Table 2)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Statin Foundation:</strong> High-Intensity Statin (Atorvastatin 40–80mg, Rosuvastatin 20–40mg) for all T2D adults aged 40–75 with ASCVD or high risk.
              <br />
              • <strong>LDL-C Goals:</strong> &lt;70 mg/dL (High Risk); &lt;55 mg/dL (Extreme Risk / Established ASCVD).
              <br />
              • <strong>Add-on Ezetimibe / PCSK9i:</strong> If LDL-C remains above target despite maximally tolerated statin.
              <br />
              • <strong>Icosapent Ethyl (IPE 4g/day):</strong> Recommended for fasting TG 150–499 mg/dL on statin with established ASCVD (REDUCE-IT: 25% RRR in ischemic events).
              <br />
              • <strong>Severe Hypertriglyceridemia (TG ≥500 mg/dL):</strong> Fenofibrate or IPE to prevent acute pancreatitis.
            </p>
          </div>
        )}

        {selectedModule === 'mod5' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>ASCVD Risk Reduction: Hypertension (Algorithm Fig. 5)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Blood Pressure Goals:</strong> &lt;130/80 mmHg standard; &lt;120/70 mmHg intensive for high-risk patients with albuminuria (UACR ≥30), CKD, or ASCVD.
              <br />
              • <strong>First-Line Therapy:</strong> ACE inhibitor (Lisinopril) or ARB (Losartan) mandatory if albuminuria (UACR ≥30) is present.
              <br />
              • <strong>Dual Therapy Initiation:</strong> Mandatory initial 2-drug combination if baseline SBP &gt;150 or DBP &gt;100 mmHg.
              <br />
              • <strong>Sequential Add-ons:</strong> Dihydropyridine CCB (Amlodipine) &rarr; Thiazide-like diuretic (Chlorthalidone/Indapamide) &rarr; Spironolactone or Finerenone.
              <br />
              • <strong style={{ color: '#b91c1c' }}>STRICT CONTRAINDICATION:</strong> Dual ACEi + ARB co-administration is strictly blocked (increased hyperkalemia, acute kidney injury).
            </p>
          </div>
        )}

        {selectedModule === 'mod8' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Initiating and Titrating Insulin (Algorithm Fig. 8)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Initiation:</strong> Basal insulin (Glargine, Degludec) at 10 units QD or 0.1–0.2 U/kg/day (0.2–0.3 U/kg/day if A1C &ge; 8%).
              <br />
              • <strong>Titration:</strong> Fasting blood glucose target 80–130 mg/dL. Titrate by +2 units every 3 days.
              <br />
              • <strong>Hypoglycemia Reduction:</strong> Reduce basal dose by 10–20% if fasting BG 54–69 mg/dL; reduce by 20–40% if fasting BG &lt;54 mg/dL.
              <br />
              • <strong>Overbasalization (BeAM Factor):</strong> Bedtime-to-Morning glucose differential &gt;50 mg/dL or basal dose &gt;0.5 U/kg/day indicates overbasalization. Promptly add prandial insulin (10% of basal or 5 U) or GLP-1 RA rather than escalating basal dose further.
            </p>
          </div>
        )}

        {selectedModule === 'mod10' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Profiles of Pharmacotherapy for Obesity (Algorithm Fig. 10)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Tier 1 (Highest Efficacy &gt;15% weight loss):</strong> Tirzepatide (SURMOUNT-2, up to 20.9%), Semaglutide 2.4mg (STEP-2 / SELECT, up to 15%).
              <br />
              • <strong>Tier 2 (Moderate Efficacy 8–15% weight loss):</strong> Saxenda (Liraglutide 3.0mg SubQ daily).
              <br />
              • <strong style={{ color: '#b91c1c' }}>Pregnancy Contraindication:</strong> All anti-obesity medications are strictly contraindicated in pregnancy.
              <br />
              • <em>Clinical Update: Older sympathomimetic and combination agents (Phentermine, Qsymia, Contrave) have been removed in accordance with contemporary endocrinology guidelines favoring incretin therapies.</em>
            </p>
          </div>
        )}

        {selectedModule === 'mod11' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Vaccine Recommendations for Adults with DM (Algorithm Fig. 11)</h4>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6' }}>
              • <strong>Influenza:</strong> Annual influenza vaccine for all adults with diabetes.
              <br />
              • <strong>COVID-19:</strong> Updated annual CDC formulation.
              <br />
              • <strong>Pneumococcal:</strong> PCV20 or PCV21 conjugate vaccine once, or PCV15 followed by PPSV23 after 1 year.
              <br />
              • <strong>Hepatitis B:</strong> 2- or 3-dose series for all diabetic adults aged 19–59 years.
              <br />
              • <strong>RSV:</strong> Single dose for adults aged &ge;60 years, or aged 50–59 with CKD, HF, or severe obesity.
              <br />
              • <strong>Shingrix (Herpes Zoster):</strong> 2-dose recombinant zoster vaccine for all adults aged &ge;50 years.
              <br />
              • <strong>Tdap:</strong> Tetanus/diphtheria/pertussis booster every 10 years.
            </p>
          </div>
        )}

        {selectedModule === 'mod9' && (
          <div>
            <h4 style={{ color: 'var(--primary)' }}>Profiles of Pharmacotherapy for Type 2 Diabetes (Algorithm Fig. 9)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Explore the full multi-attribute comparative safety and efficacy matrix across all 10 drug classes in <strong>Dashboard C: Medication Decision Support</strong>.
            </p>
            <Link to="/medications" className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
              Open Dashboard C (Drug Profiles & Safety Engine) &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* Evidence Drawer Modal */}
      {activeEvidenceModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
          onClick={() => setActiveEvidenceModal(null)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 'var(--radius-md)',
              maxWidth: '650px',
              width: '100%',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.15rem' }}>{activeEvidenceModal.title}</h3>
              <button
                className="btn btn-secondary"
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}
                onClick={() => setActiveEvidenceModal(null)}
              >
                <IconX size={14} /> Close
              </button>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              {activeEvidenceModal.source}
            </div>
            <div style={{ fontSize: '0.88rem', lineHeight: '1.6', color: '#334155', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              {activeEvidenceModal.body}
            </div>
            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setActiveEvidenceModal(null)}>
                Acknowledged
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
