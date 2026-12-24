import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPlus, IconSearch, IconTrendingUp } from '../components/Icons';
import '../components/PageShell.css';

const DOMAIN_TONE = {
  HF: 'bad',
  CKD: 'warn',
  ASCVD: 'info',
  OBESITY: 'purple',
  MASLD: 'teal',
  LIPIDS: 'info',
  STROKE: 'teal',
  GLYCEMIA: 'good'
};

const LANDMARK_TRIALS = [
  {
    id: 'DAPA-HF',
    name: 'DAPA-HF',
    citation: 'McMurray JJV et al. N Engl J Med. 2019;381(21):1995-2008.',
    domain: 'HF',
    domainLabel: 'HFrEF',
    drugClass: 'SGLT2i',
    intervention: 'Dapagliflozin 10 mg QD vs. Placebo',
    sampleSize: '4,744 patients (42% T2D)',
    primaryEndpoint: 'Worsening HF or CV death',
    hr: '0.74 (0.65–0.85)',
    pValue: 'p < 0.001',
    rrr: '26% RRR',
    keyFindings: 'Consistent reduction in HF worsening or CV death regardless of baseline T2D. All-cause mortality reduced by 17%.',
    aaceGuideline: 'Fig. 6 Priority 1: SGLT2i for T2D with HF independent of baseline A1C.'
  },
  {
    id: 'EMPEROR-Reduced',
    name: 'EMPEROR-Reduced',
    citation: 'Packer M et al. N Engl J Med. 2020;383(15):1413-1424.',
    domain: 'HF',
    domainLabel: 'HFrEF',
    drugClass: 'SGLT2i',
    intervention: 'Empagliflozin 10 mg QD vs. Placebo',
    sampleSize: '3,730 patients (50% T2D)',
    primaryEndpoint: 'CV death or HF hospitalization',
    hr: '0.75 (0.65–0.86)',
    pValue: 'p < 0.001',
    rrr: '25% RRR',
    keyFindings: 'Reduced CV death and HF hospitalizations by 25%, with slower eGFR decline (-0.55 vs -2.28 mL/min/yr).',
    aaceGuideline: 'Fig. 6 Priority 1: SGLT2i cornerstone therapy for HFrEF.'
  },
  {
    id: 'EMPEROR-Preserved',
    name: 'EMPEROR-Preserved',
    citation: 'Anker SD et al. N Engl J Med. 2021;385(16):1451-1461.',
    domain: 'HF',
    domainLabel: 'HFpEF',
    drugClass: 'SGLT2i',
    intervention: 'Empagliflozin 10 mg QD vs. Placebo (EF >40%)',
    sampleSize: '5,988 patients (49% T2D)',
    primaryEndpoint: 'CV death or HF hospitalization',
    hr: '0.79 (0.69–0.90)',
    pValue: 'p < 0.001',
    rrr: '21% RRR',
    keyFindings: 'First breakthrough trial in HFpEF, driven by a 29% reduction in HF hospitalizations with or without diabetes.',
    aaceGuideline: 'Fig. 6: SGLT2i recommended across the entire EF spectrum.'
  },
  {
    id: 'DELIVER',
    name: 'DELIVER',
    citation: 'Solomon SD et al. N Engl J Med. 2022;387(12):1089-1098.',
    domain: 'HF',
    domainLabel: 'HFmrEF / HFpEF',
    drugClass: 'SGLT2i',
    intervention: 'Dapagliflozin 10 mg QD vs. Placebo (EF >40%)',
    sampleSize: '6,263 patients (45% T2D)',
    primaryEndpoint: 'Worsening HF or CV death',
    hr: '0.82 (0.73–0.92)',
    pValue: 'p < 0.001',
    rrr: '18% RRR',
    keyFindings: 'Confirmed class benefit in mildly reduced and preserved EF with meaningful KCCQ symptom improvement.',
    aaceGuideline: 'Fig. 6: SGLT2i indicated in all clinical heart failure subtypes.'
  },
  {
    id: 'CREDENCE',
    name: 'CREDENCE',
    citation: 'Perkovic V et al. N Engl J Med. 2019;380(24):2295-2306.',
    domain: 'CKD',
    domainLabel: 'DKD / CKD',
    drugClass: 'SGLT2i',
    intervention: 'Canagliflozin 100 mg QD on ACEi/ARB',
    sampleSize: '4,401 T2D (eGFR 30–90, UACR 300–5000)',
    primaryEndpoint: 'ESRD, 2× Cr, or renal/CV death',
    hr: '0.70 (0.59–0.82)',
    pValue: 'p = 0.00001',
    rrr: '30% RRR',
    keyFindings: '39% lower ESRD risk and 39% fewer HF hospitalizations. First dedicated renal outcome trial for SGLT2i.',
    aaceGuideline: 'Fig. 6 Priority 2: Start SGLT2i down to eGFR ≥20 mL/min.'
  },
  {
    id: 'DAPA-CKD',
    name: 'DAPA-CKD',
    citation: 'Heerspink HJL et al. N Engl J Med. 2020;383(15):1436-1446.',
    domain: 'CKD',
    domainLabel: 'CKD',
    drugClass: 'SGLT2i',
    intervention: 'Dapagliflozin 10 mg QD vs. Placebo',
    sampleSize: '4,304 patients (67% T2D)',
    primaryEndpoint: '≥50% eGFR decline, ESRD, or renal/CV death',
    hr: '0.61 (0.51–0.72)',
    pValue: 'p < 0.001',
    rrr: '39% RRR',
    keyFindings: 'Stopped early for overwhelming efficacy; 31% lower all-cause mortality.',
    aaceGuideline: 'Fig. 6 Priority 2: Indicated for CKD with albuminuria.'
  },
  {
    id: 'EMPA-KIDNEY',
    name: 'EMPA-KIDNEY',
    citation: 'Herrington WG et al. N Engl J Med. 2023;388(2):117-127.',
    domain: 'CKD',
    domainLabel: 'CKD',
    drugClass: 'SGLT2i',
    intervention: 'Empagliflozin 10 mg QD vs. Placebo',
    sampleSize: '6,609 patients (46% T2D)',
    primaryEndpoint: 'Kidney progression or CV death',
    hr: '0.72 (0.64–0.82)',
    pValue: 'p < 0.001',
    rrr: '28% RRR',
    keyFindings: 'Extended renal benefit down to eGFR 20 and patients without macroalbuminuria.',
    aaceGuideline: 'Fig. 6: Broad renal protection down to eGFR ≥20 mL/min.'
  },
  {
    id: 'FLOW',
    name: 'FLOW',
    citation: 'Perkovic V et al. N Engl J Med. 2024;391(2):109-121.',
    domain: 'CKD',
    domainLabel: 'DKD / CKD',
    drugClass: 'GLP-1 RA',
    intervention: 'Semaglutide 1.0 mg weekly vs. Placebo',
    sampleSize: '3,533 T2D with CKD',
    primaryEndpoint: '≥50% eGFR decline, ESRD, or renal/CV death',
    hr: '0.76 (0.66–0.88)',
    pValue: 'p = 0.0003',
    rrr: '24% RRR',
    keyFindings: 'First dedicated GLP-1 RA renal trial: 24% fewer kidney events, 18% less MACE, 20% lower mortality.',
    aaceGuideline: 'Fig. 6 Priority 2: Semaglutide for renal protection in T2D + CKD.'
  },
  {
    id: 'LEADER',
    name: 'LEADER',
    citation: 'Marso SP et al. N Engl J Med. 2016;375(4):311-322.',
    domain: 'ASCVD',
    domainLabel: 'ASCVD',
    drugClass: 'GLP-1 RA',
    intervention: 'Liraglutide 1.8 mg QD vs. Placebo',
    sampleSize: '9,340 high-risk T2D',
    primaryEndpoint: '3-point MACE',
    hr: '0.87 (0.78–0.97)',
    pValue: 'p = 0.01',
    rrr: '13% RRR',
    keyFindings: 'Reduced CV death by 22% and all-cause mortality by 15%.',
    aaceGuideline: 'Fig. 6 Priority 3: GLP-1 RA with proven CVD benefit.'
  },
  {
    id: 'SUSTAIN-6',
    name: 'SUSTAIN-6',
    citation: 'Marso SP et al. N Engl J Med. 2016;375(19):1834-1844.',
    domain: 'ASCVD',
    domainLabel: 'ASCVD',
    drugClass: 'GLP-1 RA',
    intervention: 'Semaglutide 0.5 / 1.0 mg weekly vs. Placebo',
    sampleSize: '3,297 high-risk T2D',
    primaryEndpoint: '3-point MACE',
    hr: '0.74 (0.58–0.95)',
    pValue: 'p = 0.02',
    rrr: '26% RRR',
    keyFindings: 'Driven by 39% fewer nonfatal strokes and 36% less new/worsening nephropathy.',
    aaceGuideline: 'Fig. 6 Priority 3: Preferred GLP-1 RA for ASCVD & stroke risk.'
  },
  {
    id: 'REWIND',
    name: 'REWIND',
    citation: 'Gerstein HC et al. Lancet. 2019;394(10193):121-130.',
    domain: 'ASCVD',
    domainLabel: '1° & 2° Prevention',
    drugClass: 'GLP-1 RA',
    intervention: 'Dulaglutide 1.5 mg weekly vs. Placebo',
    sampleSize: '9,901 T2D (69% primary prevention)',
    primaryEndpoint: '3-point MACE',
    hr: '0.88 (0.79–0.99)',
    pValue: 'p = 0.026',
    rrr: '12% RRR',
    keyFindings: 'MACE reduction in a predominantly primary-prevention cohort over 5.4 years; 24% less ischemic stroke.',
    aaceGuideline: 'Fig. 6 Priority 3: Dulaglutide for broad CV risk reduction.'
  },
  {
    id: 'SELECT',
    name: 'SELECT',
    citation: 'Lincoff AM et al. N Engl J Med. 2023;389(24):2221-2232.',
    domain: 'ASCVD',
    domainLabel: 'Obesity + CVD',
    drugClass: 'GLP-1 RA',
    intervention: 'Semaglutide 2.4 mg weekly vs. Placebo',
    sampleSize: '17,604 (BMI ≥27 + CVD)',
    primaryEndpoint: '3-point MACE',
    hr: '0.80 (0.72–0.90)',
    pValue: 'p < 0.001',
    rrr: '20% RRR',
    keyFindings: 'Proved 20% MACE reduction in overweight/obese adults with established CVD.',
    aaceGuideline: 'Fig. 10: Tier 1 obesity agent with proven CV benefit.'
  },
  {
    id: 'SURMOUNT-2',
    name: 'SURMOUNT-2',
    citation: 'Garvey WT et al. Lancet. 2023;402(10402):613-626.',
    domain: 'OBESITY',
    domainLabel: 'Obesity + T2D',
    drugClass: 'Dual GIP/GLP-1 RA',
    intervention: 'Tirzepatide 10 / 15 mg weekly vs. Placebo',
    sampleSize: '938 T2D (BMI ≥27)',
    primaryEndpoint: 'Weight loss at 72 weeks',
    hr: '-15.7% mean (15 mg)',
    pValue: 'p < 0.0001',
    rrr: '81.6% lost ≥5%',
    keyFindings: 'Mean A1C drop up to -2.1%; 49–65% achieved normoglycemia (A1C <5.7%).',
    aaceGuideline: 'Fig. 10 Tier 1: Highest-efficacy weight therapy in T2D.'
  },
  {
    id: 'STEP-2',
    name: 'STEP-2',
    citation: 'Davies M et al. Lancet. 2021;397(10278):971-984.',
    domain: 'OBESITY',
    domainLabel: 'Obesity + T2D',
    drugClass: 'GLP-1 RA',
    intervention: 'Semaglutide 2.4 mg vs. 1.0 mg vs. Placebo',
    sampleSize: '1,210 T2D (BMI ≥27)',
    primaryEndpoint: 'Weight loss at 68 weeks',
    hr: '-9.6% vs -3.4%',
    pValue: 'p < 0.0001',
    rrr: '68.8% lost ≥5%',
    keyFindings: 'Superior weight loss vs standard 1.0 mg dose with -1.6% mean A1C reduction.',
    aaceGuideline: 'Fig. 10 Tier 1: Dual glycemic and weight efficacy.'
  },
  {
    id: 'SYNERGY-NASH',
    name: 'SYNERGY-NASH',
    citation: 'Sanyal AJ et al. N Engl J Med. 2024;391(6):499-510.',
    domain: 'MASLD',
    domainLabel: 'MASH / Fibrosis',
    drugClass: 'Dual GIP/GLP-1 RA',
    intervention: 'Tirzepatide 5 / 10 / 15 mg weekly',
    sampleSize: '190 MASH (Stage F2/F3)',
    primaryEndpoint: 'MASH resolution at 52 wk',
    hr: '52–74% vs 12.6%',
    pValue: 'p < 0.001',
    rrr: 'OR ~11.6',
    keyFindings: 'Up to 74% achieved complete MASH resolution; fibrosis improved ≥1 stage in up to 55%.',
    aaceGuideline: 'Fig. 6 Priority 5: Preferred for T2D with MASLD/MASH.'
  },
  {
    id: 'REDUCE-IT',
    name: 'REDUCE-IT',
    citation: 'Bhatt DL et al. N Engl J Med. 2019;380(1):11-22.',
    domain: 'LIPIDS',
    domainLabel: 'Hypertriglyceridemia',
    drugClass: 'Icosapent Ethyl',
    intervention: 'IPE 4 g/day on statin vs. Placebo',
    sampleSize: '8,179 (58% T2D, TG 135–499)',
    primaryEndpoint: '5-point MACE',
    hr: '0.75 (0.68–0.83)',
    pValue: 'p < 0.001',
    rrr: '25% RRR',
    keyFindings: '20% reduction in CV death; 4.8% ARR (NNT = 21 over 4.9 years).',
    aaceGuideline: 'Fig. 4: IPE 4 g/d for TG 150–499 on statin with ASCVD.'
  },
  {
    id: 'IRIS',
    name: 'IRIS',
    citation: 'Kernan WN et al. N Engl J Med. 2016;374(14):1321-1331.',
    domain: 'STROKE',
    domainLabel: 'Stroke / TIA',
    drugClass: 'TZD',
    intervention: 'Pioglitazone (to 45 mg QD) vs. Placebo',
    sampleSize: '3,876 (HOMA-IR >3.0)',
    primaryEndpoint: 'Recurrent stroke or MI',
    hr: '0.76 (0.62–0.93)',
    pValue: 'p = 0.007',
    rrr: '24% RRR',
    keyFindings: 'Lowered recurrent stroke/MI and cut diabetes progression by 52%. Monitor edema/weight.',
    aaceGuideline: 'Fig. 6 Priority 4: Option post-stroke/TIA if no HF.'
  },
  {
    id: 'VERIFY',
    name: 'VERIFY',
    citation: 'Matthews DR et al. Lancet. 2019;394(10203):1019-1029.',
    domain: 'GLYCEMIA',
    domainLabel: 'Glycemic Durability',
    drugClass: 'Early Dual Combo',
    intervention: 'Initial Metformin + Vildagliptin vs. Monotherapy',
    sampleSize: '2,001 newly diagnosed T2D',
    primaryEndpoint: 'Time to treatment failure',
    hr: '0.51 (0.45–0.58)',
    pValue: 'p < 0.0001',
    rrr: '49% RRR',
    keyFindings: 'Doubled durability vs sequential monotherapy (61.9 vs 36.1 months).',
    aaceGuideline: 'Fig. 7: Early combination therapy when A1C ≥7.5%.'
  }
];

const CATEGORIES = [
  { id: 'ALL', label: `All (${LANDMARK_TRIALS.length})` },
  { id: 'HF', label: 'Heart Failure' },
  { id: 'CKD', label: 'CKD' },
  { id: 'ASCVD', label: 'ASCVD' },
  { id: 'OBESITY', label: 'Obesity' },
  { id: 'MASLD', label: 'MASLD' },
  { id: 'LIPIDS', label: 'Lipids' },
  { id: 'STROKE', label: 'Stroke' },
  { id: 'GLYCEMIA', label: 'Glycemia' }
];

export default function EvidenceTrialsPage() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTrials = LANDMARK_TRIALS.filter((t) => {
    const matchesCategory = activeCategory === 'ALL' || t.domain === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.citation.toLowerCase().includes(q) ||
      t.drugClass.toLowerCase().includes(q) ||
      t.keyFindings.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="pg">
      {/* Hero Banner */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconTrendingUp size={12} /> {LANDMARK_TRIALS.length} Landmark Trials
          </span>
          <h1 className="pg-hero-title">Clinical Evidence Library</h1>
        </div>
        <div className="pg-hero-actions">
          <Link to="/assessment" className="pg-btn-hero">
            <IconPlus size={15} /> Test Patient Case
          </Link>
        </div>
      </section>

      {/* Toolbar */}
      <div className="pg-toolbar">
        <div className="pg-filter-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`pg-pill-btn${activeCategory === c.id ? ' active' : ''}`}
              onClick={() => setActiveCategory(c.id)}
            >
              {c.label}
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
            placeholder="Search trial, drug, or endpoint..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Trials Grid */}
      {filteredTrials.length === 0 ? (
        <div className="pg-empty">No landmark trials match your search.</div>
      ) : (
        <div className="pg-grid-auto">
          {filteredTrials.map((trial) => {
            const tone = DOMAIN_TONE[trial.domain] || 'teal';
            return (
              <article
                key={trial.id}
                className={`pg-card pg-card-accent pg-tone-${tone}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.72rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.08rem', color: 'var(--text-dark)' }}>
                      {trial.name}
                    </h3>
                    <div className="pg-sub" style={{ fontStyle: 'italic' }}>{trial.citation}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <span className={`pg-badge pg-tone-${tone}`}>{trial.domainLabel}</span>
                    <span className="pg-badge pg-tone-neutral">{trial.drugClass}</span>
                  </div>
                </div>

                {/* Statistical highlights */}
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="pg-badge pg-tone-good">{trial.hr}</span>
                  <span className="pg-badge pg-tone-teal">{trial.pValue}</span>
                  <span className="pg-badge pg-tone-info">{trial.rrr}</span>
                </div>

                <ul className="pg-kv-list">
                  <li className="pg-kv-row">
                    <span className="pg-kv-k">Design</span>
                    <span className="pg-kv-v">{trial.intervention}</span>
                  </li>
                  <li className="pg-kv-row">
                    <span className="pg-kv-k">Cohort</span>
                    <span className="pg-kv-v">{trial.sampleSize}</span>
                  </li>
                  <li className="pg-kv-row">
                    <span className="pg-kv-k">Endpoint</span>
                    <span className="pg-kv-v">{trial.primaryEndpoint}</span>
                  </li>
                </ul>

                <p style={{ fontSize: '0.82rem', color: '#334155', lineHeight: 1.48 }}>{trial.keyFindings}</p>

                <div
                  style={{
                    marginTop: 'auto',
                    padding: '0.55rem 0.72rem',
                    borderRadius: '7px',
                    background: '#f0fdfa',
                    border: '1px solid #99f6e4',
                    fontSize: '0.76rem',
                    color: '#0f766e',
                    fontWeight: 600
                  }}
                >
                  {trial.aaceGuideline}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
