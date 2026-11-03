import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [doctor, setDoctor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('doctorUser');
    if (saved) {
      try {
        setDoctor(JSON.parse(saved));
      } catch (e) {
        setDoctor(null);
      }
    }
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('doctorUser');
    localStorage.removeItem('clinicianName');
    localStorage.removeItem('clinicianRole');
    navigate('/login');
  };

  return (
    <header className="top-navbar">
      <div className="brand-title">
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>CDSS Diabetes</span>
        <span className="brand-badge">AACE 2026 Guidelines</span>
      </div>

      <nav className="nav-links">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          Dashboard
        </NavLink>
        <NavLink to="/patients" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          Patient Directory
        </NavLink>
        <NavLink to="/assessment" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          New Assessment
        </NavLink>
        <NavLink to="/followup" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          Follow-up & Dose Adjustments
        </NavLink>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        {doctor ? (
          <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                {doctor.fullName}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {doctor.licenseNumber ? `Lic: ${doctor.licenseNumber}` : doctor.role}
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
              title="Sign Out / Switch Doctor"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <NavLink to="/login" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            Doctor Sign In
          </NavLink>
        )}
      </div>
    </header>
  );
}
