import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PatientListPage from './pages/PatientListPage.jsx';
import AssessmentWizardPage from './pages/AssessmentWizardPage.jsx';
import CDSSRecommendationPage from './pages/CDSSRecommendationPage.jsx';
import ClinicianReviewPage from './pages/ClinicianReviewPage.jsx';
import FollowUpHistoryPage from './pages/FollowUpHistoryPage.jsx';
import PatientDetailsPage from './pages/PatientDetailsPage.jsx';
import AlgorithmsExplorerPage from './pages/AlgorithmsExplorerPage.jsx';
import EvidenceTrialsPage from './pages/EvidenceTrialsPage.jsx';
import MedicationDecisionPage from './pages/MedicationDecisionPage.jsx';

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<DashboardPage />} />
            <Route path="/patients" element={<PatientListPage />} />
            <Route path="/patients/:patientId" element={<PatientDetailsPage />} />
            <Route path="/doctor/patients/:patientId" element={<PatientDetailsPage />} />
            <Route path="/assessment" element={<AssessmentWizardPage />} />
            <Route path="/recommendation" element={<CDSSRecommendationPage />} />
            <Route path="/review" element={<ClinicianReviewPage />} />
            <Route path="/followup" element={<FollowUpHistoryPage />} />
            <Route path="/algorithms" element={<AlgorithmsExplorerPage />} />
            <Route path="/evidence" element={<EvidenceTrialsPage />} />
            <Route path="/medications" element={<MedicationDecisionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
