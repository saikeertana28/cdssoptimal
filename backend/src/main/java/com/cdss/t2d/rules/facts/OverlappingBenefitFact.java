package com.cdss.t2d.rules.facts;

import java.util.ArrayList;
import java.util.List;

public class OverlappingBenefitFact {
    private String drugClass;
    private String medicationSummary;
    private List<String> benefitingConditions = new ArrayList<>();
    private String clinicalRationale;
    private String landmarkTrials;

    public OverlappingBenefitFact() {}

    public OverlappingBenefitFact(String drugClass, String medicationSummary, List<String> benefitingConditions,
                                  String clinicalRationale, String landmarkTrials) {
        this.drugClass = drugClass;
        this.medicationSummary = medicationSummary;
        this.benefitingConditions = benefitingConditions;
        this.clinicalRationale = clinicalRationale;
        this.landmarkTrials = landmarkTrials;
    }

    public String getDrugClass() { return drugClass; }
    public void setDrugClass(String drugClass) { this.drugClass = drugClass; }

    public String getMedicationSummary() { return medicationSummary; }
    public void setMedicationSummary(String medicationSummary) { this.medicationSummary = medicationSummary; }

    public List<String> getBenefitingConditions() { return benefitingConditions; }
    public void setBenefitingConditions(List<String> benefitingConditions) { this.benefitingConditions = benefitingConditions; }

    public String getClinicalRationale() { return clinicalRationale; }
    public void setClinicalRationale(String clinicalRationale) { this.clinicalRationale = clinicalRationale; }

    public String getLandmarkTrials() { return landmarkTrials; }
    public void setLandmarkTrials(String landmarkTrials) { this.landmarkTrials = landmarkTrials; }
}
