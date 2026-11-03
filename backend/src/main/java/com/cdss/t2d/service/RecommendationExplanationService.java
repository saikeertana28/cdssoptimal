package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.ExplanationBreakdownDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.SafetyAlertDTO;
import com.cdss.t2d.entity.*;
import com.cdss.t2d.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecommendationExplanationService {

    private final PatientRepository patientRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final ComorbidityAssessmentRepository comorbidityAssessmentRepository;
    private final PatientMedicationRepository patientMedicationRepository;
    private final A1CTargetAssessmentRepository a1cTargetAssessmentRepository;
    private final TreatmentRecommendationRepository treatmentRecommendationRepository;
    private final SafetyAlertRepository safetyAlertRepository;

    private final ComorbidityAssessmentService comorbidityAssessmentService;
    private final A1CTargetEngineService a1cTargetEngineService;
    private final TreatmentPathwayEngineService treatmentPathwayEngineService;
    private final MedicationSafetyService medicationSafetyService;

    public RecommendationExplanationService(
            PatientRepository patientRepository,
            ClinicalAssessmentRepository clinicalAssessmentRepository,
            ComorbidityAssessmentRepository comorbidityAssessmentRepository,
            PatientMedicationRepository patientMedicationRepository,
            A1CTargetAssessmentRepository a1cTargetAssessmentRepository,
            TreatmentRecommendationRepository treatmentRecommendationRepository,
            SafetyAlertRepository safetyAlertRepository,
            ComorbidityAssessmentService comorbidityAssessmentService,
            A1CTargetEngineService a1cTargetEngineService,
            TreatmentPathwayEngineService treatmentPathwayEngineService,
            MedicationSafetyService medicationSafetyService) {
        this.patientRepository = patientRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.comorbidityAssessmentRepository = comorbidityAssessmentRepository;
        this.patientMedicationRepository = patientMedicationRepository;
        this.a1cTargetAssessmentRepository = a1cTargetAssessmentRepository;
        this.treatmentRecommendationRepository = treatmentRecommendationRepository;
        this.safetyAlertRepository = safetyAlertRepository;
        this.comorbidityAssessmentService = comorbidityAssessmentService;
        this.a1cTargetEngineService = a1cTargetEngineService;
        this.treatmentPathwayEngineService = treatmentPathwayEngineService;
        this.medicationSafetyService = medicationSafetyService;
    }

    @Transactional
    public EvaluationResultDTO processAndEvaluate(AssessmentSubmissionDTO dto) {
        // 1. Save / Update Patient Record
        Patient patient;
        if (dto.getPatientId() != null) {
            patient = patientRepository.findById(dto.getPatientId())
                    .orElseGet(() -> createNewPatient(dto));
        } else if (dto.getMrn() != null && !dto.getMrn().isEmpty()) {
            patient = patientRepository.findByMrn(dto.getMrn())
                    .orElseGet(() -> createNewPatient(dto));
        } else {
            patient = createNewPatient(dto);
        }

        // Update patient vital data
        patient.setWeightKg(dto.getWeightKg() != null ? dto.getWeightKg() : patient.getWeightKg());
        patient.setHeightCm(dto.getHeightCm() != null ? dto.getHeightCm() : patient.getHeightCm());
        patient.setCostAccessBarrier(dto.getCostAccessBarrier());
        patient.setPatientPreferenceNotes(dto.getPatientPreferenceNotes());
        patient = patientRepository.save(patient);

        // 2. Save Active Patient Medications
        if (dto.getActiveMedications() != null && !dto.getActiveMedications().isEmpty()) {
            // Deactivate previous medications for fresh entry
            List<PatientMedication> existing = patientMedicationRepository.findByPatientId(patient.getId());
            existing.forEach(m -> m.setIsActive(false));
            patientMedicationRepository.saveAll(existing);

            for (AssessmentSubmissionDTO.MedicationDTO medDto : dto.getActiveMedications()) {
                if (medDto.getMedicationName() != null && !medDto.getMedicationName().isEmpty()) {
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

        // 3. Save Clinical Assessment Record
        ClinicalAssessment assessment = new ClinicalAssessment();
        assessment.setPatientId(patient.getId());
        assessment.setDiabetesDurationYears(dto.getDiabetesDurationYears() != null ? dto.getDiabetesDurationYears() : 1.0);
        assessment.setCurrentA1c(dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0);
        assessment.setPreviousA1c(dto.getPreviousA1c());
        assessment.setBloodGlucoseMgDl(dto.getBloodGlucoseMgDl());
        assessment.setEgfr(dto.getEgfr() != null ? dto.getEgfr() : 90.0);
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

        // 4. Comorbidity Assessment Engine
        ComorbidityAssessment ca = comorbidityAssessmentService.evaluateComorbidities(dto, assessment.getId());
        ca = comorbidityAssessmentRepository.save(ca);

        // 5. A1C Target Engine
        A1CTargetAssessment targetEntity = a1cTargetEngineService.calculateIndividualizedTarget(dto, assessment.getId());
        targetEntity = a1cTargetAssessmentRepository.save(targetEntity);

        // 6. Treatment Pathway Engine
        TreatmentRecommendation rec = treatmentPathwayEngineService.evaluatePathway(dto, ca, targetEntity, assessment.getId());
        rec = treatmentRecommendationRepository.save(rec);

        // 7. Medication Safety Engine Checks
        List<String> primaryOptionList = Arrays.stream(rec.getPrimaryOptions().split("\n• "))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());

        List<SafetyAlertDTO> safetyAlertDTOs = medicationSafetyService.performSafetyChecks(dto, ca, primaryOptionList);

        // Save persistent safety alerts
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

        // 8. Assemble Complete Evaluation Result DTO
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

        // Medications summary string
        List<PatientMedication> activeMeds = patientMedicationRepository.findByPatientIdAndIsActiveTrue(patient.getId());
        if (activeMeds.isEmpty()) {
            result.setCurrentMedicationsSummary("No active diabetes medications recorded");
        } else {
            result.setCurrentMedicationsSummary(activeMeds.stream()
                    .map(m -> m.getMedicationName() + " (" + m.getDrugClass() + ")")
                    .collect(Collectors.joining(", ")));
        }

        result.setDominantComorbidity(ca.getPrimaryDominantComorbidity());
        result.setActiveComorbiditiesList(comorbidityAssessmentService.getActiveComorbiditiesList(ca));

        result.setPathwayType(rec.getPathwayType());
        result.setSelectedPathwayName(rec.getSelectedPathwayName());
        result.setPrimaryOptionsList(primaryOptionList);
        result.setAlternativeOptionsList(Arrays.stream(rec.getAlternativeOptions().split("\n• "))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList()));
        result.setEarlyCombinationRecommended(rec.getEarlyCombinationRecommended());
        result.setSafetyAlerts(safetyAlertDTOs);

        // Build Structured Explanation Breakdown
        ExplanationBreakdownDTO exp = new ExplanationBreakdownDTO();
        exp.setPatientFactor("Age: " + patient.getAge() + " yrs | Sex: " + patient.getSex() + " | BMI: " + patient.getBmi() + " kg/m² | Diabetes Duration: " + assessment.getDiabetesDurationYears() + " yrs | eGFR: " + assessment.getEgfr() + " mL/min");
        exp.setIndividualizedTargetRationale(targetEntity.getRationale());
        exp.setA1cGapCalculation("Current A1C (" + assessment.getCurrentA1c() + "%) - Individualized Target (" + targetEntity.getTargetA1c() + "%) = A1C Gap of " + targetEntity.getA1cGap() + "% (" + targetEntity.getGlycemicStatus() + ")");
        exp.setDominantConditionRationale("AACE 2026 Priority Ranking evaluated: " + ("NONE".equals(ca.getPrimaryDominantComorbidity()) ? "No major comorbidity dominant. Proceeded to Glucose-Centric Algorithm." : "Dominant condition selected is " + ca.getPrimaryDominantComorbidity() + ". Comorbidity-centric algorithm overrides general glucose-centric algorithm."));
        exp.setRecommendedPathwayRationale(rec.getExplanationRationale());
        exp.setSafetyConsiderationsSummary(safetyAlertDTOs.isEmpty() ? "No severe safety contraindications or drug interactions flagged." : safetyAlertDTOs.size() + " Safety Alerts flagged (Renal/Interaction/Hypo). Review safety alert card before prescribing.");
        exp.setAlternativeConsiderationsSummary(rec.getAlternativeOptions());

        result.setExplanationBreakdown(exp);
        return result;
    }

    private Patient createNewPatient(AssessmentSubmissionDTO dto) {
        Patient p = new Patient();
        p.setMrn(dto.getMrn() != null ? dto.getMrn() : "MRN-" + System.currentTimeMillis());
        p.setFullName(dto.getFullName() != null ? dto.getFullName() : "Anonymous Patient");
        p.setAge(dto.getAge() != null ? dto.getAge() : 50);
        p.setSex(dto.getSex() != null ? dto.getSex() : "MALE");
        p.setHeightCm(dto.getHeightCm() != null ? dto.getHeightCm() : 170.0);
        p.setWeightKg(dto.getWeightKg() != null ? dto.getWeightKg() : 80.0);
        p.setPregnancyStatus(dto.getPregnancyStatus() != null ? dto.getPregnancyStatus() : "NOT_APPLICABLE");
        p.setCostAccessBarrier(Boolean.TRUE.equals(dto.getCostAccessBarrier()));
        p.setPatientPreferenceNotes(dto.getPatientPreferenceNotes());
        return patientRepository.save(p);
    }
}
