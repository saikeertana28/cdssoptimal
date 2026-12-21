# Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Treatment

An explainable, deterministic, **clinician-in-the-loop** Clinical Decision Support System (CDSS) implementing the **2026 American Association of Clinical Endocrinology (AACE) Consensus Statement Algorithm** (*Endocrine Practice*, 2026;32:473–518) and its 2026 corrigendum.

> **Clinical Governance Notice:** This software is a decision support tool only and never prescribes autonomously. All recommendations require explicit clinician review (`ACCEPTED`, `MODIFIED`, or `REJECTED`) before authorization.

---

## System Architecture

The application uses a **four-tier layered architecture** separating presentation, REST orchestration, deterministic Drools rule inference, and relational persistence:

```text
+-----------------------------------------------------------------------------------+
|                PRESENTATION LAYER: React 18 + Vite Frontend (Port 5173)           |
|  • AssessmentWizardPage (18 Synthetic Archetypes + KdigoHeatmap)                  |
|  • CDSSRecommendationPage (Tabbed Modules + 16-Section CDS Report + Print/PDF)    |
|  • ClinicianReviewPage (Accept / Modify / Reject)  • FollowUpHistoryPage          |
+-----------------------------------------+-----------------------------------------+
                                          | REST JSON (/api/auth, /api/patients, /api/cdss)
+-----------------------------------------v-----------------------------------------+
|           API & ORCHESTRATION LAYER: Spring Boot 3.2.4 / Java 17 (Port 8080)      |
|  • Controllers: CDSSRecommendation, ClinicianReview, Patient, Medication, FollowUp|
|  • EvaluationOrchestratorService (Coordinates Modules 1–11 & 16-Section Report)   |
+-----------------------------------------+-----------------------------------------+
                                          | Typed Clinical Facts
+-----------------------------------------v-----------------------------------------+
|       RULE ENGINE & CONSOLIDATION LAYER: Drools 8.44.0.Final KIE Engine           |
|  • DroolsConfig & DroolsRuleExecutionService (16 .drl files across 10 domains)    |
|  • RecommendationConsolidationService (Overlaps, Conflicts, Missing Data Audits)  |
|  • MedicationSafetyService (Renal eGFR Blocks, HF Contraindications, Incretins)   |
+-----------------------------------------+-----------------------------------------+
                                          | Spring Data JPA / Hibernate
+-----------------------------------------v-----------------------------------------+
|              PERSISTENCE LAYER: MySQL 8.0 / H2 In-Memory Database                 |
|  • Patient, ClinicalAssessment, TreatmentRecommendation, SafetyAlert              |
|  • CdssReport (Immutable JSON Payload), ClinicianDecision, MedicationChangeRecord |
+-----------------------------------------------------------------------------------+
```

### Technology Stack
- **Frontend:** React `18.2.0`, Vite `5.2.0`, React Router DOM `6.22.3`
- **Backend:** Java `17`, Spring Boot `3.2.4` (Spring Web, Spring Data JPA, Hibernate, Bean Validation)
- **Rule Engine:** Drools `8.44.0.Final` (`drools-engine`, `drools-mvel`, `drools-decisiontables`) loading **16 `.drl` files** across **10 rule domains**
- **Database:** MySQL `8.0` / H2 In-Memory

---

## Implemented Clinical Modules (AACE 2026 Modules 1–11 & Safety Engine)

| Module | AACE 2026 Reference | Backend Service & Drools `.drl` File(s) | Clinical Inputs | Decision Logic & Generated Outputs |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Principles of Diabetes Management** (Fig. 1) | `Module1PrinciplesService` | Current & prior A1C, adherence, CGM status, duration | Generates lifestyle prescription, DSMES & CGM indications, and flags **therapeutic inertia** when A1C stays above goal across visits. |
| **2** | **Prediabetes Assessment & Prevention** (Fig. 2) | `Module2PrediabetesService`; `prediabetes-rules.drl` | A1C (5.7–6.4%), fasting glucose, BMI, obesity risks | Stratifies weight risk, sets ≥7–10% weight-loss goals, recommends intensive lifestyle therapy, preventive metformin/incretins, or bariatric evaluation. |
| **3** | **Diagnosis & Classification** (Fig. 3 & Corrigendum) | `Module3ClassificationService`; `classification-rules.drl` | A1C, blood glucose, age, BMI, catabolic symptoms | Confirms T2D or screens lean/young/catabolic cases for T1D/LADA/MODY using the **2026 Corrigendum C-peptide cutoff (`300 pmol/L = 0.9 ng/mL` with BG >72 mg/dL)**. |
| **4** | **ASCVD Risk: Dyslipidemia** (Fig. 4 & Table 2) | `Module4DyslipidemiaService`; `cardiovascular-rules.drl` | Age, ASCVD status, LDL-C, HDL-C, triglycerides | Assigns risk tier, sets LDL goals (`<55` or `<70 mg/dL`), recommends high-intensity statin, ezetimibe/PCSK9i add-ons, and **Icosapent Ethyl (IPE)** for elevated triglycerides. |
| **5** | **ASCVD Risk: Hypertension** (Fig. 5) | `Module5HypertensionService`; `cardiovascular-rules.drl` | Systolic/diastolic BP, UACR, CKD/ASCVD status | Stages hypertension, sets BP goals (`<120/70` or `<130/80 mmHg`), mandates first-line **ACEi or ARB** for albuminuria, and blocks dual ACEi+ARB use. |
| **6** | **Comorbidity-Centric Glycemic Control** (Fig. 6) | `ComorbidityAssessmentService`, `TreatmentPathwayEngineService`; `heart-failure-rules.drl`, `ckd-rules.drl`, `ascvd-rules.drl`, `stroke-rules.drl`, `masld-rules.drl`, `combined-comorbidity-rules.drl` | HF (NYHA class), CKD (eGFR/UACR), ASCVD, stroke/TIA, MASLD/MASH | Tracks `PRESENT / ABSENT / NOT_ASSESSED` states; prioritizes organ protection (**HF > CKD > ASCVD > Stroke > MASLD**) independent of A1C; maps KDIGO G/A stages & overlapping synergies (SGLT2i, GLP-1 RA, Finerenone). |
| **7** | **Glucose-Centric Glycemic Control** (Fig. 7) | `A1CTargetEngineService`, `TreatmentPathwayEngineService`; `a1c-target-rules.drl`, `glucose-centric-rules.drl` | Current A1C, age, hypoglycemia history, life expectancy, cost barrier | Computes individualized A1C target (`≤6.5%` baseline; relaxed to `7.0–8.0%` for severe hypoglycemia/frailty) and triggers early combination (`A1C ≥7.5%`) or multi-agent intensification (`A1C >9.0%`). |
| **8** | **Initiating & Titrating Insulin** (Fig. 8) | `Module8InsulinTitrationService`; `insulin-management-rules.drl` | A1C, blood glucose, weight (kg), catabolic symptoms, active insulin/SU | Triggers basal insulin for severe hyperglycemia; calculates starting dose (`0.1–0.2` or `0.2–0.3 U/kg/d`); sets titration plan, stops sulfonylureas, and raises **BeAM (>50 mg/dL)** overbasalization alerts. |
| **9** | **Pharmacotherapy Profiles** (Fig. 9) | `Module9PharmacotherapyService` | Active drug classes & patient clinical profile | Provides structured drug-class comparison profiles (glycemic efficacy, MACE, stroke, CHF, CKD, renal dosing, hypoglycemia risk, weight, MASLD, GI effects, cost). |
| **10** | **Obesity Pharmacotherapy** (Fig. 10) | `Module10ObesityService`; `obesity-rules.drl` | BMI, obesity comorbidities, pregnancy status | Stages BMI, sets ≥7–15% weight-loss targets, ranks tiered obesity agents (**Tier 1: Tirzepatide, Semaglutide 2.4 mg**), and enforces pregnancy contraindications. |
| **11** | **Adult Vaccination** (Fig. 11) | `Module11VaccineService`; `vaccine-rules.drl` | Age, CKD/ASCVD comorbidities | Audits ACIP vaccines for diabetic adults (Influenza, COVID-19, PCV20/21, HepB, Shingrix ≥50y, RSV ≥60y, Tdap) and lists due items. |
| **Safety & Audit** | **Safety Engine, Consolidation & Governance** | `MedicationSafetyService`, `RecommendationConsolidationService`, `EvaluationOrchestratorService`, `MedicationAdjustmentService`, `FollowUpService`; `medication-safety-rules.drl`, `missing-data-rules.drl` | Full `AssessmentSubmissionDTO` & active medication list | Blocks **Metformin if `eGFR <30`** (caps 1000 mg/d for eGFR 30–44), blocks **TZD in HF**, blocks **DPP-4i + GLP-1 duplication**, audits missing labs, and builds the immutable **16-Section CDS Report** for clinician review. |

---

## How to Run & Verify

### 1. Run Automated Backend Tests
```powershell
cd backend
& "C:\Program Files\JetBrains\IntelliJ IDEA 2025.1.3\plugins\maven\lib\maven3\bin\mvn.cmd" test -o
```
Verified test suites (**43/43 passing, 0 failures, 0 skipped**):
- `ClinicalRulesTestSuite` (10 tests)
- `DroolsMultipleComorbidityTestSuite` (18 tests)
- `DoctorPatientAuthorizationTestSuite` (9 tests)
- `PatientCasebookVerificationTest` (6 tests)

### 2. Run Backend & Frontend
```powershell
# Terminal 1 (Backend on Port 8080)
cd backend
mvn spring-boot:run

# Terminal 2 (Frontend on Port 5173)
cd frontend
npm run dev
```

---

## Project Documentation
- [CDSS Operations Manual](docs/CDSS_Manual.md)
- [Review-01 Report (Markdown)](docs/Review_01_Report.md) | [Review-01 Report (Word)](docs/Review_01_Report.docx) | [Review-01 Report (HTML)](docs/Review_01_Report.html)
- [Endocrinologist Clinical Validation Casebook](docs/Endocrinologist_Clinical_Validation_Casebook.md) | [Casebook (HTML/PDF)](docs/Endocrinologist_Clinical_Validation_Casebook.html)
- [Project Presentation (PPTX)](docs/CDSS_T2D_Presentation.pptx)

---

## References
[1] D. Ç. Ertuğrul et al., “A knowledge-based decision support system for inferring supportive treatment recommendations for diabetes mellitus,” *Technology and Health Care*, vol. 31, no. 6, pp. 2279–2302, 2023, doi: `10.3233/THC-230237`.  
[2] Y. Colella et al., “A Clinical Decision Support System based on fuzzy rules and classification algorithms for monitoring the physiological parameters of type-2 diabetic patients,” *Mathematical Biosciences and Engineering*, vol. 18, no. 3, pp. 2654–2674, 2021, doi: `10.3934/mbe.2021135`.  
[3] R. Islam et al., “Clinical Decision Support System for Diabetic Patients by Predicting Type 2 Diabetes Using Machine Learning Algorithms,” *Journal of Healthcare Engineering*, vol. 2023, art. 6992441, 2023, doi: `10.1155/2023/6992441`.  
[4] R.-C. Chen et al., “Clinical Decision Support System for Diabetes Based on Ontology Reasoning and TOPSIS Analysis,” *Journal of Healthcare Engineering*, vol. 2017, art. 4307508, 2017, doi: `10.1155/2017/4307508`.  
[5] E. Frontoni et al., “A Decision Support System for Diabetes Chronic Care Models Based on General Practitioner Engagement and EHR Data Sharing,” *IEEE Journal of Translational Engineering in Health and Medicine*, vol. 8, art. 3000112, pp. 1–12, 2020, doi: `10.1109/JTEHM.2020.3031107`.  
[6] S. L. Samson et al., “American Association of Clinical Endocrinology Consensus Statement: Algorithm for Management of Adults With Type 2 Diabetes – 2026 Update,” *Endocrine Practice*, vol. 32, no. 4, pp. 473–518, 2026, doi: `10.1016/j.eprac.2026.01.006`.  
[7] I. H. de Boer et al., “KDIGO 2022 Clinical Practice Guideline for Diabetes Management in Chronic Kidney Disease,” *Kidney International*, vol. 102, no. 5S, pp. S1–S127, 2022, doi: `10.1016/j.kint.2022.06.008`.  
[8] M. Peleg, “Computer-interpretable clinical guidelines: A methodological review,” *Journal of Biomedical Informatics*, vol. 46, no. 4, pp. 744–763, 2013, doi: `10.1016/j.jbi.2013.06.009`.  
[9] Z. Wang et al., “Pathway-Driven Coordinated Telehealth System for Management of Patients With Single or Multiple Chronic Diseases in China: System Development and Retrospective Study,” *JMIR Medical Informatics*, vol. 9, no. 5, p. e27228, 2021, doi: `10.2196/27228`.  
[10] P. J. O’Connor et al., “Impact of Electronic Health Record Clinical Decision Support on Diabetes Care: A Randomized Trial,” *Annals of Family Medicine*, vol. 9, no. 1, pp. 12–21, 2011, doi: `10.1370/afm.1196`.  
[11] R. T. Sutton et al., “An overview of clinical decision support systems: benefits, risks, and strategies for success,” *npj Digital Medicine*, vol. 3, art. 17, 2020, doi: `10.1038/s41746-020-0221-y`.  
[12] C. H. N. Thomsen et al., “Developing an AI-based clinical decision support system for basal insulin titration in type 2 diabetes in primary care: A mixed-methods evaluation using heuristic analysis, user feedback, and eye tracking,” *International Journal of Medical Informatics*, vol. 195, p. 105783, 2025, doi: `10.1016/j.ijmedinf.2024.105783`.
