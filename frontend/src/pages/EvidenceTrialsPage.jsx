import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function EvidenceTrialsPage() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const landmarkTrials = [
    {
      id: 'DAPA-HF',
      name: 'DAPA-HF Trial',
      citation: 'McMurray JJV, et al. N Engl J Med. 2019;381(21):1995-2008.',
      domain: 'HF',
      domainLabel: 'Heart Failure (HFrEF)',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Dapagliflozin 10 mg QD vs. Placebo',
      sampleSize: '4,744 patients (42% with T2D)',
      primaryEndpoint: 'Worsening HF (hospitalization or urgent visit) or CV death',
      hr: '0.74 (95% CI: 0.65–0.85)',
      pValue: 'p < 0.001',
      rrr: '26% Relative Risk Reduction',
      keyFindings: 'Consistent 26% reduction in HF worsening or CV death regardless of baseline T2D status. All-cause mortality reduced by 17%. Established SGLT2i as cornerstone 4-pillar HFrEF therapy.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 1: Strongly recommended for all adults with T2D and Heart Failure independent of baseline A1C.'
    },
    {
      id: 'EMPEROR-Reduced',
      name: 'EMPEROR-Reduced Trial',
      citation: 'Packer M, et al. N Engl J Med. 2020;383(15):1413-1424.',
      domain: 'HF',
      domainLabel: 'Heart Failure (HFrEF)',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Empagliflozin 10 mg QD vs. Placebo',
      sampleSize: '3,730 patients (50% with T2D)',
      primaryEndpoint: 'Cardiovascular death or hospitalization for heart failure',
      hr: '0.75 (95% CI: 0.65–0.86)',
      pValue: 'p < 0.001',
      rrr: '25% Relative Risk Reduction',
      keyFindings: 'Significantly reduced CV death and HF hospitalizations by 25%. Slower rate of decline in eGFR over time (-0.55 vs -2.28 mL/min/1.73m²/yr).',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 1: SGLT2i cornerstone organ-protective therapy for HFrEF.'
    },
    {
      id: 'EMPEROR-Preserved',
      name: 'EMPEROR-Preserved Trial',
      citation: 'Anker SD, et al. N Engl J Med. 2021;385(16):1451-1461.',
      domain: 'HF',
      domainLabel: 'Heart Failure (HFpEF)',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Empagliflozin 10 mg QD vs. Placebo in HF with EF > 40%',
      sampleSize: '5,988 patients (49% with T2D)',
      primaryEndpoint: 'Cardiovascular death or hospitalization for heart failure',
      hr: '0.79 (95% CI: 0.69–0.90)',
      pValue: 'p < 0.001',
      rrr: '21% Relative Risk Reduction',
      keyFindings: 'First trial to demonstrate a definitive breakthrough in HFpEF, driven mainly by a 29% reduction in HF hospitalizations. Benefit observed with or without diabetes.',
      aaceGuideline: 'AACE 2026 Figure 6: SGLT2i recommended across the entire ejection fraction spectrum in heart failure.'
    },
    {
      id: 'DELIVER',
      name: 'DELIVER Trial',
      citation: 'Solomon SD, et al. N Engl J Med. 2022;387(12):1089-1098.',
      domain: 'HF',
      domainLabel: 'Heart Failure (HFmrEF / HFpEF)',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Dapagliflozin 10 mg QD vs. Placebo in HF with EF > 40%',
      sampleSize: '6,263 patients (45% with T2D)',
      primaryEndpoint: 'Worsening heart failure or cardiovascular death',
      hr: '0.82 (95% CI: 0.73–0.92)',
      pValue: 'p < 0.001',
      rrr: '18% Relative Risk Reduction',
      keyFindings: 'Confirmed class effect in mildly reduced and preserved ejection fraction, including patients with improved EF. Symptom burden improved significantly on KCCQ.',
      aaceGuideline: 'AACE 2026 Figure 6: SGLT2i initiation indicated in all subtypes of clinical heart failure.'
    },
    {
      id: 'CREDENCE',
      name: 'CREDENCE Trial',
      citation: 'Perkovic V, et al. N Engl J Med. 2019;380(24):2295-2306.',
      domain: 'CKD',
      domainLabel: 'Chronic Kidney Disease (DKD)',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Canagliflozin 100 mg QD vs. Placebo on background ACEi/ARB',
      sampleSize: '4,401 T2D patients with eGFR 30–90 and UACR 300–5000 mg/g',
      primaryEndpoint: 'ESRD, doubling of serum creatinine, or renal/CV death',
      hr: '0.70 (95% CI: 0.59–0.82)',
      pValue: 'p = 0.00001',
      rrr: '30% Relative Risk Reduction',
      keyFindings: '30% reduction in renal-specific composite endpoint; 39% reduction in risk of ESRD. HF hospitalization reduced by 39%. First dedicated renal outcome trial for SGLT2i.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 2: Primary renal organ protection; initiate down to eGFR ≥20 mL/min/1.73m².'
    },
    {
      id: 'DAPA-CKD',
      name: 'DAPA-CKD Trial',
      citation: 'Heerspink HJL, et al. N Engl J Med. 2020;383(15):1436-1446.',
      domain: 'CKD',
      domainLabel: 'Chronic Kidney Disease',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Dapagliflozin 10 mg QD vs. Placebo in CKD (eGFR 25–75, UACR 200–5000)',
      sampleSize: '4,304 patients (67% with T2D)',
      primaryEndpoint: 'Sustained ≥50% eGFR decline, ESRD, or renal/CV death',
      hr: '0.61 (95% CI: 0.51–0.72)',
      pValue: 'p < 0.001',
      rrr: '39% Relative Risk Reduction',
      keyFindings: 'Profound 39% reduction in primary renal/CV outcome. All-cause mortality reduced by 31% (HR 0.69). Trial stopped early for overwhelming efficacy.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 2: Indicated for CKD with albuminuria; slows kidney disease progression.'
    },
    {
      id: 'EMPA-KIDNEY',
      name: 'EMPA-KIDNEY Trial',
      citation: 'Herrington WG, et al. N Engl J Med. 2023;388(2):117-127.',
      domain: 'CKD',
      domainLabel: 'Chronic Kidney Disease',
      drugClass: 'SGLT2 Inhibitor',
      intervention: 'Empagliflozin 10 mg QD vs. Placebo (eGFR 20–45 or eGFR 45–90 with UACR ≥200)',
      sampleSize: '6,609 patients (46% with T2D)',
      primaryEndpoint: 'Kidney disease progression or cardiovascular death',
      hr: '0.72 (95% CI: 0.64–0.82)',
      pValue: 'p < 0.001',
      rrr: '28% Relative Risk Reduction',
      keyFindings: 'Extended renal benefit to lower eGFR ranges down to 20 mL/min/1.73m² and patients without macroalbuminuria. All-cause hospitalizations reduced by 14%.',
      aaceGuideline: 'AACE 2026 Figure 6: Broad renal protective indication down to eGFR ≥20 mL/min/1.73m².'
    },
    {
      id: 'FLOW',
      name: 'FLOW Trial',
      citation: 'Perkovic V, et al. N Engl J Med. 2024;391(2):109-121.',
      domain: 'CKD',
      domainLabel: 'Chronic Kidney Disease (DKD)',
      drugClass: 'GLP-1 Receptor Agonist',
      intervention: 'Semaglutide 1.0 mg weekly SubQ vs. Placebo in T2D and CKD',
      sampleSize: '3,533 T2D patients with eGFR 50–75 & UACR >300 or eGFR 25–50 & UACR >100',
      primaryEndpoint: 'Persistent ≥50% eGFR decline, kidney failure, or renal/CV death',
      hr: '0.76 (95% CI: 0.66–0.88)',
      pValue: 'p = 0.0003',
      rrr: '24% Relative Risk Reduction',
      keyFindings: 'First dedicated renal outcome trial for a GLP-1 RA. 24% reduction in major kidney disease events; 18% reduction in MACE; 20% reduction in all-cause mortality.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 2: Semaglutide explicitly recommended for renal protection in T2D patients with CKD.'
    },
    {
      id: 'LEADER',
      name: 'LEADER Trial',
      citation: 'Marso SP, et al. N Engl J Med. 2016;375(4):311-322.',
      domain: 'ASCVD',
      domainLabel: 'Established ASCVD',
      drugClass: 'GLP-1 Receptor Agonist',
      intervention: 'Liraglutide 1.8 mg QD SubQ vs. Placebo',
      sampleSize: '9,340 T2D patients at high CV risk',
      primaryEndpoint: '3-point MACE (CV death, nonfatal MI, nonfatal stroke)',
      hr: '0.87 (95% CI: 0.78–0.97)',
      pValue: 'p = 0.01 for superiority',
      rrr: '13% Relative Risk Reduction in MACE',
      keyFindings: 'Significant 13% reduction in 3-point MACE; 22% reduction in CV death (HR 0.78, p=0.007); 15% reduction in all-cause mortality.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 3: GLP-1 RA with proven CVD benefit recommended for all T2D adults with established ASCVD.'
    },
    {
      id: 'SUSTAIN-6',
      name: 'SUSTAIN-6 Trial',
      citation: 'Marso SP, et al. N Engl J Med. 2016;375(19):1834-1844.',
      domain: 'ASCVD',
      domainLabel: 'Established ASCVD',
      drugClass: 'GLP-1 Receptor Agonist',
      intervention: 'Semaglutide 0.5 mg / 1.0 mg weekly SubQ vs. Placebo',
      sampleSize: '3,297 T2D patients with high CV risk',
      primaryEndpoint: '3-point MACE',
      hr: '0.74 (95% CI: 0.58–0.95)',
      pValue: 'p < 0.001 for non-inferiority; p = 0.02 for superiority',
      rrr: '26% Relative Risk Reduction in MACE',
      keyFindings: 'Profound 26% reduction in 3-point MACE, driven largely by a 39% reduction in nonfatal stroke (HR 0.61, p=0.04). New or worsening nephropathy reduced by 36%.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 3: Semaglutide preferred GLP-1 RA for ASCVD and ischemic stroke risk reduction.'
    },
    {
      id: 'REWIND',
      name: 'REWIND Trial',
      citation: 'Gerstein HC, et al. Lancet. 2019;394(10193):121-130.',
      domain: 'ASCVD',
      domainLabel: 'Primary & Secondary Prevention',
      drugClass: 'GLP-1 Receptor Agonist',
      intervention: 'Dulaglutide 1.5 mg weekly SubQ vs. Placebo',
      sampleSize: '9,901 T2D patients (69% without prior CV event; primary prevention)',
      primaryEndpoint: '3-point MACE',
      hr: '0.88 (95% CI: 0.79–0.99)',
      pValue: 'p = 0.026',
      rrr: '12% Relative Risk Reduction in MACE',
      keyFindings: 'Demonstrated MACE reduction in a predominantly primary prevention cohort (longest follow-up of 5.4 years). Significant 24% reduction in ischemic stroke (HR 0.76).',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 3: Dulaglutide recommended for broad cardiovascular risk reduction.'
    },
    {
      id: 'SELECT',
      name: 'SELECT Trial',
      citation: 'Lincoff AM, et al. N Engl J Med. 2023;389(24):2221-2232.',
      domain: 'ASCVD',
      domainLabel: 'Overweight / Obesity & Established CVD',
      drugClass: 'GLP-1 Receptor Agonist (High-Dose)',
      intervention: 'Semaglutide 2.4 mg weekly SubQ vs. Placebo in non-diabetic overweight/obese adults with CVD',
      sampleSize: '17,604 patients with BMI ≥27 and established CVD',
      primaryEndpoint: '3-point MACE',
      hr: '0.80 (95% CI: 0.72–0.90)',
      pValue: 'p < 0.001',
      rrr: '20% Relative Risk Reduction in MACE',
      keyFindings: 'Semaglutide 2.4 mg demonstrated a 20% reduction in MACE in patients with preexisting CV disease and overweight/obesity. Confirms weight-loss independent cardioprotection.',
      aaceGuideline: 'AACE 2026 Figure 10: Semaglutide 2.4 mg Tier 1 anti-obesity agent with proven cardiovascular event reduction.'
    },
    {
      id: 'SURMOUNT-2',
      name: 'SURMOUNT-2 Trial',
      citation: 'Garvey WT, et al. Lancet. 2023;402(10402):613-626.',
      domain: 'OBESITY',
      domainLabel: 'Obesity & Type 2 Diabetes',
      drugClass: 'Dual GIP/GLP-1 Receptor Agonist',
      intervention: 'Tirzepatide 10 mg / 15 mg weekly SubQ vs. Placebo',
      sampleSize: '938 adults with T2D and BMI ≥27 kg/m²',
      primaryEndpoint: 'Percent change in body weight and ≥5% weight loss at 72 weeks',
      hr: 'Up to -15.7% (15 mg dose) mean weight reduction',
      pValue: 'p < 0.0001',
      rrr: '81.6% achieved ≥5% weight reduction',
      keyFindings: 'Unprecedented weight reduction in adults with T2D (mean 15.6 kg / 34.4 lbs). A1C reduction of up to -2.1%. 49–65% achieved A1C < 5.7% (normoglycemia).',
      aaceGuideline: 'AACE 2026 Figure 10 Tier 1: Highest efficacy anti-obesity therapy (>15% weight loss) for T2D.'
    },
    {
      id: 'STEP-2',
      name: 'STEP-2 Trial',
      citation: 'Davies M, et al. Lancet. 2021;397(10278):971-984.',
      domain: 'OBESITY',
      domainLabel: 'Obesity & Type 2 Diabetes',
      drugClass: 'GLP-1 Receptor Agonist',
      intervention: 'Semaglutide 2.4 mg weekly SubQ vs. 1.0 mg vs. Placebo',
      sampleSize: '1,210 adults with T2D and overweight/obesity',
      primaryEndpoint: 'Percent change in body weight at 68 weeks',
      hr: '-9.6% mean weight reduction (vs -3.4% placebo)',
      pValue: 'p < 0.0001',
      rrr: '68.8% achieved ≥5% weight loss',
      keyFindings: 'Semaglutide 2.4 mg produced superior weight loss compared to standard 1.0 mg diabetes dose, accompanied by robust glycemic control (mean A1C change -1.6%).',
      aaceGuideline: 'AACE 2026 Figure 10 Tier 1: Dual glycemic and obesity efficacy.'
    },
    {
      id: 'SYNERGY-NASH',
      name: 'SYNERGY-NASH Trial',
      citation: 'Sanyal AJ, et al. N Engl J Med. 2024;391(6):499-510.',
      domain: 'MASLD',
      domainLabel: 'MASH & Metabolic Liver Disease',
      drugClass: 'Dual GIP/GLP-1 Receptor Agonist',
      intervention: 'Tirzepatide 5 mg / 10 mg / 15 mg weekly SubQ vs. Placebo',
      sampleSize: '190 adults with biopsy-proven MASH with fibrosis (Stage F2/F3)',
      primaryEndpoint: 'Resolution of MASH without worsening of fibrosis at 52 weeks',
      hr: '51.8% to 74.0% resolution across Tirzepatide doses vs. 12.6% Placebo',
      pValue: 'p < 0.001',
      rrr: 'Odds Ratio ~11.6 for MASH resolution',
      keyFindings: 'Up to 74% of patients treated with Tirzepatide achieved complete resolution of steatohepatitis without fibrosis worsening. Fibrosis improvement of ≥1 stage achieved in up to 55%.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 5: Tirzepatide strongly recommended for T2D patients with MASLD/MASH.'
    },
    {
      id: 'REDUCE-IT',
      name: 'REDUCE-IT Trial',
      citation: 'Bhatt DL, et al. N Engl J Med. 2019;380(1):11-22.',
      domain: 'LIPIDS',
      domainLabel: 'Hypertriglyceridemia on Statin',
      drugClass: 'Purified EPA (Icosapent Ethyl)',
      intervention: 'Icosapent Ethyl (IPE) 4 g/day vs. Mineral Oil Placebo on Statin',
      sampleSize: '8,179 patients (58% with T2D) with established CVD or diabetes + risk factors, and TG 135–499 mg/dL',
      primaryEndpoint: '5-point MACE (CV death, nonfatal MI, nonfatal stroke, revascularization, unstable angina)',
      hr: '0.75 (95% CI: 0.68–0.83)',
      pValue: 'p < 0.001',
      rrr: '25% Relative Risk Reduction in MACE',
      keyFindings: 'Demonstrated 25% reduction in major ischemic events and 20% reduction in CV death (p=0.03). Absolute risk reduction of 4.8% (NNT = 21 over 4.9 years).',
      aaceGuideline: 'AACE 2026 Figure 4 & Table 2: IPE 4 g/day recommended for patients on maximally tolerated statin with fasting TG 150–499 mg/dL and established ASCVD.'
    },
    {
      id: 'IRIS',
      name: 'IRIS Trial',
      citation: 'Kernan WN, et al. N Engl J Med. 2016;374(14):1321-1331.',
      domain: 'STROKE',
      domainLabel: 'Ischemic Stroke & Insulin Resistance',
      drugClass: 'Thiazolidinedione',
      intervention: 'Pioglitazone (titrated to 45 mg QD) vs. Placebo in patients with recent ischemic stroke/TIA and insulin resistance',
      sampleSize: '3,876 non-diabetic adults with insulin resistance (HOMA-IR > 3.0)',
      primaryEndpoint: 'Fatal or nonfatal stroke or MI',
      hr: '0.76 (95% CI: 0.62–0.93)',
      pValue: 'p = 0.007',
      rrr: '24% Relative Risk Reduction',
      keyFindings: '24% reduction in recurrent stroke or myocardial infarction over 4.8 years. Also reduced progression to diabetes by 52% (HR 0.48). Required monitoring for weight gain and peripheral edema.',
      aaceGuideline: 'AACE 2026 Figure 6 Priority 4: Pioglitazone recommended for secondary prevention following ischemic stroke/TIA in patients without heart failure.'
    },
    {
      id: 'VERIFY',
      name: 'VERIFY Trial',
      citation: 'Matthews DR, et al. Lancet. 2019;394(10203):1019-1029.',
      domain: 'GLYCEMIA',
      domainLabel: 'Early Glycemic Durability',
      drugClass: 'Early Dual Combination',
      intervention: 'Initial Metformin + Vildagliptin vs. Metformin monotherapy with sequential stepwise addition upon failure',
      sampleSize: '2,001 newly diagnosed T2D adults with A1C 6.5–7.5%',
      primaryEndpoint: 'Time to initial primary treatment failure (two consecutive A1C ≥ 7.0%)',
      hr: '0.51 (95% CI: 0.45–0.58)',
      pValue: 'p < 0.0001',
      rrr: '49% Reduction in Treatment Failure Rate',
      keyFindings: 'Initial early combination therapy prolonged time to primary treatment failure by more than double (61.9 months vs. 36.1 months). Delayed the need for subsequent therapeutic intensification.',
      aaceGuideline: 'AACE 2026 Algorithm Fig. 7 & Principles Fig. 1: Mandates early combination therapy for A1C ≥7.5% to preserve beta-cell function and overcome therapeutic inertia.'
    }
  ];

  const filteredTrials = landmarkTrials.filter((t) => {
    const matchesCategory = activeCategory === 'ALL' || t.domain === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.citation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.drugClass.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.keyFindings.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      {/* Header Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0284c7 100%)', color: '#ffffff', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Dashboard D: Evidence Summary & Landmark Trials Library
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, marginTop: '0.4rem' }}>
              Landmark Outcome Trials & Evidence Base
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem' }}>
              Complete traceability to 18 peer-reviewed clinical outcome trials establishing cardiorenal & metabolic benefits
            </p>
          </div>
          <Link to="/assessment" className="btn btn-secondary" style={{ background: '#ffffff', color: '#0f766e', fontWeight: 700, border: 'none' }}>
            + Test Against Patient Case
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              className={`btn ${activeCategory === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('ALL')}
            >
              All Trials ({landmarkTrials.length})
            </button>
            <button
              className={`btn ${activeCategory === 'HF' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('HF')}
            >
              Heart Failure
            </button>
            <button
              className={`btn ${activeCategory === 'CKD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('CKD')}
            >
              Kidney (CKD)
            </button>
            <button
              className={`btn ${activeCategory === 'ASCVD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('ASCVD')}
            >
              ASCVD / MACE
            </button>
            <button
              className={`btn ${activeCategory === 'OBESITY' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('OBESITY')}
            >
              Obesity
            </button>
            <button
              className={`btn ${activeCategory === 'MASLD' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('MASLD')}
            >
              MASLD / MASH
            </button>
            <button
              className={`btn ${activeCategory === 'LIPIDS' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('LIPIDS')}
            >
              Lipids (IPE)
            </button>
            <button
              className={`btn ${activeCategory === 'STROKE' ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => setActiveCategory('STROKE')}
            >
              Stroke (IRIS)
            </button>
          </div>

          {/* Search Input */}
          <div style={{ minWidth: '240px' }}>
            <input
              type="text"
              className="form-input"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}
              placeholder="Search by trial name, drug, or endpoint..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Trials Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
        {filteredTrials.map((trial) => (
          <div
            key={trial.id}
            className="card"
            style={{
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderTop: '4px solid var(--primary)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', margin: 0, fontFamily: 'var(--font-heading)' }}>
                    {trial.name}
                  </h3>
                  <span className="badge badge-teal" style={{ fontSize: '0.7rem', marginTop: '0.2rem' }}>
                    {trial.domainLabel}
                  </span>
                </div>
                <span className="badge badge-blue" style={{ fontSize: '0.72rem' }}>
                  {trial.drugClass}
                </span>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontStyle: 'italic' }}>
                {trial.citation}
              </div>

              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                <div><strong>Intervention:</strong> {trial.intervention}</div>
                <div style={{ marginTop: '0.2rem' }}><strong>Population:</strong> {trial.sampleSize}</div>
                <div style={{ marginTop: '0.2rem' }}><strong>Primary Endpoint:</strong> {trial.primaryEndpoint}</div>
              </div>

              {/* Statistical Metrics Strip */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ background: '#dcfce7', color: '#166534', padding: '0.35rem 0.65rem', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 700 }}>
                  HR: {trial.hr}
                </div>
                <div style={{ background: '#f0fdfa', color: '#0f766e', padding: '0.35rem 0.65rem', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 700 }}>
                  {trial.pValue}
                </div>
                <div style={{ background: '#eff6ff', color: '#1e40af', padding: '0.35rem 0.65rem', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 700 }}>
                  {trial.rrr}
                </div>
              </div>

              <p style={{ fontSize: '0.82rem', color: '#334155', lineHeight: '1.5', margin: '0 0 0.75rem 0' }}>
                {trial.keyFindings}
              </p>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', fontSize: '0.75rem', color: '#0f766e', background: '#f0fdfa', padding: '0.65rem', borderRadius: 'var(--radius-sm)' }}>
              <strong>AACE 2026 Consensus Translation:</strong> {trial.aaceGuideline}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
