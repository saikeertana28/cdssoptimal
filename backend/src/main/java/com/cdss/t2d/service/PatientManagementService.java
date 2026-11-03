package com.cdss.t2d.service;

import com.cdss.t2d.entity.*;
import com.cdss.t2d.repository.*;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PatientManagementService {

    private final PatientRepository patientRepository;
    private final PatientMedicationRepository patientMedicationRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final MedicationChangeRecordRepository medicationChangeRecordRepository;
    private final FollowUpAssessmentRepository followUpAssessmentRepository;

    public PatientManagementService(PatientRepository patientRepository,
                                  PatientMedicationRepository patientMedicationRepository,
                                  ClinicalAssessmentRepository clinicalAssessmentRepository,
                                  MedicationChangeRecordRepository medicationChangeRecordRepository,
                                  FollowUpAssessmentRepository followUpAssessmentRepository) {
        this.patientRepository = patientRepository;
        this.patientMedicationRepository = patientMedicationRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.medicationChangeRecordRepository = medicationChangeRecordRepository;
        this.followUpAssessmentRepository = followUpAssessmentRepository;
    }

    @PostConstruct
    public void seedInitialPatients() {
        if (patientRepository.count() == 0) {
            // Patient 1: Robert Miller - CKD, Submaximal Metformin + DPP-4i
            Patient p1 = new Patient();
            p1.setMrn("MRN-100234");
            p1.setFullName("Robert Miller");
            p1.setAge(62);
            p1.setSex("MALE");
            p1.setHeightCm(175.0);
            p1.setWeightKg(88.0);
            p1.calculateBmi();
            p1.setCostAccessBarrier(false);
            p1.setPatientPreferenceNotes("Prefers oral medications if possible; reports mild morning fatigue.");
            p1 = patientRepository.save(p1);

            patientMedicationRepository.save(new PatientMedication(p1.getId(), "Metformin", "METFORMIN", "1000 mg/day (500 mg BID)", "Twice daily with meals", true));
            patientMedicationRepository.save(new PatientMedication(p1.getId(), "Sitagliptin", "DPP4I", "100 mg QD", "Once daily", true));

            ClinicalAssessment ca1 = new ClinicalAssessment();
            ca1.setPatientId(p1.getId());
            ca1.setDiabetesDurationYears(6.0);
            ca1.setCurrentA1c(8.6);
            ca1.setPreviousA1c(8.9);
            ca1.setBloodGlucoseMgDl(192.0);
            ca1.setEgfr(48.0);
            ca1.setUacrMgG(54.0);
            ca1.setSystolicBp(134);
            ca1.setDiastolicBp(82);
            ca1.setHypoglycemiaHistory("NONE");
            ca1.setMedicationAdherence("HIGH");
            clinicalAssessmentRepository.save(ca1);

            FollowUpAssessment fa1 = new FollowUpAssessment();
            fa1.setPatientId(p1.getId());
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
            mr1.setPatientId(p1.getId());
            mr1.setChangeType("CLASS_ADDITION");
            mr1.setPreviousMedicationName("Lifestyle Only");
            mr1.setPreviousDose("N/A");
            mr1.setPreviousFrequency("N/A");
            mr1.setNewMedicationName("Metformin 500mg BID & Sitagliptin 100mg");
            mr1.setNewDose("1000 mg / 100 mg");
            mr1.setNewFrequency("Daily");
            mr1.setReasonForChange("Initial Dual Therapy for A1C > 8.5% at diagnosis");
            mr1.setClinicalMetricsSnapshot("Baseline A1C: 8.9%, eGFR: 52 mL/min, Weight: 90kg");
            mr1.setApprovingClinicianName("Dr. Sarah Jenkins, MD");
            mr1.setApprovingClinicianId("DOC-101 (Lic: MD-883921)");
            mr1.setNextReassessmentDate(LocalDate.now().plusMonths(3));
            mr1.setClinicianNotes("Established baseline dual oral therapy.");
            medicationChangeRecordRepository.save(mr1);

            // Patient 2: Eleanor Vance - Heart Failure + Hypoglycemia on Sulfonylurea
            Patient p2 = new Patient();
            p2.setMrn("MRN-100235");
            p2.setFullName("Eleanor Vance");
            p2.setAge(68);
            p2.setSex("FEMALE");
            p2.setHeightCm(162.0);
            p2.setWeightKg(82.0);
            p2.calculateBmi();
            p2.setCostAccessBarrier(false);
            p2.setPatientPreferenceNotes("History of NYHA Class II Heart Failure, mild shortness of breath on climbing stairs.");
            p2 = patientRepository.save(p2);

            patientMedicationRepository.save(new PatientMedication(p2.getId(), "Glimepiride", "SULFONYLUREA", "4 mg QD", "Once daily morning", true));
            patientMedicationRepository.save(new PatientMedication(p2.getId(), "Metformin", "METFORMIN", "1000 mg BID", "Twice daily", true));

            ClinicalAssessment ca2 = new ClinicalAssessment();
            ca2.setPatientId(p2.getId());
            ca2.setDiabetesDurationYears(11.0);
            ca2.setCurrentA1c(8.2);
            ca2.setEgfr(54.0);
            ca2.setSystolicBp(138);
            ca2.setDiastolicBp(86);
            ca2.setHypoglycemiaHistory("MODERATE");
            clinicalAssessmentRepository.save(ca2);

            // Patient 3: Marcus Brody - Severe Hyperglycemia (A1C 10.4%)
            Patient p3 = new Patient();
            p3.setMrn("MRN-100236");
            p3.setFullName("Marcus Brody");
            p3.setAge(54);
            p3.setSex("MALE");
            p3.setHeightCm(178.0);
            p3.setWeightKg(104.0);
            p3.calculateBmi();
            p3.setCostAccessBarrier(false);
            p3.setPatientPreferenceNotes("Reports polyuria, thirst, and 4kg unintentional weight loss over 2 months.");
            p3 = patientRepository.save(p3);

            ClinicalAssessment ca3 = new ClinicalAssessment();
            ca3.setPatientId(p3.getId());
            ca3.setDiabetesDurationYears(1.5);
            ca3.setCurrentA1c(10.4);
            ca3.setBloodGlucoseMgDl(315.0);
            ca3.setEgfr(86.0);
            ca3.setCatabolicSymptoms(true);
            clinicalAssessmentRepository.save(ca3);

            // Patient 4: Clara Oswald - Severe Renal Decline (eGFR 28 mL/min)
            Patient p4 = new Patient();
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
            ca4.setEgfr(27.5); // < 30 mL/min -> Metformin contraindicated!
            clinicalAssessmentRepository.save(ca4);
        }
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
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
