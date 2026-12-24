import React from 'react';
import {
  BrandLogo,
  IconActivity,
  IconCalendar,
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
  IconUser
} from './Icons';
import './Comprehensive16SectionReport.css';
import { fixSymbols } from '../utils/fixSymbols';

/* ---------- parsing helpers (no truncation: every line is shown in full) ---------- */

/** Remove a trailing "(...)" explanation (nested brackets allowed), e.g. "<120/70 mmHg (intensive — CKD)" -> "<120/70 mmHg". */
function dropParen(text) {
  const t = clean(text).replace(/\.$/, '');
  if (!t.endsWith(')')) return t;
  let depth = 0;
  for (let i = t.length - 1; i >= 0; i--) {
    if (t[i] === ')') depth++;
    else if (t[i] === '(' && --depth === 0) return clean(t.slice(0, i)) || t;
  }
  return t;
}

/** Normalise whitespace, underscores and trailing punctuation. Never cuts text. */
function clean(text) {
  return (text || '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.;,\s]+$/, '');
}

/** Missing values the backend sends as "--", "null", "Not available", "-- mg/dL"... */
const isBlank = (v) => {
  const t = clean(v);
  return !t || /^--/.test(t) || /^(null|n\/?a|none)$/i.test(t) || /not (available|assessed)/i.test(t);
};

/** Join the values that are present, e.g. "38.0 · 1.4 mg/dL"; '' if all are missing. */
const joinVals = (...vals) => vals.filter((v) => !isBlank(v)).map(clean).join(' · ');

function parsePipes(raw) {
  const out = {};
  (raw || '').split('|').forEach((part) => {
    const i = part.indexOf(':');
    if (i > 0) out[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
  });
  return out;
}

/** Text after "Label:" up to the next of the given labels (or the end). */
function pick(raw, label, nextLabels = []) {
  if (!raw) return '';
  const start = raw.toLowerCase().indexOf(label.toLowerCase() + ':');
  if (start < 0) return '';
  const rest = raw.slice(start + label.length + 1);
  let end = rest.length;
  nextLabels.forEach((n) => {
    const j = rest.toLowerCase().indexOf(n.toLowerCase() + ':');
    if (j >= 0 && j < end) end = j;
  });
  return clean(rest.slice(0, end));
}

/** Split prose into whole sentences (". " followed by a capital letter). */
function sentences(raw) {
  return (raw || '')
    .split(/\n|•|(?<=\.)\s+(?=[A-Z])/)
    .map(clean)
    .filter(Boolean);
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
      blocks[current].push(clean(l.replace(/^•\s*/, '')));
    }
  });
  return blocks;
}

function findBlock(blocks, word) {
  const key = Object.keys(blocks).find((k) => k.includes(word));
  return key ? blocks[key] : [];
}

/** Short badge text, e.g. "HIGH RISK (Age ≥40 or CKD)" -> "HIGH RISK". */
const statusOf = (text) => clean((text || '').replace(/\(.*\)/, ''));

/* ---------- component ---------- */

export default function Comprehensive16SectionReport({ report: rawReport, onAuthorize, assessmentId }) {
  const report = fixSymbols(rawReport);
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

  // Diagnosis & Classification
  const sec3 = report.sec3DiagnosisAndClassification || '';
  const verdict = clean(sec3.match(/Verdict:\s*([^.]+)/i)?.[1]);
  const sec3Body = sec3
    .replace(/Verdict:\s*[^.]+\.?/i, '')
    // backend joins the evidence and the referral advice without a full stop
    .replace(/\s+(?=(FPG|Random glucose|Established T2D|Refer for|Urgent Endocrinology))/g, (m, w) =>
      /^(FPG|Random glucose)$/.test(w) ? '; ' : '. '
    );
  const diagnosisLines = sentences(sec3Body)
    .filter((l) => !/^Established T2D confirmed$/i.test(l))
    .map((l) => l.replace(/^Diabetes criteria verified:\s*/i, 'Criteria met: '));

  // Glycemic control
  const glycemicAll = sentences(report.sec4PrediabetesOrGlycemicControl);
  const glycemicKept = glycemicAll.filter((l) => !/^(Established T2D Confirmed|Routed to Algorithm)/i.test(l));
  const glycemicLines = glycemicKept.length ? glycemicKept : glycemicAll;

  // Lipids
  const sec5 = report.sec5CardiovascularRiskAndLipids || '';
  const ascvdRisk = clean(pick(sec5, 'ASCVD Risk Category', ['Primary Statin', 'Triglycerides']).split('.')[0]);
  const ldlGoal = clean(sec5.replace(/ASCVD Risk Category:[^.]*\./i, '').split(/Primary Statin:/i)[0]);
  const statin = pick(sec5, 'Primary Statin', ['Triglycerides']);
  const tg = pick(sec5, 'Triglycerides');

  // Blood pressure
  const sec6 = report.sec6HypertensionAssessment || '';
  const bpStage = pick(sec6, 'BP Staging', ['Goal', 'First-Line Directive']);
  const bpGoal = pick(sec6, 'Goal', ['First-Line Directive']);
  const bpFirstLine = pick(sec6, 'First-Line Directive').replace(/^First-line:?\s*/i, '');

  // Kidney
  const sec7 = report.sec7KidneyFunctionKdigo || '';
  const ckdStage = clean(sec7.match(/KDIGO CKD Staging:\s*([^|]+)/i)?.[1]);
  const albStage = clean(
    sec7.match(/Albuminuria Stage:\s*([^.]+\))/i)?.[1] || sec7.match(/Albuminuria Stage:\s*([^.]+)/i)?.[1]
  );

  // Comorbidities
  const sec8 = report.sec8ComorbiditiesHierarchy || '';
  const activeMatch = sec8.match(/Active Conditions \((\d+)\):\s*([^\n]+)/i) || [];
  const conditionCount = activeMatch[1];
  const conditionListRaw = clean(activeMatch[2]);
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
          .map((l) => clean(l.slice(1)));
  // "SGLT2i — covers HF + CKD (long rationale)" -> keep the complete "covers" phrase
  const synergies = grab(synergyIdx, conflictIdx).map(dropParen);
  const conflicts = grab(conflictIdx, -1);

  // Medication plan
  const s9 = parseNumberedBlocks(report.sec9PotentialPharmacologyPathways);
  const pathway = findBlock(s9, 'SELECTED');
  const pathwayName = (pathway.find((l) => /^Pathway:/i.test(l)) || '').replace(/^Pathway:\s*/i, '');
  const reassess = (pathway.find((l) => /^Follow-Up/i.test(l)) || '').replace(/^Follow-Up[^:]*:\s*/i, '');
  // "(Heart Failure + CKD)" tags repeat the pathway line, so drop them; keep short notes like "(avoid in HF)"
  const dropIndicationTag = (x) => clean(x.replace(/\s*\(([^()]*\s\+\s[^()]*)\)\s*$/, ''));
  const primary = findBlock(s9, 'PRIMARY').map(dropIndicationTag);
  const alternative = findBlock(s9, 'ALTERNATIVE').map(dropIndicationTag);
  const listedDrugs = [...primary, ...alternative].join(' ').toLowerCase();
  const conditional = findBlock(s9, 'CONDITIONAL')
    .filter((x) => !/no conditional restrictions/i.test(x))
    // skip a prerequisite whose drug is already listed above (e.g. Finerenone with the same UACR/eGFR/K+ criteria)
    .filter((x) => {
      const drug = (x.match(/^([A-Z][a-z]{4,})/) || [])[1];
      return !drug || !listedDrugs.includes(drug.toLowerCase());
    });
  const glucose = findBlock(s9, 'GLUCOSE');

  // Insulin
  const sec10 = report.sec10InsulinTitrationWorkflow || '';
  const insulinNeeded = /insulin indicated/i.test(sec10);
  const insulinTrigger = clean(sec10.match(/Insulin Indicated:\s*(.+?)\.\s*Starting Dose/i)?.[1]);
  const insulinDose = clean(sec10.match(/Starting Dose:\s*(.+?\))/i)?.[1]);
  const titration = clean(sec10.match(/Starting Dose:.+?\)\.\s*(.*?)\s*Overbasalization:/i)?.[1]);
  const overbasal = clean(sec10.match(/Overbasalization:\s*(.+)$/i)?.[1]);

  // Weight & lifestyle
  const sec11 = report.sec11ObesityAndLifestyle || '';
  const bmiClass = pick(sec11, 'Obesity Evaluation', ['Target']);
  const [weightTarget, ...lifestyleRest] = pick(sec11, 'Target').split(/\.\s+/);
  const lifestyle = clean(lifestyleRest.join('. '));

  // Vaccines
  const sec12 = report.sec12VaccineRecommendations || '';
  const vaccineCount = sec12.match(/(\d+)\s+of\s+(\d+)/);
  const vaccinesDue = pick(sec12, 'Key Due');

  // Safety data (not a section any more, but still feeds the Key Points strip)
  const sec13 = report.sec13SafetyAlertsAndMissingData || '';
  const alertCount = sec13.split('\n').filter((l) => l.trim().startsWith('[')).length;
  const missingCount = (sec13.split(/MISSING DATA[^\n]*\n/i)[1] || '').split('•').filter((x) => x.trim()).length;

  // Monitoring
  const monitoring = sentences(report.sec15MonitoringSchedule);

  // Key clinical callouts
  const gapNum = !isBlank(s2['glycemic gap']) ? parseFloat(s2['glycemic gap']) : null;
  const egfrShort = (s2['egfr'] || '--').replace(/\s*mL\/min.*/i, '');
  const kpi = (v, unit) => (isBlank(v) ? '--' : clean(v).replace(unit, '').trim());
  const flags = [
    gapNum != null && gapNum > 0 ? { text: `A1C +${gapNum.toFixed(1)}% above goal`, tone: 'amber' } : null,
    alertCount > 0 ? { text: `${alertCount} Safety Alert${alertCount > 1 ? 's' : ''}`, tone: 'red' } : null,
    insulinNeeded ? { text: 'Insulin Indicated', tone: 'red' } : null,
    conflicts.length > 0 ? { text: `${conflicts.length} Conflict${conflicts.length > 1 ? 's' : ''} to Review`, tone: 'amber' } : null,
    missingCount > 0 ? { text: `${missingCount} Missing Data`, tone: 'slate' } : null
  ].filter(Boolean);

  /* ---------- sections: kv rows are [label, value]; an empty label continues the row above ---------- */

  const kvRows = (pairs) => pairs.filter(([, v]) => !isBlank(v));

  const sections = [
    {
      title: 'Patient Overview',
      Icon: IconUser,
      kv: kvRows([
        ['Wt / Ht', joinVals(s1['weight'], s1['height'])],
        ['T2D Duration', s1['t2d duration']]
      ])
    },
    {
      title: 'Key Measurements',
      Icon: IconActivity,
      kv: kvRows([
        ['A1C Gap', gapNum != null && gapNum > 0 ? `+${gapNum.toFixed(1)}% above goal` : s2['glycemic gap']],
        ['Creatinine', s2['serum creatinine']],
        ['UACR', s2['uacr']],
        ['TG', s2['triglycerides']]
      ])
    },
    {
      title: 'Diagnosis & Classification',
      Icon: IconStethoscope,
      badge: verdict ? { text: verdict, tone: /T2D|TYPE 2/i.test(verdict) ? 'teal' : 'amber' } : null,
      items: diagnosisLines.length ? diagnosisLines : [verdict && `Confirmed: ${verdict}`].filter(Boolean)
    },
    {
      title: 'Glycemic Control',
      Icon: IconDroplet,
      items: glycemicLines
    },
    {
      title: 'Lipids & ASCVD Risk',
      Icon: IconHeart,
      badge: ascvdRisk ? { text: statusOf(ascvdRisk), tone: /EXTREME|VERY HIGH/i.test(ascvdRisk) ? 'red' : 'blue' } : null,
      kv: kvRows([
        ['LDL Target', ldlGoal.replace(/^LDL-C\s*/i, '')],
        ['Statin', statin],
        ['TG', tg]
      ])
    },
    {
      title: 'Blood Pressure',
      Icon: IconActivity,
      badge: bpStage
        ? {
            text: statusOf(bpStage),
            tone: /STAGE 2|CRISIS/i.test(bpStage) ? 'red' : /NORMAL|OPTIMAL/i.test(bpStage) ? 'green' : 'amber'
          }
        : null,
      kv: kvRows([
        ['Goal', dropParen(bpGoal)],
        ['First-Line', bpFirstLine]
      ])
    },
    {
      title: 'Kidney Function (KDIGO)',
      Icon: IconDroplet,
      badge: ckdStage
        ? { text: ckdStage.split(' ')[0], tone: /G4|G5/i.test(ckdStage) ? 'red' : /G3/i.test(ckdStage) ? 'amber' : 'green' }
        : null,
      kv: kvRows([
        ['eGFR Stage', ckdStage],
        ['Albuminuria', albStage]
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
      kv: [
        ...synergies.map((s, i) => [i === 0 ? 'Synergy' : '', s]),
        ...conflicts.map((c, i) => [i === 0 ? 'Conflict' : '', c])
      ],
      items:
        conditionChips.length === 0 && !synergies.length && !conflicts.length
          ? ['Isolated glycemic control (no major comorbidity)']
          : []
    },
    {
      title: 'Medication Plan (Fig. 6 & 7)',
      Icon: IconPill,
      wide: true,
      accent: 'teal',
      badge: reassess ? { text: `Reassess: ${reassess}`, tone: 'teal' } : null,
      kv: kvRows([
        ['Pathway', pathwayName],
        ...primary.map((p, i) => [i === 0 ? 'First-Line' : '', p]),
        ...alternative.map((a, i) => [i === 0 ? 'Step-Up' : '', a]),
        ...conditional.map((c, i) => [i === 0 ? 'Check First' : '', c]),
        ...glucose.map((g) => ['Glycemic', g])
      ])
    },
    {
      title: 'Insulin Pathway',
      Icon: IconSyringe,
      badge: insulinNeeded ? { text: 'Indicated', tone: 'red' } : { text: 'Not Required', tone: 'green' },
      kv: insulinNeeded
        ? kvRows([
            ['Reason', insulinTrigger],
            ['Start Dose', insulinDose],
            ['Titration', titration],
            ['Overbasalization', overbasal]
          ])
        : [],
      items: insulinNeeded ? [] : ['Target reachable with non-insulin therapy']
    },
    {
      title: 'Weight & Lifestyle',
      Icon: IconScale,
      kv: kvRows([
        ['BMI Class', dropParen(bmiClass)],
        ['Target', clean(weightTarget)],
        ['Core Plan', lifestyle || 'Healthy diet, ≥150 min/wk activity']
      ])
    },
    {
      title: 'Vaccines (ACIP)',
      Icon: IconShield,
      badge: vaccineCount ? { text: `${vaccineCount[1]}/${vaccineCount[2]} Due`, tone: 'blue' } : null,
      kv: kvRows([['Due', vaccinesDue || 'Influenza, COVID-19, Pneumococcal, Hep B (≤59 y), Shingrix (≥50 y)']])
    },
    {
      title: 'Monitoring Plan',
      Icon: IconCalendar,
      items: monitoring.length ? monitoring : ['Recheck A1C & vitals at the next visit']
    }
  ];

  return (
    <div className="r16-wrap">
      <div className="r16-toolbar no-print">
        <div className="r16-toolbar-note">
          <IconClipboard size={15} /> Clinical Summary · A4 Print-Ready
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

        {/* Patient Identity & At-a-Glance KPI Strip */}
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
              <span className="r16-kpi-val">{kpi(egfrShort)}</span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">BP</span>
              <span className="r16-kpi-val">{kpi(s2['blood pressure'], /\s*mmHg/i)}</span>
            </div>
            <div className="r16-kpi">
              <span className="r16-kpi-lbl">LDL-C</span>
              <span className="r16-kpi-val">{kpi(s2['ldl-c'], /\s*mg\/dL/i)}</span>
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

        {/* Section Grid */}
        <div className="r16-grid">
          {sections.map((s, i) => {
            const SectionIcon = s.Icon;
            const kv = s.kv || [];
            const items = s.items || [];
            const chips = s.chips || [];
            return (
              <section
                key={s.title}
                className={`r16-sec${s.wide ? ' r16-wide' : ''}${s.accent ? ` r16-accent-${s.accent}` : ''}`}
              >
                <h2>
                  <span className="r16-h2-left">
                    <span className="r16-num">{i + 1}</span>
                    {SectionIcon && <SectionIcon size={13} className="r16-sec-ico" />}
                    <span>{s.title}</span>
                  </span>
                  {s.badge && <span className={`r16-sec-badge r16-tone-${s.badge.tone}`}>{s.badge.text}</span>}
                </h2>

                {chips.length > 0 && (
                  <div className="r16-chips">
                    {chips.map((c, j) => (
                      <span key={j} className="r16-chip">{c}</span>
                    ))}
                  </div>
                )}
                {(kv.length > 0 || items.length > 0) && (
                  <ul className="r16-bullets">
                    {kv.map(([k, v], j) => (
                      <li key={`kv${j}`} className={k ? '' : 'r16-li-cont'}>
                        {k && <span className="r16-li-k">{k}:</span>} {v}
                      </li>
                    ))}
                    {items.map((b, j) => (
                      <li key={`it${j}`}>{b}</li>
                    ))}
                  </ul>
                )}
                {!kv.length && !items.length && !chips.length && <div className="r16-empty">No data recorded</div>}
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
