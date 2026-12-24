import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Comprehensive16SectionReport from '../components/Comprehensive16SectionReport';
import PrimaryPlanPanel from '../components/PrimaryPlanPanel';
import {
  CardioPreventionPanel,
  DrugProfilesPanel,
  InsulinPathwayPanel,
  ObesityPanel,
  VaccinesPanel
} from '../components/ClinicalModulePanels';
import {
  IconFileText,
  IconHeart,
  IconPill,
  IconScale,
  IconShield,
  IconSyringe,
  IconZap
} from '../components/Icons';

export default function CDSSRecommendationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('primary');
  const result = location.state?.result;
  const formData = location.state?.formData;

  if (!result) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>No Assessment Evaluation Data Found</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Please complete a clinical assessment to generate an evidence-based recommendation.
        </p>
        <Link to="/assessment" className="btn btn-primary">
          Go to Clinical Assessment Form
        </Link>
      </div>
    );
  }

  const {
    patientName,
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
    triglycerides,
    currentMedicationsSummary,
    dominantComorbidity,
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
    earlyCombinationRecommended,
    safetyAlerts = [],
    explanationBreakdown,
    module1Principles,
    module2Prediabetes,
    module3Classification,
    module4Dyslipidemia,
    module5Hypertension,
    module8Insulin,
    module9DrugProfiles = [],
    module10Obesity,
    module11Vaccines,
    comprehensive16SectionReport,
    disclaimer
  } = result;

  return (
    <div>
      {/* Top Banner Header */}
      <div className="card" style={{ background: '#0f766e', color: '#ffffff', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="brand-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              AACE 2026 Consensus Clinical Decision Support System
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: '700', marginTop: '0.3rem' }}>
              {selectedPathwayName}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.85rem' }}>
              Patient: <strong>{patientName}</strong> (MRN: {mrn}) • AACE 2026 Evidence Engine
            </p>
          </div>
          <div>
            <button
              className="btn btn-primary"
              style={{ background: '#ffffff', color: '#0f766e', fontWeight: '700' }}
              onClick={() => navigate('/review', { state: { result, formData } })}
            >
              Proceed to Clinician Authorization Review &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Clinical Navigation Tabs */}
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'primary' ? 'active' : ''}`} onClick={() => setActiveTab('primary')}>
          <IconZap size={14} /> Primary Plan
        </button>
       
        <button className={`tab-btn ${activeTab === 'cardio' ? 'active' : ''}`} onClick={() => setActiveTab('cardio')}>
          <IconHeart size={14} /> BP &amp; Lipids
        </button>
        <button className={`tab-btn ${activeTab === 'insulin' ? 'active' : ''}`} onClick={() => setActiveTab('insulin')}>
          <IconSyringe size={14} /> Insulin
        </button>
        <button className={`tab-btn ${activeTab === 'obesity' ? 'active' : ''}`} onClick={() => setActiveTab('obesity')}>
          <IconScale size={14} /> Obesity
        </button>
        <button className={`tab-btn ${activeTab === 'vaccines' ? 'active' : ''}`} onClick={() => setActiveTab('vaccines')}>
          <IconShield size={14} /> Vaccines
        </button>
         <button className={`tab-btn ${activeTab === 'report16' ? 'active' : ''}`} onClick={() => setActiveTab('report16')}>
          <IconFileText size={14} /> Report
        </button>
        <button className={`tab-btn ${activeTab === 'kb' ? 'active' : ''}`} onClick={() => setActiveTab('kb')}>
          <IconPill size={14} /> Drug Profiles
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PRIMARY CDSS RECOMMENDATION & COMORBIDITY HIERARCHY */}
      {/* ========================================================================= */}
      {activeTab === 'primary' && <PrimaryPlanPanel result={result} />}

      {/* ========================================================================= */}
      {/* TAB 2: COMPREHENSIVE 16-SECTION CLINICAL CDS REPORT */}
      {/* ========================================================================= */}
      {activeTab === 'report16' && comprehensive16SectionReport && (
        <Comprehensive16SectionReport
          report={comprehensive16SectionReport}
          onAuthorize={() => navigate('/review', { state: { result, formData } })}
        />
      )}

      {/* ========================================================================= */}
      {/* TAB 3: CARDIOVASCULAR PREVENTION (BP & LIPIDS - FIGURES 4 & 5) */}
      {/* ========================================================================= */}
      {activeTab === 'cardio' && <CardioPreventionPanel result={result} />}

      {/* ========================================================================= */}
      {/* TAB 4: INSULIN INITIATION & TITRATION (FIGURE 8) */}
      {/* ========================================================================= */}
      {activeTab === 'insulin' && <InsulinPathwayPanel result={result} />}

      {/* ========================================================================= */}
      {/* TAB 5: OBESITY PHARMACOTHERAPY (FIGURE 10) */}
      {/* ========================================================================= */}
      {activeTab === 'obesity' && <ObesityPanel result={result} />}

      {/* ========================================================================= */}
      {/* TAB 6: VACCINE RECOMMENDATIONS (FIGURE 11) */}
      {/* ========================================================================= */}
      {activeTab === 'vaccines' && <VaccinesPanel result={result} />}

      {/* ========================================================================= */}
      {/* TAB 7: AACE PHARMACOTHERAPY PROFILES KNOWLEDGE BASE (FIGURE 9) */}
      {/* ========================================================================= */}
      {activeTab === 'kb' && <DrugProfilesPanel profiles={module9DrugProfiles} />}

      {/* Clinician Review & Authorization Footer Banner */}
      <div className="disclaimer-banner" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534', marginTop: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: '0.98rem' }}>{disclaimer}</strong>
        </div>
        <button
          className="btn btn-primary"
          style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}
          onClick={() => navigate('/review', { state: { result, formData } })}
        >
          Proceed to Clinician Authorization Review &rarr;
        </button>
      </div>
    </div>
  );
}
