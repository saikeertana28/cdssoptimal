# Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Treatment
## Comprehensive User, Technical & Clinical Operations Manual
**Based on the 2026 AACE Consensus Statement Guidelines (Endocrine Practice 2026;32:473–518) & Applicable Corrigenda**

---

## 1. Executive Summary & System Overview

The **Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Mellitus (T2D) Treatment** is an evidence-based, explainable, clinician-facing software application implementing the clinical pathways from the **2026 AACE Consensus Statement: Algorithm for Management of Adults With Type 2 Diabetes**, using the original published figures, tables, explanatory text, footnotes, and the 2026 corrigendum.

### Core Architectural Principles & Scope
- **Clinician-in-the-Loop Design**: The system is strictly a decision support tool. It never autonomously prescribes medication or alters doses. Every output must be explicitly reviewed, accepted, modified, or rejected by a licensed clinician before any regimen is authorized.
- **Explainable Clinical Rules Engine**: Completely transparent, deterministic logic. No black-box machine learning (ML) or deep learning (DL) models are used.
- **All 11 AACE Modules Implemented**:
  1. **Module 1**: Principles of Diabetes Management (Algorithm Fig. 1)
  2. **Module 2**: Prediabetes Assessment and Prevention (Algorithm Fig. 2)
  3. **Module 3**: Diabetes Diagnosis and Classification (Algorithm Fig. 3 & Corrigendum)
  4. **Module 4**: ASCVD Risk Reduction: Dyslipidemia (Algorithm Fig. 4 & Table 2)
  5. **Module 5**: ASCVD Risk Reduction: Hypertension (Algorithm Fig. 5)
  6. **Module 6**: Comorbidities- and Complications-Centric Glycemic Control (Algorithm Fig. 6)
  7. **Module 7**: Glucose-Centric Glycemic Control (Algorithm Fig. 7)
  8. **Module 8**: Initiating and Titrating Insulin (Algorithm Fig. 8)
  9. **Module 9**: Profiles of Pharmacotherapy for Type 2 Diabetes (Algorithm Fig. 9)
  10. **Module 10**: Profiles of Pharmacotherapy for Obesity (Algorithm Fig. 10)
  11. **Module 11**: Vaccine Recommendations for Adults With Diabetes (Algorithm Fig. 11)
- **Central Evaluation Orchestrator (`EvaluationOrchestratorService`)**: Harmonizes clinical evaluation, coordinates all 11 modules, screens medication safety guardrails, and compiles the structured **16-Section Clinical CDS Report**.
- **Medication Safety Engine & Incretin Guardrail**:
  - Automatically screens renal cutoffs (Metformin strictly contraindicated if eGFR <30 mL/min; SGLT2i initiation threshold eGFR ≥20 mL/min; Finerenone eGFR ≥25 mL/min).
  - Strictly blocks improper incretin class duplication (co-administration of DPP-4 inhibitors with GLP-1 RA or GIP/GLP-1 RA Tirzepatide).
  - Alerts for heart failure contraindications (TZDs contraindicated in NYHA III/IV; Saxagliptin avoided).
- **2026 Corrigendum Compliance**: Implements the corrected LADA C-peptide threshold conversion of $300\text{ pmol/L} = 0.9\text{ ng/mL}$ (with concomitant blood glucose $>72\text{ mg/dL}$).

---

## 2. Technology Stack & Architecture

```
                          ┌────────────────────────────────────────────────────────┐
                          │   React 18 + Vite Frontend (Port 5173)                 │
                          │   - Light Professional Medical UI Design System        │
                          │   - Doctor Authentication & Session Portal             │
                          │   - Tabbed Clinical Module & Recommendation Viewer     │
                          │   - 16-Section Structured CDS Report Viewer            │
                          │   - Dose Adjustment & Treatment History Interface      │
                          └──────────────────────────┬─────────────────────────────┘
                                                     │ REST API (JSON)
                          ┌──────────────────────────▼─────────────────────────────┐
                          │   Spring Boot 3.2.4 Backend (Port 8080)                │
                          │   - Java 17, Spring Web, Spring Data JPA, Hibernate    │
                          ├────────────────────────────────────────────────────────┤
                          │  Controllers:                                          │
                          │  - DoctorAuthController (/api/auth)                    │
                          │  - PatientController (/api/patients)                   │
                          │  - CDSSRecommendationController (/api/cdss)            │
                          │  - MedicationAdjustmentController (/api/cdss/meds)     │
                          │  - FollowUpController (/api/cdss/followup)             │
                          ├────────────────────────────────────────────────────────┤
                          │  Clinical Orchestration & Rule Services:               │
                          │  - EvaluationOrchestratorService                       │
                          │  - Module1PrinciplesService (Fig. 1)                   │
                          │  - Module2PrediabetesService (Fig. 2)                  │
                          │  - Module3ClassificationService (Fig. 3)               │
                          │  - Module4DyslipidemiaService (Fig. 4 & Table 2)       │
                          │  - Module5HypertensionService (Fig. 5)                 │
                          │  - ComorbidityAssessmentService (Fig. 6)               │
                          │  - TreatmentPathwayEngineService (Fig. 6 & 7)          │
                          │  - A1CTargetEngineService (Fig. 7 Target)              │
                          │  - Module8InsulinTitrationService (Fig. 8)             │
                          │  - Module9PharmacotherapyService (Fig. 9 KB)           │
                          │  - Module10ObesityService (Fig. 10)                    │
                          │  - Module11VaccineService (Fig. 11)                    │
                          │  - MedicationSafetyService                             │
                          │  - MedicationAdjustmentService                         │
                          │  - FollowUpService                                     │
                          └──────────────────────────┬─────────────────────────────┘
                                                     │ JPA / Hibernate
                          ┌──────────────────────────▼─────────────────────────────┐
                          │     Database Layer (MySQL 8.0 / H2 In-Memory)          │
                          └────────────────────────────────────────────────────────┘
```

---

## 3. Directory & Folder Structure

```
finalyearproject/
├── backend/
│   ├── pom.xml
│   ├── src/main/
│   │   ├── java/com/cdss/t2d/
│   │   │   ├── CdssApplication.java
│   │   │   ├── config/WebCorsConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── CDSSRecommendationController.java
│   │   │   │   ├── ClinicianReviewController.java
│   │   │   │   ├── DoctorAuthController.java
│   │   │   │   ├── FollowUpController.java
│   │   │   │   ├── MedicationAdjustmentController.java
│   │   │   │   └── PatientController.java
│   │   │   ├── dto/
│   │   │   │   ├── AssessmentSubmissionDTO.java
│   │   │   │   ├── ClinicianDecisionDTO.java
│   │   │   │   ├── EvaluationResultDTO.java
│   │   │   │   └── MedicationAdjustmentDTOs.java
│   │   │   ├── entity/
│   │   │   │   ├── A1CTargetAssessment.java
│   │   │   │   ├── ClinicalAssessment.java
│   │   │   │   ├── ClinicianDecision.java
│   │   │   │   ├── ComorbidityAssessment.java
│   │   │   │   ├── Doctor.java
│   │   │   │   ├── FollowUpAssessment.java
│   │   │   │   ├── MedicationChangeRecord.java
│   │   │   │   ├── Patient.java
│   │   │   │   ├── PatientMedication.java
│   │   │   │   ├── SafetyAlert.java
│   │   │   │   └── TreatmentRecommendation.java
│   │   │   ├── repository/
│   │   │   │   ├── DoctorRepository.java
│   │   │   │   ├── MedicationChangeRecordRepository.java
│   │   │   │   ├── PatientRepository.java
│   │   │   │   ├── PatientMedicationRepository.java
│   │   │   │   ├── ClinicalAssessmentRepository.java
│   │   │   │   ├── FollowUpAssessmentRepository.java
│   │   │   │   └── ...
│   │   │   └── service/
│   │   │       ├── EvaluationOrchestratorService.java (Central Coordinator)
│   │   │       ├── Module1PrinciplesService.java      (Fig. 1)
│   │   │       ├── Module2PrediabetesService.java     (Fig. 2)
│   │   │       ├── Module3ClassificationService.java  (Fig. 3 & Corrigendum)
│   │   │       ├── Module4DyslipidemiaService.java    (Fig. 4 & Table 2)
│   │   │       ├── Module5HypertensionService.java    (Fig. 5)
│   │   │       ├── ComorbidityAssessmentService.java  (Fig. 6)
│   │   │       ├── TreatmentPathwayEngineService.java (Fig. 6 & 7)
│   │   │       ├── A1CTargetEngineService.java        (Fig. 7 Target)
│   │   │       ├── Module8InsulinTitrationService.java(Fig. 8)
│   │   │       ├── Module9PharmacotherapyService.java (Fig. 9 KB)
│   │   │       ├── Module10ObesityService.java        (Fig. 10)
│   │   │       ├── Module11VaccineService.java        (Fig. 11)
│   │   │       ├── MedicationSafetyService.java
│   │   │       ├── MedicationAdjustmentService.java
│   │   │       └── FollowUpService.java
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── application-dev.properties
│   │       └── application-mysql.properties
│   └── src/test/java/com/cdss/t2d/clinical/
│       └── ClinicalRulesTestSuite.java (10 Automated Verification Tests)
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/Navbar.jsx
│       └── pages/
│           ├── AssessmentWizardPage.jsx
│           ├── CDSSRecommendationPage.jsx (Tabbed Multi-Module & 16-Section Report Viewer)
│           ├── ClinicianReviewPage.jsx
│           ├── DashboardPage.jsx
│           ├── FollowUpHistoryPage.jsx
│           ├── LoginPage.jsx
│           └── PatientListPage.jsx
└── docs/
    └── CDSS_Manual.md
```

---

## 4. 16-Section Clinical CDS Report Structure

For every patient assessment, the system generates an exportable, printable 16-section clinical CDS report:
1. **Section 1: Patient Overview & Identifiers**: Demographics, age, sex, weight, height, BMI, diabetes duration.
2. **Section 2: Key Clinical Measurements & Lab History**: A1C, target, gap, eGFR, UACR, blood pressure, LDL-C, triglycerides.
3. **Section 3: Diabetes Diagnosis & Classification Considerations (Figure 3)**: Diagnostic thresholds verification, phenotype assessment, red flags (LADA C-peptide corrigendum threshold <0.9 ng/mL).
4. **Section 4: Prediabetes or Glycemic Control Assessment (Figure 2)**: Overweight/obesity stratification, weight-loss target (>7-10%), oral prevention vs incretins.
5. **Section 5: ASCVD Risk Reduction - Dyslipidemia (Figure 4 & Table 2)**: Risk categorization, LDL-C target (<55 or <70 mg/dL), high-intensity statin, Ezetimibe, IPE, Fibrate.
6. **Section 6: ASCVD Risk Reduction - Hypertension (Figure 5)**: BP target (<120/70 or <130/80 mmHg), first-line ACEi/ARB, dual therapy trigger, add-on sequence.
7. **Section 7: Kidney Function & Albuminuria Staging (KDIGO)**: eGFR G-stage and UACR A-stage classification.
8. **Section 8: Comorbidities & Complications Hierarchy (Figure 6)**: Evaluates HF > CKD > ASCVD > Stroke/TIA > MASLD/MASH.
9. **Section 9: Potential Pharmacological Management Pathways (Figures 6 & 7)**: Preferred first-line and alternative options with evidence rationale.
10. **Section 10: Insulin Considerations & Titration Workflow (Figure 8)**: Starting basal dose (0.1-0.2 vs 0.2-0.3 U/kg/d), titration schedule, overbasalization BeAM alert (>50 mg/dL).
11. **Section 11: Obesity & Lifestyle Management (Figures 10 & 1)**: BMI staging, weight-loss target, tiered incretin anti-obesity pharmacotherapy (Tirzepatide, Semaglutide 2.4 mg, Liraglutide 3.0 mg). Older sympathomimetics (Phentermine, Qsymia, Contrave) deprecated.
12. **Section 12: Vaccine Recommendations for Adults with DM (Figure 11)**: ACIP vaccine audit (Influenza, COVID-19, Pneumococcal PCV20/21, HepB, RSV, Shingrix, Tdap).
13. **Section 13: Safety Alerts, Guardrails & Missing Information Audit**: Critical contraindications, renal cutoffs, and incretin duplication blocks.
14. **Section 14: Evidence Summary & Landmark Trial Citations**: Citations to DAPA-HF, EMPEROR, CREDENCE, DAPA-CKD, FLOW, LEADER, SUSTAIN-6, REWIND, SELECT, SURMOUNT-2, STEP-2, SYNERGY-NASH, REDUCE-IT, IRIS, VERIFY.
15. **Section 15: Monitoring Schedule & Shared Decision-Making**: Reassessment interval (every ≤3 months if above goal).
16. **Section 16: Clinician Review & Authorization Notice**: Prominent disclaimer and digital signature authorization capture.

---

## 5. How to Run & Verify Live

### 1. Running the Automated Clinical Test Suite
```powershell
cd backend
& "C:\Program Files\JetBrains\IntelliJ IDEA 2025.1.3\plugins\maven\lib\maven3\bin\mvn.cmd" test -Dtest=ClinicalRulesTestSuite -o
```
*Result: 10/10 clinical rule tests passing (BUILD SUCCESS).*

### 2. Running the Spring Boot Backend (Port 8080)
```powershell
cd backend
& "C:\Program Files\JetBrains\IntelliJ IDEA 2025.1.3\plugins\maven\lib\maven3\bin\mvn.cmd" spring-boot:run
```

### 3. Running the React + Vite Frontend (Port 5173)
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173` in any modern web browser.
