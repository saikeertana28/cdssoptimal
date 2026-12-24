import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BrandLogo,
  IconActivity,
  IconBook,
  IconClipboard,
  IconLayers,
  IconPlus,
  IconTrendingUp,
  IconUser
} from './Icons';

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
        <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.55rem' }} onClick={() => navigate('/')}>
          <BrandLogo size={32} />
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.08rem' }}>CDSS Diabetes</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.03em', textTransform: 'uppercase' }}>AACE 2026</span>
          </span>
        </span>
      </div>

      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconActivity size={15} /> Dashboard
        </NavLink>
        <NavLink to="/patients" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconUser size={15} /> Patients
        </NavLink>
        <NavLink to="/assessment" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconPlus size={15} /> New Assessment
        </NavLink>
        <NavLink to="/followup" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconClipboard size={15} /> Follow-Up
        </NavLink>
        <NavLink to="/algorithms" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconLayers size={15} /> Algorithms
        </NavLink>
        <NavLink to="/medications" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconBook size={15} /> Drug Profiles
        </NavLink>
        <NavLink to="/evidence" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <IconTrendingUp size={15} /> Trials
        </NavLink>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        {doctor ? (
          <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#0f766e',
              color: '#ffffff',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem'
            }}>
              {doctor.fullName ? doctor.fullName.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('') : 'DR'}
            </div>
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
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem', marginLeft: '0.25rem' }}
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
