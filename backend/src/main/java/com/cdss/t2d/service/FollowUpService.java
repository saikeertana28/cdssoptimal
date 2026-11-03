package com.cdss.t2d.service;

import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.entity.ClinicalAssessment;
import com.cdss.t2d.entity.FollowUpAssessment;
import com.cdss.t2d.entity.PatientMedication;
import com.cdss.t2d.repository.A1CTargetAssessmentRepository;
import com.cdss.t2d.repository.ClinicalAssessmentRepository;
import com.cdss.t2d.repository.FollowUpAssessmentRepository;
import com.cdss.t2d.repository.PatientMedicationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FollowUpService {

    private final FollowUpAssessmentRepository followUpAssessmentRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final A1CTargetAssessmentRepository a1cTargetAssessmentRepository;
    private final PatientMedicationRepository patientMedicationRepository;

    public FollowUpService(FollowUpAssessmentRepository followUpAssessmentRepository,
                           ClinicalAssessmentRepository clinicalAssessmentRepository,
                           A1CTargetAssessmentRepository a1cTargetAssessmentRepository,
                           PatientMedicationRepository patientMedicationRepository) {
        this.followUpAssessmentRepository = followUpAssessmentRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.a1cTargetAssessmentRepository = a1cTargetAssessmentRepository;
        this.patientMedicationRepository = patientMedicationRepository;
    }

    public FollowUpAssessment recordFollowUp(FollowUpAssessment followup) {
        // Find baseline individualized target if available
        Optional<ClinicalAssessment> latestAssessment = clinicalAssessmentRepository.findFirstByPatientIdOrderByAssessmentDateDesc(followup.getPatientId());
        double targetA1c = 6.5;

        if (latestAssessment.isPresent()) {
            Optional<A1CTargetAssessment> targetOpt = a1cTargetAssessmentRepository.findByAssessmentId(latestAssessment.get().getId());
            if (targetOpt.isPresent()) {
                targetA1c = targetOpt.get().getTargetA1c();
            }
        }

        followup.setTargetA1c(targetA1c);
        double a1cGap = Math.round((followup.getNewA1c() - targetA1c) * 10.0) / 10.0;
        followup.setA1cGap(a1cGap);

        // Detect Therapeutic Inertia: If A1C remains above target (> targetA1c) and adherence is HIGH/MODERATE
        if (a1cGap > 0.0) {
            followup.setTherapeuticInertiaWarning(true);
        } else {
            followup.setTherapeuticInertiaWarning(false);
        }

        // Snapshot current active medications if not populated
        if (followup.getCurrentMedicationsSnapshot() == null || followup.getCurrentMedicationsSnapshot().isEmpty()) {
            List<PatientMedication> activeMeds = patientMedicationRepository.findByPatientIdAndIsActiveTrue(followup.getPatientId());
            if (!activeMeds.isEmpty()) {
                String snapshot = activeMeds.stream()
                        .map(m -> m.getMedicationName() + " (" + (m.getDosage() != null ? m.getDosage() : "") + " " + (m.getFrequency() != null ? m.getFrequency() : "") + ")")
                        .collect(Collectors.joining(", "));
                followup.setCurrentMedicationsSnapshot(snapshot);
            }
        }

        return followUpAssessmentRepository.save(followup);
    }

    public List<FollowUpAssessment> getFollowUpsByPatient(Long patientId) {
        return followUpAssessmentRepository.findByPatientIdOrderByFollowupDateDesc(patientId);
    }
}
