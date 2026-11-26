package com.cdss.t2d.rules.facts;

public class MissingDataFact {
    private String fieldName;
    private String clinicalImpact;
    private String recommendedAction;

    public MissingDataFact() {}

    public MissingDataFact(String fieldName, String clinicalImpact, String recommendedAction) {
        this.fieldName = fieldName;
        this.clinicalImpact = clinicalImpact;
        this.recommendedAction = recommendedAction;
    }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getClinicalImpact() { return clinicalImpact; }
    public void setClinicalImpact(String clinicalImpact) { this.clinicalImpact = clinicalImpact; }

    public String getRecommendedAction() { return recommendedAction; }
    public void setRecommendedAction(String recommendedAction) { this.recommendedAction = recommendedAction; }
}
