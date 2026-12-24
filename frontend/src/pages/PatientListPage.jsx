import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconAlert, IconCheckCircle, IconPlus, IconSearch, IconUser } from '../components/Icons';
import '../components/PageShell.css';

const humanSex = (sex = '') => {
  const s = sex.toUpperCase();
  if (s === 'MALE') return 'Male';
  if (s === 'FEMALE') return 'Female';
  if (s === 'PREGNANT_FEMALE') return 'Pregnant';
  return sex;
};

export default function PatientListPage() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('ALL');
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
        if (parsed.doctorId) docId = parsed.doctorId;
      } catch (e) {}
    }

    fetch('/api/doctor/patients', {
      headers: { 'X-Doctor-Id': docId, Accept: 'application/json' }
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

  const totalCount = patients.length;
  const obeseCount = patients.filter((p) => p.bmi && parseFloat(p.bmi) >= 30).length;
  const barrierCount = patients.filter((p) => p.costAccessBarrier).length;

  const filteredPatients = patients.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.fullName || '').toLowerCase().includes(q) ||
      (p.mrn || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (filter === 'BARRIER') return !!p.costAccessBarrier;
    if (filter === 'STANDARD') return !p.costAccessBarrier;
    if (filter === 'OBESE') return p.bmi && parseFloat(p.bmi) >= 30;
    return true;
  });

  return (
    <div className="pg">
      {/* Hero Banner */}
      <section className="pg-hero">
        <div className="pg-hero-grid-bg" aria-hidden="true" />
        <div className="pg-hero-left">
          <span className="pg-hero-pill">
            <IconUser size={12} /> {currentDoctor?.fullName ? currentDoctor.fullName : 'Patient Registry'}
          </span>
          <h1 className="pg-hero-title">Patients</h1>
        </div>
        <div className="pg-hero-actions">
          <Link to="/assessment" className="pg-btn-hero">
            <IconPlus size={15} /> New Patient Assessment
          </Link>
        </div>
      </section>

      {/* Summary KPIs */}
      <section className="pg-kpis">
        <div className="pg-kpi pg-tone-teal">
          <div className="pg-kpi-lbl">Total Patients</div>
          <div className="pg-kpi-val is-tone">{loading ? '—' : totalCount}</div>
        </div>
        <div className="pg-kpi pg-tone-warn">
          <div className="pg-kpi-lbl">Obesity (BMI ≥30)</div>
          <div className="pg-kpi-val">{loading ? '—' : obeseCount}</div>
        </div>
        <div className="pg-kpi pg-tone-bad">
          <div className="pg-kpi-lbl">Cost Barriers</div>
          <div className="pg-kpi-val">{loading ? '—' : barrierCount}</div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="pg-toolbar">
        <div className="pg-filter-pills">
          {[
            { id: 'ALL', label: `All (${totalCount})` },
            { id: 'OBESE', label: `BMI ≥30 (${obeseCount})` },
            { id: 'BARRIER', label: `Cost Barrier (${barrierCount})` },
            { id: 'STANDARD', label: `Standard Access (${totalCount - barrierCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`pg-pill-btn${filter === tab.id ? ' active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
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
            placeholder="Search by name or MRN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="pg-empty">Loading patient directory...</div>
      ) : filteredPatients.length === 0 ? (
        <div className="pg-empty">
          <p>
            {searchTerm
              ? `No patients found matching "${searchTerm}".`
              : 'No patients match the selected filter.'}
          </p>
          <Link to="/assessment" className="btn btn-primary" style={{ marginTop: '0.85rem' }}>
            <IconPlus size={14} /> Register New Patient
          </Link>
        </div>
      ) : (
        <div className="pg-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>MRN</th>
                  <th>Age &amp; Sex</th>
                  <th>BMI</th>
                  <th>Access</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => {
                  const initials = patient.fullName
                    ? patient.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()
                    : 'PT';
                  const bmiNum = patient.bmi ? parseFloat(patient.bmi) : null;
                  const bmiTone = bmiNum == null ? 'neutral' : bmiNum >= 30 ? 'warn' : bmiNum >= 25 ? 'info' : 'good';
                  const bmiLabel = bmiNum == null ? '' : bmiNum >= 30 ? 'Obesity' : bmiNum >= 25 ? 'Overweight' : 'Normal';

                  return (
                    <tr
                      key={patient.id}
                      onClick={() => navigate(`/doctor/patients/${patient.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                          <span className="pg-avatar">{initials}</span>
                          <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>{patient.fullName}</strong>
                        </div>
                      </td>
                      <td>
                        <span className="pg-mrn">{patient.mrn}</span>
                      </td>
                      <td>
                        <strong>{patient.age} yrs</strong>{' '}
                        <span style={{ color: '#64748b', fontSize: '0.82rem' }}>· {humanSex(patient.sex)}</span>
                      </td>
                      <td>
                        {bmiNum != null ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{bmiNum}</strong>
                            <span className={`pg-badge pg-tone-${bmiTone}`}>{bmiLabel}</span>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td>
                        {patient.costAccessBarrier ? (
                          <span className="pg-badge pg-tone-warn">
                            <IconAlert size={12} /> Cost barrier
                          </span>
                        ) : (
                          <span className="pg-badge pg-tone-good">
                            <IconCheckCircle size={12} /> Standard
                          </span>
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <Link
                            to={`/doctor/patients/${patient.id}`}
                            className="btn btn-outline"
                            style={{ padding: '0.28rem 0.72rem', fontSize: '0.78rem' }}
                          >
                            Report
                          </Link>
                          <button
                            type="button"
                            onClick={() => navigate('/assessment', { state: { patient } })}
                            className="btn btn-primary"
                            style={{ padding: '0.28rem 0.72rem', fontSize: '0.78rem' }}
                          >
                            Assess
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
