package com.cdss.t2d.rules.facts;

import java.util.Objects;

public class SafetyAlertFact {
    private String ruleId;
    private String severity; // HIGH, MEDIUM, LOW
    private String category; // RENAL_SAFETY, DRUG_INTERACTION, CONTRAINDICATION, HYPOGLYCEMIA, HEPATIC_SAFETY, CARDIOVASCULAR_SAFETY
    private String message;
    private String clinicianAction;
    private String evidenceSource;

    public SafetyAlertFact() {}

    public SafetyAlertFact(String ruleId, String severity, String category, String message, String clinicianAction, String evidenceSource) {
        this.ruleId = ruleId;
        this.severity = severity;
        this.category = category;
        this.message = message;
        this.clinicianAction = clinicianAction;
        this.evidenceSource = evidenceSource;
    }

    public String getRuleId() { return ruleId; }
    public void setRuleId(String ruleId) { this.ruleId = ruleId; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getClinicianAction() { return clinicianAction; }
    public void setClinicianAction(String clinicianAction) { this.clinicianAction = clinicianAction; }

    public String getEvidenceSource() { return evidenceSource; }
    public void setEvidenceSource(String evidenceSource) { this.evidenceSource = evidenceSource; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        SafetyAlertFact that = (SafetyAlertFact) o;
        return Objects.equals(ruleId, that.ruleId) && Objects.equals(category, that.category);
    }

    @Override
    public int hashCode() {
        return Objects.hash(ruleId, category);
    }
}
