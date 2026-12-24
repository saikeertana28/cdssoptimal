import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { IconLayers, IconPlus, IconSearch, IconX } from '../components/Icons';
import '../components/PageShell.css';

const MODULES = [
  { id: 'mod1', short: 'Fig. 1', label: 'Principles', name: 'Principles of Management', figure: 'Algorithm Fig. 1' },
  { id: 'mod2', short: 'Fig. 2', label: 'Prediabetes', name: 'Prediabetes Assessment', figure: 'Algorithm Fig. 2' },
  { id: 'mod3', short: 'Fig. 3', label: 'Diagnosis', name: 'Diagnosis & Classification', figure: 'Algorithm Fig. 3' },
  { id: 'mod4', short: 'Fig. 4', label: 'Lipids', name: 'Dyslipidemia Management', figure: 'Algorithm Fig. 4 & Table 2' },
  { id: 'mod5', short: 'Fig. 5', label: 'BP', name: 'Hypertension Management', figure: 'Algorithm Fig. 5' },
  { id: 'mod6', short: 'Fig. 6', label: 'Comorbidity', name: 'Comorbidity-Centric Control', figure: 'Algorithm Fig. 6 (Hierarchy)' },
  { id: 'mod7', short: 'Fig. 7', label: 'Glucose', name: 'Glucose-Centric Control', figure: 'Algorithm Fig. 7' },
  { id: 'mod8', short: 'Fig. 8', label: 'Insulin', name: 'Insulin Titration & BeAM', figure: 'Algorithm Fig. 8' },
  { id: 'mod9', short: 'Fig. 9', label: 'Drug Classes', name: 'Drug Class Profiles', figure: 'Algorithm Fig. 9' },
  { id: 'mod10', short: 'Fig. 10', label: 'Obesity', name: 'Obesity Pharmacotherapy', figure: 'Algorithm Fig. 10' },
  { id: 'mod11', short: 'Fig. 11', label: 'Vaccines', name: 'Adult Vaccine Schedule', figure: 'Algorithm Fig. 11' }
];

const COMORBIDITY_FLOW = [
  {
    key: 'HEART_FAILURE',
    priority: 'Priority 1',
    tone: 'bad',
    title: 'Heart Failure (HFrEF / HFpEF)',
    trigger: 'Documented HF (NYHA I–IV) or reduced/preserved ejection fraction.',
    primary: 'SGLT2i (Dapagliflozin 10 mg or Empagliflozin 10 mg)',
    bullets: [
      '25–35% lower HF hospitalization & CV death (DAPA-HF, EMPEROR, DELIVER).',
      'Obesity-related HFpEF: add Semaglutide (STEP-HFpEF) or Tirzepatide (SUMMIT).',
      'Contraindicated: Pioglitazone (TZD) and Saxagliptin.'
    ],
    evidence: {
      title: 'Heart Failure Evidence & Footnotes',
      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518 · Fig. 6 & Footnotes 1–4',
      body: 'SGLT2 inhibitors provide rapid hemodynamic and renal decongestion, reducing hospitalizations across HFrEF, HFmrEF, and HFpEF. Finerenone may be considered if eGFR ≥25 mL/min and K+ ≤5.0 mEq/L. Pioglitazone causes sodium reabsorption and is strictly contraindicated in symptomatic HF.'
    }
  },
  {
    key: 'CKD',
    priority: 'Priority 2',
    tone: 'warn',
    title: 'Chronic Kidney Disease (eGFR <60 or UACR ≥30)',
    trigger: 'Persistent eGFR <60 mL/min/1.73m² and/or UACR ≥30 mg/g.',
    primary: 'SGLT2i + GLP-1 RA (Dual cardiorenal protection)',
    bullets: [
      'SGLT2i slows eGFR decline (CREDENCE, DAPA-CKD, EMPA-KIDNEY).',
      'GLP-1 RA: Semaglutide / Dulaglutide (FLOW: 24% RRR).',
      'Finerenone if UACR ≥30, eGFR ≥25, and normal K+.'
    ],
    evidence: {
      title: 'CKD Evidence & Footnotes',
      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518 · Fig. 6 & Footnotes 5–8',
      body: 'Initiate SGLT2i down to eGFR ≥20 mL/min/1.73m² and continue until dialysis. GLP-1 RA preserves glomerular filtration and reduces albuminuria. Metformin max 1000 mg/d if eGFR 30–44; stop if eGFR <30.'
    }
  },
  {
    key: 'ASCVD',
    priority: 'Priority 3',
    tone: 'info',
    title: 'Established ASCVD or High CV Risk',
    trigger: 'Prior MI, CAD, CABG, carotid stenosis, PAD, or major CV risk factors.',
    primary: 'GLP-1 RA with CV benefit (Semaglutide / Dulaglutide) or SGLT2i',
    bullets: [
      'Lowers 3-point MACE (LEADER, SUSTAIN-6, REWIND, SELECT).',
      'Combine GLP-1 RA + SGLT2i if A1C remains above target.'
    ],
    evidence: {
      title: 'ASCVD Evidence & Footnotes',
      source: 'Samson SL et al., Endocrine Practice 2026;32:473–518 · Fig. 6 & Footnotes 9–11',
      body: 'GLP-1 receptor agonists reduce atherosclerotic progression and fatal vascular events. Dual GIP/GLP-1 RA (Tirzepatide) and SGLT2 inhibitors provide complementary cardioprotection.'
    }
  },
  {
    key: 'STROKE_TIA',
    priority: 'Priority 4',
    tone: 'teal',
    title: 'Prior Ischemic Stroke / TIA',
    trigger: 'History of cerebral infarction or documented TIA.',
    primary: 'GLP-1 RA (Semaglutide / Dulaglutide) or Pioglitazone',
    bullets: [
      'GLP-1 RAs cut ischemic stroke ~14–16% in CVOT meta-analyses.',
      'Pioglitazone reduces secondary stroke/MI (IRIS trial) — avoid in HF.'
    ]
  },
  {
    key: 'MASLD_MASH',
    priority: 'Priority 5',
    tone: 'good',
    title: 'MASLD / MASH (Steatotic Liver Disease)',
    trigger: 'Hepatic steatosis, elevated LFTs, FIB-4 >1.3, or biopsy-proven MASH.',
    primary: 'Tirzepatide, Semaglutide 2.4 mg, or Pioglitazone',
    bullets: [
      'Tirzepatide achieved up to 74% MASH resolution (SYNERGY-NASH).',
      'Semaglutide improves steatohepatitis & drives substantial weight loss.',
      'Pioglitazone has biopsy-proven NASH/fibrosis efficacy.'
    ]
  }
];

const SIMPLE_MODULE_ROWS = {
  mod1: [
    ['Lifestyle', 'Plant-forward diet, 150+ min/wk aerobic, 2–3× resistance, 7–9 h sleep'],
    ['Weight loss', '5–15% improves glycemia, BP, lipids & remission odds'],
    ['CGM & DSMES', 'Recommended on insulin (TIR >70%, TBR <4%)'],
    ['Reassess', 'Review every 3 months — avoid therapeutic inertia']
  ],
  mod2: [
    ['Criteria', 'A1C 5.7–6.4%, IFG 100–125, or IGT 140–199 mg/dL'],
    ['Pharmacotherapy', 'Metformin (age <60, BMI ≥35, prior GDM), Semaglutide, Tirzepatide, Pioglitazone'],
    ['Metabolic surgery', 'Consider for BMI ≥40, or ≥35 with comorbidities']
  ],
  mod4: [
    ['Statin foundation', 'High-intensity (Atorva 40–80 / Rosuva 20–40) for age 40–75 or high risk'],
    ['LDL-C targets', '<70 mg/dL (High risk) · <55 mg/dL (Extreme risk / ASCVD)'],
    ['Non-statin add-ons', 'Ezetimibe → PCSK9i if above goal on max statin'],
    ['TG 150–499', 'Icosapent ethyl 4 g/d on statin with ASCVD (REDUCE-IT)'],
    ['TG ≥500', 'Fenofibrate / IPE to prevent pancreatitis']
  ],
  mod5: [
    ['BP goals', '<130/80 standard · <120/70 intensive (CKD/ASCVD/albuminuria)'],
    ['First-line', 'ACEi or ARB mandatory if UACR ≥30 mg/g'],
    ['Dual start', 'Start 2-drug combo if SBP ≥150 or DBP ≥100 mmHg'],
    ['Add-on sequence', 'CCB → Thiazide-like diuretic → Spironolactone / Finerenone'],
    ['Contraindication', 'Never combine ACEi + ARB (hyperkalemia / AKI)']
  ],
  mod8: [
    ['Initiation', 'Glargine / Degludec 10 U QD or 0.1–0.2 U/kg (0.2–0.3 if A1C ≥8%)'],
    ['Titration', '+2 U q3d toward fasting BG 80–130 mg/dL'],
    ['Hypo rule', 'FBG 54–69: −10–20% · FBG <54: −20–40%'],
    ['Overbasalization', 'BeAM >50 mg/dL or basal >0.5 U/kg → add prandial or GLP-1 RA']
  ],
  mod10: [
    ['Tier 1 (>15% loss)', 'Tirzepatide (up to 20.9%), Semaglutide 2.4 mg (~15%)'],
    ['Tier 2 (6–8% loss)', 'Liraglutide 3.0 mg daily (Saxenda)'],
    ['Pregnancy', 'All anti-obesity medications strictly contraindicated'],
    ['Deprecated', 'Phentermine, Qsymia & Contrave removed in favor of incretins']
  ],
  mod11: [
    ['Influenza', 'Annual dose for all adults with diabetes'],
    ['COVID-19', 'Updated annual CDC formulation'],
    ['Pneumococcal', 'PCV20 / PCV21 once, or PCV15 + PPSV23'],
    ['Hepatitis B', '2- or 3-dose series for ages 19–59'],
    ['RSV', 'Single dose if age ≥60, or 50–59 with high risk'],
    ['Shingrix (RZV)', '2 doses, 2–6 mo apart for age ≥50'],
    ['Tdap / Td', 'Booster every 10 years']
  ]
};

const DIAGNOSIS_STEPS = [
  ['Step A', 'Confirmation', 'FPG ≥126, 2h-OGTT ≥200, A1C ≥6.5%, or random BG ≥200 with symptoms.'],
  ['Step B', 'Phenotype', 'Assess central adiposity, acanthosis nigricans, HTN, dyslipidemia, family history.'],
  ['Step C', 'Atypical red flags', 'BMI <25 (<23 Asian), rapid insulin need (<1 yr), ketosis/DKA, age <35.'],
  ['Step D', 'Antibodies & C-peptide', 'Order GAD65, IA-2, ZnT8 + C-peptide. <0.9 ng/mL (300 pmol/L) indicates deficiency.'],
  ['Step E', 'Secondary causes', 'Evaluate Type 3c, steroid-induced, ICI-induced, or MODY.']
];

export default function AlgorithmsExplorerPage() {
  const location = useLocation();
  const patientResult = location.state?.result;
  const [selectedModule, setSelectedModule] = useState('mod6');
  const [activeEvidenceModal, setActiveEvidenceModal] = useState(null);

  const dominantComorbidity = patientResult?.dominantComorbidity || null;
  const currentA1c = patientResult?.currentA1c || null;
  const activeMod = MODULES.find((m) => m.id === selectedModule);

  return (
    <div className="pg">
      {/* Hero Banner */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconLayers size={12} /> 11 Consensus Modules
          </span>
          <h1 className="pg-hero-title">AACE 2026 Algorithms</h1>
        </div>
        {patientResult ? (
          <div className="pg-hero-widget">
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#ccfbf1', letterSpacing: '0.04em' }}>
              Active Patient Path
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, marginTop: '0.15rem' }}>
              {patientResult.patientName} ({patientResult.mrn})
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.9, marginTop: '0.1rem' }}>
              Dominant: {patientResult.dominantComorbidity || 'None'} · A1C {patientResult.currentA1c}%
            </div>
          </div>
        ) : (
          <div className="pg-hero-actions">
            <Link to="/assessment" className="pg-btn-hero">
              <IconPlus size={15} /> Load Patient Case
            </Link>
          </div>
        )}
      </section>

      {/* Module Selector Pills */}
      <div className="pg-toolbar" style={{ overflowX: 'auto' }}>
        <div className="pg-filter-pills" style={{ flexWrap: 'nowrap' }}>
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`pg-pill-btn${selectedModule === m.id ? ' active' : ''}`}
              onClick={() => setSelectedModule(m.id)}
            >
              <span style={{ opacity: 0.72, fontWeight: 500 }}>{m.short}</span> {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Module Content Card */}
      <section className="pg-card pg-card-accent pg-tone-teal">
        <div className="pg-card-head">
          <div>
            <h2 className="pg-card-title">{activeMod?.name}</h2>
            <div className="pg-sub">{activeMod?.figure} · Samson SL et al., Endocrine Practice 2026;32:473–518</div>
          </div>
          <span className="pg-badge pg-tone-teal">AACE 2026</span>
        </div>

        {/* Module 6: Comorbidity Hierarchy Flowchart */}
        {selectedModule === 'mod6' && (
          <div className="pg-flow">
            <div
              style={{
                padding: '0.68rem 0.9rem',
                borderRadius: '8px',
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                fontSize: '0.84rem',
                color: '#115e59'
              }}
            >
              <strong>Hierarchy:</strong> HF &gt; CKD &gt; ASCVD &gt; Stroke / TIA &gt; MASLD / MASH — organ protection is independent of baseline A1C and metformin.
            </div>

            {COMORBIDITY_FLOW.map((branch, idx) => {
              const isActive = dominantComorbidity === branch.key;
              return (
                <React.Fragment key={branch.key}>
                  <div className={`pg-flow-node pg-tone-${branch.tone}${isActive ? ' is-active' : ''}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <span className={`pg-badge pg-tone-${branch.tone}`}>{branch.priority}</span>
                        <strong style={{ fontSize: '0.98rem', color: 'var(--text-dark)' }}>{branch.title}</strong>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {isActive && <span className="pg-badge pg-tone-teal">Active Patient</span>}
                        {branch.evidence && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '0.2rem 0.58rem', fontSize: '0.72rem' }}
                            onClick={() => setActiveEvidenceModal(branch.evidence)}
                          >
                            <IconSearch size={12} /> Evidence
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.45rem' }}>
                      <strong style={{ color: '#334155' }}>Trigger:</strong> {branch.trigger}
                    </div>
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', padding: '0.65rem 0.85rem' }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f766e', marginBottom: '0.25rem' }}>
                        {branch.primary}
                      </div>
                      <ul style={{ paddingLeft: '1.05rem', fontSize: '0.79rem', color: '#475569', lineHeight: 1.5 }}>
                        {branch.bullets.map((b, bi) => (
                          <li key={bi}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {idx < COMORBIDITY_FLOW.length - 1 && <div className="pg-flow-connector">↓ next priority if absent</div>}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Module 7: Glucose-Centric Tiers */}
        {selectedModule === 'mod7' && (
          <div className="pg-grid-2">
            {[
              {
                badge: 'A1C < 7.5%',
                tone: 'good',
                active: currentA1c && currentA1c < 7.5,
                title: 'Monotherapy Tier',
                rows: [
                  ['Preferred', 'Metformin, GLP-1 RA, SGLT2i, or Tirzepatide'],
                  ['Alternative', 'DPP-4i or TZD'],
                  ['Follow-up', 'Advance to dual therapy in 3 mo if above goal']
                ]
              },
              {
                badge: 'A1C 7.5% – 9.0%',
                tone: 'warn',
                active: currentA1c && currentA1c >= 7.5 && currentA1c <= 9.0,
                title: 'Early Combination (VERIFY)',
                rows: [
                  ['Regimen', 'Metformin + GLP-1 RA / Tirzepatide / SGLT2i'],
                  ['Rationale', 'Greater glycemic durability than stepwise care'],
                  ['Follow-up', 'Reassess every 3 months']
                ]
              },
              {
                badge: 'A1C > 9.0%',
                tone: 'bad',
                active: currentA1c && currentA1c > 9.0 && currentA1c < 10.0,
                title: 'Multi-Drug Regimen',
                rows: [
                  ['Regimen', 'Initial dual or triple non-insulin combo'],
                  ['Example', 'Metformin + SGLT2i + GLP-1 RA / Tirzepatide']
                ]
              },
              {
                badge: 'A1C ≥10% / BG ≥300',
                tone: 'bad',
                active: currentA1c && currentA1c >= 10.0,
                title: 'Severe Hyperglycemia',
                rows: [
                  ['Start', 'Basal insulin (10 U or 0.1–0.2 U/kg/d)'],
                  ['Pair with', 'GLP-1 RA or Metformin to resolve glucotoxicity']
                ]
              }
            ].map((tier) => (
              <div key={tier.title} className={`pg-flow-node pg-tone-${tier.tone}${tier.active ? ' is-active' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <span className={`pg-badge pg-tone-${tier.tone}`}>{tier.badge}</span>
                  {tier.active && <span className="pg-badge pg-tone-teal">Active Patient</span>}
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', marginBottom: '0.55rem' }}>{tier.title}</h3>
                <ul className="pg-kv-list">
                  {tier.rows.map(([k, v]) => (
                    <li key={k} className="pg-kv-row">
                      <span className="pg-kv-k">{k}</span>
                      <span className="pg-kv-v">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Module 3: Diagnosis & Classification */}
        {selectedModule === 'mod3' && (
          <div className="pg-flow">
            {DIAGNOSIS_STEPS.map(([stepLbl, title, desc], i) => (
              <div key={stepLbl} className={`pg-flow-node pg-tone-${i === 2 ? 'bad' : i === 3 ? 'teal' : 'info'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.25rem' }}>
                  <span className={`pg-badge pg-tone-${i === 2 ? 'bad' : i === 3 ? 'teal' : 'info'}`}>{stepLbl}</span>
                  <strong style={{ color: 'var(--text-dark)' }}>{title}</strong>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155' }}>{desc}</div>
              </div>
            ))}
          </div>
        )}

        {/* Module 9 link */}
        {selectedModule === 'mod9' && (
          <div className="pg-empty" style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <strong style={{ color: 'var(--text-dark)' }}>10-Class Comparative Matrix</strong>
              <div style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                Compare efficacy, MACE, HF, CKD, weight, hypoglycemia, and safety rules in Drug Profiles.
              </div>
            </div>
            <Link to="/medications" className="btn btn-primary">
              Open Drug Profiles →
            </Link>
          </div>
        )}

        {/* Structured key-value views for Modules 1, 2, 4, 5, 8, 10, 11 */}
        {SIMPLE_MODULE_ROWS[selectedModule] && (
          <ul className="pg-kv-list">
            {SIMPLE_MODULE_ROWS[selectedModule].map(([k, v]) => (
              <li key={k} className="pg-kv-row" style={{ padding: '0.62rem 0.85rem', fontSize: '0.85rem' }}>
                <span className="pg-kv-k">{k}</span>
                <span className="pg-kv-v">{v}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Evidence Modal */}
      {activeEvidenceModal && (
        <div className="pg-modal-backdrop" onClick={() => setActiveEvidenceModal(null)}>
          <div className="pg-modal" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="pg-card-head">
              <div>
                <h3 className="pg-card-title">{activeEvidenceModal.title}</h3>
                <div className="pg-sub">{activeEvidenceModal.source}</div>
              </div>
              <button type="button" className="btn btn-outline" style={{ padding: '0.28rem 0.5rem' }} onClick={() => setActiveEvidenceModal(null)}>
                <IconX size={15} />
              </button>
            </div>
            <div style={{ fontSize: '0.88rem', lineHeight: 1.6, color: '#334155', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '0.95rem 1.05rem', borderRadius: '8px' }}>
              {activeEvidenceModal.body}
            </div>
            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
              <button type="button" className="btn btn-primary" onClick={() => setActiveEvidenceModal(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
