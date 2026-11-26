package com.cdss.t2d.rules.facts;

import java.util.ArrayList;
import java.util.List;

public class ClinicalConflictFact {
    private String conflictId;
    private List<String> conflictingRuleIds = new ArrayList<>();
    private List<String> conflictingConditions = new ArrayList<>();
    private String competingTherapies;
    private String clinicalRationale;
    private String clinicianReviewPrompt;
    private String recommendedResolutionDirective;

    public ClinicalConflictFact() {}

    public ClinicalConflictFact(String conflictId, List<String> conflictingRuleIds, List<String> conflictingConditions,
                                String competingTherapies, String clinicalRationale,
                                String clinicianReviewPrompt, String recommendedResolutionDirective) {
        this.conflictId = conflictId;
        this.conflictingRuleIds = conflictingRuleIds;
        this.conflictingConditions = conflictingConditions;
        this.competingTherapies = competingTherapies;
        this.clinicalRationale = clinicalRationale;
        this.clinicianReviewPrompt = clinicianReviewPrompt;
        this.recommendedResolutionDirective = recommendedResolutionDirective;
    }

    public String getConflictId() { return conflictId; }
    public void setConflictId(String conflictId) { this.conflictId = conflictId; }

    public List<String> getConflictingRuleIds() { return conflictingRuleIds; }
    public void setConflictingRuleIds(List<String> conflictingRuleIds) { this.conflictingRuleIds = conflictingRuleIds; }

    public List<String> getConflictingConditions() { return conflictingConditions; }
    public void setConflictingConditions(List<String> conflictingConditions) { this.conflictingConditions = conflictingConditions; }

    public String getCompetingTherapies() { return competingTherapies; }
    public void setCompetingTherapies(String competingTherapies) { this.competingTherapies = competingTherapies; }

    public String getClinicalRationale() { return clinicalRationale; }
    public void setClinicalRationale(String clinicalRationale) { this.clinicalRationale = clinicalRationale; }

    public String getClinicianReviewPrompt() { return clinicianReviewPrompt; }
    public void setClinicianReviewPrompt(String clinicianReviewPrompt) { this.clinicianReviewPrompt = clinicianReviewPrompt; }

    public String getRecommendedResolutionDirective() { return recommendedResolutionDirective; }
    public void setRecommendedResolutionDirective(String recommendedResolutionDirective) { this.recommendedResolutionDirective = recommendedResolutionDirective; }
}
