import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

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
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: '700', marginTop: '0.4rem' }}>
              Personalized T2D Clinical Decision Support System
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.92rem', marginTop: '0.35rem' }}>
              Evidence-based explainable treatment pathways, medication dose adjustments & longitudinal audit history
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/followup" className="btn btn-secondary" style={{ background: '#ffffff', color: '#0f766e', border: 'none', fontWeight: 600 }}>
              ⚡ Medication Dose Adjustments
            </Link>
            <Link to="/assessment" className="btn btn-primary" style={{ background: '#fef08a', color: '#713f12', border: 'none', fontWeight: 700 }}>
              + Launch New Patient Assessment
            </Link>
          </div>
        </div>
      </div>

      {/* Clinical Metrics Summary Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ margin: 0, cursor: 'pointer' }} onClick={() => navigate('/patients')}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Registered Patients
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)', marginTop: '0.2rem' }}>
            {patients.length}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active T2D Management Records</div>
        </div>

        <div className="card" style={{ margin: 0 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Dose Adjustment Engine
          </div>
          <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-dark)', marginTop: '0.4rem' }}>
            5 Source-Supported Pillars
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Optimize • Add • Switch • De-escalate • Insulin</div>
        </div>

        <div className="card" style={{ margin: 0 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Safety Guardrails
          </div>
          <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--accent-red)', marginTop: '0.4rem' }}>
            eGFR Cutoffs & DPP-4i Block
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Incretin Duplication Block Active</div>
        </div>

        <div className="card" style={{ margin: 0, cursor: 'pointer' }} onClick={() => navigate('/followup')}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Treatment History
          </div>
          <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--accent-amber)', marginTop: '0.4rem' }}>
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
            <ul style={{ fontSize: '0.88rem', paddingLeft: '1.2rem', color: '#14532d', lineHeight: '1.6' }}>
              <li><strong>Metformin:</strong> Titrate to 2000 mg/day with meals if eGFR &ge; 45 mL/min.</li>
              <li><strong>GLP-1 RA (Semaglutide):</strong> 0.25 mg &rarr; 0.5 mg &rarr; 1.0 mg &rarr; max 2.0 mg weekly.</li>
              <li><strong>SGLT2i (Empagliflozin):</strong> 10 mg &rarr; 25 mg QD if eGFR &ge; 30. Proven HF/CKD benefit at 10 mg down to eGFR &ge; 20.</li>
              <li><strong>Dual GIP/GLP-1 RA (Tirzepatide):</strong> 2.5 mg &rarr; 5.0 mg &rarr; 7.5 mg &rarr; 10 mg &rarr; max 15 mg weekly.</li>
            </ul>
          </div>

          <div style={{ background: '#eff6ff', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #bfdbfe' }}>
            <h3 style={{ fontSize: '1rem', color: '#1e40af', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              2. Switch & Safety De-escalation
            </h3>
            <ul style={{ fontSize: '0.88rem', paddingLeft: '1.2rem', color: '#1e3a8a', lineHeight: '1.6' }}>
              <li><strong>Switching Secretagogues:</strong> Switch SU to GLP-1 RA or SGLT2i when hypoglycemia occurs.</li>
              <li><strong>Renal Metformin:</strong> eGFR 30-44: reduce to max 1000 mg/day; eGFR &lt; 30: CONTRAINDICATED (discontinue).</li>
              <li><strong>Incretin Duplication:</strong> Discontinue DPP-4i when initiating or continuing GLP-1 RA.</li>
              <li><strong>Heart Failure Safety:</strong> Discontinue Pioglitazone and Saxagliptin in HF patients.</li>
            </ul>
          </div>

          <div style={{ background: '#faf5ff', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e9d5ff' }}>
            <h3 style={{ fontSize: '1rem', color: '#6b21a8', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              3. Verified Insulin Pathway
            </h3>
            <ul style={{ fontSize: '0.88rem', paddingLeft: '1.2rem', color: '#581c87', lineHeight: '1.6' }}>
              <li><strong>Initiation:</strong> Basal insulin 10 units QD or 0.1-0.2 units/kg/day for A1C &ge; 10% or BG &ge; 300 mg/dL.</li>
              <li><strong>Titration:</strong> Fasting BG target 80-130 mg/dL. Increase by 2 units every 3 days.</li>
              <li><strong>Safety:</strong> Reduce by 10-20% if fasting BG &lt; 70 mg/dL.</li>
              <li><strong>Co-initiation:</strong> Reduce basal insulin by 20% when adding GLP-1 RA or SGLT2i.</li>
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
                  <th>MRN</th>
                  <th>Full Name</th>
                  <th>Age / Sex</th>
                  <th>BMI (kg/m²)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {patients.slice(0, 6).map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/doctor/patients/${p.id}`)}
                    style={{ cursor: 'pointer', transition: 'background-color 0.15s ease' }}
                    title="Click row to view patient details and CDSS report"
                  >
                    <td><strong>{p.mrn}</strong></td>
                    <td><strong style={{ color: 'var(--primary)' }}>{p.fullName}</strong></td>
                    <td>{p.age} yrs / {p.sex}</td>
                    <td>{p.bmi}</td>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="disclaimer-banner">
        <div><strong>CLINICAL SUPPORT DISCLAIMER:</strong> This decision support tool provides evidence-based recommendations based on the 2026 AACE Consensus statement for clinician review. The treating clinician maintains full responsibility for all prescribing and therapeutic decisions.</div>
      </div>
    </div>
  );
}
