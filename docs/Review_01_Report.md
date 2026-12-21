# A Review Report on
# CLINICAL DECISION SUPPORT SYSTEM (CDSS) FOR PERSONALIZED TYPE 2 DIABETES TREATMENT BASED ON 2026 AACE GUIDELINES

Submitted in partial fulfillment of the Requirements for the Award of Degree of  
**BACHELOR OF TECHNOLOGY** in **COMPUTER SCIENCE & ENGINEERING**  
by  
**[STUDENT NAME 1] — [REGD. NO. 1]**  
**[STUDENT NAME 2] — [REGD. NO. 2]**  
**[STUDENT NAME 3] — [REGD. NO. 3]**  
**[STUDENT NAME 4] — [REGD. NO. 4]**

Under the esteemed guidance of  
**[FACULTY GUIDE NAME]**  
*[DESIGNATION]*

**DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING**  
**S.R.K.R. ENGINEERING COLLEGE (AUTONOMOUS)**  
[Recognized by A.I.C.T.E., NEW DELHI and Affiliated to JNTUK]  
(Accredited by N.B.A., A.I.C.T.E., NEW DELHI)  
*BHIMAVARAM*  
**2023–2027**  
**Date of Review:** [DD/MM/YYYY]

---

## CERTIFICATE

**S.R.K.R. ENGINEERING COLLEGE (A)**  
**BHIMAVARAM – 534204**  
**DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING**

This is to certify that the Thesis/ Dissertation entitled **“Clinical Decision Support System (CDSS) for Personalized Type 2 Diabetes Treatment Based on 2026 AACE Guidelines”** is being submitted by **[Student Names (Regd. Nos.)]** in partial fulfilment of the requirements for the award of degree of Bachelor of Technology in the **Department of Computer Science & Engineering, Sagi Rama Krishnam Raju Engineering College (A), Bhimavaram** is a record of bonafide work carried out by them under my supervision during the academic year 2023–2027.

The work is submitted for Review-01 evaluation. Verification and approval are subject to the review committee.

| Supervisor | Panel Member-1 | Panel Member-2 |
| :---: | :---: | :---: |
| ([Faculty Guide Name]) | ([Name]) | ([Name]) |

**Date of Review:** [DD/MM/YYYY]

---

## ABSTRACT

Type 2 diabetes management requires individualized decisions that account for glycemic status, associated cardiorenal comorbidities, medication safety, and patient preferences. This project develops an explainable, clinician-facing Clinical Decision Support System (CDSS) grounded in the 2026 American Association of Clinical Endocrinology (AACE) management algorithm. The application is built with a React 18 and Vite frontend, a Java 17 and Spring Boot 3.2.4 REST backend, a deterministic Drools 8.44.0.Final rule engine comprising 16 Drools Rule Language (`.drl`) files across 10 clinical domains, and MySQL 8.0 / H2 persistence via Spring Data JPA. Eleven clinical modules cover management principles, prediabetes, diagnosis and classification, dyslipidemia, hypertension, comorbidity-centric glycemic control, glucose-centric glycemic control, insulin initiation and titration, pharmacotherapy profiles, obesity pharmacotherapy, and adult vaccination. A central `EvaluationOrchestratorService` coordinates module execution, consolidates multi-comorbidity pathways, performs medication safety checks (renal thresholds, heart failure contraindications, and incretin duplication blocks), and compiles a structured 16-section Clinical CDS Report. Clinicians retain full prescribing authority through a mandatory review portal to accept, modify, or reject recommendations before authorization. Automated software verification across 43 JUnit tests (covering clinical rules, multi-comorbidity consolidation, doctor-patient authorization, and casebook scenarios) confirms 100% pass rates, while independent specialist validation with an endocrinologist remains scheduled for clinical concordance assessment.

---

## TABLE OF CONTENTS

| Contents | Page No. |
| :--- | :---: |
| Abstract | — |
| List of Figures, List of Tables and List of Abbreviations | — |
| **Chapter 1 – Introduction** | — |
| &nbsp;&nbsp;&nbsp;&nbsp;1.1 Background of the Study | — |
| &nbsp;&nbsp;&nbsp;&nbsp;1.2 Statement of the Problem | — |
| &nbsp;&nbsp;&nbsp;&nbsp;1.3 Research Gap | — |
| &nbsp;&nbsp;&nbsp;&nbsp;1.4 Research Aim, Objectives, Architecture & Module Breakdown | — |
| &nbsp;&nbsp;&nbsp;&nbsp;1.5 Organization of the Report | — |
| **Chapter 2 – Literature Review** | — |
| &nbsp;&nbsp;&nbsp;&nbsp;2.1 Introduction and Review Scope | — |
| &nbsp;&nbsp;&nbsp;&nbsp;2.2 Literature Search and Selection | — |
| &nbsp;&nbsp;&nbsp;&nbsp;2.3 Theoretical / Conceptual Foundations | — |
| &nbsp;&nbsp;&nbsp;&nbsp;2.4 Comparative Analysis of Existing Studies | — |
| &nbsp;&nbsp;&nbsp;&nbsp;2.5 Chapter Summary | — |
| **References** | — |
| **Suggestions for Review-01** | — |

*Page numbers to be updated after final formatting and completion of student details.*

---

## LIST OF FIGURES, LIST OF TABLES AND LIST OF ABBREVIATIONS

### List of Figures
- **Figure 1.1:** Layered Architecture of the AACE 2026 Type 2 Diabetes CDSS

### List of Tables
- **Table 1.1:** Detailed Mapping and Explanation of Implemented Modules (Modules 1–11 & Supporting Services)
- **Table 2.1:** Comparative Analysis of Existing Research

### List of Abbreviations
- **AACE:** American Association of Clinical Endocrinology
- **ADA:** American Diabetes Association
- **ASCVD:** Atherosclerotic Cardiovascular Disease
- **BeAM:** Bedtime-to-Morning Glucose Differential
- **CDSS:** Clinical Decision Support System
- **CIG:** Computer-Interpretable Guideline
- **CKD:** Chronic Kidney Disease
- **DPP-4i:** Dipeptidyl Peptidase-4 Inhibitor
- **DRL:** Drools Rule Language
- **DTO:** Data Transfer Object
- **eGFR:** Estimated Glomerular Filtration Rate
- **EHR:** Electronic Health Record
- **GLP-1 RA:** Glucagon-Like Peptide-1 Receptor Agonist
- **HbA1c (A1C):** Glycated Hemoglobin
- **HF / HFrEF / HFpEF:** Heart Failure / HF with Reduced / Preserved Ejection Fraction
- **JPA:** Jakarta Persistence API
- **KDIGO:** Kidney Disease: Improving Global Outcomes
- **KIE:** Knowledge Is Everything (Drools Engine Core)
- **LADA:** Latent Autoimmune Diabetes in Adults
- **MACE:** Major Adverse Cardiovascular Events
- **MASLD / MASH:** Metabolic Dysfunction-Associated Steatotic Liver Disease / Steatohepatitis
- **NYHA:** New York Heart Association
- **SGLT2i:** Sodium-Glucose Cotransporter-2 Inhibitor
- **T2D:** Type 2 Diabetes Mellitus
- **TIA:** Transient Ischemic Attack
- **TZD:** Thiazolidinedione
- **UACR:** Urine Albumin-to-Creatinine Ratio

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background of the Study
Type 2 Diabetes Mellitus (T2D) is a chronic, progressive metabolic condition requiring continuous assessment and individualized therapy. Modern clinical management extends beyond glucose lowering to integrated risk reduction across cardiovascular, renal, hepatic, and obesity-related comorbidities.

The 2026 AACE Consensus Statement [6] provides the primary clinical framework for this project, defining eleven interconnected management algorithms alongside updated diagnostic criteria. Complementing AACE guidance, the KDIGO guideline [7] governs chronic kidney disease staging via estimated glomerular filtration rate (eGFR) and urine albumin-to-creatinine ratio (UACR). Translating these multi-page consensus pathways into deterministic software enables clinicians to evaluate complex patient profiles consistently at the point of care. Prior approaches in medical informatics—including knowledge-based treatment inference [1], fuzzy physiological monitoring [2], machine learning prediction [3], ontology-TOPSIS ranking [4], chronic care EHR coordination [5], and computer-interpretable guidelines [8]—provide the methodological context for designing a transparent, rule-based CDSS.

### 1.2 Statement of the Problem
During routine outpatient consultations, clinicians must synthesize laboratory measurements (HbA1c, fasting glucose, eGFR, UACR, lipid panel), vital signs, multiple coexisting comorbidities, active medications, and patient preferences. Manually cross-checking all eleven AACE pathways within limited consultation times is error-prone and contributes to delayed treatment intensification and missed safety checks—such as continuing metformin at eGFR <30 mL/min/1.73m², prescribing thiazolidinediones in symptomatic heart failure, or co-administering DPP-4 inhibitors with GLP-1 receptor agonists.

A structured decision support system is needed to organize clinical inputs, detect missing diagnostic parameters, generate guideline-concordant candidate options with explicit evidence rationale, and enforce a clinician-in-the-loop review workflow without automating prescriptions.

### 1.3 Research Gap
Relative to the reviewed literature, four project-specific gaps motivate this work:
1. **Guideline Currency:** Earlier diabetes CDSS prototypes [1], [4], [5] predate the 2026 AACE Consensus Statement [6] and do not reflect updated cardiorenal prioritization or the 2026 LADA C-peptide threshold corrigendum (300 pmol/L = 0.9 ng/mL).
2. **Treatment Planning Breadth:** Risk prediction [3] and daily physiological monitoring [2] address narrower clinical tasks than comprehensive, multi-domain pharmacotherapy selection across lipids, hypertension, comorbidities, insulin titration, obesity, and vaccinations.
3. **Multimorbidity Consolidation & Safety:** While chronic care frameworks [5] and CIG reviews [8], [9] highlight coordinated care, practical systems must simultaneously handle overlapping organ-protective synergies, expose unresolved clinical conflicts, and enforce hard drug-safety blocks.
4. **Traceable Clinician Governance:** Decision support tools must present transparent rule justification and enforce clinician authorization and longitudinal follow-up [10], [11]; independent clinical concordance evaluation remains essential.

### 1.4 Research Aim, Objectives, Architecture & Module Breakdown

**Aim:** To develop an explainable, deterministic, clinician-in-the-loop CDSS for personalized management of adults with Type 2 Diabetes based on the 2026 AACE Consensus Statement algorithm [6].

**Objectives:**
- **O1:** Represent all eleven AACE 2026 clinical modules as modular Java services and Drools `.drl` production rules.
- **O2:** Consolidate coexisting comorbidities, detect overlapping therapeutic benefits, audit missing clinical data, and enforce medication safety guardrails (renal cutoffs, heart failure contraindications, and incretin duplication blocks).
- **O3:** Build a full-stack React 18 and Spring Boot 3.2.4 web application producing an immutable 16-section Clinical CDS Report with a mandatory clinician review (Accept / Modify / Reject) and follow-up tracking workflow.
- **O4:** Verify rule accuracy using automated JUnit test suites and synthetic patient archetypes, and prepare a structured Casebook protocol for specialist endocrinologist validation.

**Scope and Limitations:** The system supports adult outpatient T2D and prediabetes evaluation and never prescribes autonomously. Pediatric diabetes, inpatient ICU/DKA insulin infusions, and live hospital HL7 FHIR EHR synchronization are outside the current prototype scope. While 43 automated backend JUnit tests pass with zero failures, formal external endocrinologist concordance scoring is still pending.

#### 1.4.1 System Architecture

The application follows a **four-tier layered architecture** separating presentation, REST orchestration, deterministic rule inference, and relational persistence (Figure 1.1):

1. **Presentation Layer (React 18.2.0 + Vite 5.2.0, Port 5173):**
   - `LoginPage` & `DashboardPage`: Clinician portal authentication and patient summary overview.
   - `PatientListPage` & `AssessmentWizardPage`: Multi-step intake wizard capturing demographics, labs, comorbidities, and active medications, pre-loaded with **18 synthetic clinical archetypes** (`SYNTHETIC_ARCHETYPES`) and a **2D KDIGO Risk Heatmap** (`KdigoHeatmap.jsx`).
   - `CDSSRecommendationPage`: Tabbed clinical viewer presenting primary pathways, ASCVD risk (lipids & BP), insulin titration, obesity tiers, vaccines, drug knowledge base, fired Drools rule IDs, and the **16-Section Clinical CDS Report**.
   - `ClinicianReviewPage` & `FollowUpHistoryPage`: Mandatory physician authorization portal (`ACCEPTED`, `MODIFIED`, `REJECTED`) and longitudinal dose-adjustment/follow-up tracking.
2. **REST API & Orchestration Layer (Java 17 + Spring Boot 3.2.4, Port 8080):**
   - **Controllers:** `DoctorAuthController` (`/api/auth`), `PatientController` (`/api/patients`), `DoctorPatientController`, `CDSSRecommendationController` (`/api/cdss`), `ClinicianReviewController`, `MedicationAdjustmentController` (`/api/cdss/meds`), and `FollowUpController` (`/api/cdss/followup`).
   - **Central Coordinator (`EvaluationOrchestratorService`):** Resolves patient and active medication records, invokes the 11 clinical module services and Drools engine, merges safety checks, compiles the 16-section report, and persists an immutable JSON snapshot (`CdssReport`) for deterministic historical retrieval.
3. **Deterministic Clinical Rules & Consolidation Layer (Drools 8.44.0.Final KIE Engine):**
   - `DroolsConfig` compiles **16 `.drl` rule files** organized across **10 rule folders** (`cardiovascular`, `classification`, `common`, `comorbidity`, `glycemic`, `insulin`, `medication`, `obesity`, `prediabetes`, `vaccination`).
   - `DroolsRuleExecutionService` inserts typed facts (`PatientFact`, `GlycemicFact`, `KidneyFact`, `CardiovascularFact`, `LifestyleFact`, `ComorbidityFact`) and logs every fired rule ID via an `AgendaEventListener`.
   - `RecommendationConsolidationService` synthesizes coexisting comorbidities without discarding secondary conditions, aggregates overlapping organ benefits, exposes unresolved conflicts, and collects missing-data audits.
4. **Persistence Layer (Spring Data JPA / Hibernate -> MySQL 8.0 / H2):**
   - Stores normalized clinical entities (`Patient`, `Doctor`, `ClinicalAssessment`, `ComorbidityAssessment`, `A1CTargetAssessment`, `PatientMedication`, `TreatmentRecommendation`, `SafetyAlert`, `MedicationChangeRecord`, `FollowUpAssessment`, `ClinicianDecision`, and `CdssReport`).

```text
+-----------------------------------------------------------------------------------+
|                PRESENTATION LAYER: React 18 + Vite Frontend (Port 5173)           |
|  • AssessmentWizardPage (18 Archetypes + KdigoHeatmap)                            |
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
*Figure 1.1. Layered Architecture of the AACE 2026 Type 2 Diabetes CDSS*

#### 1.4.2 Detailed Breakdown of All Implemented Clinical Modules

Table 1.1 summarizes every implemented AACE 2026 module, its backend service and Drools `.drl` rule file(s), primary clinical inputs, and generated outputs.

*Table 1.1. Detailed Mapping and Explanation of Implemented Clinical Modules (2026 AACE Algorithm)*

| Module | AACE 2026 Reference | Backend Service & Drools `.drl` File(s) | Clinical Inputs | Decision Logic & Generated Outputs |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Principles of Diabetes Management** (Fig. 1) | `Module1PrinciplesService` | Current & previous HbA1c, adherence, CGM status, diabetes duration | Generates structured lifestyle prescription, DSMES & CGM indications, and flags **therapeutic inertia** when A1C remains above goal across visits. |
| **2** | **Prediabetes Assessment & Prevention** (Fig. 2) | `Module2PrediabetesService`; `prediabetes-rules.drl` | HbA1c (5.7–6.4%), fasting glucose, BMI, obesity comorbidities | Stratifies overweight/obesity risk, sets **≥7–10% weight-loss targets**, recommends intensive lifestyle therapy, and evaluates preventive pharmacotherapy (metformin/incretins) or bariatric surgery criteria. |
| **3** | **Diagnosis & Classification** (Fig. 3 & 2026 Corrigendum) | `Module3ClassificationService`; `classification-rules.drl` | HbA1c, blood glucose, age, BMI, catabolic symptoms | Verifies diagnostic criteria; screens lean/young or catabolic presentations for **T1D/LADA** or MODY; applies the **2026 Corrigendum C-peptide threshold (`300 pmol/L = 0.9 ng/mL` with BG >72 mg/dL)** and flags specialist referral. |
| **4** | **ASCVD Risk Reduction: Dyslipidemia** (Fig. 4 & Table 2) | `Module4DyslipidemiaService`; `cardiovascular-rules.drl` | Age, ASCVD status, LDL-C, HDL-C, triglycerides | Categorizes risk (Moderate-High, High, Very High/Extreme); sets **LDL goals (`<55` or `<70 mg/dL`)**; recommends high-intensity statin, ezetimibe/PCSK9i add-ons, and **Icosapent Ethyl (IPE)** for elevated triglycerides (135–499 mg/dL). |
| **5** | **ASCVD Risk Reduction: Hypertension** (Fig. 5) | `Module5HypertensionService`; `cardiovascular-rules.drl` | Systolic/diastolic BP, UACR, CKD/ASCVD status, active antihypertensives | Classifies BP stage; sets **BP goals (`<120/70` or `<130/80 mmHg`)**; mandates first-line **ACEi or ARB** when albuminuria is present; triggers dual therapy and warns against concurrent ACEi + ARB use. |
| **6** | **Comorbidity-Centric Glycemic Control** (Fig. 6) | `ComorbidityAssessmentService`, `TreatmentPathwayEngineService`; `heart-failure-rules.drl`, `ckd-rules.drl`, `ascvd-rules.drl`, `stroke-rules.drl`, `masld-rules.drl`, `combined-comorbidity-rules.drl` | Heart failure (NYHA class), CKD (eGFR/UACR), ASCVD, stroke/TIA, MASLD/MASH | Evaluates all 5 comorbidities using `PRESENT / ABSENT / NOT_ASSESSED` states; enforces organ-protection hierarchy (**HF > CKD > ASCVD > Stroke > MASLD/MASH**) independent of baseline A1C; maps KDIGO G/A stages and identifies overlapping multi-organ synergies (e.g., SGLT2i for HF+CKD, GLP-1 RA/Finerenone). |
| **7** | **Glucose-Centric Glycemic Control** (Fig. 7) | `A1CTargetEngineService`, `TreatmentPathwayEngineService`; `a1c-target-rules.drl`, `glucose-centric-rules.drl` | Current A1C, age, hypoglycemia history, life expectancy, active meds, cost barrier | Computes **individualized A1C target** (`≤6.5%` baseline; relaxed to `7.0–8.0%` for severe hypoglycemia unawareness or limited life expectancy) and A1C gap; triggers early combination therapy (A1C ≥7.5%) or multi-agent escalation (A1C >9.0%). |
| **8** | **Initiating & Titrating Insulin** (Fig. 8) | `Module8InsulinTitrationService`; `insulin-management-rules.drl` | Current A1C, blood glucose, weight (kg), catabolic symptoms, active insulin/SU | Triggers basal insulin for severe hyperglycemia (`A1C >10%` or `BG ≥300 mg/dL`); computes **weight-based starting dose (`0.1–0.2` or `0.2–0.3 U/kg/day`)**; issues titration schedule, mandates **discontinuing sulfonylureas**, and triggers **overbasalization BeAM (`>50 mg/dL`) / `>0.5 U/kg/d`** alerts. |
| **9** | **Pharmacotherapy Profiles Knowledge Base** (Fig. 9) | `Module9PharmacotherapyService` | Active drug classes & patient clinical profile | Supplies structured comparison profiles across drug classes (glycemic efficacy, MACE, stroke, CHF, CKD, renal considerations, hypoglycemia risk, weight effect, MASLD benefit, GI symptoms, and cost tier). |
| **10** | **Obesity Pharmacotherapy** (Fig. 10) | `Module10ObesityService`; `obesity-rules.drl` | BMI, weight-related comorbidities, pregnancy status | Classifies BMI obesity stage, sets weight-loss targets (≥7–15%), ranks tiered anti-obesity agents (**Tier 1: Tirzepatide, Semaglutide 2.4 mg**; lower tiers: Qsymia, Contrave, Orlistat), and flags **mandatory pregnancy contraindications**. |
| **11** | **Adult Vaccination Recommendations** (Fig. 11) | `Module11VaccineService`; `vaccine-rules.drl` | Age, CKD/cardiovascular status | Audits ACIP-recommended adult diabetes vaccines: **Influenza, COVID-19, Pneumococcal (PCV20/PCV21), Hepatitis B, Shingrix (age ≥50), RSV (age ≥60), and Tdap**, returning due counts and schedules. |
| **Safety & Audit** | **Medication Safety, Consolidation & Governance** | `MedicationSafetyService`, `RecommendationConsolidationService`, `EvaluationOrchestratorService`, `MedicationAdjustmentService`, `FollowUpService`; `medication-safety-rules.drl`, `missing-data-rules.drl` | Full `AssessmentSubmissionDTO` & active medication list | Enforces hard blocks: **Metformin contraindicated if `eGFR <30`** (capped at 1000 mg/d for eGFR 30–44), **TZDs contraindicated in HF**, **Incretin Duplication Block (DPP-4i + GLP-1 RA / Tirzepatide)**; audits missing UACR/eGFR/BP/lipids/pregnancy status; compiles the **16-Section CDS Report** and records clinician **Accept/Modify/Reject** decisions. |

### 1.5 Organization of the Report
Chapter 1 presents the background, problem statement, research gaps, objectives, four-layer system architecture, and detailed breakdown of all eleven AACE 2026 clinical modules and safety services. Chapter 2 reviews relevant peer-reviewed research in diabetes decision support, compares existing prototypes, and maps project-specific gaps. Verified IEEE references and the Review-01 evaluation sheet conclude the report.

---

## CHAPTER 2: LITERATURE REVIEW

### 2.1 Introduction and Review Scope
This literature review examines peer-reviewed research across five domains directly underpinning our project: knowledge-based diabetes treatment recommendation systems, fuzzy physiological monitoring, machine learning risk prediction, chronic care EHR coordination, and computer-interpretable clinical guidelines (CIGs) with clinician-in-the-loop safety.

### 2.2 Literature Search and Selection
This targeted narrative review prioritizes peer-reviewed studies directly related to Type 2 Diabetes CDSS design, clinical guidelines, and point-of-care evaluation. Sources were verified via PubMed, ScienceDirect, JMIR Publications, Hindawi/Wiley, and IEEE Xplore using verified Digital Object Identifiers (DOIs). Clinical rules are anchored to the 2026 AACE Consensus Statement [6] and KDIGO CKD guidelines [7]. As a narrative and architectural comparison rather than a registered PRISMA systematic review, comparative limitations reflect documented study boundaries and scope differences relative to our 11-module system.

### 2.3 Theoretical / Conceptual Foundations

#### 2.3.1 Diabetes Monitoring and Prediction vs. Treatment Planning
Colella et al. [2] demonstrated fuzzy rule-based inference combined with classification algorithms to monitor physiological parameters and support daily assessment in T2D patients. Islam et al. [3] applied machine learning classifiers (including histogram gradient boosting) with rule-based preprocessing on the Pima Indians dataset to predict diabetes presence. Chen et al. [4] integrated ontology reasoning with TOPSIS multi-criteria ranking for diabetes decision support. While effective for risk prediction or physiological monitoring, these approaches differ from comprehensive, guideline-driven multi-drug pharmacotherapy planning across cardiorenal comorbidities.

#### 2.3.2 Clinical Guidelines and Cardiorenal Prioritization
The 2026 AACE Consensus Statement [6] serves as the authoritative clinical specification for this project, organizing T2D care into comorbidity-centric and glucose-centric pathways alongside lipid, blood pressure, insulin, obesity, and vaccine management. KDIGO 2022 guidelines [7] provide the standardized eGFR and albuminuria (UACR) risk stratification matrix required for safe SGLT2i, metformin, and finerenone prescribing. Earlier knowledge-based systems such as Ertuğrul et al. [1] (using OWL/SWRL rules) predate these 2026 updates.

#### 2.3.3 Computer-Interpretable Guidelines (CIGs) and Drools Inference
Peleg [8] established foundational methodologies for representing narrative guidelines as Computer-Interpretable Guidelines (CIGs), emphasizing separation between clinical rule logic and software infrastructure. Wang et al. [9] operationalized clinical care pathways for single and multiple chronic diseases (including T2DM) using the Drools rule engine, while Frontoni et al. [5] demonstrated chronic care coordination across general practitioners through EHR data sharing. Our architecture builds on these principles by decoupling 16 modular Drools `.drl` rule files from Spring Boot orchestration and React UI components.

#### 2.3.4 Explainability, Alert Fatigue, and Clinician-in-the-Loop Safety
O’Connor et al. [10] evaluated EHR-integrated diabetes CDSS in primary care via a randomized trial, while Thomsen et al. [12] studied usability and human factors in AI-based basal insulin titration. Sutton et al. [11] reviewed CDSS risks—including alert fatigue, missing clinical context, and liability—highlighting why transparent rationale, missing-data audits, and explicit clinician authorization are critical before clinical deployment.

### 2.4 Comparative Analysis of Existing Studies
Table 2.1 summarizes the verified peer-reviewed studies reviewed for this project and positions our proposed system relative to their scope and documented limitations.

*Table 2.1. Comparative Analysis of Existing Research*

| Ref. / Year | Method / Approach | Data / Context | Key Findings | Limitations / Gap Relative to Proposed CDSS |
| :---: | :--- | :--- | :--- | :--- |
| **[1] / 2023** | Knowledge-based CDSS (OWL + SWRL rules) | Diabetes clinical knowledge base | Infers interpretable supportive treatment recommendations from explicit rules. | Predates 2026 AACE guidelines; omits KDIGO staging, insulin titration math, and 11-module integration. |
| **[2] / 2021** | Fuzzy inference + classification algorithms | Naples diabetes center real patient monitoring data | Supports continuous physiological assessment and remote monitoring. | Focused on physiological monitoring rather than comprehensive multi-drug treatment and contraindication screening. |
| **[3] / 2023** | ML classifiers + rule preprocessing | Pima Indians dataset (768 samples) | Reported 92.2% classification accuracy using histogram gradient boosting. | Binary disease prediction on a single demographic dataset; does not generate individualized pharmacotherapy. |
| **[4] / 2017** | Ontology reasoning + TOPSIS ranking | Diabetes medication decision support | Combines semantic reasoning with multi-criteria drug ranking. | Predates modern SGLT2i/GLP-1 RA cardiorenal guidelines and 2026 AACE modules. |
| **[5] / 2020** | Chronic care CDSS + EHR data sharing | General practitioner chronic diabetes care | Improves GP engagement and coordinated chronic care tracking. | Different architectural focus; lacks executable 2026 AACE comorbidity hierarchy and safety blocks. |
| **[9] / 2021** | Drools rule engine + telehealth pathways | Single & multiple chronic diseases (including T2DM) | Validated Drools for executing chronic disease care pathways and multimorbidity rules. | Tailored to regional telehealth workflows rather than 2026 AACE 11-module + 16-section audit reporting. |
| **[10] / 2011** | Cluster-RCT of EHR-integrated Diabetes CDSS | Primary care clinics (USA) | Improved glycemic and blood pressure process/outcome measures over usual care. | Predates contemporary cardiorenal agents, obesity tiers, and LADA corrigendum rules. |
| **[12] / 2025** | AI-based basal insulin titration CDSS | Primary care mixed-methods & eye tracking | Demonstrated high usability and reduced clinician cognitive load for insulin titration. | Narrower clinical task (basal insulin only) compared with 11-module holistic T2D management. |
| **Proposed (2026)** | **Drools 8.44 + Spring Boot 3.2.4 + React 18** | **11 AACE 2026 modules, 16 DRL files, 18 synthetic cases** | **Unifies comorbidity hierarchy, KDIGO grid, safety guardrails, insulin dosing, & 16-section report.** | **43 automated backend tests pass; live hospital EHR/FHIR sync and specialist clinical validation pending.** |

### 2.5 Chapter Summary
The reviewed literature demonstrates complementary approaches across knowledge-based reasoning, fuzzy monitoring, ML prediction, EHR sharing, and insulin titration, while highlighting persistent gaps in guideline currency, multimorbidity synthesis, and explainable safety governance. Our project addresses these gaps by encoding all eleven 2026 AACE clinical modules and KDIGO staging into an auditable Drools rule engine coupled with a 16-section report and mandatory clinician authorization workflow.

---

## REFERENCES

[1] D. Ç. Ertuğrul, N. Akcan, Y. Bitirim, B. Koru, and M. Sevince, “A knowledge-based decision support system for inferring supportive treatment recommendations for diabetes mellitus,” *Technology and Health Care*, vol. 31, no. 6, pp. 2279–2302, 2023, doi: 10.3233/THC-230237.

[2] Y. Colella, C. De Lauri, G. Improta, L. Rossano, D. Vecchione, T. Spinosa, V. Giordano, C. Verdoliva, and S. Santini, “A Clinical Decision Support System based on fuzzy rules and classification algorithms for monitoring the physiological parameters of type-2 diabetic patients,” *Mathematical Biosciences and Engineering*, vol. 18, no. 3, pp. 2654–2674, 2021, doi: 10.3934/mbe.2021135.

[3] R. Islam, A. Sultana, M. N. Tuhin, M. S. H. Saikat, and M. R. Islam, “Clinical Decision Support System for Diabetic Patients by Predicting Type 2 Diabetes Using Machine Learning Algorithms,” *Journal of Healthcare Engineering*, vol. 2023, art. 6992441, 2023, doi: 10.1155/2023/6992441.

[4] R.-C. Chen, H. Q. Jiang, C.-Y. Huang, and C.-T. Bau, “Clinical Decision Support System for Diabetes Based on Ontology Reasoning and TOPSIS Analysis,” *Journal of Healthcare Engineering*, vol. 2017, art. 4307508, 2017, doi: 10.1155/2017/4307508.

[5] E. Frontoni, L. Romeo, M. Bernardini, S. Moccia, L. Migliorelli, M. Paolanti, A. Ferri, P. Misericordia, A. Mancini, and P. Zingaretti, “A Decision Support System for Diabetes Chronic Care Models Based on General Practitioner Engagement and EHR Data Sharing,” *IEEE Journal of Translational Engineering in Health and Medicine*, vol. 8, art. 3000112, pp. 1–12, 2020, doi: 10.1109/JTEHM.2020.3031107.

[6] S. L. Samson, P. Vellanki, L. Blonde, I. B. Hirsch, T. D. Hoang, S. D. Isaacs, et al., “American Association of Clinical Endocrinology Consensus Statement: Algorithm for Management of Adults With Type 2 Diabetes – 2026 Update,” *Endocrine Practice*, vol. 32, no. 4, pp. 473–518, 2026, doi: 10.1016/j.eprac.2026.01.006.

[7] I. H. de Boer, P. Rossing, M. L. Caramori, et al., “KDIGO 2022 Clinical Practice Guideline for Diabetes Management in Chronic Kidney Disease,” *Kidney International*, vol. 102, no. 5S, pp. S1–S127, 2022, doi: 10.1016/j.kint.2022.06.008.

[8] M. Peleg, “Computer-interpretable clinical guidelines: A methodological review,” *Journal of Biomedical Informatics*, vol. 46, no. 4, pp. 744–763, 2013, doi: 10.1016/j.jbi.2013.06.009.

[9] Z. Wang, J. An, H. Lin, J. Zhou, F. Liu, J. Chen, H. Duan, and N. Deng, “Pathway-Driven Coordinated Telehealth System for Management of Patients With Single or Multiple Chronic Diseases in China: System Development and Retrospective Study,” *JMIR Medical Informatics*, vol. 9, no. 5, p. e27228, 2021, doi: 10.2196/27228.

[10] P. J. O’Connor, J. M. Sperl-Hillen, W. A. Rush, et al., “Impact of Electronic Health Record Clinical Decision Support on Diabetes Care: A Randomized Trial,” *Annals of Family Medicine*, vol. 9, no. 1, pp. 12–21, 2011, doi: 10.1370/afm.1196.

[11] R. T. Sutton, D. Pincock, D. C. Baumgart, D. C. Sadowski, R. N. Fedorak, and K. I. Kroeker, “An overview of clinical decision support systems: benefits, risks, and strategies for success,” *npj Digital Medicine*, vol. 3, art. 17, 2020, doi: 10.1038/s41746-020-0221-y.

[12] C. H. N. Thomsen, T. Kronborg, S. Hangaard, P. Vestergaard, and M. H. Jensen, “Developing an AI-based clinical decision support system for basal insulin titration in type 2 diabetes in primary care: A mixed-methods evaluation using heuristic analysis, user feedback, and eye tracking,” *International Journal of Medical Informatics*, vol. 195, p. 105783, 2025, doi: 10.1016/j.ijmedinf.2024.105783.

---

## SUGGESTIONS for Review-01

*(Space for Review Committee Remarks)*

| Supervisor | Panel Member-1 | Panel Member-2 |
| :---: | :---: | :---: |
| ([Name]) | ([Name]) | ([Name]) |

**Date of Review-1:** [DD/MM/YYYY]
