import React, { useEffect, useState } from 'react';
import {
  IconAlert,
  IconCheck,
  IconCheckCircle,
  IconInfo,
  IconLayers,
  IconPill,
  IconSearch,
  IconShieldAlert,
  IconUser
} from './Icons';
import { fixSymbols } from '../utils/fixSymbols';
import './PrimaryPlanPanel.css';

/* ---------- small local chevron icon ---------- */

function ChevronIcon({ open }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`pp-chevron${open ? ' is-open' : ''}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/* ---------- formatting helpers ---------- */

const SHORT_CONDITION = {
  'heart failure': 'HF',
  'chronic kidney disease': 'CKD',
  ckd: 'CKD',
  hf: 'HF',
  'established ascvd / high cv risk': 'ASCVD',
  ascvd: 'ASCVD',
  'prior stroke / tia': 'Stroke / TIA',
  'stroke / tia': 'Stroke / TIA',
  'overweight / obesity glycemic scenario': 'Obesity',
  'metabolic dysfunction-associated steatohepatitis': 'MASLD / MASH'
};

const shortCondition = (c) => SHORT_CONDITION[c.trim().toLowerCase()] || c.trim();

const humanize = (s) =>
  (s || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/^\w/, (ch) => ch.toUpperCase());

const fmt = (v, digits = 1) =>
  v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v).toFixed(digits);

/** "Heart Failure (HF) - CLASS_III" -> "Heart Failure · NYHA III" */
function conditionLabel(raw) {
  const m = raw.match(/^(.*?)\s*(?:\([^)]*\))?\s*-\s*CLASS[_ ]?([IV]+)$/i);
  if (m) return `${m[1].trim()} · NYHA ${m[2].toUpperCase()}`;
  return raw.replace(/\s*\(([A-Z/ -]+)\)\s*$/, '').trim();
}

function pathwayBadgeLabel(pathwayType) {
  if (!pathwayType) return null;
  const key = pathwayType.toUpperCase();
  if (key.includes('COMORBIDITY')) return 'Comorbidity-centric';
  if (key.includes('SEVERE')) return 'Severe hyperglycemia';
  if (key.includes('GLUCOSE')) return 'Glucose-centric';
  return humanize(pathwayType);
}

/**
 * Splits a therapy line into structured parts:
 *  "SGLT2i: Dapagliflozin 10 mg or Empagliflozin 10 mg QD (HF + CKD)"
 *    -> { name: 'SGLT2i', detail: 'Dapagliflozin 10 mg or Empagliflozin 10 mg QD', tags: ['HF', 'CKD'], note: '', withheld: false }
 */
function parseTherapy(raw) {
  let text = (typeof raw === 'string' ? raw : raw?.drugClass || raw?.medicationName || raw?.guidelineIndication || '').trim();
  let note = '';
  let tags = [];
  const paren = text.match(/\s*\(([^()]*)\)\s*$/);
  if (paren) {
    text = text.slice(0, paren.index).trim();
    if (/\s\+\s/.test(paren[1])) {
      tags = [...new Set(paren[1].split(/\s\+\s/).map(shortCondition))];
    } else {
      note = paren[1].trim();
    }
  }
  const withheld = /^withheld:/i.test(text);
  if (withheld) {
    text = text.replace(/^withheld:\s*/i, '').trim();
  }
  let name = text;
  let detail = '';
  const colon = text.match(/^([^:]{2,32}):\s*(.+)$/);
  if (colon) {
    [, name, detail] = colon;
  } else {
    const dose = text.match(/^([A-Za-z][A-Za-z\-/ ]*?)\s+(\d.*)$/);
    if (dose) [, name, detail] = dose;
  }
  if (withheld && !detail && note) {
    detail = note.charAt(0).toUpperCase() + note.slice(1);
    note = '';
  }
  return { name: name.trim(), detail: detail.trim(), note, tags, withheld };
}

/** Parses "Drug — covers HF + CKD (rationale)" into structured pieces */
function parseBenefit(raw) {
  const cleaned = (raw || '').replace(/\s*\((?:[^()]|\([^()]*\))*\)\s*$/, '').trim();
  const dashMatch = cleaned.match(/^(.+?)\s+[—–-]\s+covers\s+(.+)$/i);
  if (dashMatch) {
    return {
      title: dashMatch[1].trim(),
      conditions: [...new Set(dashMatch[2].split(/\s*\+\s*/).map(shortCondition))],
      text: ''
    };
  }
  return { title: '', conditions: [], text: cleaned };
}

/** Parses "A vs B: rationale → prompt" into structured pieces */
function parseConflict(raw) {
  const text = (raw || '').trim();
  const colonIdx = text.indexOf(':');
  if (colonIdx <= 0 || colonIdx > 90) {
    return { pair: '', body: text, action: '' };
  }
  const pair = text.slice(0, colonIdx).trim();
  const rest = text.slice(colonIdx + 1).trim();
  const arrowParts = rest.split(/\s*→\s*/);
  if (arrowParts.length >= 2) {
    return {
      pair,
      body: arrowParts.slice(0, -1).join(' → ').trim(),
      action: arrowParts[arrowParts.length - 1].trim()
    };
  }
  return { pair, body: rest, action: '' };
}

function parseMedicationsList(summary) {
  if (!summary || /none\s*(recorded|reported)?$/i.test(summary.trim())) return [];
  return summary
    .split(/\s*(?:,|;|\|)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const EGFR_STAGES = ['G1', 'G2', 'G3a', 'G3b', 'G4', 'G5'];
const egfrStage = (e) =>
  e == null ? null : e >= 90 ? 'G1' : e >= 60 ? 'G2' : e >= 45 ? 'G3a' : e >= 30 ? 'G3b' : e >= 15 ? 'G4' : 'G5';

const bmiClass = (b) =>
  b == null
    ? null
    : b < 18.5
      ? 'Underweight'
      : b < 25
        ? 'Healthy weight'
        : b < 30
          ? 'Overweight'
          : b < 35
            ? 'Obesity class I'
            : b < 40
              ? 'Obesity class II'
              : 'Obesity class III';

/* ---------- reusable UI building blocks ---------- */

function MetricCard({ label, value, unit, status, tone = 'neutral', sub, children }) {
  return (
    <div className={`pp-vital pp-tone-${tone}`}>
      <div className="pp-vital-top">
        <span className="pp-vital-label">{label}</span>
        {status && (
          <span className="pp-vital-badge">
            <span className="pp-dot" aria-hidden="true" />
            {status}
          </span>
        )}
      </div>
      <div className="pp-vital-value">
        {value ?? <span className="pp-muted-sm">Not recorded</span>}
        {value != null && unit && <span className="pp-vital-unit">{unit}</span>}
      </div>
      {children}
      {sub && <div className="pp-vital-sub">{sub}</div>}
    </div>
  );
}

function SectionCard({ id, icon: Icon, title, aside, children, className = '', highlighted = false }) {
  return (
    <section id={id} className={`card pp-card ${className}${highlighted ? ' is-highlighted' : ''}`}>
      <header className="pp-card-head">
        <h3>
          {Icon && (
            <span className="pp-head-icon" aria-hidden="true">
              <Icon size={15} />
            </span>
          )}
          {title}
        </h3>
        {aside && <div className="pp-card-aside">{aside}</div>}
      </header>
      {children}
    </section>
  );
}

function TherapyCard({ index, therapy, variant = 'primary' }) {
  const isCompact = variant === 'compact';
  return (
    <li className={`pp-rx${isCompact ? ' is-compact' : ''}${therapy.withheld ? ' is-withheld' : ''}`}>
      {index != null && <span className="pp-rx-num">{String(index).padStart(2, '0')}</span>}
      <div className="pp-rx-body">
        <div className="pp-rx-top">
          <span className="pp-rx-name">{therapy.name}</span>
          {therapy.withheld ? (
            <span className="pp-rx-flag is-withheld">Withheld</span>
          ) : variant === 'primary' ? (
            <span className="pp-rx-flag is-preferred">Preferred</span>
          ) : null}
        </div>
        {therapy.detail && <div className="pp-rx-detail">{therapy.detail}</div>}
        {(therapy.note || therapy.tags.length > 0) && (
          <div className="pp-rx-meta">
            {therapy.tags.map((t) => (
              <span key={t} className="pp-cond-tag">
                {t}
              </span>
            ))}
            {therapy.note && <span className="pp-note-chip">{therapy.note}</span>}
          </div>
        )}
      </div>
    </li>
  );
}

/* ---------- main component ---------- */

/**
 * Primary treatment plan workspace for an evaluation result (live or stored).
 * Desktop layout:
 *  - Full-width patient snapshot vitals strip (with A1C target gauge + CKD stage bar)
 *  - Actionable jump strip (only when alerts, conflicts, or data gaps exist)
 *  - Asymmetric 2-column workspace:
 *      Left  : Recommended Treatment Plan + Expandable Clinical Rationale
 *      Right : Sticky rail with Safety Alerts, Conflicts, Missing Data, Grouped Comorbidity Screen
 */
export default function PrimaryPlanPanel({ result: rawResult }) {
  // Repair stored symbols, fix "SGLT2I" casing and raw enum underscores like "CLASS_III"
  const r = JSON.parse(
    JSON.stringify(fixSymbols(rawResult || {}))
      .replace(/SGLT2I\b/g, 'SGLT2i')
      .replace(/CLASS_(I{1,3}V?|IV)\b/g, 'class $1')
  );

  const {
    assessmentId,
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
    currentMedicationsSummary,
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
    conditionalOptionsList = [],
    glucoseCentricAssessment,
    earlyCombinationRecommended,
    safetyAlerts = [],
    explanationBreakdown
  } = r;

  const [checkedPrereqs, setCheckedPrereqs] = useState({});
  const [rationaleOpen, setRationaleOpen] = useState(false);
  const [showAllRules, setShowAllRules] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);

  const caseKey = `${assessmentId ?? ''}-${mrn ?? ''}-${currentA1c ?? ''}`;
  useEffect(() => {
    setCheckedPrereqs({});
    setShowAllRules(false);
  }, [caseKey]);

  const primary = (primaryOptionsList || []).map(parseTherapy);
  const alternatives = (alternativeOptionsList || []).map(parseTherapy);
  const listedNames = primary.map((t) => t.name.toLowerCase());
  const prerequisites = (conditionalOptionsList || []).filter((c) => {
    const drug = (c.match(/^([A-Z][a-z]{4,})/) || [])[1];
    return !drug || !listedNames.some((n) => n.includes(drug.toLowerCase()));
  });

  const checkedCount = prerequisites.filter((_, i) => checkedPrereqs[i]).length;

  const severityRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  const alerts = [...(safetyAlerts || [])].sort(
    (a, b) => (severityRank[(a.severity || '').toUpperCase()] ?? 9) - (severityRank[(b.severity || '').toUpperCase()] ?? 9)
  );
  const highAlerts = alerts.filter((a) => {
    const s = (a.severity || '').toUpperCase();
    return s === 'HIGH' || s === 'CRITICAL';
  }).length;
  const mediumAlerts = alerts.filter((a) => (a.severity || '').toUpperCase() === 'MEDIUM').length;

  const comorbidities = Object.entries(evaluatedComorbidityStates || {}).map(([name, val]) => ({
    name,
    state: (typeof val === 'string' ? val : val?.status || 'NOT_ASSESSED').toUpperCase()
  }));
  const presentComorb = comorbidities.filter((c) => c.state === 'PRESENT');
  const unassessedComorb = comorbidities.filter((c) => c.state !== 'PRESENT' && c.state !== 'ABSENT');
  const absentComorb = comorbidities.filter((c) => c.state === 'ABSENT');

  const missing = (missingDataAudits || []).map((m) => {
    const i = m.indexOf(':');
    return i > 0
      ? { field: m.slice(0, i).trim(), action: m.slice(i + 1).trim().replace(/\.$/, '') }
      : { field: m.trim(), action: '' };
  });

  const parsedConflicts = (clinicalConflicts || []).map(parseConflict);
  const parsedBenefits = (overlappingBenefits || []).map(parseBenefit);
  const medsList = parseMedicationsList(currentMedicationsSummary);

  // Snapshot tones & derived visualizations
  const gap = Number(a1cGap);
  const a1cNum = currentA1c != null ? Number(currentA1c) : null;
  const targetNum = targetA1c != null ? Number(targetA1c) : null;
  const a1cTone = a1cNum == null ? 'neutral' : gap > 1.5 ? 'bad' : gap > 0 ? 'warn' : 'good';
  const egfrTone = egfr == null ? 'neutral' : egfr < 30 ? 'bad' : egfr < 60 ? 'warn' : 'good';
  const bpTone =
    systolicBp == null
      ? 'neutral'
      : systolicBp >= 140 || diastolicBp >= 90
        ? 'bad'
        : systolicBp >= 130 || diastolicBp >= 80
          ? 'warn'
          : 'good';
  const bmiTone = bmi == null ? 'neutral' : bmi >= 30 ? 'bad' : bmi >= 25 ? 'warn' : 'good';
  const uacrTone = uacr == null ? 'neutral' : uacr > 300 ? 'bad' : uacr >= 30 ? 'warn' : 'good';
  const ldlTone = ldl == null ? 'neutral' : ldl >= 100 ? 'bad' : ldl >= 70 ? 'warn' : 'good';

  const currentStage = egfrStage(egfr);
  const stageIdx = currentStage ? EGFR_STAGES.indexOf(currentStage) : -1;

  // A1C gauge position (range 4% to 12%)
  const a1cMin = 4.5;
  const a1cMax = 12;
  const clampPct = (v) => Math.max(2, Math.min(98, ((v - a1cMin) / (a1cMax - a1cMin)) * 100));
  const a1cPct = a1cNum != null ? clampPct(a1cNum) : null;
  const targetPct = targetNum != null ? clampPct(targetNum) : null;

  const pathwayBadge = pathwayBadgeLabel(pathwayType);
  const pathwayTitle =
    (activeComorbiditiesList.length > 0
      ? (selectedPathwayName || '').replace(/\s*\([^()]*\)\s*$/, '')
      : selectedPathwayName) || 'Personalised glycemic pathway';

  const attention = [
    alerts.length > 0 && {
      targetId: 'pp-safety',
      tone: highAlerts > 0 ? 'bad' : 'warn',
      text: `${alerts.length} safety alert${alerts.length > 1 ? 's' : ''}${highAlerts ? ` · ${highAlerts} high` : ''}`
    },
    parsedConflicts.length > 0 && {
      targetId: 'pp-conflicts',
      tone: 'warn',
      text: `${parsedConflicts.length} conflict${parsedConflicts.length > 1 ? 's' : ''} to review`
    },
    missing.length > 0 && {
      targetId: 'pp-missing',
      tone: 'neutral',
      text: `${missing.length} missing test${missing.length > 1 ? 's' : ''}`
    }
  ].filter(Boolean);

  const jumpTo = (targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setHighlightedId(targetId);
    window.setTimeout(() => {
      setHighlightedId((prev) => (prev === targetId ? null : prev));
    }, 1800);
  };

  const togglePrereq = (idx) => {
    setCheckedPrereqs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const rationaleItems = explanationBreakdown
    ? [
        explanationBreakdown.patientFactor && {
          label: 'Patient factors',
          text: explanationBreakdown.patientFactor
        },
        explanationBreakdown.individualizedTargetRationale && {
          label: 'A1C target',
          text: explanationBreakdown.individualizedTargetRationale,
          sub: explanationBreakdown.a1cGapCalculation
        },
        explanationBreakdown.dominantConditionRationale && {
          label: 'Conditions considered',
          text: explanationBreakdown.dominantConditionRationale
        },
        explanationBreakdown.recommendedPathwayRationale && {
          label: 'Therapy reasoning',
          text: explanationBreakdown.recommendedPathwayRationale,
          full: true,
          pre: true
        },
        explanationBreakdown.safetyConsiderationsSummary && {
          label: 'Safety considerations',
          text: explanationBreakdown.safetyConsiderationsSummary
        },
        explanationBreakdown.alternativeConsiderationsSummary && {
          label: 'Alternatives considered',
          text: explanationBreakdown.alternativeConsiderationsSummary
        }
      ].filter(Boolean)
    : [];

  const visibleRules = showAllRules ? executedRuleIds : executedRuleIds.slice(0, 10);
  const totalComorb = comorbidities.length;

  return (
    <div className="pp">
      {/* 1. Patient snapshot */}
      <SectionCard
        icon={IconUser}
        title="Patient snapshot"
        className="pp-snapshot"
        aside={
          <div className="pp-snapshot-badges">
            {pathwayBadge && <span className="pp-pathway-pill">{pathwayBadge}</span>}
            {activeComorbiditiesList.length > 0 ? (
              <span className="pp-count-pill pp-tone-warn">
                {activeComorbiditiesList.length} active driver{activeComorbiditiesList.length > 1 ? 's' : ''}
              </span>
            ) : (
              <span className="pp-count-pill pp-tone-good">No major comorbidity</span>
            )}
          </div>
        }
      >
        <div className="pp-vitals">
          <MetricCard
            label="A1C"
            value={fmt(currentA1c)}
            unit="%"
            tone={a1cTone}
            status={a1cNum == null ? null : gap > 0 ? `+${fmt(gap)}%` : 'At goal'}
            sub={targetNum != null ? `Goal ≤${fmt(targetNum)}%` : null}
          >
            {a1cPct != null && (
              <div className="pp-gauge" aria-hidden="true">
                <div className="pp-gauge-fill" style={{ width: `${a1cPct}%` }} />
                {targetPct != null && (
                  <span
                    className="pp-gauge-target"
                    style={{ left: `${targetPct}%` }}
                    title={`Goal ≤${fmt(targetNum)}%`}
                  />
                )}
              </div>
            )}
          </MetricCard>

          <MetricCard
            label="eGFR"
            value={fmt(egfr, 0)}
            unit="mL/min"
            tone={egfrTone}
            status={currentStage}
            sub={egfr != null ? (egfr < 30 ? 'Severe decline' : egfr < 60 ? 'Reduced' : 'Preserved') : null}
          >
            {stageIdx >= 0 && (
              <div className="pp-stages" aria-hidden="true">
                {EGFR_STAGES.map((st, i) => (
                  <span key={st} className={`pp-stage-seg${i === stageIdx ? ' is-active' : i < stageIdx ? ' is-passed' : ''}`} />
                ))}
              </div>
            )}
          </MetricCard>

          <MetricCard
            label="UACR"
            value={fmt(uacr, 0)}
            unit="mg/g"
            tone={uacrTone}
            status={uacr == null ? null : uacr > 300 ? 'A3' : uacr >= 30 ? 'A2' : 'A1'}
            sub={uacr != null ? (uacr > 300 ? 'Severely elevated' : uacr >= 30 ? 'Albuminuria' : 'Normal') : null}
          />

          <MetricCard
            label="Blood pressure"
            value={systolicBp != null && diastolicBp != null ? `${systolicBp}/${diastolicBp}` : null}
            unit="mmHg"
            tone={bpTone}
            status={systolicBp == null ? null : bpTone === 'good' ? 'At goal' : bpTone === 'bad' ? 'High' : 'Elevated'}
            sub={systolicBp != null ? 'Goal <130/80' : null}
          />

          <MetricCard
            label="LDL-C"
            value={fmt(ldl, 0)}
            unit="mg/dL"
            tone={ldlTone}
            status={ldl == null ? null : ldl >= 100 ? 'High' : ldl >= 70 ? 'Borderline' : 'Optimal'}
            sub={ldl != null ? 'Check lipid risk tier' : null}
          />

          <MetricCard
            label="BMI"
            value={fmt(bmi)}
            unit="kg/m²"
            tone={bmiTone}
            status={bmi == null ? null : bmi >= 30 ? 'Obese' : bmi >= 25 ? 'Overweight' : bmi < 18.5 ? 'Low' : 'Normal'}
            sub={bmiClass(bmi)}
          />
        </div>

        <div className="pp-regimen">
          <span className="pp-regimen-label">
            <IconPill size={13} /> Current medications
          </span>
          {medsList.length > 0 ? (
            <div className="pp-med-chips">
              {medsList.map((med, i) => (
                <span key={i} className="pp-med-chip">
                  {med}
                </span>
              ))}
            </div>
          ) : (
            <span className="pp-muted-sm">None recorded</span>
          )}
        </div>
      </SectionCard>

      {/* 2. Needs attention jump strip */}
      {attention.length > 0 && (
        <div className="pp-attention" role="note">
          <div className="pp-attention-lead">
            <span className="pp-attention-icon" aria-hidden="true">
              <IconAlert size={15} />
            </span>
            <span>Needs clinician review</span>
          </div>
          <div className="pp-attention-pills">
            {attention.map((a) => (
              <button
                key={a.targetId}
                type="button"
                onClick={() => jumpTo(a.targetId)}
                className={`pp-jump-pill pp-tone-${a.tone}`}
              >
                <span className="pp-dot" aria-hidden="true" />
                {a.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Main Asymmetric Two-Column Clinical Workspace */}
      <div className="pp-workspace">
        {/* LEFT COLUMN: Recommended Plan + Expandable Rationale */}
        <div className="pp-col-main">
          <section className="card pp-plan">
            <div className="pp-plan-hero">
              <div className="pp-plan-eyebrow">
                <span className="pp-plan-eyebrow-label">
                  <IconPill size={14} /> Recommended treatment plan
                </span>
                {pathwayBadge && <span className="pp-pathway-tag">{pathwayBadge}</span>}
              </div>
              <h2 className="pp-pathway-title">{pathwayTitle}</h2>
              {activeComorbiditiesList.length > 0 && (
                <div className="pp-driver-chips">
                  {activeComorbiditiesList.map((c) => (
                    <span key={c} className="pp-driver-chip">
                      <span className="pp-driver-dot" aria-hidden="true" />
                      {conditionLabel(c)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pp-plan-body">
              {(glucoseCentricAssessment || earlyCombinationRecommended) && (
                <div className={`pp-insight-grid${glucoseCentricAssessment && earlyCombinationRecommended ? ' is-two' : ''}`}>
                  {glucoseCentricAssessment && (
                    <div className={`pp-insight pp-tone-${a1cTone}`}>
                      <IconInfo size={16} />
                      <div>
                        <div className="pp-insight-lbl">Glycemic assessment</div>
                        <div className="pp-insight-txt">{glucoseCentricAssessment.replace(/\.$/, '')}</div>
                      </div>
                    </div>
                  )}
                  {earlyCombinationRecommended && (
                    <div className="pp-insight pp-tone-warn">
                      <IconAlert size={16} />
                      <div>
                        <div className="pp-insight-lbl">Early combination advised</div>
                        <div className="pp-insight-txt">Start two or more agents (A1C ≥7.5% or gap &gt;1.5%).</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Preferred therapy */}
              <div className="pp-block">
                <div className="pp-block-head">
                  <span className="pp-subhead">Preferred therapy</span>
                  {primary.length > 0 && (
                    <span className="pp-mini-count">
                      {primary.length} option{primary.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                {primary.length > 0 ? (
                  <ol className="pp-rx-list">
                    {primary.map((t, i) => (
                      <TherapyCard key={i} index={i + 1} therapy={t} variant="primary" />
                    ))}
                  </ol>
                ) : (
                  <div className="pp-empty-state pp-tone-good">
                    <IconCheckCircle size={17} />
                    <span>No medication change needed. Continue lifestyle therapy and routine monitoring.</span>
                  </div>
                )}
              </div>

              {/* Alternatives & Prerequisites */}
              {(alternatives.length > 0 || prerequisites.length > 0) && (
                <div className={`pp-plan-subgrid${alternatives.length > 0 && prerequisites.length > 0 ? ' is-two' : ''}`}>
                  {alternatives.length > 0 && (
                    <div className="pp-block">
                      <div className="pp-block-head">
                        <span className="pp-subhead">Alternatives &amp; step-up</span>
                        <span className="pp-mini-count">{alternatives.length}</span>
                      </div>
                      <ul className="pp-rx-list is-compact">
                        {alternatives.map((t, i) => (
                          <TherapyCard key={i} therapy={t} variant="compact" />
                        ))}
                      </ul>
                    </div>
                  )}
                  {prerequisites.length > 0 && (
                    <div className="pp-block">
                      <div className="pp-block-head">
                        <span className="pp-subhead">Check before prescribing</span>
                        <span className="pp-mini-count">
                          {checkedCount}/{prerequisites.length} checked
                        </span>
                      </div>
                      <ul className="pp-checklist">
                        {prerequisites.map((c, i) => {
                          const done = !!checkedPrereqs[i];
                          return (
                            <li key={i} className={done ? 'is-done' : ''}>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={done}
                                  onChange={() => togglePrereq(i)}
                                />
                                <span className="pp-check-box" aria-hidden="true">
                                  {done && <IconCheck size={11} />}
                                </span>
                                <span className="pp-check-text">{c}</span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Shared benefit */}
              {parsedBenefits.length > 0 && (
                <div className="pp-benefits">
                  <div className="pp-benefits-head">
                    <IconCheckCircle size={15} />
                    <span>Shared multi-organ benefit</span>
                  </div>
                  <div className="pp-benefits-list">
                    {parsedBenefits.map((b, i) => (
                      <div key={i} className="pp-benefit-row">
                        {b.title ? (
                          <>
                            <strong>{b.title}</strong>
                            <span className="pp-benefit-covers">covers</span>
                            <div className="pp-benefit-tags">
                              {b.conditions.map((cond) => (
                                <span key={cond} className="pp-benefit-tag">
                                  {cond}
                                </span>
                              ))}
                            </div>
                          </>
                        ) : (
                          <span>{b.text}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Expandable Clinical Rationale */}
          {(rationaleItems.length > 0 || executedRuleIds.length > 0) && (
            <section className="card pp-rationale">
              <button
                type="button"
                className="pp-rationale-toggle"
                aria-expanded={rationaleOpen}
                onClick={() => setRationaleOpen((o) => !o)}
              >
                <span className="pp-rationale-title">
                  <span className="pp-head-icon" aria-hidden="true">
                    <IconInfo size={15} />
                  </span>
                  <span>Why this plan?</span>
                </span>
                <span className="pp-rationale-right">
                  {executedRuleIds.length > 0 && (
                    <span className="pp-mini-count">{executedRuleIds.length} rules applied</span>
                  )}
                  <ChevronIcon open={rationaleOpen} />
                </span>
              </button>

              {rationaleOpen && (
                <div className="pp-rationale-body">
                  {rationaleItems.length > 0 && (
                    <div className="pp-rationale-grid">
                      {rationaleItems.map((item) => (
                        <div key={item.label} className={`pp-rat-item${item.full ? ' is-full' : ''}`}>
                          <div className="pp-rat-lbl">{item.label}</div>
                          <div className={`pp-rat-txt${item.pre ? ' pp-pre' : ''}`}>{item.text}</div>
                          {item.sub && <div className="pp-rat-sub">{item.sub}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {executedRuleIds.length > 0 && (
                    <div className="pp-rules-wrap">
                      <div className="pp-rat-lbl">
                        Rules applied ({executedRuleIds.length})
                      </div>
                      <div className="pp-rule-chips">
                        {visibleRules.map((id) => (
                          <span key={id} className="pp-rule-chip">
                            {id}
                          </span>
                        ))}
                        {executedRuleIds.length > 10 && (
                          <button
                            type="button"
                            className="pp-rule-more"
                            onClick={() => setShowAllRules((v) => !v)}
                          >
                            {showAllRules ? 'Show less' : `+${executedRuleIds.length - 10} more`}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Safety, Conflicts, Missing Data, Comorbidity Screen */}
        <aside className="pp-col-rail">
          {/* Safety alerts */}
          <SectionCard
            id="pp-safety"
            icon={IconShieldAlert}
            title="Safety alerts"
            highlighted={highlightedId === 'pp-safety'}
            aside={
              <span className={`pp-count-pill pp-tone-${alerts.length === 0 ? 'good' : highAlerts ? 'bad' : 'warn'}`}>
                {alerts.length === 0 ? 'All clear' : `${alerts.length} alert${alerts.length > 1 ? 's' : ''}`}
              </span>
            }
          >
            {alerts.length === 0 ? (
              <div className="pp-clear-box">
                <IconCheckCircle size={18} />
                <div>
                  <strong>No alerts triggered</strong>
                  <span>No contraindications or drug interactions found for this profile.</span>
                </div>
              </div>
            ) : (
              <>
                {(highAlerts > 0 || mediumAlerts > 0) && (
                  <div className="pp-sev-summary">
                    {highAlerts > 0 && <span className="pp-sev-sum pp-tone-bad">{highAlerts} High / Critical</span>}
                    {mediumAlerts > 0 && <span className="pp-sev-sum pp-tone-warn">{mediumAlerts} Medium</span>}
                  </div>
                )}
                <ul className="pp-alerts">
                  {alerts.map((a, i) => {
                    const sev = (a.severity || 'LOW').toUpperCase();
                    const tone = sev === 'HIGH' || sev === 'CRITICAL' ? 'bad' : sev === 'MEDIUM' ? 'warn' : 'neutral';
                    return (
                      <li key={i} className={`pp-alert pp-tone-${tone}`}>
                        <div className="pp-alert-head">
                          <span className="pp-sev">{sev}</span>
                          {a.category && <span className="pp-alert-cat">{humanize(a.category)}</span>}
                        </div>
                        <div className="pp-alert-msg">{a.message}</div>
                        {a.clinicianAction && (
                          <div className="pp-alert-action">
                            <strong>Action:</strong> {a.clinicianAction}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </SectionCard>

          {/* Conflicts */}
          {parsedConflicts.length > 0 && (
            <SectionCard
              id="pp-conflicts"
              icon={IconAlert}
              title="Conflicts to review"
              highlighted={highlightedId === 'pp-conflicts'}
              aside={<span className="pp-count-pill pp-tone-warn">{parsedConflicts.length}</span>}
            >
              <ul className="pp-conflicts">
                {parsedConflicts.map((c, i) => (
                  <li key={i} className="pp-conflict">
                    {c.pair && <div className="pp-conflict-pair">{c.pair}</div>}
                    <div className="pp-conflict-body">{c.body}</div>
                    {c.action && (
                      <div className="pp-conflict-action">
                        <strong>Review:</strong> {c.action}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

          {/* Missing data */}
          {missing.length > 0 && (
            <SectionCard
              id="pp-missing"
              icon={IconSearch}
              title="Missing data"
              highlighted={highlightedId === 'pp-missing'}
              aside={<span className="pp-count-pill pp-tone-neutral">{missing.length} pending</span>}
            >
              <ul className="pp-missing">
                {missing.map((m, i) => (
                  <li key={i}>
                    <div className="pp-missing-field">{m.field}</div>
                    {m.action && <div className="pp-missing-action">{m.action}</div>}
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

          {/* Comorbidity screen */}
          {totalComorb > 0 && (
            <SectionCard
              icon={IconLayers}
              title="Comorbidity screen"
              aside={
                <span className={`pp-count-pill pp-tone-${presentComorb.length > 0 ? 'bad' : 'good'}`}>
                  {presentComorb.length} present
                </span>
              }
            >
              <div className="pp-screen-meter" aria-hidden="true">
                {presentComorb.length > 0 && (
                  <span
                    className="pp-meter-seg is-bad"
                    style={{ width: `${(presentComorb.length / totalComorb) * 100}%` }}
                  />
                )}
                {unassessedComorb.length > 0 && (
                  <span
                    className="pp-meter-seg is-warn"
                    style={{ width: `${(unassessedComorb.length / totalComorb) * 100}%` }}
                  />
                )}
                {absentComorb.length > 0 && (
                  <span
                    className="pp-meter-seg is-good"
                    style={{ width: `${(absentComorb.length / totalComorb) * 100}%` }}
                  />
                )}
              </div>

              <div className="pp-screen-legend">
                <span>
                  <i className="pp-dot pp-tone-bad" /> Present ({presentComorb.length})
                </span>
                <span>
                  <i className="pp-dot pp-tone-warn" /> Not assessed ({unassessedComorb.length})
                </span>
                <span>
                  <i className="pp-dot pp-tone-neutral" /> Absent ({absentComorb.length})
                </span>
              </div>

              <div className="pp-screen-groups">
                {presentComorb.length > 0 && (
                  <div className="pp-screen-group">
                    <div className="pp-group-lbl is-bad">Present</div>
                    <ul className="pp-group-list">
                      {presentComorb.map((c) => (
                        <li key={c.name} className="pp-comorb-row pp-tone-bad">
                          <span className="pp-dot" aria-hidden="true" />
                          <span>{c.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {unassessedComorb.length > 0 && (
                  <div className="pp-screen-group">
                    <div className="pp-group-lbl is-warn">Not assessed</div>
                    <ul className="pp-group-list">
                      {unassessedComorb.map((c) => (
                        <li key={c.name} className="pp-comorb-row pp-tone-warn">
                          <span className="pp-dot" aria-hidden="true" />
                          <span>{c.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {absentComorb.length > 0 && (
                  <div className="pp-screen-group">
                    <div className="pp-group-lbl">Screened absent</div>
                    <div className="pp-absent-cloud">
                      {absentComorb.map((c) => (
                        <span key={c.name} className="pp-absent-pill">
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>
          )}
        </aside>
      </div>
    </div>
  );
}
