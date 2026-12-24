import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconActivity,
  IconClipboard,
  IconLayers,
  IconPill,
  IconPlus,
  IconShieldAlert,
  IconSyringe,
  IconUser,
  IconZap
} from '../components/Icons';
import './DashboardPage.css';

const REFERENCE_CARDS = [
  {
    title: 'Dose & Add-On',
    tone: 'teal',
    Icon: IconPill,
    rows: [
      ['Metformin', '≤2000 mg/d · eGFR ≥45'],
      ['Semaglutide', '0.25 → 2.0 mg weekly'],
      ['Empagliflozin', '10–25 mg QD · eGFR ≥20'],
      ['Tirzepatide', '2.5 → 15 mg weekly']
    ]
  },
  {
    title: 'Safety Stops',
    tone: 'red',
    Icon: IconShieldAlert,
    rows: [
      ['Hypoglycemia', 'SU → GLP-1 / SGLT2i'],
      ['Metformin', 'Stop if eGFR <30'],
      ['Incretin dup.', 'Stop DPP-4i w/ GLP-1'],
      ['Heart failure', 'Stop TZD & Saxagliptin']
    ]
  },
  {
    title: 'Insulin Rules',
    tone: 'purple',
    Icon: IconSyringe,
    rows: [
      ['Start', '10 U or 0.1–0.2 U/kg'],
      ['Titrate', '+2 U every 3 days'],
      ['Target FBG', '80–130 mg/dL'],
      ['FBG <70', 'Cut basal 10–20%']
    ]
  }
];

export default function DashboardPage() {
  const [patientCount, setPatientCount] = useState(null);
  const [currentDoctor, setCurrentDoctor] = useState(null);

  useEffect(() => {
    let docId = 'DOC-101';
    const doc = localStorage.getItem('doctorUser');
    if (doc) {
      try {
        const parsed = JSON.parse(doc);
        setCurrentDoctor(parsed);
        if (parsed.doctorId) docId = parsed.doctorId;
      } catch (e) {}
    }

    fetch('/api/doctor/patients', {
      headers: { 'X-Doctor-Id': docId, Accept: 'application/json' }
    })
      .then((res) => (res.ok ? res.json() : fetch('/api/patients').then((r) => r.json())))
      .then((data) => {
        if (Array.isArray(data)) setPatientCount(data.length);
      })
      .catch(() => {
        fetch('/api/patients')
          .then((r) => (r.ok ? r.json() : []))
          .then((data) => {
            if (Array.isArray(data)) setPatientCount(data.length);
          })
          .catch(() => {});
      });
  }, []);

  return (
    <div className="db">
      {/* Hero Banner */}
      <section className="db-hero">
        <div className="db-hero-grid-bg" aria-hidden="true" />
        <div className="db-hero-left">
          <span className="db-hero-pill">
            <span className="db-hero-dot" aria-hidden="true" />
            {currentDoctor?.fullName ? currentDoctor.fullName : 'AACE 2026'}
          </span>
          <h1 className="db-hero-title">T2D Clinical Decision Support</h1>
        </div>
        <div className="db-hero-actions">
          <Link to="/assessment" className="db-btn-primary">
            <IconPlus size={16} /> New Assessment
          </Link>
          <Link to="/followup" className="db-btn-ghost">
            <IconZap size={16} /> Dose Adjustments
          </Link>
        </div>
      </section>

      {/* Summary KPI Strip */}
      <section className="db-stats">
        <Link to="/patients" className="db-stat db-tone-teal">
          <span className="db-stat-icon" aria-hidden="true">
            <IconUser size={20} />
          </span>
          <div>
            <div className="db-stat-label">Patients</div>
            <div className="db-stat-val">{patientCount != null ? patientCount : '—'}</div>
          </div>
        </Link>

        <Link to="/algorithms" className="db-stat db-tone-blue">
          <span className="db-stat-icon" aria-hidden="true">
            <IconLayers size={20} />
          </span>
          <div>
            <div className="db-stat-label">Pathways</div>
            <div className="db-stat-val">11 Modules</div>
          </div>
        </Link>

        <Link to="/medications" className="db-stat db-tone-purple">
          <span className="db-stat-icon" aria-hidden="true">
            <IconActivity size={20} />
          </span>
          <div>
            <div className="db-stat-label">Drug Classes</div>
            <div className="db-stat-val">10 Profiles</div>
          </div>
        </Link>

        <Link to="/followup" className="db-stat db-tone-amber">
          <span className="db-stat-icon" aria-hidden="true">
            <IconClipboard size={20} />
          </span>
          <div>
            <div className="db-stat-label">Follow-Up</div>
            <div className="db-stat-val">Audit Log</div>
          </div>
        </Link>
      </section>

      {/* Quick Reference Cards */}
      <section>
        <div className="db-section-head">
          <h2>Quick Reference</h2>
          <span className="db-section-badge">AACE 2026</span>
        </div>
        <div className="db-ref-grid">
          {REFERENCE_CARDS.map(({ title, tone, Icon, rows }) => (
            <article key={title} className={`db-ref-card db-tone-${tone}`}>
              <div className="db-ref-head">
                <span className="db-ref-icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <h3>{title}</h3>
              </div>
              <ul className="db-kv-list">
                {rows.map(([key, val]) => (
                  <li key={key} className="db-kv-row">
                    <span className="db-kv-key">{key}</span>
                    <span className="db-kv-val">{val}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <footer className="db-note">Advisory only — clinician retains final decision.</footer>
    </div>
  );
}
