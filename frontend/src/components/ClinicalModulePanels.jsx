import React, { useMemo, useState } from 'react';
import {
  IconActivity,
  IconAlert,
  IconCheckCircle,
  IconHeart,
  IconInfo,
  IconPill,
  IconScale,
  IconShield,
  IconShieldAlert,
  IconSyringe
} from './Icons';
import { fixSymbols } from '../utils/fixSymbols';
import './ClinicalModules.css';

/* ---------- formatting helpers ---------- */

const clean = (val) => fixSymbols(val);

function humanizeEnum(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAscvd\b/g, 'ASCVD')
    .replace(/\bCkd\b/g, 'CKD')
    .replace(/\bHf\b/g, 'HF')
    .replace(/\bBp\b/g, 'BP')
    .replace(/\bTg\b/g, 'TG')
    .replace(/\bLdl\b/g, 'LDL')
    .replace(/\bBmi\b/g, 'BMI')
    .replace(/\bT2d\b/g, 'T2D')
    .replace(/\bRsv\b/g, 'RSV')
    .replace(/\bA1c\b/g, 'A1C');
}

function splitParen(raw) {
  const s = (raw || '').trim();
  const m = s.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  return m ? { main: m[1].trim(), note: m[2].trim() } : { main: s, note: '' };
}

function parseRuleLine(raw) {
  const s = (raw || '').trim();
  const idx = s.indexOf(':');
  if (idx > 0 && idx < 38) {
    return { trigger: s.slice(0, idx).trim(), action: s.slice(idx + 1).trim() };
  }
  return { trigger: '', action: s };
}

function parseStepLine(raw, fallbackIdx) {
  const s = (raw || '').trim();
  const m = s.match(/^(Step\s*\d+)(?:\s*\(([^)]+)\))?:\s*(.+)$/i);
  if (m) {
    return {
      label: m[1].replace(/\s+/g, ' '),
      body: m[2] ? `${m[2]} — ${m[3]}` : m[3]
    };
  }
  if (/finerenone/i.test(s)) {
    return { label: 'Bonus', body: s, special: true };
  }
  return { label: `Step ${fallbackIdx}`, body: s };
}

/* ---------- 1. BP & Lipids (Figures 4 & 5) ---------- */

export function CardioPreventionPanel({ result: rawResult }) {
  const r = clean(rawResult || {});
  const lipid = r.module4Dyslipidemia;
  const htn = r.module5Hypertension;

  const ldlVal = r.ldl != null ? Number(r.ldl) : null;
  const tgVal = r.triglycerides != null ? Number(r.triglycerides) : null;
  const sbpVal = r.systolicBp != null ? Number(r.systolicBp) : null;
  const dbpVal = r.diastolicBp != null ? Number(r.diastolicBp) : null;

  // Lipid derived tones
  const riskRaw = (lipid?.riskCategory || '').toUpperCase();
  const riskTone = riskRaw.includes('VERY_HIGH') || riskRaw.includes('EXTREME') ? 'bad' : riskRaw.includes('HIGH') ? 'warn' : 'info';
  const riskParts = splitParen(lipid?.riskCategory);
  const riskDisplay = riskParts.main ? `${humanizeEnum(riskParts.main)}${riskParts.note ? ` · ${riskParts.note}` : ''}` : '';

  const ldlGoalNum = (lipid?.ldlGoal || '').match(/<(\d+)/)?.[1];
  const ldlAtGoal = ldlVal != null && ldlGoalNum != null ? ldlVal < Number(ldlGoalNum) : null;
  const ldlTone = ldlAtGoal == null ? 'info' : ldlAtGoal ? 'good' : 'bad';

  const tgParts = splitParen(lipid?.triglycerideAssessment);
  const tgTone =
    (lipid?.triglycerideAssessment || '').toLowerCase().includes('severe')
      ? 'bad'
      : (lipid?.triglycerideAssessment || '').toLowerCase().includes('elevated')
        ? 'warn'
        : tgVal != null
          ? 'good'
          : 'neutral';

  // HTN derived tones
  const bpClassRaw = (htn?.bpClassification || '').toUpperCase();
  const bpTone = bpClassRaw.includes('STAGE 2')
    ? 'bad'
    : bpClassRaw.includes('STAGE 1') || bpClassRaw.includes('ELEVATED')
      ? 'warn'
      : bpClassRaw.includes('OPTIMAL') || bpClassRaw.includes('NORMAL')
        ? 'good'
        : 'neutral';
  const bpParts = splitParen(htn?.bpClassification);
  const bpDisplay = bpParts.main ? humanizeEnum(bpParts.main) : '';

  const bpTargetMatch = (htn?.targetBp || '').match(/<(\d+)\/(\d+)/);
  const bpAtGoal =
    sbpVal != null && dbpVal != null && bpTargetMatch
      ? sbpVal < Number(bpTargetMatch[1]) && dbpVal < Number(bpTargetMatch[2])
      : null;

  const htnSteps = (htn?.addOnTherapySteps || []).map((s, i) => parseStepLine(s, i + 2));

  if (!lipid && !htn) {
    return <div className="cm-empty">Cardiovascular prevention data (BP &amp; Lipids) is not available for this assessment.</div>;
  }

  return (
    <div className="cm">
      <div className="cm-grid-2">
        {/* DYSLIPIDEMIA (FIG. 4) */}
        <section className={`card cm-card is-${riskTone === 'bad' ? 'bad' : riskTone === 'warn' ? 'warn' : 'info'}`}>
          <header className="cm-card-head">
            <div className="cm-head-left">
              <span className="cm-head-icon" aria-hidden="true">
                <IconActivity size={17} />
              </span>
              <div>
                <h3>Dyslipidemia &amp; ASCVD</h3>
                <div className="cm-card-sub">Lipid risk reduction · AACE Fig. 4 &amp; Table 2</div>
              </div>
            </div>
            {riskDisplay && (
              <span className={`cm-pill cm-tone-${riskTone}`}>
                <span className="cm-dot" aria-hidden="true" />
                {riskParts.main ? humanizeEnum(riskParts.main) : riskDisplay}
              </span>
            )}
          </header>

          {lipid ? (
            <div className="cm-card-body">
              <div className="cm-kpi-row">
                <div className={`cm-kpi cm-tone-${ldlTone}`}>
                  <div className="cm-kpi-lbl">
                    <span>LDL-C target</span>
                    {ldlAtGoal != null && (
                      <span className="cm-kpi-tag">{ldlAtGoal ? 'At goal' : 'Above goal'}</span>
                    )}
                  </div>
                  <div className="cm-kpi-val">{lipid.ldlGoal || 'Not specified'}</div>
                  {ldlVal != null && <div className="cm-kpi-sub">Current LDL-C: {ldlVal} mg/dL</div>}
                </div>

                <div className={`cm-kpi cm-tone-${tgTone}`}>
                  <div className="cm-kpi-lbl">
                    <span>Triglycerides</span>
                    {tgVal != null && <span className="cm-kpi-tag">{tgVal} mg/dL</span>}
                  </div>
                  <div className="cm-kpi-val">{tgParts.main || 'Not assessed'}</div>
                  {tgParts.note && <div className="cm-kpi-sub">{tgParts.note}</div>}
                </div>
              </div>

              {lipid.primaryStatinRecommendation && (
                <div className="cm-directive">
                  <div className="cm-directive-lbl">Recommended statin therapy</div>
                  <div className="cm-directive-txt">{lipid.primaryStatinRecommendation}</div>
                </div>
              )}

              {(lipid.nonStatinAddOns || []).length > 0 && (
                <div>
                  <div className="cm-subhead">Non-statin intensification</div>
                  <ol className="cm-steps">
                    {lipid.nonStatinAddOns.map((item, idx) => (
                      <li key={idx} className="cm-step">
                        <span className="cm-step-num">{idx + 1}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {(lipid.triglycerideActions || []).length > 0 && (
                <div className={`cm-box cm-tone-${tgTone === 'bad' ? 'bad' : 'warn'}`}>
                  <div className="cm-box-head">
                    <IconAlert size={13} /> Triglyceride actions
                  </div>
                  <ul className="cm-box-list">
                    {lipid.triglycerideActions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(lipid.lifestyleAndSecondaryAdvice || []).length > 0 && (
                <div>
                  <div className="cm-subhead">Statin intolerance &amp; lifestyle</div>
                  <div className="cm-chips">
                    {lipid.lifestyleAndSecondaryAdvice.map((tip, idx) => (
                      <span key={idx} className="cm-chip">
                        {tip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="cm-card-body">
              <div className="cm-empty">Lipid assessment not available.</div>
            </div>
          )}
        </section>

        {/* HYPERTENSION (FIG. 5) */}
        <section className={`card cm-card is-${bpTone === 'bad' ? 'bad' : bpTone === 'warn' ? 'warn' : bpTone === 'good' ? 'good' : 'info'}`}>
          <header className="cm-card-head">
            <div className="cm-head-left">
              <span className="cm-head-icon is-blue" aria-hidden="true">
                <IconHeart size={17} />
              </span>
              <div>
                <h3>Hypertension</h3>
                <div className="cm-card-sub">Blood pressure management · AACE Fig. 5</div>
              </div>
            </div>
            {bpDisplay && (
              <span className={`cm-pill cm-tone-${bpTone}`}>
                <span className="cm-dot" aria-hidden="true" />
                {bpDisplay}
              </span>
            )}
          </header>

          {htn ? (
            <div className="cm-card-body">
              <div className="cm-kpi-row">
                <div className="cm-kpi cm-tone-info">
                  <div className="cm-kpi-lbl"><span>Target BP</span></div>
                  <div className="cm-kpi-val">{htn.targetBp || 'Not specified'}</div>
                </div>

                <div className={`cm-kpi cm-tone-${bpAtGoal == null ? bpTone : bpAtGoal ? 'good' : 'bad'}`}>
                  <div className="cm-kpi-lbl">
                    <span>Current BP</span>
                    {bpAtGoal != null && (
                      <span className="cm-kpi-tag">{bpAtGoal ? 'At target' : 'Above target'}</span>
                    )}
                  </div>
                  <div className="cm-kpi-val is-lg">
                    {sbpVal != null && dbpVal != null ? `${sbpVal}/${dbpVal} mmHg` : bpParts.note || 'Not recorded'}
                  </div>
                </div>
              </div>

              {htn.initialTherapyRecommendation && (
                <div className="cm-directive">
                  <div className="cm-directive-lbl">First-line directive</div>
                  <div className="cm-directive-txt">{htn.initialTherapyRecommendation}</div>
                </div>
              )}

              {htnSteps.length > 0 && (
                <div>
                  <div className="cm-subhead">Stepwise add-on titration (q2–3 mo)</div>
                  <ul className="cm-timeline">
                    {htnSteps.map((step, idx) => (
                      <li key={idx} className="cm-tl-item">
                        <span
                          className="cm-tl-badge"
                          style={
                            step.special
                              ? { background: '#f0fdfa', borderColor: '#99f6e4', color: '#0f766e' }
                              : undefined
                          }
                        >
                          {step.label}
                        </span>
                        <div className="cm-tl-body">{step.body}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(htn.cautionsAndContraindications || []).length > 0 && (
                <div className="cm-box cm-tone-bad">
                  <div className="cm-box-head">
                    <IconShieldAlert size={13} /> Safety guardrails
                  </div>
                  <ul className="cm-box-list">
                    {htn.cautionsAndContraindications.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(htn.lifestyleGuidance || []).length > 0 && (
                <div>
                  <div className="cm-subhead">Lifestyle guidance</div>
                  <div className="cm-chips">
                    {htn.lifestyleGuidance.map((tip, idx) => (
                      <span key={idx} className="cm-chip">
                        {tip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="cm-card-body">
              <div className="cm-empty">Hypertension assessment not available.</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- 2. Insulin Initiation & Titration (Figure 8) ---------- */

export function InsulinPathwayPanel({ result: rawResult }) {
  const r = clean(rawResult || {});
  const ins = r.module8Insulin;

  if (!ins) {
    return <div className="cm-empty">Insulin evaluation is not available for this assessment.</div>;
  }

  const indicated = !!ins.insulinIndicated;
  const triggerParts = splitParen(ins.clinicalTrigger);
  const triggerText = triggerParts.main ? humanizeEnum(triggerParts.main) : 'Evaluation complete';
  const titrationSteps = (ins.adjustableTitrationSteps || []).map(parseRuleLine);
  const hypoRules = (ins.hypoglycemiaSafetyRules || []).map(parseRuleLine);
  const coTherapy = ins.coTherapyDirectives || [];

  return (
    <div className="cm">
      <section className={`card cm-card is-${indicated ? 'bad' : 'good'}`}>
        <header className="cm-card-head">
          <div className="cm-head-left">
            <span className={`cm-head-icon${indicated ? ' is-red' : ''}`} aria-hidden="true">
              <IconSyringe size={17} />
            </span>
            <div>
              <h3>Insulin Initiation &amp; Titration</h3>
              <div className="cm-card-sub">Basal &amp; prandial pathway · AACE Fig. 8</div>
            </div>
          </div>
          <span className={`cm-pill cm-tone-${indicated ? 'bad' : 'good'}`}>
            <span className="cm-dot" aria-hidden="true" />
            {indicated ? 'Insulin indicated' : 'Non-insulin preferred'}
          </span>
        </header>

        <div className="cm-card-body">
          {/* Trigger Banner */}
          <div className={`cm-box cm-tone-${indicated ? 'info' : 'good'}`}>
            <div className="cm-box-head">
              {indicated ? <IconInfo size={13} /> : <IconCheckCircle size={13} />} Clinical trigger
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              {triggerText}
              {triggerParts.note && (
                <span style={{ fontWeight: 400, color: '#475569' }}> — {triggerParts.note}</span>
              )}
            </div>
            {!indicated && ins.titrationProtocol && (
              <div style={{ marginTop: '0.28rem', fontSize: '0.84rem', color: '#166534' }}>
                {ins.titrationProtocol}
              </div>
            )}
          </div>

          {indicated && (
            <>
              {/* KPI Strip */}
              <div className="cm-kpi-row">
                <div className="cm-kpi cm-tone-info">
                  <div className="cm-kpi-lbl"><span>Starting basal dose</span></div>
                  <div className="cm-kpi-val is-lg">
                    {ins.calculatedStartingDoseUnits != null ? `${ins.calculatedStartingDoseUnits} U/day` : '—'}
                  </div>
                  {ins.startingBasalRegimen && <div className="cm-kpi-sub">{ins.startingBasalRegimen}</div>}
                </div>

                <div className="cm-kpi cm-tone-neutral">
                  <div className="cm-kpi-lbl"><span>Fasting BG target</span></div>
                  <div className="cm-kpi-val is-lg">80–130 mg/dL</div>
                  <div className="cm-kpi-sub">{ins.titrationProtocol || 'Titrate every 2–5 days'}</div>
                </div>

                <div className={`cm-kpi cm-tone-${ins.overbasalizationDetected ? 'bad' : 'good'}`}>
                  <div className="cm-kpi-lbl">
                    <span>Overbasalization</span>
                    <span className="cm-kpi-tag">
                      {ins.overbasalizationDetected ? 'Flagged' : 'Clear'}
                    </span>
                  </div>
                  <div className="cm-kpi-val">
                    {ins.overbasalizationDetected ? 'Above 0.5 U/kg' : 'Standard range'}
                  </div>
                  <div className="cm-kpi-sub">Check BeAM score &gt;50 mg/dL</div>
                </div>
              </div>

              {/* 2-Column Action Area */}
              <div className="cm-grid-2">
                {/* Left: Titration + Prandial */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {titrationSteps.length > 0 && (
                    <div>
                      <div className="cm-subhead">Basal titration protocol (every 2–5 days)</div>
                      <div className="cm-rule-cards">
                        {titrationSteps.map((step, idx) => (
                          <div key={idx} className="cm-rule-card cm-tone-info">
                            {step.trigger ? (
                              <>
                                <span className="cm-rule-trigger">{step.trigger}</span>
                                <span className="cm-rule-action">{step.action}</span>
                              </>
                            ) : (
                              <span className="cm-rule-trigger">{step.action}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {ins.prandialInsulinGuidance && (
                    <div className="cm-directive">
                      <div className="cm-directive-lbl">Prandial insulin progression</div>
                      <div className="cm-directive-txt" style={{ fontWeight: 500, fontSize: '0.86rem' }}>
                        {ins.prandialInsulinGuidance}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Hypo Safety + Co-therapy */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {hypoRules.length > 0 && (
                    <div>
                      <div className="cm-subhead">Hypoglycemia safety de-escalation</div>
                      <div className="cm-rule-cards">
                        {hypoRules.map((rule, idx) => {
                          const urgent = /<40|glucagon/i.test(rule.trigger + ' ' + rule.action);
                          return (
                            <div key={idx} className={`cm-rule-card cm-tone-${urgent ? 'bad' : 'warn'}`}>
                              {rule.trigger ? (
                                <>
                                  <span className="cm-rule-trigger">{rule.trigger}</span>
                                  <span className="cm-rule-action">{rule.action}</span>
                                </>
                              ) : (
                                <span className="cm-rule-trigger">{rule.action}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {coTherapy.length > 0 && (
                    <div className="cm-box cm-tone-neutral">
                      <div className="cm-box-head">
                        <IconPill size={13} /> Co-therapy directives
                      </div>
                      <ul className="cm-box-list">
                        {coTherapy.map((dir, idx) => {
                          const isStop = /discontinue|stop|avoid/i.test(dir);
                          return (
                            <li
                              key={idx}
                              style={isStop ? { color: '#b91c1c', fontWeight: 600 } : undefined}
                            >
                              {dir}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

/* ---------- 3. Obesity Pharmacotherapy (Figure 10) ---------- */

function formatTier(raw) {
  if (!raw) return '';
  const up = raw.toUpperCase();
  if (up.includes('TIER_1')) return 'Tier 1 · Highest efficacy';
  if (up.includes('TIER_2')) return 'Tier 2 · High efficacy';
  if (up.includes('TIER_3')) return 'Tier 3 · Moderate';
  return humanizeEnum(raw);
}

export function ObesityPanel({ result: rawResult }) {
  const r = clean(rawResult || {});
  const ob = r.module10Obesity;

  if (!ob) {
    return <div className="cm-empty">Obesity evaluation is not available for this assessment.</div>;
  }

  const bmiNum = ob.bmi != null ? Number(ob.bmi) : r.bmi != null ? Number(r.bmi) : null;
  const eligible = !!ob.obesityPharmacotherapyEligible;
  const classParts = splitParen(ob.bmiClassification);
  const bmiLabel = classParts.main ? humanizeEnum(classParts.main) : 'BMI assessment';
  // Map BMI 15..45 -> 0..100%
  const bmiPct = bmiNum != null ? Math.max(2, Math.min(98, ((bmiNum - 15) / 30) * 100)) : null;
  const bmiTone = bmiNum == null ? 'neutral' : bmiNum >= 30 ? 'bad' : bmiNum >= 25 ? 'warn' : 'good';
  const meds = ob.rankedMedications || [];
  const safety = ob.mandatorySafetyContraindications || [];

  return (
    <div className="cm">
      <section className={`card cm-card is-${eligible ? 'info' : 'good'}`}>
        <header className="cm-card-head">
          <div className="cm-head-left">
            <span className="cm-head-icon" aria-hidden="true">
              <IconScale size={17} />
            </span>
            <div>
              <h3>Obesity &amp; Adiposity Pharmacotherapy</h3>
              <div className="cm-card-sub">Weight management options · AACE Fig. 10</div>
            </div>
          </div>
          <span className={`cm-pill cm-tone-${eligible ? 'info' : 'good'}`}>
            <span className="cm-dot" aria-hidden="true" />
            {eligible ? 'Pharmacotherapy eligible' : 'Lifestyle foundation'}
          </span>
        </header>

        <div className="cm-card-body">
          {/* KPIs + BMI Spectrum */}
          <div className="cm-kpi-row">
            <div className={`cm-kpi cm-tone-${bmiTone}`}>
              <div className="cm-kpi-lbl">
                <span>Current BMI</span>
                <span className="cm-kpi-tag">{bmiLabel}</span>
              </div>
              <div className="cm-kpi-val is-lg">{bmiNum != null ? `${bmiNum.toFixed(1)} kg/m²` : 'Not recorded'}</div>
              {bmiPct != null && (
                <div className="cm-bmi-wrap" aria-hidden="true">
                  <div className="cm-bmi-bar">
                    <span className="cm-bmi-seg s-under" />
                    <span className="cm-bmi-seg s-normal" />
                    <span className="cm-bmi-seg s-over" />
                    <span className="cm-bmi-seg s-c1" />
                    <span className="cm-bmi-seg s-c2" />
                    <span className="cm-bmi-seg s-c3" />
                    <span className="cm-bmi-pin" style={{ left: `${bmiPct}%` }} />
                  </div>
                  <div className="cm-bmi-ticks">
                    <span>15</span>
                    <span>18.5</span>
                    <span>25</span>
                    <span>30</span>
                    <span>35</span>
                    <span>40+</span>
                  </div>
                </div>
              )}
            </div>

            <div className="cm-kpi cm-tone-info">
              <div className="cm-kpi-lbl"><span>Weight loss target</span></div>
              <div className="cm-kpi-val is-lg">{ob.weightLossTarget || 'Individualize'}</div>
              {ob.lifestyleFoundationSummary && (
                <div className="cm-kpi-sub">{ob.lifestyleFoundationSummary}</div>
              )}
            </div>
          </div>

          {/* Ranked Medications */}
          {meds.length > 0 ? (
            <div>
              <div className="cm-subhead">Ranked anti-obesity pharmacotherapy ({meds.length})</div>
              <div className="cm-med-grid">
                {meds.map((med, idx) => {
                  const isTop = (med.tierRanking || '').toUpperCase().includes('TIER_1');
                  return (
                    <div key={idx} className={`cm-med-card${isTop ? ' is-top' : ''}`}>
                      <div className="cm-med-top">
                        <div className="cm-med-title-row">
                          <span className="cm-rank">#{idx + 1}</span>
                          <span className="cm-med-name">{med.drugName}</span>
                        </div>
                        <div className="cm-med-badges">
                          {med.tierRanking && (
                            <span className={`cm-pill cm-tone-${isTop ? 'good' : 'info'}`}>
                              {formatTier(med.tierRanking)}
                            </span>
                          )}
                          {med.expectedWeightLossPercent && (
                            <span className="cm-loss-badge">{med.expectedWeightLossPercent}</span>
                          )}
                        </div>
                      </div>

                      <div className="cm-med-meta">
                        <span>
                          Class: <strong>{med.drugClass}</strong>
                        </span>
                        <span>
                          Titration: <strong>{med.startingAndMaxDose}</strong>
                        </span>
                      </div>

                      {(med.cardiometabolicBenefits || med.contraindicationsSummary) && (
                        <div className="cm-med-details">
                          {med.cardiometabolicBenefits && (
                            <div className="cm-med-detail is-benefit">
                              <div className="cm-med-detail-lbl">Cardiometabolic benefits</div>
                              <div>{med.cardiometabolicBenefits}</div>
                            </div>
                          )}
                          {med.contraindicationsSummary && (
                            <div className="cm-med-detail is-risk">
                              <div className="cm-med-detail-lbl">Safety &amp; contraindications</div>
                              <div>{med.contraindicationsSummary}</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="cm-box cm-tone-good">
              <div className="cm-box-head">
                <IconCheckCircle size={13} /> Lifestyle approach
              </div>
              <div>
                {ob.lifestyleFoundationSummary || 'Anti-obesity pharmacotherapy is not indicated at this BMI.'}
              </div>
            </div>
          )}

          {/* Mandatory Safety */}
          {safety.length > 0 && (
            <div className="cm-box cm-tone-bad">
              <div className="cm-box-head">
                <IconShieldAlert size={13} /> Mandatory safety screen
              </div>
              <ul className="cm-box-list">
                {safety.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ---------- 4. Vaccines (Figure 11) ---------- */

function classifyVaccineStatus(status = '') {
  const up = status.toUpperCase();
  if (up.includes('STRONGLY')) return { group: 'due', tone: 'bad', label: 'Strongly recommended' };
  if (up.includes('INDICATED') || up.includes('DUE')) return { group: 'due', tone: 'info', label: humanizeEnum(status) };
  if (up.includes('SHARED')) return { group: 'shared', tone: 'warn', label: 'Shared decision' };
  if (up.includes('NOT_INDICATED') || up.includes('AGE_RESTRICTED')) return { group: 'later', tone: 'neutral', label: humanizeEnum(status) };
  return { group: 'due', tone: 'info', label: humanizeEnum(status) };
}

export function VaccinesPanel({ result: rawResult }) {
  const r = clean(rawResult || {});
  const vacData = r.module11Vaccines;
  const [filter, setFilter] = useState('all');

  if (!vacData) {
    return <div className="cm-empty">Vaccination evaluation is not available for this assessment.</div>;
  }

  const schedule = (vacData.vaccineSchedule || []).map((v) => ({
    ...v,
    meta: classifyVaccineStatus(v.status)
  }));
  const standards = vacData.clinicalPracticeStandards || [];

  const counts = {
    strong: schedule.filter((v) => v.meta.tone === 'bad').length,
    due: schedule.filter((v) => v.meta.group === 'due').length,
    shared: schedule.filter((v) => v.meta.group === 'shared').length,
    later: schedule.filter((v) => v.meta.group === 'later').length
  };
  const total = schedule.length || 1;

  const visible =
    filter === 'all' ? schedule : schedule.filter((v) => v.meta.group === filter);

  return (
    <div className="cm">
      <section className="card cm-card is-info">
        <header className="cm-card-head">
          <div className="cm-head-left">
            <span className="cm-head-icon is-blue" aria-hidden="true">
              <IconShield size={17} />
            </span>
            <div>
              <h3>Immunization Schedule</h3>
              <div className="cm-card-sub">Adult diabetes vaccines · AACE Fig. 11</div>
            </div>
          </div>
          <span className="cm-pill cm-tone-info">
            <span className="cm-dot" aria-hidden="true" />
            {vacData.vaccinesDueCount ?? counts.due} due / indicated
          </span>
        </header>

        <div className="cm-card-body">
          {/* Proportional meter */}
          {schedule.length > 0 && (
            <div className="cm-meter" aria-hidden="true">
              {counts.strong > 0 && (
                <span className="cm-meter-seg is-bad" style={{ width: `${(counts.strong / total) * 100}%` }} />
              )}
              {counts.due - counts.strong > 0 && (
                <span className="cm-meter-seg is-teal" style={{ width: `${((counts.due - counts.strong) / total) * 100}%` }} />
              )}
              {counts.shared > 0 && (
                <span className="cm-meter-seg is-amber" style={{ width: `${(counts.shared / total) * 100}%` }} />
              )}
              {counts.later > 0 && (
                <span className="cm-meter-seg is-slate" style={{ width: `${(counts.later / total) * 100}%` }} />
              )}
            </div>
          )}

          {/* Filter pills */}
          <div className="cm-filter-bar">
            <div className="cm-filter-pills">
              {[
                { id: 'all', label: `All (${schedule.length})` },
                { id: 'due', label: `Due / Indicated (${counts.due})` },
                { id: 'shared', label: `Shared decision (${counts.shared})` },
                { id: 'later', label: `Not due / Later (${counts.later})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`cm-filter-btn${filter === tab.id ? ' active' : ''}`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vaccine cards */}
          {visible.length > 0 ? (
            <div className="cm-vac-grid">
              {visible.map((vac, idx) => (
                <div key={idx} className={`cm-vac-card cm-tone-${vac.meta.tone}`}>
                  <div className="cm-vac-top">
                    <span className="cm-vac-name">{vac.vaccineName}</span>
                    <span className={`cm-pill cm-tone-${vac.meta.tone}`} style={{ fontSize: '0.67rem', padding: '0.14rem 0.52rem' }}>
                      {vac.meta.label}
                    </span>
                  </div>
                  <div className="cm-vac-rec">{vac.recommendationText}</div>
                  {vac.rationaleAndSchedule && (
                    <div className="cm-vac-note">{vac.rationaleAndSchedule}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="cm-empty">No vaccines match this filter.</div>
          )}

          {/* Practice standards */}
          {standards.length > 0 && (
            <div className="cm-box cm-tone-info">
              <div className="cm-box-head">
                <IconInfo size={13} /> Adult immunization practice standards
              </div>
              <div className="cm-chips">
                {standards.map((std, idx) => (
                  <span key={idx} className="cm-chip" style={{ background: '#ffffff', borderColor: '#bae6fd' }}>
                    {std}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ---------- 5. Drug Profiles Knowledge Base (Figure 9) ---------- */

function effectTone(val = '') {
  const up = val.toUpperCase();
  if (up.includes('CONTRAINDICATED') || up.includes('AVOID') || up.includes('GAIN')) return 'bad';
  if (up.includes('BENEFIT') || up.includes('LOSS')) return 'good';
  return 'neutral';
}

function shortEffect(val = '') {
  if (!val) return '—';
  const cleaned = val
    .replace(/POTENTIAL_BENEFIT/i, 'Potential benefit')
    .replace(/SLIGHT_LOSS/i, 'Slight loss')
    .replace(/MILD_LOSS/i, 'Mild loss')
    .replace(/CONTRAINDICATED/i, 'Contraindicated')
    .replace(/BENEFIT/i, 'Benefit')
    .replace(/NEUTRAL/i, 'Neutral')
    .replace(/AVOID/i, 'Avoid')
    .replace(/LOSS/i, 'Loss')
    .replace(/GAIN/i, 'Gain');
  return cleaned;
}

export function DrugProfilesPanel({ profiles: rawProfiles = [] }) {
  const profiles = useMemo(() => clean(rawProfiles || []), [rawProfiles]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filter === 'mace' && !(p.maceEffect || '').toUpperCase().includes('BENEFIT')) return false;
      if (filter === 'hf' && !(p.chfEffect || '').toUpperCase().includes('BENEFIT')) return false;
      if (filter === 'ckd' && !(p.ckdEffect || '').toUpperCase().includes('BENEFIT')) return false;
      if (filter === 'lowcost' && (p.costCategory || '').length > 1) return false;
      if (!q) return true;
      return `${p.className || ''} ${p.representativeDrugs || ''} ${p.renalConsiderations || ''} ${p.otherSafetyConsiderations || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [profiles, query, filter]);

  return (
    <div className="cm">
      <section className="card cm-card">
        <header className="cm-card-head">
          <div className="cm-head-left">
            <span className="cm-head-icon" aria-hidden="true">
              <IconPill size={17} />
            </span>
            <div>
              <h3>Type 2 Diabetes Drug Profiles</h3>
              <div className="cm-card-sub">
                Comparative efficacy, organ protection &amp; safety · AACE Fig. 9 (click a row for details)
              </div>
            </div>
          </div>
          <span className="cm-pill cm-tone-info">{filtered.length} of {profiles.length} classes</span>
        </header>

        <div className="cm-card-body">
          <div className="cm-filter-bar">
            <div className="cm-filter-pills">
              {[
                { id: 'all', label: 'All classes' },
                { id: 'mace', label: 'MACE benefit' },
                { id: 'hf', label: 'HF benefit' },
                { id: 'ckd', label: 'CKD benefit' },
                { id: 'lowcost', label: 'Low cost ($)' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`cm-filter-btn${filter === tab.id ? ' active' : ''}`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="cm-search"
              placeholder="Search drug class or agent..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="cm-drug-table-wrap">
            <table className="cm-drug-table">
              <thead>
                <tr>
                  <th>Drug class</th>
                  <th>A1C</th>
                  <th>MACE</th>
                  <th>HF</th>
                  <th>CKD</th>
                  <th>Weight</th>
                  <th>Renal cutoff</th>
                  <th>Cost</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((p, idx) => {
                    const rowKey = p.classCode || p.className || idx;
                    const isOpen = expanded === rowKey;
                    const costLen = (p.costCategory || '').length;
                    return (
                      <React.Fragment key={rowKey}>
                        <tr
                          className={`cm-drug-row${isOpen ? ' is-open' : ''}`}
                          onClick={() => setExpanded(isOpen ? null : rowKey)}
                        >
                          <td>
                            <div className="cm-drug-class">{p.className}</div>
                            {p.representativeDrugs && (
                              <div className="cm-drug-agents">{p.representativeDrugs}</div>
                            )}
                          </td>
                          <td>{p.glycemicEfficacy || '—'}</td>
                          <td>
                            <span className={`cm-effect-pill cm-tone-${effectTone(p.maceEffect)}`}>
                              {shortEffect(p.maceEffect)}
                            </span>
                          </td>
                          <td>
                            <span className={`cm-effect-pill cm-tone-${effectTone(p.chfEffect)}`}>
                              {shortEffect(p.chfEffect)}
                            </span>
                          </td>
                          <td>
                            <span className={`cm-effect-pill cm-tone-${effectTone(p.ckdEffect)}`}>
                              {shortEffect(p.ckdEffect)}
                            </span>
                          </td>
                          <td>
                            <span className={`cm-effect-pill cm-tone-${effectTone(p.weightEffect)}`}>
                              {shortEffect(p.weightEffect)}
                            </span>
                          </td>
                          <td style={{ maxWidth: '210px', color: '#334155', lineHeight: 1.35 }}>
                            {p.renalConsiderations || '—'}
                          </td>
                          <td>
                            <span className={`cm-cost${costLen === 1 ? ' is-low' : costLen >= 3 ? ' is-high' : ''}`}>
                              {p.costCategory || '—'}
                            </span>
                          </td>
                        </tr>
                        {isOpen && (
                          <tr className="cm-drug-detail-row">
                            <td colSpan={8}>
                              <div className="cm-drug-detail-grid">
                                <div>
                                  <div className="cm-drug-detail-lbl">Stroke effect</div>
                                  <div>{shortEffect(p.strokeEffect)}</div>
                                </div>
                                <div>
                                  <div className="cm-drug-detail-lbl">MASLD / MASH</div>
                                  <div>{shortEffect(p.masldEffect)}</div>
                                </div>
                                <div>
                                  <div className="cm-drug-detail-lbl">Hypoglycemia risk</div>
                                  <div>{humanizeEnum(p.hypoglycemiaRisk) || '—'}</div>
                                </div>
                                <div>
                                  <div className="cm-drug-detail-lbl">GI symptoms</div>
                                  <div>{p.giSymptoms || '—'}</div>
                                </div>
                                <div>
                                  <div className="cm-drug-detail-lbl">Key safety notes</div>
                                  <div>{p.otherSafetyConsiderations || '—'}</div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b' }}>
                      No drug classes match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
