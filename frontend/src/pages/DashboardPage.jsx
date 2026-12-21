import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconPlus, IconZap } from '../components/Icons';

export default function DashboardPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let docId = 'DOC-101';
    const doc = localStorage.getItem('doctorUser');
    if (doc) {
      try {
        const parsed = JSON.parse(doc);
        setCurrentDoctor(parsed);
        if (parsed.doctorId) {
          docId = parsed.doctorId;
        }
      } catch (e) {}
    }

    fetch('/api/doctor/patients', {
      headers: { 'X-Doctor-Id': docId, 'Accept': 'application/json' }
    })
      .then((res) => (res.ok ? res.json() : fetch('/api/patients').then((r) => r.json())))
      .then((data) => {
        setPatients(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        fetch('/api/patients')
          .then((r) => (r.ok ? r.json() : []))
          .then((data) => {
            setPatients(Array.isArray(data) ? data : []);
            setLoading(false);
          })
          .catch(() => setLoading(false));
      });
  }, []);

  return (
    <div>
      {/* Top Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)', color: '#ffffff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              {currentDoctor ? `Active Session: ${currentDoctor.fullName} (${currentDoctor.licenseNumber || currentDoctor.doctorId})` : 'AACE 2026 Consensus Guidelines'}
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '700', marginTop: '0.4rem' }}>
              T2D Clinical Decision Support
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.88rem', marginTop: '0.25rem' }}>
              AACE 2026 pathways, dose adjustments &amp; safety checks
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/followup" className="btn btn-secondary" style={{ background: '#ffffff', color: '#0f766e', border: 'none', fontWeight: 600 }}>
              <IconZap size={15} /> Dose Adjustments
            </Link>
            <Link to="/assessment" className="btn btn-primary" style={{ background: '#fef08a', color: '#713f12', border: 'none', fontWeight: 700 }}>
              <IconPlus size={15} /> New Assessment
            </Link>
          </div>
        </div>
      </div>

      {/* Clinical Metrics Summary Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ margin: 0, cursor: 'pointer', borderLeft: '4px solid #0f766e' }} onClick={() => navigate('/patients')}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Registered Patients
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--primary)', marginTop: '0.2rem' }}>
            {patients.length}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active T2D Management Records</div>
        </div>

        <div className="card" style={{ margin: 0, borderLeft: '4px solid #0284c7' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Dose Adjustment Engine
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-dark)', marginTop: '0.4rem' }}>
            5 Clinical Pillars
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Optimize • Add • Switch • De-escalate • Insulin</div>
        </div>

        <div className="card" style={{ margin: 0, borderLeft: '4px solid #dc2626' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Safety Guardrails
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent-red)', marginTop: '0.4rem' }}>
            Renal Cutoffs & Safety Checks
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>eGFR Cutoffs & Incretin Duplication Block</div>
        </div>

        <div className="card" style={{ margin: 0, cursor: 'pointer', borderLeft: '4px solid #d97706' }} onClick={() => navigate('/followup')}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Treatment History
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent-amber)', marginTop: '0.4rem' }}>
            Longitudinal Audit Trail
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Chronological Regimen Tracking</div>
        </div>
      </div>

      {/* 2026 AACE Guidelines & Medication Adjustment Framework Reference Card */}
      <div className="card">
        <div className="card-title">
          <span>AACE 2026 Treatment Adjustment Framework</span>
          <span className="badge badge-teal">Decision Logic</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          <div style={{ background: '#f0fdf4', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #bbf7d0' }}>
            <h3 style={{ fontSize: '1rem', color: '#166534', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              1. Dose Optimization & Class Addition
            </h3>
            <ul style={{ fontSize: '0.84rem', paddingLeft: '1.1rem', color: '#14532d', lineHeight: '1.55' }}>
              <li><strong>Metformin:</strong> Max 2000 mg/d (eGFR &ge;45)</li>
              <li><strong>Semaglutide:</strong> 0.25 &rarr; 2.0 mg weekly</li>
              <li><strong>Empagliflozin:</strong> 10–25 mg QD (HF/CKD down to eGFR 20)</li>
              <li><strong>Tirzepatide:</strong> 2.5 &rarr; 15 mg weekly</li>
            </ul>
          </div>

          <div style={{ background: '#eff6ff', padding: '1.05rem', borderRadius: 'var(--radius-sm)', border: '1px solid #bfdbfe' }}>
            <h3 style={{ fontSize: '0.95rem', color: '#1e40af', marginBottom: '0.45rem', fontFamily: 'var(--font-heading)' }}>
              2. Switch &amp; Safety Stops
            </h3>
            <ul style={{ fontSize: '0.84rem', paddingLeft: '1.1rem', color: '#1e3a8a', lineHeight: '1.55' }}>
              <li><strong>Hypoglycemia:</strong> Switch SU &rarr; GLP-1 or SGLT2i</li>
              <li><strong>Metformin:</strong> eGFR 30–44 max 1000 mg; &lt;30 stop</li>
              <li><strong>No Duplication:</strong> Stop DPP-4i with GLP-1 RA</li>
              <li><strong>Heart Failure:</strong> Stop Pioglitazone &amp; Saxagliptin</li>
            </ul>
          </div>

          <div style={{ background: '#faf5ff', padding: '1.05rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e9d5ff' }}>
            <h3 style={{ fontSize: '0.95rem', color: '#6b21a8', marginBottom: '0.45rem', fontFamily: 'var(--font-heading)' }}>
              3. Insulin Pathway
            </h3>
            <ul style={{ fontSize: '0.84rem', paddingLeft: '1.1rem', color: '#581c87', lineHeight: '1.55' }}>
              <li><strong>Start:</strong> 10 U QD or 0.1–0.2 U/kg/d (A1C &ge;10%)</li>
              <li><strong>Titrate:</strong> +2 U q3d; target FBG 80–130 mg/dL</li>
              <li><strong>Hypo Rule:</strong> Cut 10–20% if FBG &lt;70 mg/dL</li>
              <li><strong>Co-therapy:</strong> Cut basal 20% with GLP-1/SGLT2i</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Patient Directory Quick Table */}
      <div className="card">
        <div className="card-title">
          <span>Active Patient Directory</span>
          <Link to="/patients" className="btn btn-secondary" style={{ fontSize: '0.82rem' }}>View All Patients</Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading patient directory...</p>
        ) : patients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <p style={{ color: 'var(--text-muted)' }}>No registered patients found in database.</p>
            <Link to="/assessment" className="btn btn-primary" style={{ marginTop: '1rem' }}>+ Create First Patient Record</Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>MRN</th>
                  <th>Age & Sex</th>
                  <th>BMI (kg/m²)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.slice(0, 6).map((p) => {
                  const initials = p.fullName
                    ? p.fullName.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
                    : 'PT';
                  const bmiNum = p.bmi ? parseFloat(p.bmi) : null;

                  return (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/doctor/patients/${p.id}`)}
                      style={{ cursor: 'pointer', transition: 'background-color 0.15s ease' }}
                      title="Click row to view patient details and CDSS report"
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: '#0f766e',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {initials}
                          </div>
                          <div>
                            <strong style={{ color: '#0f172a' }}>{p.fullName}</strong>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="p16-pill p16-pill-muted" style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem' }}>
                          {p.mrn}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem' }}>{p.age} yrs</span> • <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{p.sex}</span>
                      </td>
                      <td>
                        {bmiNum ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ fontWeight: 700 }}>{bmiNum}</span>
                            <span
                              className={`p16-tag ${
                                bmiNum >= 30 ? 'p16-tag-warning' : bmiNum >= 25 ? 'p16-tag-info' : 'p16-tag-normal'
                              }`}
                              style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}
                            >
                              {bmiNum >= 30 ? 'Obesity' : bmiNum >= 25 ? 'Overweight' : 'Normal'}
                            </span>
                          </div>
                        ) : (
                          '--'
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <Link
                            to={`/doctor/patients/${p.id}`}
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', fontWeight: 600 }}
                          >
                            Details & Report
                          </Link>
                          <Link
                            to="/assessment"
                            state={{ patient: p }}
                            className="btn btn-primary"
                            style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
                          >
                            Assessment
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="disclaimer-banner">
        <div><strong>Disclaimer:</strong> Advisory only. The treating clinician makes all final decisions.</div>
      </div>
    </div>
  );
}
