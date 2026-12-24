import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconAlert, IconPill, IconPlus, IconScale, IconSearch, IconShield, IconShieldAlert } from '../components/Icons';
import '../components/PageShell.css';

const DRUG_CLASSES = [
  {
    id: 'METFORMIN',
    name: 'Biguanides (Metformin)',
    drugs: 'Metformin IR/ER',
    efficacy: '++ (~1.0–1.5%)',
    mace: { tone: 'neutral', text: 'Neutral' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'neutral', text: 'Neutral' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'good', text: 'Slight loss' },
    masld: { tone: 'neutral', text: 'Neutral' },
    renal: 'Max 1000 mg/d if eGFR 30–44; stop if <30 mL/min.',
    gi: 'Mild–moderate (take with meals, titrate slowly).',
    other: 'Monitor Vitamin B12 periodically on long-term use.',
    cost: '$'
  },
  {
    id: 'GLP1_RA',
    name: 'GLP-1 Receptor Agonists',
    drugs: 'Semaglutide, Dulaglutide, Liraglutide',
    efficacy: '++/+++ (1.5–2.0%)',
    mace: { tone: 'good', text: 'Benefit (3P-MACE)' },
    stroke: { tone: 'good', text: 'Benefit' },
    chf: { tone: 'good', text: 'Potential (HFpEF)' },
    ckd: { tone: 'good', text: 'Benefit (FLOW)' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'good', text: 'Loss (10–15%)' },
    masld: { tone: 'good', text: 'Benefit' },
    renal: 'No renal dose adjustment for semaglutide or dulaglutide.',
    gi: 'Moderate nausea / vomiting; 4-week titration.',
    other: 'Avoid in MTC/MEN2. Do not combine with DPP-4i.',
    cost: '$$$'
  },
  {
    id: 'GIP_GLP1_RA',
    name: 'Dual GIP/GLP-1 RA',
    drugs: 'Tirzepatide (Mounjaro / Zepbound)',
    efficacy: '++/++++ (2.0–2.5%)',
    mace: { tone: 'good', text: 'Benefit (SURPASS)' },
    stroke: { tone: 'good', text: 'Benefit' },
    chf: { tone: 'good', text: 'Potential (SUMMIT)' },
    ckd: { tone: 'good', text: 'Benefit' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'good', text: 'Loss (15–21%)' },
    masld: { tone: 'good', text: 'Benefit (MASH)' },
    renal: 'No adjustment across CKD stages; maintain hydration.',
    gi: 'Moderate GI effects; gradual 4-week titration.',
    other: 'OSA benefit (SURMOUNT-OSA). Avoid in MTC/MEN2 & w/ DPP-4i.',
    cost: '$$$'
  },
  {
    id: 'SGLT2I',
    name: 'SGLT2 Inhibitors',
    drugs: 'Empagliflozin, Dapagliflozin, Canagliflozin',
    efficacy: '++ (0.7–1.0%)',
    mace: { tone: 'good', text: 'Benefit' },
    stroke: { tone: 'good', text: 'Benefit (Cana)' },
    chf: { tone: 'good', text: 'Cornerstone benefit' },
    ckd: { tone: 'good', text: 'Primary benefit' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'good', text: 'Mild loss (2–3 kg)' },
    masld: { tone: 'good', text: 'Potential benefit' },
    renal: 'Start down to eGFR ≥20 for HF/CKD; maintain until dialysis.',
    gi: 'None.',
    other: 'Genital mycotic infection, volume depletion; hold 3–4 d pre-op (eDKA).',
    cost: '$$$'
  },
  {
    id: 'TZD',
    name: 'Thiazolidinediones',
    drugs: 'Pioglitazone (Actos)',
    efficacy: '++ (1.0–1.5%)',
    mace: { tone: 'good', text: 'Benefit (PROactive)' },
    stroke: { tone: 'good', text: 'Benefit (IRIS)' },
    chf: { tone: 'bad', text: 'Contraindicated' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'warn', text: 'Gain' },
    masld: { tone: 'good', text: 'Benefit (MASH)' },
    renal: 'No dose adjustment required.',
    gi: 'None.',
    other: 'Fracture risk, edema. Avoid in NYHA II–IV heart failure.',
    cost: '$'
  },
  {
    id: 'DPP4I',
    name: 'DPP-4 Inhibitors',
    drugs: 'Linagliptin, Sitagliptin, Saxagliptin, Alogliptin',
    efficacy: '+/++ (0.5–0.8%)',
    mace: { tone: 'neutral', text: 'Neutral' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'warn', text: 'Avoid Saxagliptin' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'neutral', text: 'Neutral' },
    masld: { tone: 'neutral', text: 'Neutral' },
    renal: 'Linagliptin: no adjustment. Others require renal dosing.',
    gi: 'None.',
    other: 'Do not combine with GLP-1 RA or Tirzepatide.',
    cost: '$$'
  },
  {
    id: 'SULFONYLUREA',
    name: 'Sulfonylureas',
    drugs: 'Glimepiride, Glipizide, Gliclazide',
    efficacy: '++/+++ (rapid)',
    mace: { tone: 'neutral', text: 'Neutral' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'neutral', text: 'Neutral' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'bad', text: 'Moderate–High' },
    weight: { tone: 'warn', text: 'Gain (2–4 kg)' },
    masld: { tone: 'neutral', text: 'Neutral' },
    renal: 'Higher hypo risk in CKD; avoid Glyburide.',
    gi: 'None.',
    other: 'De-escalate in elderly or when starting insulin / GLP-1 RA.',
    cost: '$'
  },
  {
    id: 'GLN',
    name: 'Meglitinides / Glinides',
    drugs: 'Repaglinide, Nateglinide',
    efficacy: '+/++ (prandial)',
    mace: { tone: 'neutral', text: 'Neutral' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'neutral', text: 'Neutral' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'warn', text: 'Low–Moderate' },
    weight: { tone: 'warn', text: 'Gain' },
    masld: { tone: 'neutral', text: 'Neutral' },
    renal: 'Repaglinide usable in CKD with cautious titration.',
    gi: 'None.',
    other: 'Dose with each meal; skip if meal skipped.',
    cost: '$$'
  },
  {
    id: 'AGI',
    name: 'Alpha-Glucosidase Inhibitors',
    drugs: 'Acarbose, Miglitol',
    efficacy: '+/++ (0.5–0.8%)',
    mace: { tone: 'neutral', text: 'Neutral' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'neutral', text: 'Neutral' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'good', text: 'None' },
    weight: { tone: 'neutral', text: 'Neutral' },
    masld: { tone: 'neutral', text: 'Neutral' },
    renal: 'Avoid if eGFR <25 mL/min or Cr >2.0 mg/dL.',
    gi: 'Moderate flatulence / diarrhea.',
    other: 'Treat hypo (with SU/insulin) using pure glucose (dextrose).',
    cost: '$$'
  },
  {
    id: 'INSULIN',
    name: 'Insulins (Basal / Prandial)',
    drugs: 'Glargine, Degludec, Aspart, Lispro',
    efficacy: '++++ (unlimited)',
    mace: { tone: 'neutral', text: 'Neutral (ORIGIN)' },
    stroke: { tone: 'neutral', text: 'Neutral' },
    chf: { tone: 'neutral', text: 'Neutral' },
    ckd: { tone: 'neutral', text: 'Neutral' },
    hypo: { tone: 'bad', text: 'Moderate–High' },
    weight: { tone: 'warn', text: 'Gain' },
    masld: { tone: 'good', text: 'Potential benefit' },
    renal: 'Lower renal clearance raises hypo risk in advanced CKD.',
    gi: 'None.',
    other: 'Pair with CGM/SMBG education and rescue glucagon.',
    cost: '$'
  }
];

const SAFETY_BLOCKS = [
  {
    title: 'Renal eGFR Cutoffs',
    badge: 'Renal safety',
    tone: 'bad',
    rows: [
      ['Metformin', 'eGFR 30–44 max 1000 mg · <30 stop'],
      ['SGLT2i', 'Start down to eGFR ≥20 (HF/CKD)'],
      ['Finerenone', 'eGFR ≥25 & K+ ≤4.8 mEq/L'],
      ['Exenatide', 'Avoid <45 · stop <30'],
      ['Acarbose', 'Stop if eGFR <25 or Cr >2.0']
    ]
  },
  {
    title: 'Incretin Duplication Block',
    badge: 'Guardrail',
    tone: 'warn',
    rows: [
      ['Blocked pair', 'DPP-4i + GLP-1 RA / Tirzepatide'],
      ['Reason', 'Redundant pathway, no added benefit'],
      ['Action', 'Stop DPP-4i before starting GLP-1']
    ]
  },
  {
    title: 'Avoid in Heart Failure',
    badge: 'HF safety',
    tone: 'bad',
    rows: [
      ['Pioglitazone (TZD)', 'Contraindicated in NYHA II–IV'],
      ['Saxagliptin', 'Avoid (higher HF admission risk)'],
      ['Alogliptin', 'Caution · prefer Linagliptin']
    ]
  },
  {
    title: 'Pregnancy Safety',
    badge: 'Teratogenicity',
    tone: 'purple',
    rows: [
      ['Avoid', 'Oral drugs, SGLT2i, GLP-1, RAASi, statins'],
      ['Anti-obesity', 'Strictly contraindicated'],
      ['Preferred', 'Insulin with CGM / SMBG']
    ]
  }
];

const OBESITY_TIERS = [
  {
    tier: 'Tier 1 · Highest efficacy',
    loss: '>15% loss',
    tone: 'good',
    title: 'Tirzepatide & Semaglutide 2.4 mg',
    rows: [
      ['Tirzepatide', '15–20.9% loss · OSA & HFpEF benefit'],
      ['Semaglutide 2.4', '~15% loss · 20% MACE reduction'],
      ['Role', 'First-line weight-centric therapy']
    ]
  },
  {
    tier: 'Tier 2 · Moderate efficacy',
    loss: '6–8% loss',
    tone: 'info',
    title: 'Liraglutide 3.0 mg (Saxenda)',
    rows: [
      ['Liraglutide', 'Daily SubQ · CV safety (LEADER)'],
      ['Role', 'Alternative if weekly incretin unavailable']
    ]
  },
  {
    tier: 'Tier 3 · Non-incretin',
    loss: '~5% loss',
    tone: 'purple',
    title: 'Orlistat (Xenical)',
    rows: [
      ['Mechanism', 'Lipase inhibitor · GI tolerability limits'],
      ['Role', 'Only if incretins contraindicated']
    ]
  }
];

export default function MedicationDecisionPage() {
  const [activeTab, setActiveTab] = useState('safety');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [query, setQuery] = useState('');

  const filteredDrugClasses = DRUG_CLASSES.filter((dc) => {
    const q = query.trim().toLowerCase();
    const matchesQ = !q || `${dc.name} ${dc.drugs} ${dc.renal} ${dc.other}`.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (filterPriority === 'ALL') return true;
    if (filterPriority === 'HF') return dc.chf.tone === 'good';
    if (filterPriority === 'CKD') return dc.ckd.tone === 'good';
    if (filterPriority === 'ASCVD') return dc.mace.tone === 'good';
    if (filterPriority === 'WEIGHT_LOSS') return dc.weight.tone === 'good';
    if (filterPriority === 'ZERO_HYPO') return dc.hypo.tone === 'good';
    if (filterPriority === 'MASLD') return dc.masld.tone === 'good';
    return true;
  });

  return (
    <div className="pg">
      {/* Hero Banner */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconPill size={12} /> AACE 2026 · Fig. 9 &amp; Fig. 10
          </span>
          <h1 className="pg-hero-title">Drug Profiles &amp; Safety Engine</h1>
        </div>
        <div className="pg-hero-actions">
          <Link to="/assessment" className="pg-btn-hero">
            <IconPlus size={15} /> Test Against Patient
          </Link>
        </div>
      </section>

      {/* Tabs */}
      <div className="tab-bar" style={{ marginBottom: 0 }}>
        <button className={`tab-btn ${activeTab === 'safety' ? 'active' : ''}`} onClick={() => setActiveTab('safety')}>
          <IconShield size={14} /> Safety Guardrails
        </button>
        <button className={`tab-btn ${activeTab === 'fig9' ? 'active' : ''}`} onClick={() => setActiveTab('fig9')}>
          <IconPill size={14} /> 10 Drug Profiles
        </button>
        <button className={`tab-btn ${activeTab === 'fig10' ? 'active' : ''}`} onClick={() => setActiveTab('fig10')}>
          <IconScale size={14} /> Obesity Tiers
        </button>
      </div>

      {/* TAB 1: SAFETY GUARDRAILS */}
      {activeTab === 'safety' && (
        <div className="pg-grid-2">
          {SAFETY_BLOCKS.map((blk) => (
            <article key={blk.title} className={`pg-card pg-card-accent pg-tone-${blk.tone}`}>
              <div className="pg-card-head">
                <h2 className="pg-card-title">
                  <span className="pg-head-icon" aria-hidden="true">
                    <IconShieldAlert size={15} />
                  </span>
                  {blk.title}
                </h2>
                <span className={`pg-badge pg-tone-${blk.tone}`}>{blk.badge}</span>
              </div>
              <ul className="pg-kv-list">
                {blk.rows.map(([k, v]) => (
                  <li key={k} className="pg-kv-row">
                    <span className="pg-kv-k">{k}</span>
                    <span className="pg-kv-v">{v}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: 10 DRUG PROFILES */}
      {activeTab === 'fig9' && (
        <>
          <div className="pg-toolbar">
            <div className="pg-filter-pills">
              {[
                { id: 'ALL', label: `All (${DRUG_CLASSES.length})` },
                { id: 'HF', label: 'HF Benefit' },
                { id: 'CKD', label: 'CKD Benefit' },
                { id: 'ASCVD', label: 'MACE Benefit' },
                { id: 'WEIGHT_LOSS', label: 'Weight Loss' },
                { id: 'ZERO_HYPO', label: 'No Hypo' },
                { id: 'MASLD', label: 'MASLD Benefit' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`pg-pill-btn${filterPriority === tab.id ? ' active' : ''}`}
                  onClick={() => setFilterPriority(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="pg-search-wrap">
              <span className="pg-search-icon" aria-hidden="true">
                <IconSearch size={15} />
              </span>
              <input
                type="search"
                className="pg-search"
                placeholder="Search drug class or agent..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredDrugClasses.length === 0 ? (
            <div className="pg-empty">No drug classes match your filter.</div>
          ) : (
            <div className="pg-grid-auto">
              {filteredDrugClasses.map((dc) => (
                <article key={dc.id} className="pg-card pg-card-accent pg-tone-teal" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.02rem', color: 'var(--text-dark)' }}>
                        {dc.name}
                      </h3>
                      <div className="pg-sub">{dc.drugs}</div>
                    </div>
                    <span className={`pg-badge pg-tone-${dc.cost.length === 1 ? 'good' : dc.cost.length >= 3 ? 'warn' : 'neutral'}`}>
                      {dc.cost}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.38rem' }}>
                    {[
                      ['A1C', { tone: 'info', text: dc.efficacy }],
                      ['MACE', dc.mace],
                      ['HF', dc.chf],
                      ['CKD', dc.ckd],
                      ['Weight', dc.weight],
                      ['Hypo risk', dc.hypo],
                      ['Stroke', dc.stroke],
                      ['MASLD', dc.masld]
                    ].map(([lbl, info]) => (
                      <div
                        key={lbl}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.35rem',
                          padding: '0.3rem 0.48rem',
                          borderRadius: '6px',
                          background: '#f8fafc',
                          fontSize: '0.74rem'
                        }}
                      >
                        <span style={{ color: '#64748b', fontWeight: 600 }}>{lbl}</span>
                        <span className={`pg-badge pg-tone-${info.tone}`} style={{ padding: '0.08rem 0.42rem', fontSize: '0.67rem' }}>
                          {info.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '0.65rem', borderTop: '1px solid #e2e8f0', fontSize: '0.78rem', color: '#475569', display: 'grid', gap: '0.25rem' }}>
                    <div><strong>Renal:</strong> {dc.renal}</div>
                    <div><strong>Safety:</strong> {dc.other}</div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* TAB 3: OBESITY TIERS */}
      {activeTab === 'fig10' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="pg-grid-3">
            {OBESITY_TIERS.map((t) => (
              <article key={t.tier} className={`pg-card pg-card-accent pg-tone-${t.tone}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                  <span className={`pg-badge pg-tone-${t.tone}`}>{t.tier}</span>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--text-dark)' }}>{t.loss}</strong>
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', color: 'var(--text-dark)', marginBottom: '0.65rem' }}>
                  {t.title}
                </h3>
                <ul className="pg-kv-list">
                  {t.rows.map(([k, v]) => (
                    <li key={k} className="pg-kv-row">
                      <span className="pg-kv-k">{k}</span>
                      <span className="pg-kv-v">{v}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="pg-card pg-card-accent pg-tone-bad" style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: '#991b1b', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              <IconAlert size={15} /> Key Warnings
            </div>
            <ul className="pg-kv-list">
              <li className="pg-kv-row" style={{ background: '#ffffff' }}>
                <span className="pg-kv-k">Deprecated</span>
                <span className="pg-kv-v">Phentermine, Qsymia &amp; Contrave removed in favor of incretins</span>
              </li>
              <li className="pg-kv-row" style={{ background: '#ffffff' }}>
                <span className="pg-kv-k">Pregnancy</span>
                <span className="pg-kv-v">All anti-obesity drugs are strictly contraindicated</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
