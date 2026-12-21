import React from 'react';
import {
  BrandLogo,
  IconActivity,
  IconAlert,
  IconBook,
  IconCalendar,
  IconCheckCircle,
  IconClipboard,
  IconDroplet,
  IconHeart,
  IconLayers,
  IconPill,
  IconPrinter,
  IconScale,
  IconShield,
  IconStethoscope,
  IconSyringe,
  IconUser,
  IconUserCheck
} from './Icons';
import './Comprehensive16SectionReport.css';

/* ---------- small parsing & shortening helpers ---------- */

const MAX_BULLET = 130;

function parsePipes(raw) {
  const out = {};
  (raw || '').split('|').forEach((part) => {
    const i = part.indexOf(':');
    if (i > 0) out[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
  });
  return out;
}

function pick(raw, label, nextLabels = []) {
  if (!raw) return '';
  const start = raw.toLowerCase().indexOf(label.toLowerCase() + ':');
  if (start < 0) return '';
  let rest = raw.slice(start + label.length + 1);
  let end = rest.length;
  nextLabels.forEach((n) => {
    const j = rest.toLowerCase().indexOf(n.toLowerCase() + ':');
    if (j >= 0 && j < end) end = j;
  });
  return rest.slice(0, end).trim().replace(/[.\s]+$/, '');
}

function shorten(text, max = MAX_BULLET) {
  let t = (text || '').replace(/\s+/g, ' ').trim();
  const firstSentence = t.match(/^(.+?[.;])\s+[A-Z(]/);
  if (t.length > max && firstSentence) t = firstSentence[1];
  if (t.length > max) {
    const cut = t.lastIndexOf(' ', max);
    t = t.slice(0, cut > 20 ? cut : max) + '…';
  }
  return t.replace(/[.;]$/, '');
}

function toBullets(raw, limit = 3) {
  if (!raw) return [];
  return raw
    .replace(/\|/g, '\n')
    .split(/\n|•|(?<=[.;])\s+(?=[A-Z[])/)
    .map((s) => s.trim())
    .filter((s) => s && !/^[0-9]+\.\s*[A-Z0-9 &/,()-]+:$/.test(s) && !/^[A-Z0-9 &/,()-]+:$/.test(s))
    .map((s) => shorten(s))
    .filter(Boolean)
    .slice(0, limit);
}

function parseNumberedBlocks(raw) {
  const blocks = {};
  let current = null;
  (raw || '').split('\n').forEach((line) => {
    const l = line.trim();
    if (!l) return;
    const h = l.match(/^\d+\.\s*(.+?):\s*$/);
    if (h) {
      current = h[1].toUpperCase();
      blocks[current] = [];
    } else if (current) {
      blocks[current].push(l.replace(/^•\s*/, ''));
    }
  });
  return blocks;
}

function findBlock(blocks, word) {
  const key = Object.keys(blocks).find((k) => k.includes(word));
  return key ? blocks[key] : [];
}

function parseAlert(line) {
  const [rawMsg, rawAction] = line.split('->');
  const m = (rawMsg || '').match(/^\[(HIGH|MEDIUM|LOW|CRITICAL)\s*([^\]]*)\]\s*(.*)$/i);
  if (m) {
    return {
      severity: m[1].toUpperCase(),
      category: m[2].trim().replace(/_/g, ' '),
      message: shorten(m[3], 125),
      action: rawAction ? shorten(rawAction, 95) : ''
    };
  }
  return { severity: 'MEDIUM', category: '', message: shorten(rawMsg, 125), action: rawAction ? shorten(rawAction, 95) : '' };
}

const isBlank = (v) => !v || v === '--' || /^n\/?a$/i.test(v) || /not (available|assessed)/i.test(v);

/* ---------- component ---------- */

export default function Comprehensive16SectionReport({ report, onAuthorize, assessmentId }) {
  if (!report) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No report data available.
      </div>
    );
  }

  const s1 = parsePipes(report.sec1PatientOverview);
  const s2 = parsePipes(report.sec2KeyClinicalMeasurements);
  const today = new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });

  // Section 3: Diagnosis & Classification
  const sec3 = report.sec3DiagnosisAndClassification || '';
  const verdict = (sec3.match(/Verdict:\s*([^.]+)/i)?.[1] || '').replace(/_/g, ' ').trim();
  const sec3Rest = toBullets(sec3.replace(/Verdict:\s*[^.]+\.?/i, ''), 2);

  // Section 5: Lipids (ASCVD Risk)
  const sec5 = report.sec5CardiovascularRiskAndLipids || '';
  const ascvdRisk = pick(sec5, 'ASCVD Risk Category', ['Primary Statin', 'Triglycerides']).split('.')[0].replace(/_/g, ' ');
  const ldlGoal = sec5.replace(/ASCVD Risk Category:[^.]*\./i, '').split(/Primary Statin:/i)[0].trim().replace(/\.$/, '');
  const statin = pick(sec5, 'Primary Statin', ['Triglycerides']);
  const tg = pick(sec5, 'Triglycerides');

  // Section 6: Blood Pressure
  const sec6 = report.sec6HypertensionAssessment || '';
  const bpStage = pick(sec6, 'BP Staging', ['Goal', 'First-Line Directive']);
  const bpGoal = pick(sec6, 'Goal', ['First-Line Directive']);
  const bpFirstLine = pick(sec6, 'First-Line Directive');

  // Section 7: Kidney (KDIGO)
  const sec7 = report.sec7KidneyFunctionKdigo || '';
  const ckdStage = (sec7.match(/KDIGO CKD Staging:\s*([^|]+)/i)?.[1] || '').trim();
  const albStage = (sec7.match(/Albuminuria Stage:\s*([^.]+\))/i)?.[1] || sec7.match(/Albuminuria Stage:\s*([^.]+)/i)?.[1] || '').trim();

  // Section 8: Comorbidities
  const sec8 = report.sec8ComorbiditiesHierarchy || '';
  const activeConditionsMatch = sec8.match(/Active Conditions \((\d+)\):\s*([^\n]+)/i) || [];
  const conditionCount = activeConditionsMatch[1];
  const conditionListRaw = (activeConditionsMatch[2] || '').replace(/\.$/, '');
  const conditionChips =
    conditionListRaw && !/^none/i.test(conditionListRaw)
      ? conditionListRaw.split(',').map((c) => c.trim()).filter(Boolean)
      : [];
  const sec8Lines = sec8.split('\n').map((l) => l.trim());
  const synergyIdx = sec8Lines.findIndex((l) => /Overlapping Treatment Synergies/i.test(l));
  const conflictIdx = sec8Lines.findIndex((l) => /Unresolved Clinical Conflicts/i.test(l));
  const grab = (from, to) =>
    from < 0
      ? []
      : sec8Lines
          .slice(from + 1, to > from ? to : undefined)
          .filter((l) => l.startsWith('•'))
          .map((l) => shorten(l.slice(1)));
  const synergies = grab(synergyIdx, conflictIdx).slice(0, 2);
  const conflicts = grab(conflictIdx, -1).slice(0, 3);

  // Section 9: Medication Plan
  const s9 = parseNumberedBlocks(report.sec9PotentialPharmacologyPathways);
  const pathway = findBlock(s9, 'SELECTED');
  const pathwayName = (pathway.find((l) => /^Pathway:/i.test(l)) || '').replace(/^Pathway:\s*/i, '');
  const followFromS9 = (pathway.find((l) => /^Follow-Up/i.test(l)) || '').replace(/^Follow-Up[^:]*:\s*/i, '');
  const primary = findBlock(s9, 'PRIMARY').map((x) => shorten(x, 120)).slice(0, 4);
  const alternative = findBlock(s9, 'ALTERNATIVE').map((x) => shorten(x, 120)).slice(0, 3);
  const conditional = findBlock(s9, 'CONDITIONAL')
    .filter((x) => !/no conditional restrictions/i.test(x))
    .map((x) => shorten(x, 120))
    .slice(0, 2);
  const glucose = findBlock(s9, 'GLUCOSE').map((x) => shorten(x, 125)).slice(0, 2);

  // Section 10: Insulin
  const sec10 = report.sec10InsulinTitrationWorkflow || '';
  const insulinNeeded = /insulin indicated/i.test(sec10);
  const insulinDose = sec10.match(/Starting Dose:\s*([^.]+?\))/i)?.[1];
  const overbasal = sec10.match(/Overbasalization:\s*(.+)$/i)?.[1];

  // Section 11: Obesity & Lifestyle
  const sec11 = report.sec11ObesityAndLifestyle || '';
  const bmiClass = pick(sec11, 'Obesity Evaluation', ['Target']);
  const weightTarget = pick(sec11, 'Target').split('. ')[0];

  // Section 12: Vaccines
  const sec12 = report.sec12VaccineRecommendations || '';
  const vaccineCount = sec12.match(/(\d+)\s+of\s+(\d+)/);

  // Section 13: Safety Alerts & Missing Data
  const sec13 = report.sec13SafetyAlertsAndMissingData || '';
  const sec13Lines = sec13.split('\n').map((l) => l.trim()).filter(Boolean);
  const safetyPassed = /Safety Screen Passed/i.test(sec13);
  const alertObjects = sec13Lines.filter((l) => l.startsWith('[')).map(parseAlert).slice(0, 5);
  const missingIdx = sec13Lines.findIndex((l) => /MISSING DATA/i.test(l));
  const missing =
    missingIdx < 0
      ? []
      : sec13Lines
          .slice(missingIdx + 1)
          .join('\n')
          .split('•')
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => shorten(x, 95))
          .slice(0, 4);

  // Section 14: Evidence
  const ruleTrace = (report.sec14EvidenceSummaryAndLandmarkTrials || '').match(/Executed Drools Rules Trace:\s*(.*)$/im)?.[1] || '';
  const ruleCount = ruleTrace.split(',').map((r) => r.trim()).filter(Boolean).length;

  // Section 15: Monitoring
  const sec15 = report.sec15MonitoringSchedule || '';
  const followWeeks = sec15.match(/every\s+(\d+)\s+weeks/i)?.[1];

  // Key clinical callouts
  const gapNum = !isBlank(s2['glycemic gap']) ? parseFloat(s2['glycemic gap']) : null;
  const egfrShort = (s2['egfr'] || '--').replace(/\s*mL\/min.*/i, '');
  const flags = [
    gapNum != null && gapNum > 0 ? { text: `A1C +${gapNum.toFixed(1)}% above goal`, tone: 'amber' } : null,
    !safetyPassed && alertObjects.length > 0 ? { text: `${alertObjects.length} Safety Alert${alertObjects.length > 1 ? 's' : ''}`, tone: 'red' } : null,
    insulinNeeded ? { text: 'Insulin Indicated', tone: 'red' } : null,
    conflicts.length > 0 ? { text: `${conflicts.length} Conflict${conflicts.length > 1 ? 's' : ''} to Review`, tone: 'amber' } : null,
    missing.length > 0 ? { text: `${missing.length} Missing Data`, tone: 'slate' } : null
  ].filter(Boolean);

  /* ---------- 16 clean, structured sections ---------- */

  const kvRows = (pairs) =>
    pairs.filter(([, v]) => v && !/^--$/.test(String(v).trim()));

  const sections = [
    {
      title: 'Patient Overview',
      Icon: IconUser,
      kv: kvRows([
        ['Patient', s1['patient'] || 'Patient'],
        ['Age / Sex', `${s1['age'] || '--'} yrs / ${s1['sex'] || '--'}`],
        ['Wt / Ht / BMI', `${s1['weight'] || '--'} · ${s1['height'] || '--'} · ${s1['bmi'] || '--'}`],
        ['T2D Duration', s1['t2d duration'] || '--']
      ])
    },
    {
      title: 'Key Measurements',
      Icon: IconActivity,
      kv: kvRows([
        ['A1C / Target', `${s2['current a1c'] || '--'} (goal ${s2['target a1c'] || '--'})`],
        ['Glycemic Gap', s2['glycemic gap'] || '--'],
        ['eGFR / Cr', `${egfrShort} · ${s2['serum creatinine'] || '--'}`],
        ['UACR / BP', `${s2['uacr'] || '--'} · ${s2['blood pressure'] || '--'}`],
        ['LDL-C / TG', `${s2['ldl-c'] || '--'} · ${s2['triglycerides'] || '--'}`]
      ])
    },
    {
      title: 'Diagnosis & Classification',
      Icon: IconStethoscope,
      badge: verdict ? { text: verdict, tone: /T2D/i.test(verdict) ? 'teal' : 'amber' } : null,
      items: sec3Rest.length ? sec3Rest : [verdict ? `Confirmed: ${verdict}` : 'No data recorded']
    },
    {
      title: 'Glycemic Control',
      Icon: IconDroplet,
      items: toBullets(report.sec4PrediabetesOrGlycemicControl, 2)
    },
    {
      title: 'Lipids & ASCVD Risk',
      Icon: IconHeart,
      badge: ascvdRisk ? { text: ascvdRisk, tone: /EXTREME|VERY HIGH/i.test(ascvdRisk) ? 'red' : 'blue' } : null,
      kv: kvRows([
        ['LDL Target', shorten(ldlGoal, 75)],
        ['Statin', shorten(statin, 80)],
        ['Triglycerides', shorten(tg, 70)]
      ])
    },
    {
      title: 'Blood Pressure',
      Icon: IconActivity,
      badge: bpStage ? { text: shorten(bpStage, 26), tone: /STAGE 2|CRISIS/i.test(bpStage) ? 'red' : /NORMAL/i.test(bpStage) ? 'green' : 'amber' } : null,
      kv: kvRows([
        ['Goal', shorten(bpGoal, 70)],
        ['First-Line', shorten(bpFirstLine, 95)]
      ])
    },
    {
      title: 'Kidney Function (KDIGO)',
      Icon: IconDroplet,
      badge: ckdStage ? { text: ckdStage.split(' ')[0], tone: /G4|G5/i.test(ckdStage) ? 'red' : /G3/i.test(ckdStage) ? 'amber' : 'green' } : null,
      kv: kvRows([
        ['eGFR Stage', ckdStage || '--'],
        ['Albuminuria', albStage || '--']
      ])
    },
    {
      title: 'Comorbidities & Hierarchy',
      Icon: IconLayers,
      badge:
        conditionCount !== undefined
          ? { text: `${conditionCount} Active`, tone: Number(conditionCount) > 1 ? 'amber' : 'teal' }
          : null,
      chips: conditionChips,
      items: [
        ...synergies.map((s) => `Synergy: ${s}`),
        ...conflicts.map((c) => `Conflict: ${c}`),
        ...(conditionChips.length === 0 && !synergies.length && !conflicts.length ? ['Isolated glycemic control (no major comorbidity)'] : [])
      ]
    },
    {
      title: 'Medication Plan (Fig. 6 & 7)',
      Icon: IconPill,
      wide: true,
      accent: 'teal',
      badge: followFromS9 ? { text: `Reassess: ${followFromS9}`, tone: 'teal' } : null,
      custom: (
        <div className="r16-medplan">
          {pathwayName && (
            <div className="r16-plan-banner">
              <span className="r16-plan-lbl">Pathway</span>
              <strong>{pathwayName}</strong>
            </div>
          )}
          <div className="r16-plan-cols">
            {primary.length > 0 && (
              <div className="r16-plan-group">
                <div className="r16-plan-sub r16-sub-teal">Preferred First-Line</div>
                <ul>
                  {primary.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
            )}
            {alternative.length > 0 && (
              <div className="r16-plan-group">
                <div className="r16-plan-sub r16-sub-blue">Alternative / Step-Up</div>
                <ul>
                  {alternative.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>
            )}
            {conditional.length > 0 && (
              <div className="r16-plan-group">
                <div className="r16-plan-sub r16-sub-amber">Check First</div>
                <ul>
                  {conditional.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            )}
          </div>
          {glucose.length > 0 && (
            <div className="r16-plan-note">
              <strong>Glycemic Note:</strong> {glucose.join(' · ')}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Insulin Pathway',
      Icon: IconSyringe,
      badge: insulinNeeded ? { text: 'Indicated', tone: 'red' } : { text: 'Not Required', tone: 'green' },
      items: insulinNeeded
        ? [insulinDose && `Start dose: ${insulinDose}`, overbasal && `Overbasalization: ${overbasal}`].filter(Boolean)
        : ['Target reachable with non-insulin therapy']
    },
    {
      title: 'Weight & Lifestyle',
      Icon: IconScale,
      kv: kvRows([
        ['BMI Class', shorten(bmiClass, 55)],
        ['Target', shorten(weightTarget, 65)],
        ['Core Plan', 'Healthy diet, ≥150 min/wk activity']
      ])
    },
    {
      title: 'Vaccines (ACIP)',
      Icon: IconShield,
      badge: vaccineCount ? { text: `${vaccineCount[1]}/${vaccineCount[2]} Due`, tone: 'blue' } : null,
      items: ['Influenza, COVID-19, Pneumococcal', 'Hep B (≤59 y), Shingrix (≥50 y)']
    },
    {
      title: 'Safety Alerts & Missing Data',
      Icon: IconAlert,
      wide: true,
      accent: alertObjects.length > 0 ? 'red' : missing.length > 0 ? 'amber' : 'green',
      badge:
        alertObjects.length > 0
          ? { text: `${alertObjects.length} Alert${alertObjects.length > 1 ? 's' : ''}`, tone: 'red' }
          : { text: 'Cleared', tone: 'green' },
      custom: (
        <div className="r16-safety">
          {safetyPassed && alertObjects.length === 0 && (
            <div className="r16-safe-ok">
              <IconCheckCircle size={14} /> No contraindications or incretin duplications detected.
            </div>
          )}
          {alertObjects.map((a, i) => (
            <div key={i} className={`r16-alert-row ${a.severity === 'HIGH' || a.severity === 'CRITICAL' ? 'is-high' : 'is-med'}`}>
              <span className={`r16-sev ${a.severity === 'HIGH' || a.severity === 'CRITICAL' ? 'sev-high' : 'sev-med'}`}>
                {a.severity}
              </span>
              <div className="r16-alert-body">
                {a.category && <strong>{a.category}: </strong>}
                <span>{a.message}</span>
                {a.action && <div className="r16-alert-act">Action: {a.action}</div>}
              </div>
            </div>
          ))}
          {missing.length > 0 && (
            <div className="r16-missing">
              <div className="r16-missing-lbl">Missing / Unassessed Data</div>
              <ul>
                {missing.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Evidence & Rules',
      Icon: IconBook,
      items: [
        '2026 AACE T2D Algorithm (Endocr Pract. 32:473–518)',
        ruleCount ? `${ruleCount} Drools decision rules applied` : null
      ].filter(Boolean)
    },
    {
      title: 'Monitoring Plan',
      Icon: IconCalendar,
      items: [
        followWeeks ? `Recheck A1C & vitals every ${followWeeks} weeks` : shorten(sec15, 95),
        'Recheck eGFR & K+ after ACEi/ARB or SGLT2i changes'
      ]
    },
    {
      title: 'Clinician Review',
      Icon: IconUserCheck,
      wide: true,
      items: ['Advisory summary only — the treating clinician retains final prescribing authority.']
    }
  ];

  return (
    <div className="r16-wrap">
      <div className="r16-toolbar no-print">
        <div className="r16-toolbar-note">
          <IconClipboard size={15} /> 16-Section Clinical Summary · A4 Print-Ready
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={() => window.print()}>
            <IconPrinter size={15} /> Print / Save PDF
          </button>
          {onAuthorize && (
            <button className="btn btn-primary" onClick={onAuthorize}>
              Clinician Authorization &rarr;
            </button>
          )}
        </div>
      </div>

      <article className="r16-paper">
        {/* Letterhead */}
        <header className="r16-head">
          <div className="r16-brand">
            <BrandLogo size={38} />
            <div>
              <h1>Diabetes Care Summary Report</h1>
              <div className="r16-sub">Clinical Decision Support · 2026 AACE Consensus Guideline</div>
            </div>
          </div>
          <div className="r16-meta">
            <div><strong>MRN:</strong> {s1['mrn'] || '--'}</div>
            {assessmentId && <div><strong>Assessment:</strong> #{assessmentId}</div>}
            <div><strong>Date:</strong> {today}</div>
          </div>
        </header>

        {/* Patient Identity & At-a-Glance Clinical KPI Strip */}
        <div className="r16-patient-bar">
          <div className="r16-pt-name">
            <strong>{s1['patient'] || 'Patient'}</strong>
            <span>{s1['age'] || '--'} yrs · {s1['sex'] || '--'} · BMI {s1['bmi'] || '--'}</span>
          </div>
          <div className="r16-kpi-strip">
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">A1C</span>
              <span className={`r16-kpi-val ${gapNum != null && gapNum > 0 ? 'tone-red' : 'tone-teal'}`}>
                {s2['current a1c'] || '--'}
              </span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">Target</span>
              <span className="r16-kpi-val">{s2['target a1c'] || '--'}</span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">eGFR</span>
              <span className="r16-kpi-val">{egfrShort}</span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">BP</span>
              <span className="r16-kpi-val">{(s2['blood pressure'] || '--').replace(/\s*mmHg/i, '')}</span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">LDL-C</span>
              <span className="r16-kpi-val">{(s2['ldl-c'] || '--').replace(/\s*mg\/dL/i, '')}</span>
            </div>
          </div>
        </div>

        {/* Key Clinical Callouts */}
        {flags.length > 0 && (
          <div className="r16-flags">
            <span className="r16-flags-lbl">Key Points:</span>
            {flags.map((f, i) => (
              <span key={i} className={`r16-flag-chip r16-tone-${f.tone}`}>{f.text}</span>
            ))}
          </div>
        )}

        {/* 16-Section Grid */}
        <div className="r16-grid">
          {sections.map((s, i) => {
            const SectionIcon = s.Icon;
            return (
              <section
                key={i}
                className={`r16-sec${s.wide ? ' r16-wide' : ''}${s.accent ? ` r16-accent-${s.accent}` : ''}`}
              >
                <h2>
                  <span className="r16-h2-left">
                    <span className="r16-num">{i + 1}</span>
                    {SectionIcon && <SectionIcon size={13} className="r16-sec-ico" />}
                    <span>{s.title}</span>
                  </span>
                  {s.badge && (
                    <span className={`r16-sec-badge r16-tone-${s.badge.tone}`}>{s.badge.text}</span>
                  )}
                </h2>

                {s.custom ? (
                  s.custom
                ) : (
                  <>
                    {s.chips && s.chips.length > 0 && (
                      <div className="r16-chips">
                        {s.chips.map((c, j) => (
                          <span key={j} className="r16-chip">{c}</span>
                        ))}
                      </div>
                    )}
                    {s.kv && s.kv.length > 0 && (
                      <dl className="r16-kv">
                        {s.kv.map(([k, v], j) => (
                          <div key={j} className="r16-kv-row">
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {s.items && s.items.length > 0 && (
                      <ul>
                        {s.items.map((b, j) => (
                          <li key={j}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {(!s.kv || !s.kv.length) && (!s.items || !s.items.length) && (!s.chips || !s.chips.length) && (
                      <div className="r16-empty">No data recorded</div>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </div>

        {/* Clinician Sign-Off */}
        <footer className="r16-sign">
          <div><span className="r16-line" />Attending Clinician Name</div>
          <div><span className="r16-line" />Authorized Signature</div>
          <div><span className="r16-line" />Date</div>
        </footer>
      </article>
    </div>
  );
}
