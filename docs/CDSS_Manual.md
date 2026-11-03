# Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Treatment
## Comprehensive User, Technical & Clinical Operations Manual
**Based on the 2026 AACE Consensus Statement Guidelines & ADA Standards of Care 2026**

---

## 1. Executive Summary & System Overview

The **Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Mellitus (T2D) Treatment** is an advanced, explainable, clinician-facing software application designed to assist healthcare providers in constructing evidence-based, personalized therapeutic pathways, medication dose adjustments, and longitudinal treatment tracking for adult patients with established Type 2 Diabetes.

### Core Architectural Principles & Scope
- **Clinician-in-the-Loop Design**: The system is strictly a decision support tool. It never autonomously prescribes medication or alters doses. Every output must be explicitly reviewed, accepted, or modified by a licensed clinician before any regimen is authorized.
- **Explainable Clinical Rules Engine**: Completely transparent, deterministic logic following the **2026 American Association of Clinical Endocrinology (AACE) Consensus Statement** and **ADA Standards of Care 2026**. No black-box machine learning (ML) or deep learning (DL) models are used.
- **Dual Pathway Algorithm (Comorbidity-Centric vs. Glucose-Centric)**:
  - If major comorbidities or complications exist, the system enforces the AACE 2026 priority hierarchy: 
    $$\text{Heart Failure (HF)} > \text{CKD} > \text{Established ASCVD / High Risk} > \text{Stroke / TIA} > \text{MASLD / MASH}$$
  - If no dominant comorbidity exists, the system executes the Glucose-Centric algorithm tailored to hypoglycemia risk, weight loss priority, cost barriers, or severe hyperglycemia.
- **Safety First & Incretin Guardrails**: Integrated safety engine that automatically screens eGFR cutoffs, prevents improper drug class duplications (such as combining a DPP-4 inhibitor with a GLP-1 RA or GIP/GLP-1 RA), and alerts for heart failure contraindications.
- **Medication Dose Adjustment & Longitudinal Treatment History**:
  - At every follow-up visit, evaluates 5 source-supported treatment adjustment options:
    1. Optimizing current medication dose within approved prescribing limits.
    2. Adding another suitable medication class.
    3. Switching medication when clinically justified.
    4. Reducing or discontinuing medication when safety or clinical circumstances require it.
    5. Following the separate verified insulin initiation and titration pathway when indicated.
  - Maintains an immutable, chronological treatment history recording previous regimen, new regimen, reason for change, date, clinical metrics snapshot, approving clinician, and next reassessment date.
- **Efficient Doctor Authentication**: Secure clinician identification linking medical license numbers and clinical specialties to every authorized prescription decision.

---

## 2. Technology Stack & Architecture

```
                          ┌────────────────────────────────────────────────────────┐
                          │   React + Vite Frontend (Port 5173)                    │
                          │   - Light Professional Medical UI Design System        │
                          │   - Doctor Authentication & Session Portal             │
                          │   - Follow-up Assessment & Dose Adjustment Interface   │
                          │   - Chronological Treatment History Audit Trail        │
                          └──────────────────────────┬─────────────────────────────┘
                                                     │ REST API (JSON)
                          ┌──────────────────────────▼─────────────────────────────┐
                          │   Spring Boot 3.x Backend (Port 8080)                  │
                          │   - Java 17, Spring Web, Spring Data JPA, Hibernate    │
                          ├────────────────────────────────────────────────────────┤
                          │  Controllers:                                          │
                          │  - DoctorAuthController (/api/auth)                    │
                          │  - PatientController (/api/patients)                   │
                          │  - CDSSRecommendationController (/api/cdss)            │
                          │  - MedicationAdjustmentController (/api/cdss/meds)     │
                          │  - FollowUpController (/api/cdss/followup)             │
                          ├────────────────────────────────────────────────────────┤
                          │  Clinical Rule Services:                               │
                          │  - ComorbidityAssessmentService                        │
                          │  - A1CTargetEngineService                              │
                          │  - TreatmentPathwayEngineService                       │
                          │  - MedicationSafetyService                             │
                          │  - MedicationPrescribingGuideService                   │
                          │  - MedicationAdjustmentService                         │
                          │  - RecommendationExplanationService                    │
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
│   └── src/main/
│       ├── java/com/cdss/t2d/
│       │   ├── CdssApplication.java
│       │   ├── config/WebCorsConfig.java
│       │   ├── controller/
│       │   │   ├── CDSSRecommendationController.java
│       │   │   ├── ClinicianReviewController.java
│       │   │   ├── DoctorAuthController.java
│       │   │   ├── FollowUpController.java
│       │   │   ├── MedicationAdjustmentController.java
│       │   │   └── PatientController.java
│       │   ├── dto/
│       │   │   ├── AssessmentSubmissionDTO.java
│       │   │   ├── ClinicianDecisionDTO.java
│       │   │   ├── EvaluationResultDTO.java
│       │   │   └── MedicationAdjustmentDTOs.java
│       │   ├── entity/
│       │   │   ├── A1CTargetAssessment.java
│       │   │   ├── ClinicalAssessment.java
│       │   │   ├── ClinicianDecision.java
│       │   │   ├── ComorbidityAssessment.java
│       │   │   ├── Doctor.java
│       │   │   ├── FollowUpAssessment.java
│       │   │   ├── MedicationChangeRecord.java
│       │   │   ├── Patient.java
│       │   │   ├── PatientMedication.java
│       │   │   ├── SafetyAlert.java
│       │   │   └── TreatmentRecommendation.java
│       │   ├── repository/
│       │   │   ├── DoctorRepository.java
│       │   │   ├── MedicationChangeRecordRepository.java
│       │   │   ├── PatientRepository.java
│       │   │   ├── PatientMedicationRepository.java
│       │   │   ├── ClinicalAssessmentRepository.java
│       │   │   ├── FollowUpAssessmentRepository.java
│       │   │   └── ...
│       │   └── service/
│       │       ├── A1CTargetEngineService.java
│       │       ├── ComorbidityAssessmentService.java
│       │       ├── FollowUpService.java
│       │       ├── MedicationAdjustmentService.java
│       │       ├── MedicationPrescribingGuideService.java
│       │       ├── MedicationSafetyService.java
│       │       ├── PatientManagementService.java
│       │       ├── RecommendationExplanationService.java
│       │       └── TreatmentPathwayEngineService.java
│       └── resources/
│           ├── application.properties
│           ├── application-dev.properties   (H2 In-Memory)
│           ├── application-mysql.properties (MySQL 8.0)
│           └── schema.sql                   (Database DDL)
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
│           ├── CDSSRecommendationPage.jsx
│           ├── ClinicianReviewPage.jsx
│           ├── DashboardPage.jsx
│           ├── FollowUpHistoryPage.jsx
│           ├── LoginPage.jsx
│           └── PatientListPage.jsx
└── docs/
    └── CDSS_Manual.md
```

---

## 4. Medication Dose Adjustment Engine (The 5 Clinical Pillars)

At every follow-up visit, the system compares the updated HbA1c with the individualized target ($A1C \text{ Gap} = \text{new A1C} - \text{target A1C}$) and reviews current medications, doses, adherence, tolerability, lab results, and comorbidities.

### Pillar 1: Optimizing Current Medication Dose Within Approved Limits
- **Metformin**:
  - Baseline/Current: 500 mg QD, 850 mg QD, or 1000 mg/day (500 mg BID).
  - Titration Action: If $eGFR \ge 45 \text{ mL/min}$ and tolerated, titrate by 500 mg weekly up to **2000 mg/day** (1000 mg BID with meals). Provides up to 0.5–0.8% further A1C reduction with low hypoglycemia risk.
- **GLP-1 RA (Semaglutide SC)**:
  - Escalation: 0.25 mg weekly x 4 weeks (initiation only) $\rightarrow$ 0.5 mg weekly maintenance.
  - Optimization: If A1C remains above target after $\ge 4$ weeks, titrate to **1.0 mg weekly**, and if needed up to **2.0 mg weekly** maximum approved dose.
- **Dual GIP / GLP-1 RA (Tirzepatide)**:
  - Initiation: 2.5 mg weekly x 4 weeks $\rightarrow$ titrate by 2.5 mg increments every 4 weeks: 5.0 mg $\rightarrow$ 7.5 mg $\rightarrow$ 10.0 mg $\rightarrow$ 12.5 mg $\rightarrow$ max **15.0 mg weekly**.
- **SGLT2 Inhibitor (Empagliflozin)**:
  - Titration: 10 mg once daily may be increased to **25 mg once daily** for additional glycemic lowering if $eGFR \ge 30 \text{ mL/min}$. (Organ-protective benefits maintained down to $eGFR \ge 20 \text{ mL/min}$).
- **SGLT2 Inhibitor (Canagliflozin)**:
  - Titration: 100 mg once daily may be increased to **300 mg once daily** if $eGFR \ge 60 \text{ mL/min}$.

### Pillar 2: Adding Another Suitable Medication Class
- **Heart Failure (HF) Indication**:
  - Priority 1: Add SGLT2 inhibitor (Dapagliflozin 10 mg QD or Empagliflozin 10 mg QD) down to $eGFR \ge 20 \text{ mL/min}$ regardless of A1C.
- **Chronic Kidney Disease (CKD) Indication**:
  - Priority 2: Add SGLT2 inhibitor with proven renal benefit; add GLP-1 RA (Semaglutide) for persistent albuminuria ($UACR \ge 30 \text{ mg/g}$) or dual protection.
- **Established ASCVD / High Risk Indication**:
  - Priority 3: Add GLP-1 RA with demonstrated CV benefit (Semaglutide, Liraglutide, Dulaglutide) or SGLT2i.
- **MASLD / MASH or Obesity Indication**:
  - Priority 5: Add GLP-1 RA (Semaglutide) or dual GIP/GLP-1 RA (Tirzepatide) for hepatic steatosis/fibrosis resolution and potent weight loss.
- **Foundation Naive Patients**: Add Metformin (if $eGFR \ge 30$).

### Pillar 3: Switching Medication When Clinically Justified
- **GI Intolerance on Metformin**:
  - If patient experiences persistent nausea, diarrhea, or bloating: switch from Metformin to an SGLT2 inhibitor (Empagliflozin 10mg) or DPP-4 inhibitor (Linagliptin 5mg).
- **Hypoglycemia on Sulfonylurea**:
  - If patient experiences hypoglycemia events on Glimepiride/Gliclazide: switch from Sulfonylurea to GLP-1 RA or SGLT2i to eliminate intrinsic hypoglycemia risk and achieve cardiorenal/weight benefits.
- **Suboptimal Control on DPP-4 Inhibitor**:
  - Switch from DPP-4i to GLP-1 RA (Semaglutide) or GIP/GLP-1 RA (Tirzepatide) for superior efficacy (DPP-4i is discontinued upon initiation).

### Pillar 4: Reducing or Discontinuing Medication (Safety De-escalation)
- **Metformin Renal Contraindications**:
  - If $eGFR < 30 \text{ mL/min/1.73m}^2$: **MANDATORY CONTRAINDICATION**. Immediately discontinue Metformin due to lactic acidosis danger.
  - If $eGFR 30\text{--}44 \text{ mL/min/1.73m}^2$: Reduce Metformin dose to maximum 1000 mg/day (500 mg BID).
- **Incretin Duplication Guardrail**:
  - Discontinue DPP-4 inhibitor immediately when initiating or continuing GLP-1 RA or GIP/GLP-1 RA.
- **Heart Failure Contraindications**:
  - Discontinue Pioglitazone (TZD) in symptomatic Heart Failure (fluid retention / cardiac decompensation).
  - Discontinue Saxagliptin due to increased HF hospitalization risk.
- **Hypoglycemia De-escalation**:
  - Reduce secretagogue or basal insulin dose by 20–50% when severe hypoglycemia occurs.

### Pillar 5: Verified Insulin Initiation & Titration Pathway
- **Triggers**:
  - Severe hyperglycemia ($HbA1c \ge 10.0\%$ or $BG \ge 300 \text{ mg/dL}$ or catabolic symptoms / ketosis).
  - Unmet glycemic goals ($A1C \text{ Gap} \ge 1.5\text{--}2.0\%$) despite optimized dual/triple oral/GLP-1 therapy.
- **Authoritative Verified Protocol**:
  - **Starting Basal Dose**: Glargine (U-100 or U-300) or Degludec starting at **10 units once daily** OR **0.1 to 0.2 units/kg/day** once daily at bedtime or consistent time.
  - **Fasting Target**: 80 – 130 mg/dL (4.4 – 7.2 mmol/L).
  - **Titration Algorithm**: Increase basal dose by **2 units every 3 days** if fasting BG is above target without hypoglycemia.
  - **Hypoglycemia Safety Rule**: If fasting BG < 70 mg/dL, decrease basal dose by 10–20% or 2–4 units immediately.
  - **Co-initiation**: Proactively reduce existing basal insulin by 20% when adding GLP-1 RA or SGLT2i to prevent hypoglycemia.

---

## 5. Chronological Treatment History & Clinician Authorization

For every clinician-approved change, the system immutably logs:
- **Previous Medication & Dose**
- **New Medication & Dose & Frequency**
- **Change Category**: `DOSE_OPTIMIZATION`, `CLASS_ADDITION`, `MEDICATION_SWITCH`, `SAFETY_DISCONTINUATION`, `SAFETY_REDUCTION`, `INSULIN_TITRATION`
- **Clinical Reason for the Change**
- **Date & Timestamp**
- **Clinical Metrics Snapshot**: A1C, eGFR, Weight, BP, and Hypoglycemia count at the time of change.
- **Approving Clinician**: Doctor's Name, Doctor ID, and Medical License Number.
- **Next Reassessment Date**: Scheduled follow-up (e.g. 1 month for insulin titration, 3 months for oral adjustment).
- **Clinician Justification Notes**

The chronological timeline displays the complete therapeutic journey of the patient, enabling clinicians to audit how glycemic and renal parameters responded across different treatment regimens.

---

## 6. Doctor Authentication & Profile Service

Pre-seeded hospital clinician profiles for instant zero-friction evaluation:
1. **Dr. Sarah Jenkins, MD** (`DOC-101`, `dr.jenkins@hospital.org`, Lic: `MD-883921`) — Senior Attending Endocrinologist.
2. **Dr. Michael Chen, MD, FACP** (`DOC-102`, `dr.chen@hospital.org`, Lic: `MD-994812`) — Cardiometabolic Diabetologist.
3. **Dr. Priya Patel, PharmD, BC-ADM** (`DOC-103`, `dr.patel@hospital.org`, Lic: `PH-445891`) — Advanced Practice Diabetes Pharmacist.
4. **Dr. Robert Kim, MD** (`DOC-104`, `dr.kim@hospital.org`, Lic: `MD-771249`) — Attending Nephrologist.

Clinicians can use the 1-click Fast Sign-In or standard credential form. The doctor's identity is automatically attached to all clinical assessments, recommendation reviews, and prescription modifications.

---

## 7. How to Run & Test the Application

### Running the Backend (Spring Boot 3.2):
```powershell
cd c:\Users\keert\OneDrive\Desktop\finalyearproject\backend
& "C:\Program Files\JetBrains\IntelliJ IDEA 2025.1.3\plugins\maven\lib\maven3\bin\mvn.cmd" spring-boot:run
```
- Server starts on `http://localhost:8080/api`
- Dev In-Memory H2 Console available at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:cdss_t2d_db`)

### Running the Frontend (React + Vite):
```powershell
cd c:\Users\keert\OneDrive\Desktop\finalyearproject\frontend
npm run dev
```
- Open `http://localhost:5173` in any web browser.

### Verification Scenarios to Test Live:
1. **Case 1 (Dose Optimization)**:
   - Select patient **Robert Miller** (MRN-100234), who has A1C 8.4% and is taking Metformin 1000 mg/day (submaximal).
   - Click **"⚡ Evaluate CDSS Dose Adjustments"**.
   - Notice the **Dose Optimization** card recommending titrating Metformin to 2000 mg/day (1000 mg BID with meals).
   - Click **"Review & Approve Dose Titration"**, confirm, and observe the immediate update to active medications and chronological treatment history!
2. **Case 2 (Safety De-escalation - eGFR < 30)**:
   - Select patient **Clara Oswald** (MRN-100237), whose eGFR is 27.5 mL/min while on Metformin 2000 mg/day.
   - Click **"⚡ Evaluate CDSS Dose Adjustments"**.
   - Notice the **CRITICAL SAFETY CONTRAINDICATION** card commanding immediate Metformin discontinuation due to lactic acidosis risk.
   - Authorize the de-escalation and view the updated safety audit record.
3. **Case 3 (Verified Insulin Pathway)**:
   - Select patient **Marcus Brody** (MRN-100236), who has severe hyperglycemia (A1C 10.4%, BG 315 mg/dL).
   - Click **"⚡ Evaluate CDSS Dose Adjustments"**.
   - Notice the **Verified Basal Insulin Initiation Pathway** with the 10 units starting dose and 2 units every 3 days titration algorithm.
   - Authorize insulin initiation and observe the scheduled 4-week next reassessment date.
