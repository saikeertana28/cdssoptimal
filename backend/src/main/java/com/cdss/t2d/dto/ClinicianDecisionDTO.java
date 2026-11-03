package com.cdss.t2d.dto;

public class ClinicianDecisionDTO {

    private Long recommendationId;
    private String clinicianName;
    private String decisionStatus; // ACCEPTED, MODIFIED, REJECTED
    private String finalPrescribedRegimen;
    private String clinicianNotes;

    public ClinicianDecisionDTO() {}

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public String getClinicianName() { return clinicianName; }
    public void setClinicianName(String clinicianName) { this.clinicianName = clinicianName; }

    public String getDecisionStatus() { return decisionStatus; }
    public void setDecisionStatus(String decisionStatus) { this.decisionStatus = decisionStatus; }

    public String getFinalPrescribedRegimen() { return finalPrescribedRegimen; }
    public void setFinalPrescribedRegimen(String finalPrescribedRegimen) { this.finalPrescribedRegimen = finalPrescribedRegimen; }

    public String getClinicianNotes() { return clinicianNotes; }
    public void setClinicianNotes(String clinicianNotes) { this.clinicianNotes = clinicianNotes; }
}
