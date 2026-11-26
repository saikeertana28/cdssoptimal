import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MedicationDecisionPage() {
  const [activeTab, setActiveTab] = useState('safety');
  const [filterPriority, setFilterPriority] = useState('ALL');

  // Algorithm Fig. 9: Complete 10 Drug Classes Profile Knowledge Base
  const drugClasses = [
    {
      id: 'METFORMIN',
      name: 'Biguanides (Metformin)',
      drugs: 'Metformin IR/ER (Glucophage)',
      efficacy: '++ (~1.0–1.5% A1C reduction)',
      mace: 'NEUTRAL (UKPDS long-term benefit)',
      stroke: 'NEUTRAL',
      chf: 'NEUTRAL',
      ckd: 'NEUTRAL',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia)',
      weight: 'SLIGHT_LOSS (Neutral to mild reduction)',
      masld: 'NEUTRAL',
      renal: 'Max 1000 mg/d if eGFR 30–44; CONTRAINDICATED if eGFR <30 mL/min.',
      gi: 'MILD_TO_MODERATE (Diarrhea, nausea; titrate slowly and take with meals)',
      other: 'Monitor Vitamin B12 levels periodically with long-term use.',
      cost: '$'
    },
    {
      id: 'GLP1_RA',
      name: 'GLP-1 Receptor Agonists',
      drugs: 'Semaglutide (Ozempic/Rybelsus), Dulaglutide (Trulicity), Liraglutide (Victoza)',
      efficacy: '++/+++ (1.5–2.0% A1C reduction)',
      mace: 'BENEFIT (Proven 3-point MACE reduction: LEADER, SUSTAIN-6, REWIND, SELECT)',
      stroke: 'BENEFIT (Significant ischemic stroke reduction)',
      chf: 'POTENTIAL_BENEFIT (Functional improvement in obesity-related HFpEF; STEP-HFpEF)',
      ckd: 'BENEFIT (Delays kidney disease progression, reduces albuminuria; FLOW trial: 24% RRR)',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia)',
      weight: 'LOSS (Profound weight reduction up to 10–15%)',
      masld: 'BENEFIT (Steatohepatitis resolution; STEP/SYNERGY data)',
      renal: 'No renal dose adjustment for semaglutide or dulaglutide across CKD spectrum.',
      gi: 'MODERATE (Nausea, vomiting, diarrhea, constipation; 4-week titration)',
      other: 'CONTRAINDICATED in personal/family history of MTC or MEN2. Do NOT combine with DPP-4i.',
      cost: '$$$'
    },
    {
      id: 'GIP_GLP1_RA',
      name: 'Dual GIP/GLP-1 Receptor Agonists',
      drugs: 'Tirzepatide (Mounjaro / Zepbound)',
      efficacy: '++/++++ (Superior A1C reduction up to 2.0–2.5%)',
      mace: 'BENEFIT (SURPASS-CVOT demonstrated non-inferiority/superiority vs dulaglutide)',
      stroke: 'BENEFIT',
      chf: 'POTENTIAL_BENEFIT (SUMMIT trial demonstrated symptom/functional class improvement in HFpEF)',
      ckd: 'BENEFIT (Preserves eGFR decline and decreases progression to macroalbuminuria)',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia)',
      weight: 'LOSS (Maximum weight reduction up to 15–20.9%; SURMOUNT-2)',
      masld: 'BENEFIT (SYNERGY-NASH: Up to 74% MASH resolution without fibrosis worsening)',
      renal: 'No dose adjustment required across CKD stages; ensure adequate hydration.',
      gi: 'MODERATE (Gastrointestinal nausea, diarrhea, decreased appetite; gradual 4-week titration)',
      other: 'OSA Benefit (SURMOUNT-OSA). Contraindicated in MTC/MEN2. Do NOT combine with DPP-4i.',
      cost: '$$$'
    },
    {
      id: 'SGLT2I',
      name: 'SGLT2 Inhibitors',
      drugs: 'Empagliflozin (Jardiance), Dapagliflozin (Farxiga), Canagliflozin (Invokana)',
      efficacy: '++ (0.7–1.0% A1C reduction; diminishes as eGFR declines)',
      mace: 'BENEFIT (Proven cardiovascular mortality and MACE benefit in EMPA-REG, CANVAS)',
      stroke: 'BENEFIT (Canagliflozin hemorrhagic stroke / CV benefit)',
      chf: 'BENEFIT (Cornerstone therapy: 25–35% reduction in HF hospitalizations; DAPA-HF, EMPEROR, DELIVER)',
      ckd: 'BENEFIT (Primary renal protection: slows eGFR loss, delays ESRD; CREDENCE, DAPA-CKD, EMPA-KIDNEY)',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia)',
      weight: 'MILD_LOSS (Caloric wasting via glucosuria; ~2–3 kg)',
      masld: 'POTENTIAL_BENEFIT (Reduces intrahepatic lipid content)',
      renal: 'Initiate down to eGFR ≥20 mL/min/1.73m² for cardiorenal protection; maintain down to dialysis.',
      gi: 'NONE (Very well tolerated gastrointestinally)',
      other: 'Genital mycotic infections, volume depletion, risk of Euglycemic DKA (hold 3–4 days prior to surgery).',
      cost: '$$$'
    },
    {
      id: 'TZD',
      name: 'Thiazolidinediones',
      drugs: 'Pioglitazone (Actos)',
      efficacy: '++ (1.0–1.5% durable glycemic lowering)',
      mace: 'BENEFIT (Secondary ASCVD and stroke prevention; PROactive, IRIS trial)',
      stroke: 'BENEFIT (Significant reduction in recurrent stroke and MI in IRIS trial)',
      chf: 'CONTRAINDICATED in NYHA Class II–IV Heart Failure (causes sodium/fluid retention)',
      ckd: 'NEUTRAL',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia when used as monotherapy)',
      weight: 'GAIN (Fluid retention and subcutaneous fat deposition)',
      masld: 'BENEFIT (Biopsy-proven improvement in steatohepatitis and fibrosis in MASH)',
      renal: 'No dose adjustment required across renal impairment.',
      gi: 'NONE',
      other: 'Fracture risk in postmenopausal women, macular edema. Start low (15 mg QD) and titrate slowly.',
      cost: '$'
    },
    {
      id: 'DPP4I',
      name: 'DPP-4 Inhibitors',
      drugs: 'Linagliptin (Tradjenta), Sitagliptin (Januvia), Saxagliptin (Onglyza), Alogliptin (Nesina)',
      efficacy: '+/++ (0.5–0.8% modest glycemic lowering)',
      mace: 'NEUTRAL (Cardiovascular safety confirmed in CARMELINA, TECOS, EXAMINE)',
      stroke: 'NEUTRAL',
      chf: 'Saxagliptin increases HF hospitalization risk (SAVOR-TIMI 53); Linagliptin/Sitagliptin neutral.',
      ckd: 'NEUTRAL',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia)',
      weight: 'NEUTRAL',
      masld: 'NEUTRAL',
      renal: 'Linagliptin requires NO dose adjustment. Sitagliptin/Saxagliptin/Alogliptin require renal dose reduction.',
      gi: 'NONE',
      other: 'MANDATORY INCRETIN GUARDRAIL: Do NOT co-administer with GLP-1 RA or Tirzepatide.',
      cost: '$$'
    },
    {
      id: 'SULFONYLUREA',
      name: 'Sulfonylureas',
      drugs: 'Glimepiride (Amaryl), Glipizide (Glucotrol), Gliclazide',
      efficacy: '++/+++ (Rapid initial A1C lowering; lacks long-term durability)',
      mace: 'NEUTRAL',
      stroke: 'NEUTRAL',
      chf: 'NEUTRAL',
      ckd: 'NEUTRAL',
      hypo: 'MODERATE_TO_HIGH (High risk of severe and prolonged hypoglycemia)',
      weight: 'GAIN (~2–4 kg weight gain)',
      masld: 'NEUTRAL',
      renal: 'Increased hypoglycemia risk in renal impairment. Glyburide strictly contraindicated in CKD.',
      gi: 'NONE',
      other: 'Accelerates beta-cell exhaustion. De-escalate or discontinue in elderly or upon insulin/GLP-1 start.',
      cost: '$'
    },
    {
      id: 'GLN',
      name: 'Meglitinides / Glinides',
      drugs: 'Repaglinide (Prandin), Nateglinide (Starlix)',
      efficacy: '+/++ (Short-acting secretagogue targeting postprandial glucose peaks)',
      mace: 'NEUTRAL',
      stroke: 'NEUTRAL',
      chf: 'NEUTRAL',
      ckd: 'NEUTRAL',
      hypo: 'LOW_TO_MODERATE (Lower than SUs due to rapid glucose-dependent clearance)',
      weight: 'GAIN',
      masld: 'NEUTRAL',
      renal: 'Repaglinide can be safely used in renal insufficiency with cautious titration.',
      gi: 'NONE',
      other: 'Requires dosing with each meal; risk of hypoglycemia if meal is skipped.',
      cost: '$$'
    },
    {
      id: 'AGI',
      name: 'Alpha-Glucosidase Inhibitors',
      drugs: 'Acarbose (Precose), Miglitol (Glyset)',
      efficacy: '+/++ (0.5–0.8% reduction in postprandial glucose)',
      mace: 'NEUTRAL',
      stroke: 'NEUTRAL',
      chf: 'NEUTRAL',
      ckd: 'NEUTRAL',
      hypo: 'NEUTRAL (Zero intrinsic hypoglycemia as monotherapy)',
      weight: 'NEUTRAL',
      masld: 'NEUTRAL',
      renal: 'Contraindicated if eGFR <25 mL/min/1.73m² or serum creatinine >2.0 mg/dL.',
      gi: 'MODERATE (Flatulence, diarrhea, abdominal distension due to colonic carbohydrate fermentation)',
      other: 'Hypoglycemia (if combined with SU/insulin) must be treated with pure glucose (dextrose), not table sugar (sucrose).',
      cost: '$$'
    },
    {
      id: 'INSULIN',
      name: 'Insulins (Basal, Prandial, Premixed)',
      drugs: 'Glargine (Lantus/Toujeo), Degludec (Tresiba), Aspart, Lispro',
      efficacy: '++++ (Virtually unlimited glycemic lowering; overcomes severe glucotoxicity)',
      mace: 'NEUTRAL (ORIGIN trial demonstrated cardiovascular safety of glargine)',
      stroke: 'NEUTRAL',
      chf: 'NEUTRAL',
      ckd: 'NEUTRAL',
      hypo: 'MODERATE_TO_HIGH (Highest risk of severe hypoglycemia; requires SMBG or CGM)',
      weight: 'GAIN (Dose-dependent weight gain)',
      masld: 'POTENTIAL_BENEFIT (Rapid resolution of hepatic glucotoxicity)',
      renal: 'Hypoglycemia risk sharply elevated in advanced CKD due to reduced renal insulin clearance.',
      gi: 'NONE',
      other: 'Mandatory patient education on injection technique, glucose self-monitoring/CGM, and fast-acting carbohydrate rescue.',
      cost: '$'
    }
  ];

  const filteredDrugClasses = drugClasses.filter((dc) => {
    if (filterPriority === 'ALL') return true;
    if (filterPriority === 'HF') return dc.chf.includes('BENEFIT');
    if (filterPriority === 'CKD') return dc.ckd.includes('BENEFIT');
    if (filterPriority === 'ASCVD') return dc.mace.includes('BENEFIT');
    if (filterPriority === 'WEIGHT_LOSS') return dc.weight.includes('LOSS');
    if (filterPriority === 'ZERO_HYPO') return dc.hypo.includes('NEUTRAL');
    if (filterPriority === 'MASLD') return dc.masld.includes('BENEFIT');
    return true;
  });

  return (
    <div>
      {/* Top Banner Header */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)', color: '#ffffff', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Dashboard C: Medication Decision Support
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, marginTop: '0.4rem' }}>
              Safety Engine & Pharmacotherapy Knowledge Base
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Real-time safety rules, incretin duplication guardrail, Algorithm Fig. 9 (10 T2D Classes) & Fig. 10 (Obesity Pharmacotherapy)
            </p>
          </div>
          <Link to="/assessment" className="btn btn-secondary" style={{ background: '#ffffff', color: '#0f766e', fontWeight: 700, border: 'none' }}>
            + Test Against Patient Profile
          </Link>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button
          className={`btn ${activeTab === 'safety' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('safety')}
          style={{ fontSize: '0.85rem' }}
        >
          🛡️ Real-Time Safety Engine Grid
        </button>
        <button
          className={`btn ${activeTab === 'fig9' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('fig9')}
          style={{ fontSize: '0.85rem' }}
        >
          💊 Algorithm Fig. 9: 10 T2D Drug Profiles
        </button>
        <button
          className={`btn ${activeTab === 'fig10' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('fig10')}
          style={{ fontSize: '0.85rem' }}
        >
          ⚖️ Algorithm Fig. 10: Obesity Pharmacotherapy
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: REAL-TIME SAFETY ENGINE GRID */}
      {/* ========================================================================= */}
      {activeTab === 'safety' && (
        <div className="card">
          <div className="card-title">
            <span>Centralized Medication Safety & Guardrail Engine</span>
            <span className="badge badge-red">Safety Pre-Check</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            AACE 2026 non-negotiable safety rules evaluated before generating any pharmacological recommendation.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {/* Renal Cutoffs */}
            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-red" style={{ fontSize: '0.72rem' }}>Renal Safety</span>
                <strong style={{ color: '#9f1239', fontSize: '0.98rem' }}>eGFR Cutoffs & Contraindications</strong>
              </div>
              <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', color: '#881337', lineHeight: '1.6' }}>
                <li><strong>Metformin:</strong> eGFR 30–44 mL/min &rarr; Max 1000 mg/day. eGFR &lt;30 mL/min &rarr; <strong>CONTRAINDICATED</strong> (fatal lactic acidosis risk).</li>
                <li><strong>SGLT2 Inhibitors:</strong> Initiate down to eGFR &ge;20 mL/min/1.73m² for cardiorenal protection; maintain until dialysis.</li>
                <li><strong>Finerenone:</strong> eGFR &ge;25 mL/min/1.73m² and serum K+ &le;5.0 mEq/L required prior to initiation.</li>
                <li><strong>Exenatide:</strong> Avoid if eGFR &lt;45; strictly contraindicated if eGFR &lt;30 mL/min.</li>
                <li><strong>Acarbose:</strong> Contraindicated if eGFR &lt;25 mL/min or serum creatinine &gt;2.0 mg/dL.</li>
              </ul>
            </div>

            {/* Incretin Duplication Block */}
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>Guardrail</span>
                <strong style={{ color: '#92400e', fontSize: '0.98rem' }}>Incretin Duplication Blocker</strong>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#78350f', lineHeight: '1.5', marginBottom: '0.5rem' }}>
                <strong>Strict Rule:</strong> Combining a <strong>DPP-4 inhibitor</strong> (Sitagliptin, Linagliptin, Saxagliptin, Alogliptin) with a <strong>GLP-1 RA</strong> (Semaglutide, Dulaglutide) or <strong>dual GIP/GLP-1 RA</strong> (Tirzepatide) provides <strong>ZERO additive glycemic efficacy</strong> and increases expense and adverse event risk.
              </p>
              <div style={{ background: '#ffffff', padding: '0.65rem 0.85rem', borderRadius: '4px', border: '1px solid #fde68a', fontSize: '0.78rem', color: '#78350f' }}>
                <strong>Clinician Action:</strong> System issues a high-priority warning to prompt discontinuation of the DPP-4 inhibitor upon initiation of GLP-1 RA or Tirzepatide.
              </div>
            </div>

            {/* Heart Failure Contraindications */}
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-red" style={{ fontSize: '0.72rem' }}>Heart Failure</span>
                <strong style={{ color: '#1e293b', fontSize: '0.98rem' }}>Heart Failure Black-Box Contraindications</strong>
              </div>
              <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', color: '#334155', lineHeight: '1.6' }}>
                <li><strong>Thiazolidinediones (Pioglitazone):</strong> Strictly CONTRAINDICATED in NYHA Class II–IV symptomatic heart failure (renal sodium retention precipitates acute pulmonary edema).</li>
                <li><strong>Saxagliptin (DPP-4i):</strong> AVOID in patients with heart failure or high HF risk (SAVOR-TIMI 53: 27% increase in HF hospitalization).</li>
                <li><strong>Alogliptin:</strong> Potential cautionary signal for HF hospitalization; prefer Linagliptin or Sitagliptin if DPP-4i needed.</li>
              </ul>
            </div>

            {/* Pregnancy & Teratogenicity */}
            <div style={{ background: '#fdf4ff', border: '1px solid #f5d0fe', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-purple" style={{ fontSize: '0.72rem' }}>Reproductive</span>
                <strong style={{ color: '#86198f', fontSize: '0.98rem' }}>Pregnancy & Lactation Safety</strong>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#701a75', lineHeight: '1.5' }}>
                • <strong>Absolute Contraindication:</strong> All oral antihyperglycemic agents, SGLT2i, GLP-1 RA, dual GIP/GLP-1 RA, RAAS inhibitors (ACEi/ARB/MRA), statins, and anti-obesity medications are contraindicated during pregnancy.
                <br />
                • <strong>Mandatory Standard of Care:</strong> Immediately discontinue non-insulin agents and transition to <strong>Insulin Therapy</strong> (Detemir, Glargine, Aspart, Lispro) with intensive SMBG/CGM.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ALGORITHM FIG. 9: 10 T2D DRUG PROFILES */}
      {/* ========================================================================= */}
      {activeTab === 'fig9' && (
        <div className="card">
          <div className="card-title">
            <span>Algorithm Fig. 9: Profiles of Pharmacotherapy for Type 2 Diabetes</span>
            <span className="badge badge-teal">10 Classes</span>
          </div>

          {/* Quick Filter Bar */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Filter Classes:</span>
            <button
              className={`btn ${filterPriority === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('ALL')}
            >
              All (10)
            </button>
            <button
              className={`btn ${filterPriority === 'HF' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('HF')}
            >
              Heart Failure Benefit
            </button>
            <button
              className={`btn ${filterPriority === 'CKD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('CKD')}
            >
              CKD Renal Benefit
            </button>
            <button
              className={`btn ${filterPriority === 'ASCVD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('ASCVD')}
            >
              ASCVD / MACE Benefit
            </button>
            <button
              className={`btn ${filterPriority === 'WEIGHT_LOSS' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('WEIGHT_LOSS')}
            >
              Weight Loss Efficacy
            </button>
            <button
              className={`btn ${filterPriority === 'ZERO_HYPO' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('ZERO_HYPO')}
            >
              Zero Hypoglycemia Risk
            </button>
            <button
              className={`btn ${filterPriority === 'MASLD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => setFilterPriority('MASLD')}
            >
              MASLD / MASH Benefit
            </button>
          </div>

          {/* Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
            {filteredDrugClasses.map((dc) => (
              <div
                key={dc.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--primary)', margin: 0, fontFamily: 'var(--font-heading)' }}>
                      {dc.name}
                    </h3>
                    <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>Cost: {dc.cost}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    {dc.drugs}
                  </div>

                  <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div>
                      <strong>Glycemic Efficacy:</strong> {dc.efficacy}
                    </div>
                    <div>
                      <strong>MACE / ASCVD:</strong>{' '}
                      <span style={{ color: dc.mace.includes('BENEFIT') ? '#166534' : 'inherit', fontWeight: dc.mace.includes('BENEFIT') ? 700 : 400 }}>
                        {dc.mace}
                      </span>
                    </div>
                    <div>
                      <strong>Heart Failure:</strong>{' '}
                      <span
                        style={{
                          color: dc.chf.includes('CONTRAINDICATED') ? '#b91c1c' : dc.chf.includes('BENEFIT') ? '#166534' : 'inherit',
                          fontWeight: dc.chf.includes('BENEFIT') || dc.chf.includes('CONTRAINDICATED') ? 700 : 400
                        }}
                      >
                        {dc.chf}
                      </span>
                    </div>
                    <div>
                      <strong>Kidney Disease:</strong>{' '}
                      <span style={{ color: dc.ckd.includes('BENEFIT') ? '#166534' : 'inherit', fontWeight: dc.ckd.includes('BENEFIT') ? 700 : 400 }}>
                        {dc.ckd}
                      </span>
                    </div>
                    <div>
                      <strong>Weight Impact:</strong> {dc.weight}
                    </div>
                    <div>
                      <strong>Hypoglycemia Risk:</strong> {dc.hypo}
                    </div>
                    <div>
                      <strong>MASLD / MASH:</strong> {dc.masld}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <div><strong>Renal:</strong> {dc.renal}</div>
                  <div style={{ marginTop: '0.25rem' }}><strong>Safety / Notes:</strong> {dc.other}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ALGORITHM FIG. 10: OBESITY PHARMACOTHERAPY */}
      {/* ========================================================================= */}
      {activeTab === 'fig10' && (
        <div className="card">
          <div className="card-title">
            <span>Algorithm Fig. 10: Profiles of Pharmacotherapy for Obesity</span>
            <span className="badge badge-purple">Weight Loss Tiers</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            AACE 2026 tiered anti-obesity medications for adults with T2D or prediabetes with overweight/obesity (BMI &ge;27 kg/m² with comorbidities or &ge;30 kg/m²).
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {/* Tier 1 */}
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="badge badge-green" style={{ fontWeight: 700 }}>Tier 1: Highest Efficacy</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#166534' }}>&gt;15% Weight Loss</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', color: '#14532d', marginBottom: '0.5rem' }}>
                Tirzepatide & Semaglutide 2.4 mg
              </h3>
              <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', color: '#15803d', lineHeight: '1.6' }}>
                <li><strong>Tirzepatide (SURMOUNT-2):</strong> Up to 15.0–20.9% mean weight loss in T2D. Also improves obstructive sleep apnea (SURMOUNT-OSA) and HFpEF (SUMMIT).</li>
                <li><strong>Semaglutide 2.4 mg (STEP-2 / SELECT):</strong> Up to 15% mean weight loss; proven 20% reduction in MACE (SELECT trial).</li>
                <li><strong>Clinical Indication:</strong> Preferred first-line weight-centric agent for T2D with obesity.</li>
              </ul>
            </div>

            {/* Tier 2 */}
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="badge badge-blue" style={{ fontWeight: 700 }}>Tier 2: Moderate Efficacy</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e40af' }}>8–15% Weight Loss</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', color: '#1e3a8a', marginBottom: '0.5rem' }}>
                Qsymia & Saxenda
              </h3>
              <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', color: '#1d4ed8', lineHeight: '1.6' }}>
                <li><strong>Phentermine / Topiramate ER (Qsymia):</strong> 8–10% weight loss. REMS program (teratogenicity risk). Avoid in glaucoma or hyperthyroidism.</li>
                <li><strong>Liraglutide 3.0 mg (Saxenda):</strong> Daily SubQ GLP-1 RA; achieves ~8% mean weight reduction with established safety profile.</li>
              </ul>
            </div>

            {/* Tier 3 */}
            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 'var(--radius-sm)', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="badge badge-purple" style={{ fontWeight: 700 }}>Tier 3: Modest Efficacy</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b21a8' }}>5–8% Weight Loss</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', color: '#581c87', marginBottom: '0.5rem' }}>
                Contrave & Orlistat
              </h3>
              <ul style={{ fontSize: '0.82rem', paddingLeft: '1.2rem', color: '#6b21a8', lineHeight: '1.6' }}>
                <li><strong>Naltrexone / Bupropion (Contrave):</strong> 5–6% weight loss. Useful for food craving control and smoking cessation; contraindicated in seizure disorders or uncontrolled hypertension.</li>
                <li><strong>Orlistat (Xenical):</strong> Gastric/pancreatic lipase inhibitor; 5% weight loss. Gastrointestinal fat malabsorption and fecal urgency limit long-term compliance.</li>
              </ul>
            </div>
          </div>

          {/* Short-Term & Pregnancy Warning Alert */}
          <div style={{ marginTop: '1.25rem', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#9f1239', fontSize: '0.85rem' }}>
              <span>⚠️ Critical Obesity Pharmacotherapy Warnings:</span>
            </div>
            <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.82rem', color: '#881337', lineHeight: '1.5' }}>
              1. <strong>Phentermine Monotherapy:</strong> Approved for short-term use only (&le;3 months, Schedule IV). Requires close monitoring of heart rate and blood pressure; avoid in CAD.
              <br />
              2. <strong>Absolute Pregnancy Contraindication:</strong> All anti-obesity agents are contraindicated during pregnancy due to potential fetal toxicity and maternal-fetal nutritional deprivation.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
