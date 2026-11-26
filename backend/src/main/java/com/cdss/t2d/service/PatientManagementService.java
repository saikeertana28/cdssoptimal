package com.cdss.t2d.service;
import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.entity.*;
import com.cdss.t2d.repository.*;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Service
public class PatientManagementService {
    private static final Logger log = LoggerFactory.getLogger(PatientManagementService.class);
    private final PatientRepository patientRepository;
    private final PatientMedicationRepository patientMedicationRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final MedicationChangeRecordRepository medicationChangeRecordRepository;
    private final FollowUpAssessmentRepository followUpAssessmentRepository;
    private final CdssReportRepository cdssReportRepository;
    private final EvaluationOrchestratorService evaluationOrchestratorService;
    public PatientManagementService(PatientRepository patientRepository,
                                  PatientMedicationRepository patientMedicationRepository,
                                  ClinicalAssessmentRepository clinicalAssessmentRepository,
                                  MedicationChangeRecordRepository medicationChangeRecordRepository,
                                  FollowUpAssessmentRepository followUpAssessmentRepository,
                                  CdssReportRepository cdssReportRepository,
                                  @Lazy EvaluationOrchestratorService evaluationOrchestratorService) {
        this.patientRepository = patientRepository;
        this.patientMedicationRepository = patientMedicationRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.medicationChangeRecordRepository = medicationChangeRecordRepository;
        this.followUpAssessmentRepository = followUpAssessmentRepository;
        this.cdssReportRepository = cdssReportRepository;
        this.evaluationOrchestratorService = evaluationOrchestratorService;
    }
    @PostConstruct
    public void seedInitialPatients() {
        if (patientRepository.count() == 0) {
            log.info("Seeding initial clinical patient cohorts with doctor assignments and saved CDSS reports...");
            // -------------------------------------------------------------
            // Patient 1: Robert Miller (Assigned to DOC-101: Dr. Sarah Jenkins)
            // Multi-assessment history: Initial historical assessment (6 mos ago) & Latest assessment
            // -------------------------------------------------------------
            try {
                // Assessment 1 (Historical: 6 months ago - Baseline evaluation)
                AssessmentSubmissionDTO histDto = new AssessmentSubmissionDTO();
                histDto.setDoctorId("DOC-101");
                histDto.setMrn("MRN-100234");
                histDto.setFullName("Robert Miller");
                histDto.setAge(62);
                histDto.setSex("MALE");
                histDto.setHeightCm(175.0);
                histDto.setWeightKg(90.0);
                histDto.setBmi(29.4);
                histDto.setDiabetesDurationYears(5.5);
                histDto.setCurrentA1c(8.9);
                histDto.setPreviousA1c(9.2);
                histDto.setBloodGlucoseMgDl(210.0);
                histDto.setEgfr(52.0);
                histDto.setSerumCreatinineMgDl(1.4);
                histDto.setUacrMgG(65.0);
                histDto.setSystolicBp(138);
                histDto.setDiastolicBp(86);
                histDto.setLdlMgDl(110.0);
                histDto.setHdlMgDl(42.0);
                histDto.setTriglyceridesMgDl(180.0);
                histDto.setHypoglycemiaHistory("NONE");
                histDto.setMedicationAdherence("HIGH");
                histDto.setCostAccessBarrier(false);
                histDto.setPatientPreferenceNotes("Prefers oral medications if possible; reports mild morning fatigue.");
                histDto.setActiveMedications(List.of(
                        new AssessmentSubmissionDTO.MedicationDTO("Metformin", "METFORMIN", "500 mg BID", "Twice daily with meals")
                ));
                EvaluationResultDTO histRes = evaluationOrchestratorService.orchestrateEvaluation(histDto);

                if (histRes != null && histRes.getAssessmentId() != null) {
                    clinicalAssessmentRepository.findById(histRes.getAssessmentId()).ifPresent(ca -> {
                        ca.setAssessmentDate(LocalDateTime.now().minusMonths(6));
                        clinicalAssessmentRepository.save(ca);
                    });
                    cdssReportRepository.findByAssessmentId(histRes.getAssessmentId()).ifPresent(cr -> {
                        cr.setGeneratedAt(LocalDateTime.now().minusMonths(6));
                        cdssReportRepository.save(cr);
                    });
                }
                // Assessment 2 (Latest - Re-evaluation showing persistent elevation above target)
                AssessmentSubmissionDTO latestDto = new AssessmentSubmissionDTO();
                latestDto.setDoctorId("DOC-101");
                latestDto.setMrn("MRN-100234");
                latestDto.setFullName("Robert Miller");
                latestDto.setAge(62);
                latestDto.setSex("MALE");
                latestDto.setHeightCm(175.0);
                latestDto.setWeightKg(88.0);
                latestDto.setBmi(28.7);
                latestDto.setDiabetesDurationYears(6.0);
                latestDto.setCurrentA1c(8.6);
                latestDto.setPreviousA1c(8.9);
                latestDto.setBloodGlucoseMgDl(192.0);
                latestDto.setEgfr(48.0);
                latestDto.setSerumCreatinineMgDl(1.5);
                latestDto.setUacrMgG(54.0);
                latestDto.setSystolicBp(134);
                latestDto.setDiastolicBp(82);
                latestDto.setLdlMgDl(102.0);
                latestDto.setHdlMgDl(44.0);
                latestDto.setTriglyceridesMgDl(165.0);
                latestDto.setHypoglycemiaHistory("NONE");
                latestDto.setMedicationAdherence("HIGH");
                latestDto.setCostAccessBarrier(false);
                latestDto.setPatientPreferenceNotes("Prefers oral medications if possible; reports mild morning fatigue.");
                latestDto.setActiveMedications(List.of(
                        new AssessmentSubmissionDTO.MedicationDTO("Metformin", "METFORMIN", "1000 mg/day (500 mg BID)", "Twice daily with meals"),
                        new AssessmentSubmissionDTO.MedicationDTO("Sitagliptin", "DPP4I", "100 mg QD", "Once daily")
                ));
                evaluationOrchestratorService.orchestrateEvaluation(latestDto);
                // Add longitudinal follow-up records for Robert Miller
                Optional<Patient> p1Opt = patientRepository.findByMrn("MRN-100234");
                if (p1Opt.isPresent()) {
                    Long p1Id = p1Opt.get().getId();
                    FollowUpAssessment fa1 = new FollowUpAssessment();
                    fa1.setPatientId(p1Id);
                    fa1.setNewA1c(8.4);
                    fa1.setTargetA1c(6.5);
                    fa1.setA1cGap(1.9);
                    fa1.setNewWeightKg(87.5);
                    fa1.setNewEgfr(48.0);
                    fa1.setUacrMgG(52.0);
                    fa1.setAdherenceStatus("HIGH");
                    fa1.setSideEffectsReported("Mild stomach fullness, otherwise well tolerated");
                    fa1.setTherapeuticInertiaWarning(true);
                    fa1.setDoctorName("Dr. Sarah Jenkins, MD");
                    fa1.setDoctorId("DOC-101");
                    fa1.setCurrentMedicationsSnapshot("Metformin 1000 mg/day, Sitagliptin 100 mg QD");
                    fa1.setNotes("Baseline follow-up: A1C remains elevated at 8.4%. Evaluated for dose optimization and SGLT2i addition.");
                    followUpAssessmentRepository.save(fa1);
                    MedicationChangeRecord mr1 = new MedicationChangeRecord();
                    mr1.setPatientId(p1Id);
                    mr1.setChangeType("CLASS_ADDITION");
                    mr1.setPreviousMedicationName("Metformin Only");
                    mr1.setPreviousDose("500 mg BID");
                    mr1.setPreviousFrequency("BID");
                    mr1.setNewMedicationName("Metformin 500mg BID & Sitagliptin 100mg");
                    mr1.setNewDose("1000 mg / 100 mg");
                    mr1.setNewFrequency("Daily");
                    mr1.setReasonForChange("Dual therapy intensification for persistent A1C elevation");
                    mr1.setClinicalMetricsSnapshot("Baseline A1C: 8.9%, eGFR: 52 mL/min, Weight: 90kg");
                    mr1.setApprovingClinicianName("Dr. Sarah Jenkins, MD");
                    mr1.setApprovingClinicianId("DOC-101 (Lic: MD-883921)");
                    mr1.setNextReassessmentDate(LocalDate.now().plusMonths(3));
                    mr1.setClinicianNotes("Established baseline dual oral therapy.");
                    medicationChangeRecordRepository.save(mr1);
                }
                // -------------------------------------------------------------
                // Patient 2: Eleanor Vance (Assigned to DOC-101: Dr. Sarah Jenkins)
                // Comorbidity: Heart Failure + Hypoglycemia on Sulfonylurea
                // -------------------------------------------------------------
                AssessmentSubmissionDTO p2Dto = new AssessmentSubmissionDTO();
                p2Dto.setDoctorId("DOC-101");
                p2Dto.setMrn("MRN-100235");
                p2Dto.setFullName("Eleanor Vance");
                p2Dto.setAge(68);
                p2Dto.setSex("FEMALE");
                p2Dto.setHeightCm(162.0);
                p2Dto.setWeightKg(82.0);
                p2Dto.setBmi(31.2);
                p2Dto.setDiabetesDurationYears(11.0);
                p2Dto.setCurrentA1c(8.2);
                p2Dto.setEgfr(54.0);
                p2Dto.setSerumCreatinineMgDl(1.2);
                p2Dto.setSystolicBp(138);
                p2Dto.setDiastolicBp(86);
                p2Dto.setHypoglycemiaHistory("MODERATE");
                p2Dto.setHasHeartFailure(true);
                p2Dto.setHfNyhaClass("NYHA_II");
                p2Dto.setMedicationAdherence("HIGH");
                p2Dto.setCostAccessBarrier(false);
                p2Dto.setPatientPreferenceNotes("History of NYHA Class II Heart Failure, mild shortness of breath on climbing stairs.");
                p2Dto.setActiveMedications(List.of(
                        new AssessmentSubmissionDTO.MedicationDTO("Glimepiride", "SULFONYLUREA", "4 mg QD", "Once daily morning"),
                        new AssessmentSubmissionDTO.MedicationDTO("Metformin", "METFORMIN", "1000 mg BID", "Twice daily")
                ));
                evaluationOrchestratorService.orchestrateEvaluation(p2Dto);
                // -------------------------------------------------------------
                // Patient 3: Marcus Brody (Assigned to DOC-101: Dr. Sarah Jenkins)
                // Severe Hyperglycemia (A1C 10.4%, BG 315 mg/dL, Catabolic Symptoms)
                // -------------------------------------------------------------
                AssessmentSubmissionDTO p3Dto = new AssessmentSubmissionDTO();
                p3Dto.setDoctorId("DOC-101");
                p3Dto.setMrn("MRN-100236");
                p3Dto.setFullName("Marcus Brody");
                p3Dto.setAge(54);
                p3Dto.setSex("MALE");
                p3Dto.setHeightCm(178.0);
                p3Dto.setWeightKg(104.0);
                p3Dto.setBmi(32.8);
                p3Dto.setDiabetesDurationYears(1.5);
                p3Dto.setCurrentA1c(10.4);
                p3Dto.setBloodGlucoseMgDl(315.0);
                p3Dto.setEgfr(86.0);
                p3Dto.setSerumCreatinineMgDl(1.0);
                p3Dto.setCatabolicSymptoms(true);
                p3Dto.setCostAccessBarrier(false);
                p3Dto.setPatientPreferenceNotes("Reports polyuria, thirst, and 4kg unintentional weight loss over 2 months.");
                p3Dto.setActiveMedications(List.of());
                evaluationOrchestratorService.orchestrateEvaluation(p3Dto);
                // -------------------------------------------------------------
                // Patient 4: Clara Oswald (Assigned to DOC-101: Dr. Sarah Jenkins)
                // Clinical data present, but NO CDSS Report generated yet!
                // Demonstrates Requirement 5: "No clinical decision-support report has been generated for this patient yet."
                // -------------------------------------------------------------
                Patient p4 = new Patient();
                p4.setDoctorId("DOC-101");
                p4.setMrn("MRN-100237");
                p4.setFullName("Clara Oswald");
                p4.setAge(71);
                p4.setSex("FEMALE");
                p4.setHeightCm(158.0);
                p4.setWeightKg(65.0);
                p4.calculateBmi();
                p4.setCostAccessBarrier(false);
                p4.setPatientPreferenceNotes("Longstanding T2D. Recent routine bloodwork showed acute-on-chronic renal drop.");
                p4 = patientRepository.save(p4);
                patientMedicationRepository.save(new PatientMedication(p4.getId(), "Metformin", "METFORMIN", "1000 mg BID (2000 mg/day)", "Twice daily", true));
                ClinicalAssessment ca4 = new ClinicalAssessment();
                ca4.setPatientId(p4.getId());
                ca4.setDiabetesDurationYears(14.0);
                ca4.setCurrentA1c(7.8);
                ca4.setEgfr(27.5);
                ca4.setSerumCreatinineMgDl(2.1);
                ca4.setSystolicBp(142);
                ca4.setDiastolicBp(88);
                ca4.setHypoglycemiaHistory("NONE");
                ca4.setMedicationAdherence("HIGH");
                clinicalAssessmentRepository.save(ca4);
                // -------------------------------------------------------------
                // Patient 5: David Kim (Assigned to DOC-102: Dr. Michael Chen)
                // Demonstrates Requirement 7: Cross-doctor authorization block (403 Forbidden when DOC-101 attempts access)
                // -------------------------------------------------------------
                Patient p5 = new Patient();
                p5.setDoctorId("DOC-102");
                p5.setMrn("MRN-100238");
                p5.setFullName("David Kim");
                p5.setAge(58);
                p5.setSex("MALE");
                p5.setHeightCm(172.0);
                p5.setWeightKg(80.0);
                p5.calculateBmi();
                p5.setCostAccessBarrier(false);
                p5.setPatientPreferenceNotes("Assigned to Dr. Michael Chen (DOC-102). Primary care cardiometabolic follow-up.");
                p5 = patientRepository.save(p5);
                patientMedicationRepository.save(new PatientMedication(p5.getId(), "Empagliflozin", "SGLT2I", "10 mg QD", "Once daily", true));
                ClinicalAssessment ca5 = new ClinicalAssessment();
                ca5.setPatientId(p5.getId());
                ca5.setDiabetesDurationYears(4.0);
                ca5.setCurrentA1c(7.9);
                ca5.setEgfr(78.0);
                ca5.setSerumCreatinineMgDl(1.1);
                ca5.setSystolicBp(130);
                ca5.setDiastolicBp(80);
                clinicalAssessmentRepository.save(ca5);
                log.info("Patient cohorts and saved CDSS reports seeded successfully.");
            } catch (Exception e) {
                log.error("Error during initial CDSS patient cohort seeding: {}", e.getMessage(), e);
            }
        } else {
            // Backfill doctorId for existing patients if null
            List<Patient> existing = patientRepository.findAll();
            for (Patient p : existing) {
                if (p.getDoctorId() == null || p.getDoctorId().trim().isEmpty()) {
                    p.setDoctorId("DOC-101");
                    patientRepository.save(p);
                }
            }
            // Ensure Patient 5 exists for cross-doctor authorization testing
            if (patientRepository.findByMrn("MRN-100238").isEmpty()) {
                Patient p5 = new Patient();
                p5.setDoctorId("DOC-102");
                p5.setMrn("MRN-100238");
                p5.setFullName("David Kim");
                p5.setAge(58);
                p5.setSex("MALE");
                p5.setHeightCm(172.0);
                p5.setWeightKg(80.0);
                p5.calculateBmi();
                p5.setCostAccessBarrier(false);
                p5.setPatientPreferenceNotes("Assigned to Dr. Michael Chen (DOC-102). Primary care cardiometabolic follow-up.");
                patientRepository.save(p5);
            }
        }
    }
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }
    public List<Patient> getPatientsForDoctor(String doctorId) {
        if (doctorId == null || doctorId.trim().isEmpty()) {
            return List.of();
        }
        return patientRepository.findByDoctorId(doctorId);
    }
    public Optional<Patient> getPatientById(Long id) {
        return patientRepository.findById(id);
    }
    public Optional<Patient> getPatientByMrn(String mrn) {
        return patientRepository.findByMrn(mrn);
    }
    public Patient savePatient(Patient patient) {
        return patientRepository.save(patient);
    }
    public void deletePatient(Long id) {
        patientRepository.deleteById(id);
    }
}
