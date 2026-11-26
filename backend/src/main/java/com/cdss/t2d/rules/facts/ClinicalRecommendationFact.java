package com.cdss.t2d.rules.facts;

import java.util.Objects;

public class ClinicalRecommendationFact {

    public enum RecommendationType {
        PRIMARY,
        ALTERNATIVE,
        CO_THERAPY,
        CAUTION,
        DE_ESCALATION,
        CONTRAINDICATION
    }

    public enum RecommendationRole {
        PREFERRED,
        ALTERNATIVE,
        ADD_ON,
        CONDITIONAL
    }

    private String ruleId;
    private String moduleName; // e.g. "Module 6: Comorbidities-Centric", "Module 7: Glucose-Centric"
    private String conditionName; // e.g. "Heart Failure", "Chronic Kidney Disease", "Established ASCVD"
    private RecommendationType recommendationType = RecommendationType.PRIMARY;
    private RecommendationRole recommendationRole = RecommendationRole.PREFERRED;
    private String clinicalDomain = "PHARMACOTHERAPY"; // PHARMACOTHERAPY, DYSLIPIDEMIA, HYPERTENSION, INSULIN, OBESITY, VACCINES, PREDIABETES, DIAGNOSIS
    private String drugClass; // e.g. "SGLT2I", "GLP1_RA", "FINERENONE", "METFORMIN"
    private String medicationOrDirective;
    private int priorityOrder = 100; // For ordering per AACE Figure 6
    private String rationale;
    private String evidenceSource; // e.g. "2026 AACE Consensus Statement Algorithm Figure 6; DAPA-HF, EMPEROR"
    private String sourceAlgorithmFigure = "Figure 6 / Figure 7";
    private String applicablePatientFactors;
    private String prerequisites;
    private String contraindications;
    private boolean eligible = true;

    public ClinicalRecommendationFact() {}

    public ClinicalRecommendationFact(String ruleId, String moduleName, String conditionName,
                                      RecommendationType recommendationType, String drugClass,
                                      String medicationOrDirective, int priorityOrder,
                                      String rationale, String evidenceSource,
                                      String applicablePatientFactors) {
        this.ruleId = ruleId;
        this.moduleName = moduleName;
        this.conditionName = conditionName;
        this.recommendationType = recommendationType;
        this.drugClass = drugClass != null ? drugClass.trim().toUpperCase() : "";
        this.medicationOrDirective = medicationOrDirective;
        this.priorityOrder = priorityOrder;
        this.rationale = rationale;
        this.evidenceSource = evidenceSource;
        this.applicablePatientFactors = applicablePatientFactors;
        inferDomainAndRole(moduleName, drugClass, recommendationType);
    }

    public ClinicalRecommendationFact(String ruleId, String moduleName, String conditionName,
                                      RecommendationType recommendationType, String clinicalDomain,
                                      RecommendationRole recommendationRole, String drugClass,
                                      String medicationOrDirective, int priorityOrder,
                                      String rationale, String evidenceSource,
                                      String applicablePatientFactors, String prerequisites,
                                      String contraindications) {
        this.ruleId = ruleId;
        this.moduleName = moduleName;
        this.conditionName = conditionName;
        this.recommendationType = recommendationType;
        this.clinicalDomain = clinicalDomain != null ? clinicalDomain.trim().toUpperCase() : "PHARMACOTHERAPY";
        this.recommendationRole = recommendationRole != null ? recommendationRole : RecommendationRole.PREFERRED;
        this.drugClass = drugClass != null ? drugClass.trim().toUpperCase() : "";
        this.medicationOrDirective = medicationOrDirective;
        this.priorityOrder = priorityOrder;
        this.rationale = rationale;
        this.evidenceSource = evidenceSource;
        this.applicablePatientFactors = applicablePatientFactors;
        this.prerequisites = prerequisites;
        this.contraindications = contraindications;
        this.eligible = true;
    }

    private void inferDomainAndRole(String module, String drug, RecommendationType type) {
        String modUpper = module != null ? module.toUpperCase() : "";
        String drugUpper = drug != null ? drug.toUpperCase() : "";

        if (modUpper.contains("DYSLIPIDEMIA") || modUpper.contains("LIPID") || drugUpper.startsWith("STATIN") || drugUpper.equals("EZETIMIBE") || drugUpper.equals("ICOSAPENT_ETHYL")) {
            this.clinicalDomain = "DYSLIPIDEMIA";
            this.sourceAlgorithmFigure = "Figure 4 & Table 2";
        } else if (modUpper.contains("HYPERTENSION") || drugUpper.contains("HTN") || drugUpper.equals("ACEI_OR_ARB")) {
            this.clinicalDomain = "HYPERTENSION";
            this.sourceAlgorithmFigure = "Figure 5";
        } else if (modUpper.contains("VACCINE")) {
            this.clinicalDomain = "VACCINES";
            this.sourceAlgorithmFigure = "Figure 11";
        } else if (modUpper.contains("OBESITY") && !modUpper.contains("GLUCOSE")) {
            this.clinicalDomain = "OBESITY";
            this.sourceAlgorithmFigure = "Figure 10";
        } else if (modUpper.contains("INSULIN TITRATION")) {
            this.clinicalDomain = "INSULIN";
            this.sourceAlgorithmFigure = "Figure 8";
        } else if (modUpper.contains("CLASSIFICATION") || drugUpper.contains("LADA") || drugUpper.contains("DIAGNOSIS")) {
            this.clinicalDomain = "DIAGNOSIS";
            this.sourceAlgorithmFigure = "Figure 3";
        } else if (modUpper.contains("PREDIABETES")) {
            this.clinicalDomain = "PREDIABETES";
            this.sourceAlgorithmFigure = "Figure 2";
        } else {
            this.clinicalDomain = "PHARMACOTHERAPY";
            this.sourceAlgorithmFigure = modUpper.contains("COMORBIDIT") ? "Figure 6" : "Figure 7";
        }

        if (type == RecommendationType.ALTERNATIVE) {
            this.recommendationRole = RecommendationRole.ALTERNATIVE;
        } else if (type == RecommendationType.CO_THERAPY) {
            this.recommendationRole = RecommendationRole.ADD_ON;
        } else if (type == RecommendationType.CAUTION) {
            this.recommendationRole = RecommendationRole.CONDITIONAL;
        } else {
            this.recommendationRole = RecommendationRole.PREFERRED;
        }
    }

    public String getRuleId() { return ruleId; }
    public void setRuleId(String ruleId) { this.ruleId = ruleId; }

    public String getModuleName() { return moduleName; }
    public void setModuleName(String moduleName) { this.moduleName = moduleName; }

    public String getConditionName() { return conditionName; }
    public void setConditionName(String conditionName) { this.conditionName = conditionName; }

    public RecommendationType getRecommendationType() { return recommendationType; }
    public void setRecommendationType(RecommendationType recommendationType) { this.recommendationType = recommendationType; }

    public String getDrugClass() { return drugClass; }
    public void setDrugClass(String drugClass) { this.drugClass = drugClass != null ? drugClass.trim().toUpperCase() : ""; }

    public String getMedicationOrDirective() { return medicationOrDirective; }
    public void setMedicationOrDirective(String medicationOrDirective) { this.medicationOrDirective = medicationOrDirective; }

    public int getPriorityOrder() { return priorityOrder; }
    public void setPriorityOrder(int priorityOrder) { this.priorityOrder = priorityOrder; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }

    public String getEvidenceSource() { return evidenceSource; }
    public void setEvidenceSource(String evidenceSource) { this.evidenceSource = evidenceSource; }

    public String getApplicablePatientFactors() { return applicablePatientFactors; }
    public void setApplicablePatientFactors(String applicablePatientFactors) { this.applicablePatientFactors = applicablePatientFactors; }

    public String getClinicalDomain() { return clinicalDomain; }
    public void setClinicalDomain(String clinicalDomain) { this.clinicalDomain = clinicalDomain; }

    public RecommendationRole getRecommendationRole() { return recommendationRole; }
    public void setRecommendationRole(RecommendationRole recommendationRole) { this.recommendationRole = recommendationRole; }

    public String getSourceAlgorithmFigure() { return sourceAlgorithmFigure; }
    public void setSourceAlgorithmFigure(String sourceAlgorithmFigure) { this.sourceAlgorithmFigure = sourceAlgorithmFigure; }

    public String getPrerequisites() { return prerequisites; }
    public void setPrerequisites(String prerequisites) { this.prerequisites = prerequisites; }

    public String getContraindications() { return contraindications; }
    public void setContraindications(String contraindications) { this.contraindications = contraindications; }

    public boolean isEligible() { return eligible; }
    public void setEligible(boolean eligible) { this.eligible = eligible; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ClinicalRecommendationFact that = (ClinicalRecommendationFact) o;
        return Objects.equals(ruleId, that.ruleId) &&
               Objects.equals(drugClass, that.drugClass) &&
               recommendationType == that.recommendationType;
    }

    @Override
    public int hashCode() {
        return Objects.hash(ruleId, drugClass, recommendationType);
    }
}
