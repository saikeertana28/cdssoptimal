import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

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
            Select any patient to review their complete clinical profile and saved 16-section CDSS report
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
                  <th>MRN</th>
                  <th>Patient Name</th>
                  <th>Age</th>
                  <th>Sex</th>
                  <th>BMI</th>
                  <th>Cost / Access Barrier</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    onClick={() => navigate(`/doctor/patients/${patient.id}`)}
                    style={{ cursor: 'pointer', transition: 'background-color 0.15s ease' }}
                    title="Click row to view full details and saved CDSS report"
                  >
                    <td><strong>{patient.mrn}</strong></td>
                    <td><strong style={{ color: 'var(--primary)' }}>{patient.fullName}</strong></td>
                    <td>{patient.age} yrs</td>
                    <td>{patient.sex}</td>
                    <td>{patient.bmi} kg/m²</td>
                    <td>
                      {patient.costAccessBarrier ? (
                        <span className="badge badge-amber">Cost Barrier</span>
                      ) : (
                        <span className="badge badge-teal">Standard Access</span>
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
                          View Details & Report
                        </Link>
                        <button
                          onClick={() => navigate('/assessment', { state: { patient } })}
                          className="btn btn-primary"
                          style={{ padding: '0.3rem 0.75rem', fontSize: '0.82rem' }}
                        >
                          Launch Assessment
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
