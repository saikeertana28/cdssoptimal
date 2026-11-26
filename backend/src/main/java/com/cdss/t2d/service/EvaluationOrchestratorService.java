package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.AssessmentSummaryDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.ComprehensiveReport16SectionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.ExplanationBreakdownDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.SafetyAlertDTO;
import com.cdss.t2d.dto.PatientClinicalProfileDTO;
import com.cdss.t2d.entity.*;
import com.cdss.t2d.repository.*;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService.ConsolidatedClinicalOutput;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Central Evaluation Orchestrator Service
 * Harmonizes all 11 AACE 2026 modules via Drools Rule Engine, coordinates multiple-comorbidity
 * evaluation, screens medication safety guardrails, compiles the structured 16-Section Clinical CDS Report,
 * and immutably persists generated reports for doctor retrieval without re-running rules.
 */
@Service
public class EvaluationOrchestratorService {

    private static final Logger log = LoggerFactory.getLogger(EvaluationOrchestratorService.class);

    private final PatientRepository patientRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final ComorbidityAssessmentRepository comorbidityAssessmentRepository;
    private final PatientMedicationRepository patientMedicationRepository;
    private final A1CTargetAssessmentRepository a1cTargetAssessmentRepository;
    private final TreatmentRecommendationRepository treatmentRecommendationRepository;
    private final SafetyAlertRepository safetyAlertRepository;
    private final CdssReportRepository cdssReportRepository;
    private final DoctorRepository doctorRepository;
    private final MedicationChangeRecordRepository medicationChangeRecordRepository;

    private final ComorbidityAssessmentService comorbidityAssessmentService;
    private final A1CTargetEngineService a1cTargetEngineService;
    private final TreatmentPathwayEngineService treatmentPathwayEngineService;
    private final MedicationSafetyService medicationSafetyService;

    // Clinical Module Services
    private final Module1PrinciplesService module1PrinciplesService;
    private final Module2PrediabetesService module2PrediabetesService;
    private final Module3ClassificationService module3ClassificationService;
    private final Module4DyslipidemiaService module4DyslipidemiaService;
    private final Module5HypertensionService module5HypertensionService;
    private final Module8InsulinTitrationService module8InsulinTitrationService;
    private final Module9PharmacotherapyService module9PharmacotherapyService;
    private final Module10ObesityService module10ObesityService;
    private final Module11VaccineService module11VaccineService;

    private final ObjectMapper objectMapper;

    public EvaluationOrchestratorService(
            PatientRepository patientRepository,
            ClinicalAssessmentRepository clinicalAssessmentRepository,
            ComorbidityAssessmentRepository comorbidityAssessmentRepository,
            PatientMedicationRepository patientMedicationRepository,
            A1CTargetAssessmentRepository a1cTargetAssessmentRepository,
            TreatmentRecommendationRepository treatmentRecommendationRepository,
            SafetyAlertRepository safetyAlertRepository,
            CdssReportRepository cdssReportRepository,
            DoctorRepository doctorRepository,
            MedicationChangeRecordRepository medicationChangeRecordRepository,
            ComorbidityAssessmentService comorbidityAssessmentService,
            A1CTargetEngineService a1cTargetEngineService,
            TreatmentPathwayEngineService treatmentPathwayEngineService,
            MedicationSafetyService medicationSafetyService,
            Module1PrinciplesService module1PrinciplesService,
            Module2PrediabetesService module2PrediabetesService,
            Module3ClassificationService module3ClassificationService,
            Module4DyslipidemiaService module4DyslipidemiaService,
            Module5HypertensionService module5HypertensionService,
            Module8InsulinTitrationService module8InsulinTitrationService,
            Module9PharmacotherapyService module9PharmacotherapyService,
            Module10ObesityService module10ObesityService,
            Module11VaccineService module11VaccineService) {
        this.patientRepository = patientRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.comorbidityAssessmentRepository = comorbidityAssessmentRepository;
        this.patientMedicationRepository = patientMedicationRepository;
        this.a1cTargetAssessmentRepository = a1cTargetAssessmentRepository;
        this.treatmentRecommendationRepository = treatmentRecommendationRepository;
        this.safetyAlertRepository = safetyAlertRepository;
        this.cdssReportRepository = cdssReportRepository;
        this.doctorRepository = doctorRepository;
        this.medicationChangeRecordRepository = medicationChangeRecordRepository;
        this.comorbidityAssessmentService = comorbidityAssessmentService;
        this.a1cTargetEngineService = a1cTargetEngineService;
        this.treatmentPathwayEngineService = treatmentPathwayEngineService;
        this.medicationSafetyService = medicationSafetyService;
        this.module1PrinciplesService = module1PrinciplesService;
        this.module2PrediabetesService = module2PrediabetesService;
        this.module3ClassificationService = module3ClassificationService;
        this.module4DyslipidemiaService = module4DyslipidemiaService;
        this.module5HypertensionService = module5HypertensionService;
        this.module8InsulinTitrationService = module8InsulinTitrationService;
        this.module9PharmacotherapyService = module9PharmacotherapyService;
        this.module10ObesityService = module10ObesityService;
        this.module11VaccineService = module11VaccineService;

        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
        this.objectMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    @Transactional
    public EvaluationResultDTO orchestrateEvaluation(AssessmentSubmissionDTO dto) {
        // 1. Patient Entity Resolution / Persistence
        Patient patient;
        if (dto.getPatientId() != null) {
            patient = patientRepository.findById(dto.getPatientId()).orElseGet(() -> createPatient(dto));
        } else if (dto.getMrn() != null && !dto.getMrn().trim().isEmpty()) {
            patient = patientRepository.findByMrn(dto.getMrn()).orElseGet(() -> createPatient(dto));
        } else {
            patient = createPatient(dto);
        }

        // Maintain or assign doctor
        if (dto.getDoctorId() != null && !dto.getDoctorId().trim().isEmpty()) {
            patient.setDoctorId(dto.getDoctorId());
        } else if (patient.getDoctorId() == null) {
            patient.setDoctorId("DOC-101"); // Default attending if unassigned
        }

        // Calculate and cache BMI if not present
        if (dto.getBmi() == null && dto.getHeightCm() != null && dto.getWeightKg() != null && dto.getHeightCm() > 0) {
            double hM = dto.getHeightCm() / 100.0;
            dto.setBmi(Math.round((dto.getWeightKg() / (hM * hM)) * 10.0) / 10.0);
        }
        if (dto.getBmi() != null) {
            patient.setBmi(dto.getBmi());
        }
        patient.setWeightKg(dto.getWeightKg() != null ? dto.getWeightKg() : patient.getWeightKg());
        patient.setHeightCm(dto.getHeightCm() != null ? dto.getHeightCm() : patient.getHeightCm());
        patient.setCostAccessBarrier(dto.getCostAccessBarrier());
        patient.setPatientPreferenceNotes(dto.getPatientPreferenceNotes());
        patient = patientRepository.save(patient);

        // 2. Refresh Active Medications
        if (dto.getActiveMedications() != null && !dto.getActiveMedications().isEmpty()) {
            List<PatientMedication> existing = patientMedicationRepository.findByPatientId(patient.getId());
            existing.forEach(m -> m.setIsActive(false));
            patientMedicationRepository.saveAll(existing);

            for (AssessmentSubmissionDTO.MedicationDTO medDto : dto.getActiveMedications()) {
                if (medDto.getMedicationName() != null && !medDto.getMedicationName().trim().isEmpty()) {
                    PatientMedication pm = new PatientMedication(
                            patient.getId(),
                            medDto.getMedicationName(),
                            medDto.getDrugClass(),
                            medDto.getDosage(),
                            medDto.getFrequency(),
                            true
                    );
                    patientMedicationRepository.save(pm);
                }
            }
        }

        // 3. Clinical Assessment Parent Record
        ClinicalAssessment assessment = new ClinicalAssessment();
        assessment.setPatientId(patient.getId());
        assessment.setDiabetesDurationYears(dto.getDiabetesDurationYears() != null ? dto.getDiabetesDurationYears() : 1.0);
        assessment.setCurrentA1c(dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0);
        assessment.setPreviousA1c(dto.getPreviousA1c());
        assessment.setBloodGlucoseMgDl(dto.getBloodGlucoseMgDl());
        assessment.setEgfr(dto.getEgfr() != null ? dto.getEgfr() : 90.0);
        assessment.setSerumCreatinineMgDl(dto.getSerumCreatinineMgDl());
        assessment.setUacrMgG(dto.getUacrMgG());
        assessment.setSystolicBp(dto.getSystolicBp());
        assessment.setDiastolicBp(dto.getDiastolicBp());
        assessment.setLdlMgDl(dto.getLdlMgDl());
        assessment.setHdlMgDl(dto.getHdlMgDl());
        assessment.setTriglyceridesMgDl(dto.getTriglyceridesMgDl());
        assessment.setHypoglycemiaHistory(dto.getHypoglycemiaHistory() != null ? dto.getHypoglycemiaHistory() : "NONE");
        assessment.setMedicationAdherence(dto.getMedicationAdherence() != null ? dto.getMedicationAdherence() : "HIGH");
        assessment.setCatabolicSymptoms(Boolean.TRUE.equals(dto.getCatabolicSymptoms()));
        assessment.setLimitedLifeExpectancy(Boolean.TRUE.equals(dto.getLimitedLifeExpectancy()));
        assessment = clinicalAssessmentRepository.save(assessment);

        // 4. Evaluate Comorbidities (Preserves all coexisting conditions without discarding any)
        ComorbidityAssessment ca = comorbidityAssessmentService.evaluateComorbidities(dto, assessment.getId());
        ca = comorbidityAssessmentRepository.save(ca);

        // 5. Evaluate Individualized A1C Target (Figure 7 Step 1)
        A1CTargetAssessment targetEntity = a1cTargetEngineService.calculateIndividualizedTarget(dto, assessment.getId());
        targetEntity = a1cTargetAssessmentRepository.save(targetEntity);

        // 6. Execute Drools Rule Engine & Recommendation Consolidation (Figures 6 & 7)
        ConsolidatedClinicalOutput consolidated = treatmentPathwayEngineService.evaluateAndConsolidate(dto);
        TreatmentRecommendation rec = treatmentPathwayEngineService.evaluatePathway(dto, ca, targetEntity, assessment.getId());
        rec = treatmentRecommendationRepository.save(rec);

        // 7. Safety Engine Evaluation
        List<String> primaryOptionList = consolidated.getPrimaryOptionsList();
        List<SafetyAlertDTO> safetyAlertDTOs = consolidated.getSafetyAlerts();

        // Also run complementary medication safety service checks
        List<SafetyAlertDTO> extraAlerts = medicationSafetyService.performSafetyChecks(dto, ca, primaryOptionList);
        for (SafetyAlertDTO ea : extraAlerts) {
            boolean alreadyPresent = safetyAlertDTOs.stream().anyMatch(a -> a.getMessage().equals(ea.getMessage()));
            if (!alreadyPresent) {
                safetyAlertDTOs.add(ea);
            }
        }

        for (SafetyAlertDTO alertDto : safetyAlertDTOs) {
            SafetyAlert alertEntity = new SafetyAlert(
                    rec.getId(),
                    alertDto.getSeverity(),
                    alertDto.getCategory(),
                    alertDto.getMessage(),
                    alertDto.getClinicianAction()
            );
            safetyAlertRepository.save(alertEntity);
        }

        // 8. Execute the Remaining Clinical Modules
        var mod1 = module1PrinciplesService.evaluatePrinciples(dto, targetEntity.getTargetA1c());
        var mod2 = module2PrediabetesService.evaluatePrediabetes(dto);
        var mod3 = module3ClassificationService.evaluateClassification(dto);
        var mod4 = module4DyslipidemiaService.evaluateDyslipidemia(dto);
        var mod5 = module5HypertensionService.evaluateHypertension(dto);
        var mod8 = module8InsulinTitrationService.evaluateInsulinPathway(dto, targetEntity.getTargetA1c());
        var mod9 = module9PharmacotherapyService.getAllProfiles();
        var mod10 = module10ObesityService.evaluateObesity(dto);
        var mod11 = module11VaccineService.evaluateVaccines(dto);

        // 9. Synthesize the 16-Section Explainable Clinical CDS Report
        ComprehensiveReport16SectionDTO report16 = build16SectionReport(patient, assessment, ca, targetEntity, rec, safetyAlertDTOs,
                consolidated, mod1, mod2, mod3, mod4, mod5, mod8, mod10, mod11);

        // 10. Assemble Result DTO
        EvaluationResultDTO result = new EvaluationResultDTO();
        result.setAssessmentId(assessment.getId());
        result.setRecommendationId(rec.getId());
        result.setPatientId(patient.getId());
        result.setPatientName(patient.getFullName());
        result.setMrn(patient.getMrn());

        result.setCurrentA1c(assessment.getCurrentA1c());
        result.setTargetA1c(targetEntity.getTargetA1c());
        result.setA1cGap(targetEntity.getA1cGap());
        result.setBmi(patient.getBmi());
        result.setEgfr(assessment.getEgfr());
        result.setUacr(assessment.getUacrMgG());
        result.setSystolicBp(assessment.getSystolicBp());
        result.setDiastolicBp(assessment.getDiastolicBp());
        result.setLdl(assessment.getLdlMgDl());
        result.setTriglycerides(assessment.getTriglyceridesMgDl());

        List<PatientMedication> activeMeds = patientMedicationRepository.findByPatientIdAndIsActiveTrue(patient.getId());
        result.setCurrentMedicationsSummary(activeMeds.isEmpty() ? "No active diabetes medications recorded" :
                activeMeds.stream().map(m -> m.getMedicationName() + " (" + m.getDrugClass() + ")").collect(Collectors.joining(", ")));

        result.setDominantComorbidity(ca.getPrimaryDominantComorbidity());
        result.setActiveComorbiditiesList(comorbidityAssessmentService.getActiveComorbiditiesList(ca));
        result.setEvaluatedComorbidityStates(consolidated.getEvaluatedConditionStates());
        result.setOverlappingBenefits(consolidated.getOverlappingBenefitsSummaries());
        result.setClinicalConflicts(consolidated.getClinicalConflictsSummaries());
        result.setMissingDataAudits(consolidated.getMissingDataSummaries());
        result.setExecutedRuleIds(consolidated.getExecutedRuleIds());

        result.setPathwayType(rec.getPathwayType());
        result.setSelectedPathwayName(rec.getSelectedPathwayName());
        result.setPrimaryOptionsList(primaryOptionList);
        result.setAlternativeOptionsList(consolidated.getAlternativeOptionsList());
        result.setConditionalOptionsList(consolidated.getConditionalOptionsList());
        result.setGlucoseCentricAssessment(consolidated.getGlucoseCentricAssessment());
        result.setEarlyCombinationRecommended(rec.getEarlyCombinationRecommended());
        result.setSafetyAlerts(safetyAlertDTOs);

        // Structured Breakdown
        ExplanationBreakdownDTO exp = new ExplanationBreakdownDTO();
        exp.setPatientFactor("Age: " + patient.getAge() + " yrs | Sex: " + patient.getSex() + " | BMI: " + patient.getBmi() + " kg/m² | eGFR: " + assessment.getEgfr() + " mL/min");
        exp.setIndividualizedTargetRationale(targetEntity.getRationale());
        exp.setA1cGapCalculation("Current A1C (" + assessment.getCurrentA1c() + "%) - Target (" + targetEntity.getTargetA1c() + "%) = Gap of " + targetEntity.getA1cGap() + "%");
        exp.setDominantConditionRationale("AACE Evaluated Comorbidities: " + String.join(", ", comorbidityAssessmentService.getActiveComorbiditiesList(ca)));
        exp.setRecommendedPathwayRationale(rec.getExplanationRationale());
        exp.setSafetyConsiderationsSummary(safetyAlertDTOs.isEmpty() ? "No critical contraindications flagged." : safetyAlertDTOs.size() + " Safety Alerts flagged.");
        exp.setAlternativeConsiderationsSummary(rec.getAlternativeOptions());
        result.setExplanationBreakdown(exp);

        // Attach All Clinical Module Outputs
        result.setModule1Principles(mod1);
        result.setModule2Prediabetes(mod2);
        result.setModule3Classification(mod3);
        result.setModule4Dyslipidemia(mod4);
        result.setModule5Hypertension(mod5);
        result.setModule8Insulin(mod8);
        result.setModule9DrugProfiles(mod9);
        result.setModule10Obesity(mod10);
        result.setModule11Vaccines(mod11);

        // Attach Full 16-Section Report
        result.setComprehensive16SectionReport(report16);

        // 11. Immutably Save the CDSS Report Payload for Instant Doctor Retrieval (Requirement 1 & 5)
        try {
            String reportJson = objectMapper.writeValueAsString(result);
            CdssReport savedReport = cdssReportRepository.findByAssessmentId(assessment.getId())
                    .orElseGet(CdssReport::new);
            savedReport.setPatientId(patient.getId());
            savedReport.setAssessmentId(assessment.getId());
            savedReport.setDoctorId(patient.getDoctorId());
            savedReport.setPathwayName(rec.getSelectedPathwayName());
            savedReport.setReportPayloadJson(reportJson);
            savedReport.setGeneratedAt(LocalDateTime.now());
            cdssReportRepository.save(savedReport);
            log.info("Successfully persisted immutable CDSS report for assessment ID: {}", assessment.getId());
        } catch (Exception e) {
            log.error("Failed to serialize and persist CDSS report JSON payload", e);
        }

        return result;
    }

    private ComprehensiveReport16SectionDTO build16SectionReport(
            Patient patient,
            ClinicalAssessment assessment,
            ComorbidityAssessment ca,
            A1CTargetAssessment target,
            TreatmentRecommendation rec,
            List<SafetyAlertDTO> safetyAlerts,
            ConsolidatedClinicalOutput consolidated,
            Module1PrinciplesService.Module1ResultDTO mod1,
            Module2PrediabetesService.Module2ResultDTO mod2,
            Module3ClassificationService.Module3ResultDTO mod3,
            Module4DyslipidemiaService.Module4ResultDTO mod4,
            Module5HypertensionService.Module5ResultDTO mod5,
            Module8InsulinTitrationService.Module8ResultDTO mod8,
            Module10ObesityService.Module10ResultDTO mod10,
            Module11VaccineService.Module11ResultDTO mod11) {

        ComprehensiveReport16SectionDTO r = new ComprehensiveReport16SectionDTO();

        r.setSec1PatientOverview(String.format("Patient: %s | MRN: %s | Age: %d | Sex: %s | Weight: %.1f kg | Height: %.1f cm | BMI: %.1f kg/m² | T2D Duration: %.1f yrs",
                patient.getFullName(), patient.getMrn(), patient.getAge(), patient.getSex(),
                patient.getWeightKg() != null ? patient.getWeightKg() : 0.0,
                patient.getHeightCm() != null ? patient.getHeightCm() : 0.0,
                patient.getBmi() != null ? patient.getBmi() : 0.0,
                assessment.getDiabetesDurationYears()));

        r.setSec2KeyClinicalMeasurements(String.format("Current A1C: %.1f%% | Target A1C: ≤%.1f%% | Glycemic Gap: +%.1f%% | eGFR: %.1f mL/min/1.73m² | Serum Creatinine: %s | UACR: %s mg/g | Blood Pressure: %s/%s mmHg | LDL-C: %s mg/dL | Triglycerides: %s mg/dL",
                assessment.getCurrentA1c(), target.getTargetA1c(), target.getA1cGap(), assessment.getEgfr(),
                assessment.getSerumCreatinineMgDl() != null ? assessment.getSerumCreatinineMgDl() + " mg/dL" : "Not available",
                assessment.getUacrMgG() != null ? assessment.getUacrMgG().toString() : "Not Assessed",
                assessment.getSystolicBp() != null ? assessment.getSystolicBp().toString() : "--",
                assessment.getDiastolicBp() != null ? assessment.getDiastolicBp().toString() : "--",
                assessment.getLdlMgDl() != null ? assessment.getLdlMgDl().toString() : "--",
                assessment.getTriglyceridesMgDl() != null ? assessment.getTriglyceridesMgDl().toString() : "--"));

        r.setSec3DiagnosisAndClassification(String.format("Verdict: %s. %s %s",
                mod3.getClassificationVerdict(), mod3.getDiagnosticEvidence(), mod3.getSpecialistReferralAdvice()));

        r.setSec4PrediabetesOrGlycemicControl(mod2.isPrediabetesEligible() ?
                String.format("Prediabetes Pathway Active: %s. %s", mod2.getDiagnosticCategory(), mod2.getWeightLossGoal()) :
                String.format("Established T2D Confirmed (A1C %.1f%%). Routed to Algorithm 6/7. %s", assessment.getCurrentA1c(), mod1.getGlycemicTargetGuidance()));

        r.setSec5CardiovascularRiskAndLipids(String.format("ASCVD Risk Category: %s. %s Primary Statin: %s. Triglycerides: %s",
                mod4.getRiskCategory(), mod4.getLdlGoal(), mod4.getPrimaryStatinRecommendation(), mod4.getTriglycerideAssessment()));

        r.setSec6HypertensionAssessment(String.format("BP Staging: %s. Goal: %s. First-Line Directive: %s",
                mod5.getBpClassification(), mod5.getTargetBp(), mod5.getInitialTherapyRecommendation()));

        String kdigoStage = assessment.getEgfr() >= 90 ? "G1 (Normal/High)" : assessment.getEgfr() >= 60 ? "G2 (Mild)" :
                assessment.getEgfr() >= 45 ? "G3a (Mild-Moderate)" : assessment.getEgfr() >= 30 ? "G3b (Moderate-Severe)" :
                assessment.getEgfr() >= 15 ? "G4 (Severe)" : "G5 (Kidney Failure)";
        String albuminuriaStage = assessment.getUacrMgG() == null ? "A? (Unassessed)" :
                assessment.getUacrMgG() < 30 ? "A1 (Normal/Mild <30 mg/g)" :
                assessment.getUacrMgG() <= 300 ? "A2 (Microalbuminuria 30-300 mg/g)" : "A3 (Macroalbuminuria >300 mg/g)";
        r.setSec7KidneyFunctionKdigo(String.format("KDIGO CKD Staging: %s | Albuminuria Stage: %s. (eGFR: %.1f mL/min, UACR: %s mg/g).",
                kdigoStage, albuminuriaStage, assessment.getEgfr(), assessment.getUacrMgG() != null ? assessment.getUacrMgG() : "N/A"));

        // Section 8: Multi-Comorbidity Evaluation
        StringBuilder sec8 = new StringBuilder();
        sec8.append(String.format("AACE 2026 Multi-Comorbidity Synthesis: Active Conditions (%d): %s.\n",
                ca.getActiveComorbiditiesCount(),
                ca.getActiveComorbiditiesCount() > 0 ? String.join(", ", comorbidityAssessmentService.getActiveComorbiditiesList(ca)) : "None (Isolated Glycemic Control)"));
        if (!consolidated.getOverlappingBenefitsSummaries().isEmpty()) {
            sec8.append("Overlapping Treatment Synergies:\n• ").append(String.join("\n• ", consolidated.getOverlappingBenefitsSummaries())).append("\n");
        }
        if (!consolidated.getClinicalConflictsSummaries().isEmpty()) {
            sec8.append("Unresolved Clinical Conflicts (Clinician Review Required):\n• ").append(String.join("\n• ", consolidated.getClinicalConflictsSummaries()));
        }
        r.setSec8ComorbiditiesHierarchy(sec8.toString());

        // Section 9: Potential Pharmacological Management Pathways (Figures 6 & 7) - Corrected Structure (Requirement 11)
        StringBuilder sec9 = new StringBuilder();
        sec9.append("1. SELECTED TREATMENT PATHWAY:\n")
            .append(String.format("• Pathway: %s\n• Classification: %s\n• Follow-Up Interval: Every %d weeks\n\n",
                    rec.getSelectedPathwayName(), rec.getPathwayType(), rec.getReassessmentIntervalWeeks()));

        sec9.append("2. OVERLAPPING TREATMENT SYNERGIES & MULTI-ORGAN BENEFITS:\n");
        if (consolidated.getOverlappingBenefitsSummaries() != null && !consolidated.getOverlappingBenefitsSummaries().isEmpty()) {
            sec9.append("• ").append(String.join("\n• ", consolidated.getOverlappingBenefitsSummaries())).append("\n\n");
        } else {
            sec9.append("• No multi-organ comorbidity overlaps identified; isolated glycemic control pathway active.\n\n");
        }

        sec9.append("3. PRIMARY THERAPY OPTIONS (PREFERRED):\n");
        if (!consolidated.getPrimaryOptionsList().isEmpty()) {
            sec9.append("• ").append(String.join("\n• ", consolidated.getPrimaryOptionsList())).append("\n\n");
        } else {
            sec9.append("• No primary pharmacotherapy indicated (Lifestyle therapy active).\n\n");
        }

        sec9.append("4. ALTERNATIVE OPTIONS & INTENSIFICATION STEPS:\n");
        if (!consolidated.getAlternativeOptionsList().isEmpty()) {
            sec9.append("• ").append(String.join("\n• ", consolidated.getAlternativeOptionsList())).append("\n\n");
        } else {
            sec9.append("• Maintain current regimen; no immediate alternative class switch indicated.\n\n");
        }

        sec9.append("5. CONDITIONAL TREATMENTS & PREREQUISITES:\n");
        if (consolidated.getConditionalOptionsList() != null && !consolidated.getConditionalOptionsList().isEmpty()) {
            sec9.append("• ").append(String.join("\n• ", consolidated.getConditionalOptionsList())).append("\n\n");
        } else {
            sec9.append("• All baseline clinical prerequisites verified; no conditional restrictions currently flagged.\n\n");
        }

        sec9.append("6. FIGURE 7 GLUCOSE-CENTRIC ASSESSMENT:\n");
        if (consolidated.getGlucoseCentricAssessment() != null) {
            sec9.append("• ").append(consolidated.getGlucoseCentricAssessment());
        } else {
            sec9.append(String.format("• Current A1C: %.1f%% vs Target: ≤%.1f%% (Gap: +%.1f%%). Reassess at next visit.",
                    assessment.getCurrentA1c(), target.getTargetA1c(), target.getA1cGap()));
        }

        r.setSec9PotentialPharmacologyPathways(sec9.toString());

        r.setSec10InsulinTitrationWorkflow(mod8.isInsulinIndicated() ?
                String.format("Insulin Indicated: %s. Starting Dose: %.0f Units (%.2f U/kg/d). %s Overbasalization: %s",
                        mod8.getClinicalTrigger(), mod8.getCalculatedStartingDoseUnits(), (mod8.getCalculatedStartingDoseUnits() / (patient.getWeightKg() != null ? patient.getWeightKg() : 75.0)),
                        mod8.getTitrationProtocol(), mod8.isOverbasalizationDetected() ? "YES - Progress to Prandial" : "NO") :
                "Insulin is not currently required; glycemic targets reachable with oral/incretin therapies.");

        r.setSec11ObesityAndLifestyle(String.format("Obesity Evaluation: %s. Target: %s. %s",
                mod10.getBmiClassification(), mod10.getWeightLossTarget(), mod10.getLifestyleFoundationSummary()));

        r.setSec12VaccineRecommendations(String.format("Vaccination Status: %d of %d ACIP Vaccines Due/Recommended. Key Due: Influenza, COVID-19, Pneumococcal, HepB (if age ≤59), Shingrix (if age ≥50).",
                mod11.getVaccinesDueCount(), mod11.getTotalVaccinesAssessed()));

        // Section 13: Safety Alerts & Missing Data Audits
        StringBuilder sec13 = new StringBuilder();
        if (safetyAlerts.isEmpty()) {
            sec13.append("Medication Safety Screen Passed: No critical contraindications or incretin duplications detected.\n");
        } else {
            sec13.append(String.format("CRITICAL SAFETY ALERTS (%d flagged):\n%s\n", safetyAlerts.size(),
                    safetyAlerts.stream().map(a -> "[" + a.getSeverity() + " " + a.getCategory() + "] " + a.getMessage() + " -> " + a.getClinicianAction()).collect(Collectors.joining("\n"))));
        }
        if (!consolidated.getMissingDataSummaries().isEmpty()) {
            sec13.append("MISSING DATA & UNASSESSED CONDITIONS AUDIT:\n• ").append(String.join("\n• ", consolidated.getMissingDataSummaries()));
        }
        r.setSec13SafetyAlertsAndMissingData(sec13.toString());

        // Section 14: Evidence Summary and Landmark Trials
        r.setSec14EvidenceSummaryAndLandmarkTrials(String.format("Primary Evidence: 2026 AACE Consensus Statement Algorithm (Endocr Pract. 2026;32:473-518). Corrigendum: LADA C-peptide threshold conversion 300 pmol/L = 0.9 ng/mL. Landmark Trials: DAPA-HF/EMPEROR (HF SGLT2i), CREDENCE/DAPA-CKD/EMPA-KIDNEY/FLOW (CKD renal protection), LEADER/SUSTAIN-6/REWIND/SOUL (ASCVD MACE reduction), SELECT/STEP-2 (Semaglutide obesity/CVD), SURMOUNT-2/SUMMIT (Tirzepatide obesity/HFpEF), REDUCE-IT (Icosapent ethyl), IRIS (Pioglitazone stroke), VERIFY (Early combination).\nExecuted Drools Rules Trace: %s",
                String.join(", ", consolidated.getExecutedRuleIds())));

        r.setSec15MonitoringSchedule(String.format("Follow-up Interval: Reassess A1C and vital metrics every %d weeks (≤3 months). Recheck renal panel (eGFR/electrolytes) if RAASi or SGLT2i adjusted.",
                rec.getReassessmentIntervalWeeks()));

        r.setSec16ClinicianReviewAndApprovalNotice("ADVISORY CLINICAL DECISION SUPPORT NOTICE: This system provides evidence-based clinical recommendations derived from the 2026 AACE Consensus Statement. It does not prescribe autonomously. The licensed clinician retains full responsibility for therapeutic decisions, patient dialogue, and prescription orders.");

        return r;
    }

    /**
     * Retrieve the exact saved historical CDSS report for an assessment without re-running Drools rules.
     */
    @Transactional(readOnly = true)
    public EvaluationResultDTO getSavedReport(Long assessmentId) {
        CdssReport reportEntity = cdssReportRepository.findByAssessmentId(assessmentId).orElse(null);
        if (reportEntity == null) {
            return null;
        }
        try {
            return objectMapper.readValue(reportEntity.getReportPayloadJson(), EvaluationResultDTO.class);
        } catch (Exception e) {
            log.error("Failed to deserialize saved CDSS report payload for assessment ID: {}", assessmentId, e);
            throw new RuntimeException("Corrupted CDSS report payload", e);
        }
    }

    /**
     * Retrieve all chronological assessments for a patient with saved report metadata.
     */
    @Transactional(readOnly = true)
    public List<AssessmentSummaryDTO> getPatientAssessments(Long patientId) {
        List<ClinicalAssessment> assessments = clinicalAssessmentRepository.findByPatientIdOrderByAssessmentDateDesc(patientId);
        List<AssessmentSummaryDTO> list = new ArrayList<>();

        for (ClinicalAssessment ca : assessments) {
            Optional<CdssReport> repOpt = cdssReportRepository.findByAssessmentId(ca.getId());
            Optional<A1CTargetAssessment> targetOpt = a1cTargetAssessmentRepository.findByAssessmentId(ca.getId());
            Optional<TreatmentRecommendation> recOpt = treatmentRecommendationRepository.findByAssessmentId(ca.getId());

            String bpStr = ca.getSystolicBp() != null && ca.getDiastolicBp() != null ? ca.getSystolicBp() + "/" + ca.getDiastolicBp() : "Not assessed";
            String pathway = recOpt.map(TreatmentRecommendation::getSelectedPathwayName).orElse(null);
            Double targetA1c = targetOpt.map(A1CTargetAssessment::getTargetA1c).orElse(null);

            list.add(new AssessmentSummaryDTO(
                    ca.getId(),
                    ca.getAssessmentDate(),
                    ca.getCurrentA1c(),
                    targetA1c,
                    ca.getEgfr(),
                    ca.getUacrMgG(),
                    bpStr,
                    pathway,
                    repOpt.isPresent(),
                    repOpt.map(CdssReport::getGeneratedAt).orElse(null)
            ));
        }
        return list;
    }

    /**
     * Retrieve a complete patient clinical profile and assessment history.
     */
    @Transactional(readOnly = true)
    public PatientClinicalProfileDTO getPatientClinicalProfile(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new NoSuchElementException("Patient not found with ID: " + patientId));

        PatientClinicalProfileDTO profile = new PatientClinicalProfileDTO();
        profile.setId(patient.getId());
        profile.setMrn(patient.getMrn());
        profile.setFullName(patient.getFullName());
        profile.setAge(patient.getAge());
        profile.setSex(patient.getSex());
        profile.setDoctorId(patient.getDoctorId());
        profile.setRegistrationDate(patient.getCreatedAt());
        profile.setHeightCm(patient.getHeightCm());
        profile.setWeightKg(patient.getWeightKg());
        profile.setBmi(patient.getBmi());
        profile.setPregnancyStatus(patient.getPregnancyStatus());
        profile.setCostAccessBarrier(patient.getCostAccessBarrier());
        profile.setPatientPreferenceNotes(patient.getPatientPreferenceNotes());

        // Resolve Doctor Name
        if (patient.getDoctorId() != null) {
            doctorRepository.findByDoctorId(patient.getDoctorId()).ifPresent(d -> profile.setDoctorName(d.getFullName()));
        }

        // Active and historical medications
        profile.setActiveMedications(patientMedicationRepository.findByPatientIdAndIsActiveTrue(patient.getId()));
        profile.setMedicationHistory(medicationChangeRecordRepository.findByPatientIdOrderByChangeDateDesc(patient.getId()));

        // Historical assessments list
        List<AssessmentSummaryDTO> assessmentSummaries = getPatientAssessments(patient.getId());
        profile.setAssessments(assessmentSummaries);

        // Populate latest assessment metrics
        Optional<ClinicalAssessment> latestAssessmentOpt = clinicalAssessmentRepository.findFirstByPatientIdOrderByAssessmentDateDesc(patient.getId());
        if (latestAssessmentOpt.isPresent()) {
            ClinicalAssessment latest = latestAssessmentOpt.get();
            profile.setLatestAssessmentId(latest.getId());
            profile.setLatestAssessmentDate(latest.getAssessmentDate());
            profile.setDiabetesDurationYears(latest.getDiabetesDurationYears());
            profile.setCurrentA1c(latest.getCurrentA1c());
            profile.setPreviousA1c(latest.getPreviousA1c());
            profile.setBloodGlucoseMgDl(latest.getBloodGlucoseMgDl());
            profile.setFastingGlucoseMgDl(latest.getBloodGlucoseMgDl());
            profile.setEgfr(latest.getEgfr());
            profile.setSerumCreatinineMgDl(latest.getSerumCreatinineMgDl());
            profile.setUacrMgG(latest.getUacrMgG());
            profile.setSystolicBp(latest.getSystolicBp());
            profile.setDiastolicBp(latest.getDiastolicBp());
            profile.setLdlMgDl(latest.getLdlMgDl());
            profile.setHdlMgDl(latest.getHdlMgDl());
            profile.setTriglyceridesMgDl(latest.getTriglyceridesMgDl());
            profile.setHypoglycemiaHistory(latest.getHypoglycemiaHistory());
            profile.setMedicationAdherence(latest.getMedicationAdherence());
            profile.setCatabolicSymptoms(latest.getCatabolicSymptoms());
            profile.setLimitedLifeExpectancy(latest.getLimitedLifeExpectancy());

            // KDIGO calculation
            String gStage = latest.getEgfr() >= 90 ? "G1" : latest.getEgfr() >= 60 ? "G2" :
                    latest.getEgfr() >= 45 ? "G3a" : latest.getEgfr() >= 30 ? "G3b" :
                    latest.getEgfr() >= 15 ? "G4" : "G5";
            String aStage = latest.getUacrMgG() == null ? "A?" : latest.getUacrMgG() < 30 ? "A1" : latest.getUacrMgG() <= 300 ? "A2" : "A3";
            profile.setKdigoStage(gStage + " / " + aStage);

            // Target assessment
            a1cTargetAssessmentRepository.findByAssessmentId(latest.getId()).ifPresent(target -> {
                profile.setTargetA1c(target.getTargetA1c());
                profile.setA1cGap(target.getA1cGap());
            });

            // Comorbidities
            comorbidityAssessmentRepository.findByAssessmentId(latest.getId()).ifPresent(ca -> {
                profile.setHasHeartFailure(ca.getHasHeartFailure());
                profile.setHfNyhaClass(ca.getHfNyhaClass());
                profile.setHasCkd(ca.getHasCkd());
                profile.setHasAscvdOrHighRisk(ca.getHasAscvdOrHighRisk());
                profile.setHasStrokeOrTia(ca.getHasStrokeOrTia());
                profile.setHasMasldOrMash(ca.getHasMasldOrMash());
                profile.setConfirmedComorbidities(comorbidityAssessmentService.getActiveComorbiditiesList(ca));
            });

            // Check if saved report exists for latest assessment
            EvaluationResultDTO report = getSavedReport(latest.getId());
            if (report != null) {
                profile.setHasGeneratedReport(true);
                profile.setLatestReport(report);
            }
        }

        return profile;
    }

    private Patient createPatient(AssessmentSubmissionDTO dto) {
        Patient p = new Patient();
        p.setMrn(dto.getMrn() != null && !dto.getMrn().trim().isEmpty() ? dto.getMrn() : "MRN-" + System.currentTimeMillis());
        p.setFullName(dto.getFullName() != null && !dto.getFullName().trim().isEmpty() ? dto.getFullName() : "Anonymous Patient");
        p.setAge(dto.getAge() != null ? dto.getAge() : 52);
        p.setSex(dto.getSex() != null ? dto.getSex() : "FEMALE");
        p.setHeightCm(dto.getHeightCm() != null ? dto.getHeightCm() : 165.0);
        p.setWeightKg(dto.getWeightKg() != null ? dto.getWeightKg() : 78.0);
        p.setPregnancyStatus(dto.getPregnancyStatus() != null ? dto.getPregnancyStatus() : "NOT_APPLICABLE");
        p.setCostAccessBarrier(Boolean.TRUE.equals(dto.getCostAccessBarrier()));
        p.setDoctorId(dto.getDoctorId() != null ? dto.getDoctorId() : "DOC-101");
        p.setPatientPreferenceNotes(dto.getPatientPreferenceNotes());
        return patientRepository.save(p);
    }
}
