import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [doctors, setDoctors] = useState([]);
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('doctor123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch registered hospital clinicians
    fetch('/api/auth/doctors')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setDoctors(data))
      .catch(() => setDoctors([]));
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrDoctorId: emailOrId, password })
      });

      if (!response.ok) {
        throw new Error('Invalid clinician credentials or unauthorized access');
      }

      const doctorData = await response.json();
      localStorage.setItem('doctorUser', JSON.stringify(doctorData));
      localStorage.setItem('clinicianName', doctorData.fullName);
      localStorage.setItem('clinicianRole', doctorData.role);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (doc) => {
    const doctorData = {
      authenticated: true,
      doctorId: doc.doctorId,
      fullName: doc.fullName,
      email: doc.email,
      licenseNumber: doc.licenseNumber,
      specialization: doc.specialization,
      department: doc.department,
      role: doc.role
    };
    localStorage.setItem('doctorUser', JSON.stringify(doctorData));
    localStorage.setItem('clinicianName', doc.fullName);
    localStorage.setItem('clinicianRole', doc.role);
    navigate('/');
  };

  return (
    <div style={{ maxWidth: '980px', margin: '2rem auto', padding: '0 1rem' }}>
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div className="brand-badge" style={{ display: 'inline-block', marginBottom: '0.5rem', background: '#ccfbf1', color: '#0f766e', fontSize: '0.85rem' }}>
          Hospital Clinician Portal • AACE 2026 Guidelines
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontSize: '2rem', fontWeight: 700 }}>
          Clinical Decision Support System
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
          Personalized Type 2 Diabetes Mellitus Treatment Pathway & Medication Adjustment Engine
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '2rem' }}>
        {/* Fast Clinician Quick Login Cards */}
        <div className="card" style={{ borderTop: '4px solid var(--primary)', margin: 0 }}>
          <div className="card-title">
            <span>Fast Clinician Sign-In</span>
            <span className="badge badge-teal">Verified Clinicians</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Select an attending clinician profile below for instant 1-click access:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {doctors.map((doc) => (
              <div
                key={doc.id}
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s ease'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.95rem' }}>
                    {doc.fullName}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                    {doc.role} • {doc.specialization}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ID: {doc.doctorId} | License: {doc.licenseNumber}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '0.4rem 0.9rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                  onClick={() => handleQuickLogin(doc)}
                >
                  Sign In &rarr;
                </button>
              </div>
            ))}
          </div>

          <div className="alert-box alert-info" style={{ marginTop: '1.25rem', fontSize: '0.82rem', marginBottom: 0 }}>
            <strong>Audit Guarantee:</strong> Every medication adjustment, dose titration, and treatment change is immutably logged with the approving clinician's name and license number.
          </div>
        </div>

        {/* Standard Doctor Authentication Form */}
        <div className="card" style={{ borderTop: '4px solid var(--secondary)', margin: 0 }}>
          <div className="card-title">
            <span>Clinician Credential Login</span>
            <span className="badge badge-blue">Secure Session</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Log in using your hospital email or Physician ID:
          </p>

          {error && (
            <div className="alert-box alert-high" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group" style={{ marginBottom: '1.2rem' }}>
              <label className="form-label">Doctor ID or Hospital Email</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. DOC-101 or dr.jenkins@hospital.org"
                value={emailOrId}
                onChange={(e) => setEmailOrId(e.target.value)}
                required
              />
              <span className="form-hint">Tip: Enter DOC-101 or your custom doctor name</span>
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Password / Security PIN</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span className="form-hint">Demo default: doctor123</span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }} disabled={loading}>
              {loading ? 'Verifying Credentials...' : 'Authenticate & Open CDSS Dashboard'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong>Clinical Safety Statement:</strong> This decision support tool assists clinicians by evaluating treatment pathways against ADA/AACE 2026 standards. The treating clinician makes all final prescribing decisions.
          </div>
        </div>
      </div>
    </div>
  );
}
