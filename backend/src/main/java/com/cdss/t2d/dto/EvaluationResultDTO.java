package com.cdss.t2d.dto;

import java.util.ArrayList;
import java.util.List;

public class EvaluationResultDTO {

    private Long assessmentId;
    private Long recommendationId;
    private Long patientId;
    private String patientName;
    private String mrn;

    // Patient Summary Metrics
    private Double currentA1c;
    private Double targetA1c;
    private Double a1cGap;
    private Double bmi;
    private Double egfr;
    private String currentMedicationsSummary;

    // Comorbidity Hierarchy Analysis
    private String dominantComorbidity; // HF, CKD, ASCVD, STROKE_TIA, MASLD_MASH, NONE
    private List<String> activeComorbiditiesList = new ArrayList<>();

    // Selected Pathway Details
    private String pathwayType; // COMORBIDITY_CENTRIC, GLUCOSE_CENTRIC, SEVERE_HYPERGLYCEMIA
    private String selectedPathwayName;
    private List<String> primaryOptionsList = new ArrayList<>();
    private List<String> alternativeOptionsList = new ArrayList<>();
    private Boolean earlyCombinationRecommended = false;

    // Safety Checks & Alerts
    private List<SafetyAlertDTO> safetyAlerts = new ArrayList<>();

    // Structured Rationale & Explanation Breakdown
    private ExplanationBreakdownDTO explanationBreakdown;

    // Clinician Disclaimer
    private String disclaimer = "Clinical decision support recommendation — clinician review required.";

    public static class SafetyAlertDTO {
        private String severity; // HIGH, MEDIUM, LOW
        private String category; // RENAL_SAFETY, DRUG_INTERACTION, HYPOGLYCEMIA, CONTRAINDICATION
        private String message;
        private String clinicianAction;

        public SafetyAlertDTO() {}

        public SafetyAlertDTO(String severity, String category, String message, String clinicianAction) {
            this.severity = severity;
            this.category = category;
            this.message = message;
            this.clinicianAction = clinicianAction;
        }

        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }

        public String getClinicianAction() { return clinicianAction; }
        public void setClinicianAction(String clinicianAction) { this.clinicianAction = clinicianAction; }
    }

    public static class ExplanationBreakdownDTO {
        private String patientFactor;
        private String individualizedTargetRationale;
        private String a1cGapCalculation;
        private String dominantConditionRationale;
        private String recommendedPathwayRationale;
        private String safetyConsiderationsSummary;
        private String alternativeConsiderationsSummary;

        public ExplanationBreakdownDTO() {}

        public String getPatientFactor() { return patientFactor; }
        public void setPatientFactor(String patientFactor) { this.patientFactor = patientFactor; }

        public String getIndividualizedTargetRationale() { return individualizedTargetRationale; }
        public void setIndividualizedTargetRationale(String individualizedTargetRationale) { this.individualizedTargetRationale = individualizedTargetRationale; }

        public String getA1cGapCalculation() { return a1cGapCalculation; }
        public void setA1cGapCalculation(String a1cGapCalculation) { this.a1cGapCalculation = a1cGapCalculation; }

        public String getDominantConditionRationale() { return dominantConditionRationale; }
        public void setDominantConditionRationale(String dominantConditionRationale) { this.dominantConditionRationale = dominantConditionRationale; }

        public String getRecommendedPathwayRationale() { return recommendedPathwayRationale; }
        public void setRecommendedPathwayRationale(String recommendedPathwayRationale) { this.recommendedPathwayRationale = recommendedPathwayRationale; }

        public String getSafetyConsiderationsSummary() { return safetyConsiderationsSummary; }
        public void setSafetyConsiderationsSummary(String safetyConsiderationsSummary) { this.safetyConsiderationsSummary = safetyConsiderationsSummary; }

        public String getAlternativeConsiderationsSummary() { return alternativeConsiderationsSummary; }
        public void setAlternativeConsiderationsSummary(String alternativeConsiderationsSummary) { this.alternativeConsiderationsSummary = alternativeConsiderationsSummary; }
    }

    public EvaluationResultDTO() {}

    // Getters and Setters
    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getA1cGap() { return a1cGap; }
    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; }

    public String getCurrentMedicationsSummary() { return currentMedicationsSummary; }
    public void setCurrentMedicationsSummary(String currentMedicationsSummary) { this.currentMedicationsSummary = currentMedicationsSummary; }

    public String getDominantComorbidity() { return dominantComorbidity; }
    public void setDominantComorbidity(String dominantComorbidity) { this.dominantComorbidity = dominantComorbidity; }

    public List<String> getActiveComorbiditiesList() { return activeComorbiditiesList; }
    public void setActiveComorbiditiesList(List<String> activeComorbiditiesList) { this.activeComorbiditiesList = activeComorbiditiesList; }

    public String getPathwayType() { return pathwayType; }
    public void setPathwayType(String pathwayType) { this.pathwayType = pathwayType; }

    public String getSelectedPathwayName() { return selectedPathwayName; }
    public void setSelectedPathwayName(String selectedPathwayName) { this.selectedPathwayName = selectedPathwayName; }

    public List<String> getPrimaryOptionsList() { return primaryOptionsList; }
    public void setPrimaryOptionsList(List<String> primaryOptionsList) { this.primaryOptionsList = primaryOptionsList; }

    public List<String> getAlternativeOptionsList() { return alternativeOptionsList; }
    public void setAlternativeOptionsList(List<String> alternativeOptionsList) { this.alternativeOptionsList = alternativeOptionsList; }

    public Boolean getEarlyCombinationRecommended() { return earlyCombinationRecommended; }
    public void setEarlyCombinationRecommended(Boolean earlyCombinationRecommended) { this.earlyCombinationRecommended = earlyCombinationRecommended; }

    public List<SafetyAlertDTO> getSafetyAlerts() { return safetyAlerts; }
    public void setSafetyAlerts(List<SafetyAlertDTO> safetyAlerts) { this.safetyAlerts = safetyAlerts; }

    public ExplanationBreakdownDTO getExplanationBreakdown() { return explanationBreakdown; }
    public void setExplanationBreakdown(ExplanationBreakdownDTO explanationBreakdown) { this.explanationBreakdown = explanationBreakdown; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
