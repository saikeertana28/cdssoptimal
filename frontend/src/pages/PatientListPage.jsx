import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconAlert, IconCheckCircle } from '../components/Icons';

export default function PatientListPage() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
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

  const filteredPatients = patients.filter(
    (p) =>
      p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.mrn.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="card-title" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
            Patient Directory {currentDoctor ? `(Assigned to ${currentDoctor.fullName})` : ''}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Open a patient to view profile and 16-section report
          </p>
        </div>
        <Link to="/assessment" className="btn btn-primary">
          + Add New Patient Profile
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Search patient by MRN or Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', fontSize: '0.95rem' }}
        />
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading patient profiles...</p>
      ) : filteredPatients.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>No patients found matching "{searchTerm}".</p>
          <Link to="/assessment" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            + Register New Patient
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>MRN</th>
                  <th>Age & Sex</th>
                  <th>BMI Status</th>
                  <th>Formulary / Cost Barrier</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => {
                  const initials = patient.fullName
                    ? patient.fullName.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
                    : 'PT';
                  const bmiNum = patient.bmi ? parseFloat(patient.bmi) : null;

                  return (
                    <tr
                      key={patient.id}
                      onClick={() => navigate(`/doctor/patients/${patient.id}`)}
                      style={{ cursor: 'pointer', transition: 'background-color 0.15s ease' }}
                      title="Click row to view full details and saved CDSS report"
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: '#0f766e',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {initials}
                          </div>
                          <div>
                            <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{patient.fullName}</strong>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="p16-pill p16-pill-muted" style={{ fontSize: '0.78rem', padding: '0.15rem 0.55rem' }}>
                          {patient.mrn}
                        </span>
                      </td>
                      <td>
                        <strong>{patient.age} yrs</strong> • <span style={{ color: '#64748b' }}>{patient.sex}</span>
                      </td>
                      <td>
                        {bmiNum ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ fontWeight: 700 }}>{bmiNum} kg/m²</span>
                            <span
                              className={`p16-tag ${
                                bmiNum >= 30 ? 'p16-tag-warning' : bmiNum >= 25 ? 'p16-tag-info' : 'p16-tag-normal'
                              }`}
                              style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}
                            >
                              {bmiNum >= 30 ? 'Obesity' : bmiNum >= 25 ? 'Overweight' : 'Normal'}
                            </span>
                          </div>
                        ) : (
                          '--'
                        )}
                      </td>
                      <td>
                        {patient.costAccessBarrier ? (
                          <span className="p16-tag p16-tag-warning"><IconAlert size={12} /> Cost Barrier</span>
                        ) : (
                          <span className="p16-tag p16-tag-normal"><IconCheckCircle size={12} /> Standard Access</span>
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <Link
                            to={`/doctor/patients/${patient.id}`}
                            className="btn btn-secondary"
                            style={{
                              padding: '0.3rem 0.75rem',
                              fontSize: '0.82rem',
                              background: '#e0f2fe',
                              color: '#0369a1',
                              border: '1px solid #bae6fd',
                              fontWeight: 600
                            }}
                          >
                            Details & Report
                          </Link>
                          <button
                            onClick={() => navigate('/assessment', { state: { patient } })}
                            className="btn btn-primary"
                            style={{ padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}
                          >
                            Assessment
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
