package com.cdss.t2d.dto;

import java.util.ArrayList;
import java.util.List;

public class MedicationAdjustmentDTOs {

    public static class ActiveMedicationInputDTO {
        private String medicationName;
        private String drugClass;
        private String dosage;
        private String frequency;

        public ActiveMedicationInputDTO() {}

        public ActiveMedicationInputDTO(String medicationName, String drugClass, String dosage, String frequency) {
            this.medicationName = medicationName;
            this.drugClass = drugClass;
            this.dosage = dosage;
            this.frequency = frequency;
        }

        public String getMedicationName() { return medicationName; }
        public void setMedicationName(String medicationName) { this.medicationName = medicationName; }

        public String getDrugClass() { return drugClass; }
        public void setDrugClass(String drugClass) { this.drugClass = drugClass; }

        public String getDosage() { return dosage; }
        public void setDosage(String dosage) { this.dosage = dosage; }

        public String getFrequency() { return frequency; }
        public void setFrequency(String frequency) { this.frequency = frequency; }
    }

    public static class MedicationAdjustmentEvaluationRequest {
        private Long patientId;
        private Double updatedA1c;
        private Double targetA1c;
        private Double currentEgfr;
        private Double currentWeightKg;
        private Double currentUacrMgG;
        private String adherenceStatus = "HIGH";
        private String tolerabilityNotes;
        private Integer hypoglycemiaEvents = 0;
        private List<String> activeComorbidities = new ArrayList<>();
        private List<ActiveMedicationInputDTO> currentMedications = new ArrayList<>();

        public MedicationAdjustmentEvaluationRequest() {}

        // Getters and Setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }

        public Double getUpdatedA1c() { return updatedA1c; }
        public void setUpdatedA1c(Double updatedA1c) { this.updatedA1c = updatedA1c; }

        public Double getTargetA1c() { return targetA1c; }
        public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

        public Double getCurrentEgfr() { return currentEgfr; }
        public void setCurrentEgfr(Double currentEgfr) { this.currentEgfr = currentEgfr; }

        public Double getCurrentWeightKg() { return currentWeightKg; }
        public void setCurrentWeightKg(Double currentWeightKg) { this.currentWeightKg = currentWeightKg; }

        public Double getCurrentUacrMgG() { return currentUacrMgG; }
        public void setCurrentUacrMgG(Double currentUacrMgG) { this.currentUacrMgG = currentUacrMgG; }

        public String getAdherenceStatus() { return adherenceStatus; }
        public void setAdherenceStatus(String adherenceStatus) { this.adherenceStatus = adherenceStatus; }

        public String getTolerabilityNotes() { return tolerabilityNotes; }
        public void setTolerabilityNotes(String tolerabilityNotes) { this.tolerabilityNotes = tolerabilityNotes; }

        public Integer getHypoglycemiaEvents() { return hypoglycemiaEvents; }
        public void setHypoglycemiaEvents(Integer hypoglycemiaEvents) { this.hypoglycemiaEvents = hypoglycemiaEvents; }

        public List<String> getActiveComorbidities() { return activeComorbidities; }
        public void setActiveComorbidities(List<String> activeComorbidities) { this.activeComorbidities = activeComorbidities; }

        public List<ActiveMedicationInputDTO> getCurrentMedications() { return currentMedications; }
        public void setCurrentMedications(List<ActiveMedicationInputDTO> currentMedications) { this.currentMedications = currentMedications; }
    }

    public static class MedicationAdjustmentOptionDTO {
        private String category; // DOSE_OPTIMIZATION, CLASS_ADDITION, MEDICATION_SWITCH, SAFETY_DISCONTINUATION, SAFETY_REDUCTION, INSULIN_TITRATION
        private String title;
        private String medicationTarget;
        private String currentRegimen;
        private String proposedRegimen;
        private String proposedDose;
        private String proposedFrequency;
        private String clinicalRationale;
        private String authoritativeGuidance;
        private String safetyNotice;
        private String urgency; // ROUTINE, RECOMMENDED, URGENT_SAFETY, CRITICAL

        public MedicationAdjustmentOptionDTO() {}

        public MedicationAdjustmentOptionDTO(String category, String title, String medicationTarget,
                                             String currentRegimen, String proposedRegimen,
                                             String proposedDose, String proposedFrequency,
                                             String clinicalRationale, String authoritativeGuidance,
                                             String safetyNotice, String urgency) {
            this.category = category;
            this.title = title;
            this.medicationTarget = medicationTarget;
            this.currentRegimen = currentRegimen;
            this.proposedRegimen = proposedRegimen;
            this.proposedDose = proposedDose;
            this.proposedFrequency = proposedFrequency;
            this.clinicalRationale = clinicalRationale;
            this.authoritativeGuidance = authoritativeGuidance;
            this.safetyNotice = safetyNotice;
            this.urgency = urgency;
        }

        // Getters and Setters
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getMedicationTarget() { return medicationTarget; }
        public void setMedicationTarget(String medicationTarget) { this.medicationTarget = medicationTarget; }

        public String getCurrentRegimen() { return currentRegimen; }
        public void setCurrentRegimen(String currentRegimen) { this.currentRegimen = currentRegimen; }

        public String getProposedRegimen() { return proposedRegimen; }
        public void setProposedRegimen(String proposedRegimen) { this.proposedRegimen = proposedRegimen; }

        public String getProposedDose() { return proposedDose; }
        public void setProposedDose(String proposedDose) { this.proposedDose = proposedDose; }

        public String getProposedFrequency() { return proposedFrequency; }
        public void setProposedFrequency(String proposedFrequency) { this.proposedFrequency = proposedFrequency; }

        public String getClinicalRationale() { return clinicalRationale; }
        public void setClinicalRationale(String clinicalRationale) { this.clinicalRationale = clinicalRationale; }

        public String getAuthoritativeGuidance() { return authoritativeGuidance; }
        public void setAuthoritativeGuidance(String authoritativeGuidance) { this.authoritativeGuidance = authoritativeGuidance; }

        public String getSafetyNotice() { return safetyNotice; }
        public void setSafetyNotice(String safetyNotice) { this.safetyNotice = safetyNotice; }

        public String getUrgency() { return urgency; }
        public void setUrgency(String urgency) { this.urgency = urgency; }
    }

    public static class MedicationAdjustmentEvaluationResultDTO {
        private Long patientId;
        private String patientName;
        private Double updatedA1c;
        private Double targetA1c;
        private Double a1cGap;
        private String glycemicStatus;
        private Boolean therapeuticInertiaAlert;
        private String clinicalSummary;

        private List<MedicationAdjustmentOptionDTO> doseOptimizationOptions = new ArrayList<>();
        private List<MedicationAdjustmentOptionDTO> classAdditionOptions = new ArrayList<>();
        private List<MedicationAdjustmentOptionDTO> medicationSwitchOptions = new ArrayList<>();
        private List<MedicationAdjustmentOptionDTO> safetyReductionDiscontinuationOptions = new ArrayList<>();
        private List<MedicationAdjustmentOptionDTO> insulinPathwayOptions = new ArrayList<>();

        private String disclaimer = "Clinical decision support recommendation — clinician review required. The system never autonomously prescribes medications or alters doses.";

        public MedicationAdjustmentEvaluationResultDTO() {}

        // Getters and Setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }

        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }

        public Double getUpdatedA1c() { return updatedA1c; }
        public void setUpdatedA1c(Double updatedA1c) { this.updatedA1c = updatedA1c; }

        public Double getTargetA1c() { return targetA1c; }
        public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

        public Double getA1cGap() { return a1cGap; }
        public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

        public String getGlycemicStatus() { return glycemicStatus; }
        public void setGlycemicStatus(String glycemicStatus) { this.glycemicStatus = glycemicStatus; }

        public Boolean getTherapeuticInertiaAlert() { return therapeuticInertiaAlert; }
        public void setTherapeuticInertiaAlert(Boolean therapeuticInertiaAlert) { this.therapeuticInertiaAlert = therapeuticInertiaAlert; }

        public String getClinicalSummary() { return clinicalSummary; }
        public void setClinicalSummary(String clinicalSummary) { this.clinicalSummary = clinicalSummary; }

        public List<MedicationAdjustmentOptionDTO> getDoseOptimizationOptions() { return doseOptimizationOptions; }
        public void setDoseOptimizationOptions(List<MedicationAdjustmentOptionDTO> doseOptimizationOptions) { this.doseOptimizationOptions = doseOptimizationOptions; }

        public List<MedicationAdjustmentOptionDTO> getClassAdditionOptions() { return classAdditionOptions; }
        public void setClassAdditionOptions(List<MedicationAdjustmentOptionDTO> classAdditionOptions) { this.classAdditionOptions = classAdditionOptions; }

        public List<MedicationAdjustmentOptionDTO> getMedicationSwitchOptions() { return medicationSwitchOptions; }
        public void setMedicationSwitchOptions(List<MedicationAdjustmentOptionDTO> medicationSwitchOptions) { this.medicationSwitchOptions = medicationSwitchOptions; }

        public List<MedicationAdjustmentOptionDTO> getSafetyReductionDiscontinuationOptions() { return safetyReductionDiscontinuationOptions; }
        public void setSafetyReductionDiscontinuationOptions(List<MedicationAdjustmentOptionDTO> safetyReductionDiscontinuationOptions) { this.safetyReductionDiscontinuationOptions = safetyReductionDiscontinuationOptions; }

        public List<MedicationAdjustmentOptionDTO> getInsulinPathwayOptions() { return insulinPathwayOptions; }
        public void setInsulinPathwayOptions(List<MedicationAdjustmentOptionDTO> insulinPathwayOptions) { this.insulinPathwayOptions = insulinPathwayOptions; }

        public String getDisclaimer() { return disclaimer; }
        public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
    }

    public static class ApplyAdjustmentRequestDTO {
        private Long patientId;
        private Long followupId;
        private String changeType;
        private String previousMedicationName;
        private String previousDose;
        private String previousFrequency;
        private String newMedicationName;
        private String newDose;
        private String newFrequency;
        private String reasonForChange;
        private String clinicalMetricsSnapshot;
        private String approvingClinicianName;
        private String approvingClinicianId;
        private String nextReassessmentDate;
        private String clinicianNotes;

        public ApplyAdjustmentRequestDTO() {}

        // Getters and Setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }

        public Long getFollowupId() { return followupId; }
        public void setFollowupId(Long followupId) { this.followupId = followupId; }

        public String getChangeType() { return changeType; }
        public void setChangeType(String changeType) { this.changeType = changeType; }

        public String getPreviousMedicationName() { return previousMedicationName; }
        public void setPreviousMedicationName(String previousMedicationName) { this.previousMedicationName = previousMedicationName; }

        public String getPreviousDose() { return previousDose; }
        public void setPreviousDose(String previousDose) { this.previousDose = previousDose; }

        public String getPreviousFrequency() { return previousFrequency; }
        public void setPreviousFrequency(String previousFrequency) { this.previousFrequency = previousFrequency; }

        public String getNewMedicationName() { return newMedicationName; }
        public void setNewMedicationName(String newMedicationName) { this.newMedicationName = newMedicationName; }

        public String getNewDose() { return newDose; }
        public void setNewDose(String newDose) { this.newDose = newDose; }

        public String getNewFrequency() { return newFrequency; }
        public void setNewFrequency(String newFrequency) { this.newFrequency = newFrequency; }

        public String getReasonForChange() { return reasonForChange; }
        public void setReasonForChange(String reasonForChange) { this.reasonForChange = reasonForChange; }

        public String getClinicalMetricsSnapshot() { return clinicalMetricsSnapshot; }
        public void setClinicalMetricsSnapshot(String clinicalMetricsSnapshot) { this.clinicalMetricsSnapshot = clinicalMetricsSnapshot; }

        public String getApprovingClinicianName() { return approvingClinicianName; }
        public void setApprovingClinicianName(String approvingClinicianName) { this.approvingClinicianName = approvingClinicianName; }

        public String getApprovingClinicianId() { return approvingClinicianId; }
        public void setApprovingClinicianId(String approvingClinicianId) { this.approvingClinicianId = approvingClinicianId; }

        public String getNextReassessmentDate() { return nextReassessmentDate; }
        public void setNextReassessmentDate(String nextReassessmentDate) { this.nextReassessmentDate = nextReassessmentDate; }

        public String getClinicianNotes() { return clinicianNotes; }
        public void setClinicianNotes(String clinicianNotes) { this.clinicianNotes = clinicianNotes; }
    }
}
