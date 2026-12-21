package com.cdss.t2d.rules.consolidation;

import com.cdss.t2d.dto.EvaluationResultDTO.SafetyAlertDTO;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import com.cdss.t2d.rules.facts.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationConsolidationService {

    public static class ConsolidatedClinicalOutput {
        private String pathwayType;
        private String selectedPathwayName;
        private List<String> primaryOptionsList = new ArrayList<>();
        private List<String> alternativeOptionsList = new ArrayList<>();
        private List<String> conditionalOptionsList = new ArrayList<>();
        private List<SafetyAlertDTO> safetyAlerts = new ArrayList<>();
        private List<String> overlappingBenefitsSummaries = new ArrayList<>();
        private List<String> clinicalConflictsSummaries = new ArrayList<>();
        private List<String> missingDataSummaries = new ArrayList<>();
        private String consolidatedRationale;
        private String glucoseCentricAssessment;
        private boolean earlyCombinationRecommended = false;
        private Integer reassessmentIntervalWeeks = 12;
        private List<String> executedRuleIds = new ArrayList<>();
        private Map<String, String> evaluatedConditionStates = new LinkedHashMap<>();

        public String getPathwayType() { return pathwayType; }
        public void setPathwayType(String pathwayType) { this.pathwayType = pathwayType; }

        public String getSelectedPathwayName() { return selectedPathwayName; }
        public void setSelectedPathwayName(String selectedPathwayName) { this.selectedPathwayName = selectedPathwayName; }

        public List<String> getPrimaryOptionsList() { return primaryOptionsList; }
        public List<String> getAlternativeOptionsList() { return alternativeOptionsList; }
        public List<String> getConditionalOptionsList() { return conditionalOptionsList; }
        public List<SafetyAlertDTO> getSafetyAlerts() { return safetyAlerts; }
        public List<String> getOverlappingBenefitsSummaries() { return overlappingBenefitsSummaries; }
        public List<String> getClinicalConflictsSummaries() { return clinicalConflictsSummaries; }
        public List<String> getMissingDataSummaries() { return missingDataSummaries; }

        public String getConsolidatedRationale() { return consolidatedRationale; }
        public void setConsolidatedRationale(String consolidatedRationale) { this.consolidatedRationale = consolidatedRationale; }

        public String getGlucoseCentricAssessment() { return glucoseCentricAssessment; }
        public void setGlucoseCentricAssessment(String glucoseCentricAssessment) { this.glucoseCentricAssessment = glucoseCentricAssessment; }

        public boolean isEarlyCombinationRecommended() { return earlyCombinationRecommended; }
        public void setEarlyCombinationRecommended(boolean earlyCombinationRecommended) { this.earlyCombinationRecommended = earlyCombinationRecommended; }

        public Integer getReassessmentIntervalWeeks() { return reassessmentIntervalWeeks; }
        public void setReassessmentIntervalWeeks(Integer reassessmentIntervalWeeks) { this.reassessmentIntervalWeeks = reassessmentIntervalWeeks; }

        public List<String> getExecutedRuleIds() { return executedRuleIds; }
        public Map<String, String> getEvaluatedConditionStates() { return evaluatedConditionStates; }
    }

    public ConsolidatedClinicalOutput consolidate(RuleExecutionOutput rawOutput) {
        ConsolidatedClinicalOutput out = new ConsolidatedClinicalOutput();
        out.getExecutedRuleIds().addAll(rawOutput.getFiredRuleIds());

        // 1. Record Evaluated Comorbidity States
        List<String> presentConditions = new ArrayList<>();
        for (Map.Entry<ComorbidityType, ComorbidityFact> entry : rawOutput.getEvaluatedComorbidities().entrySet()) {
            ComorbidityType type = entry.getKey();
            ComorbidityFact fact = entry.getValue();
            out.getEvaluatedConditionStates().put(type.getDisplayName(), fact.getState().name());
            if (fact.isPresent()) {
                presentConditions.add(type.getDisplayName());
            }
        }

        // 2. Collect & Deduplicate Safety Alerts
        Set<String> alertKeys = new HashSet<>();
        for (SafetyAlertFact saf : rawOutput.getSafetyAlerts()) {
            String key = saf.getCategory() + ":" + saf.getMessage();
            if (alertKeys.add(key)) {
                out.getSafetyAlerts().add(new SafetyAlertDTO(
                        saf.getSeverity(),
                        saf.getCategory(),
                        saf.getMessage(),
                        saf.getClinicianAction()
                ));
            }
        }

        // 3. Process Overlapping Benefits (keep short & scannable)
        for (OverlappingBenefitFact ob : rawOutput.getOverlappingBenefits()) {
            String summary = String.format("%s — covers %s (%s)",
                    ob.getDrugClass(),
                    String.join(" + ", ob.getBenefitingConditions()),
                    ob.getClinicalRationale());
            out.getOverlappingBenefitsSummaries().add(summary);
        }

        // 4. Process Clinical Conflicts (short clinician-review line)
        for (ClinicalConflictFact cc : rawOutput.getClinicalConflicts()) {
            String conflictStr = String.format("%s: %s → %s",
                    String.join(" vs ", cc.getConflictingConditions()),
                    cc.getClinicalRationale(),
                    cc.getClinicianReviewPrompt());
            out.getClinicalConflictsSummaries().add(conflictStr);
        }

        // 5. Missing Data Audits
        for (MissingDataFact mdf : rawOutput.getMissingDataFacts()) {
            out.getMissingDataSummaries().add(mdf.getFieldName() + ": " + mdf.getRecommendedAction());
        }

        // 6. Filter Recommendations to ONLY Section 9 Diabetes Pharmacotherapy (Figures 6 & 7)
        // Dyslipidemia (Statins), Hypertension (ACEi/ARBs), Vaccines, and Obesity-only recommendations
        // are separated strictly into Sections 5, 6, 11, and 12 per AACE guideline specification.
        List<ClinicalRecommendationFact> diabetesRecs = rawOutput.getRecommendations().stream()
                .filter(r -> "PHARMACOTHERAPY".equalsIgnoreCase(r.getClinicalDomain()))
                .collect(Collectors.toList());

        // Group by Drug Class
        Map<String, List<ClinicalRecommendationFact>> grouped = diabetesRecs.stream()
                .collect(Collectors.groupingBy(ClinicalRecommendationFact::getDrugClass, LinkedHashMap::new, Collectors.toList()));

        // Check if any critical safety alerts block specific classes (e.g. TZD contraindicated in HF)
        boolean hasHfContraindicationTzd = rawOutput.getSafetyAlerts().stream()
                .anyMatch(a -> a.getRuleId().contains("HF") && (a.getMessage().contains("Thiazolidinedione") || a.getMessage().contains("TZD")));

        List<String> rationaleSteps = new ArrayList<>();

        for (Map.Entry<String, List<ClinicalRecommendationFact>> entry : grouped.entrySet()) {
            String drugClass = entry.getKey();
            List<ClinicalRecommendationFact> facts = entry.getValue();

            // Check if blocked by confirmed contraindication
            if ("TZD".equalsIgnoreCase(drugClass) && hasHfContraindicationTzd) {
                out.getAlternativeOptionsList().add("Withheld: Pioglitazone (avoid in HF)");
                rationaleSteps.add("Pioglitazone excluded due to Heart Failure.");
                continue;
            }

            // Check primary vs alternative
            boolean isPrimary = facts.stream().anyMatch(f -> f.getRecommendationType() == ClinicalRecommendationFact.RecommendationType.PRIMARY
                    || f.getRecommendationType() == ClinicalRecommendationFact.RecommendationType.CO_THERAPY);

            // Synthesize medication title from first or most detailed
            facts.sort(Comparator.comparingInt(ClinicalRecommendationFact::getPriorityOrder));
            ClinicalRecommendationFact leadFact = facts.get(0);
            String title = leadFact.getMedicationOrDirective();

            // If multiple rules supported this drug class, append concise condition tag
            if (facts.size() > 1) {
                Set<String> conditions = facts.stream().map(ClinicalRecommendationFact::getConditionName).collect(Collectors.toCollection(LinkedHashSet::new));
                title = title + " (" + String.join(" + ", conditions) + ")";
            }

            if (isPrimary) {
                if (!out.getPrimaryOptionsList().contains(title)) {
                    out.getPrimaryOptionsList().add(title);
                }
            } else {
                if (!out.getAlternativeOptionsList().contains(title)) {
                    out.getAlternativeOptionsList().add(title);
                }
            }

            for (ClinicalRecommendationFact f : facts) {
                rationaleSteps.add(String.format("%s — %s (%s)",
                        f.getConditionName(), f.getRationale(), f.getEvidenceSource()));
            }
        }

        // 7. Ensure Guideline-Supported Alternative & Intensification Options are Present
        boolean hasComorbidities = !presentConditions.isEmpty();
        if (out.getAlternativeOptionsList().isEmpty()) {
            if (presentConditions.contains("Heart Failure")) {
                out.getAlternativeOptionsList().add("Semaglutide 0.5–2.0 mg weekly (if obesity / A1C high)");
                out.getAlternativeOptionsList().add("Metformin up to 2000 mg/d (max 1000 mg if eGFR 30–44)");
            } else if (presentConditions.contains("Chronic Kidney Disease")) {
                out.getAlternativeOptionsList().add("Semaglutide weekly (renal & CV protection — FLOW)");
                out.getAlternativeOptionsList().add("Linagliptin 5 mg QD or basal insulin if eGFR <30");
            } else if (presentConditions.contains("Established ASCVD / High Risk")) {
                out.getAlternativeOptionsList().add("SGLT2i (Empagliflozin 10–25 mg or Canagliflozin 100–300 mg QD)");
            } else {
                out.getAlternativeOptionsList().add("DPP-4i (Sitagliptin 100 mg or Linagliptin 5 mg QD)");
                out.getAlternativeOptionsList().add("Pioglitazone 15–30 mg QD (avoid in HF)");
            }
        }

        // 8. Populate Conditional Treatments & Prerequisites (concise)
        if (rawOutput.getKidneyFact() != null && rawOutput.getKidneyFact().isFinerenoneEligible()) {
            out.getConditionalOptionsList().add("Finerenone 10–20 mg QD if UACR ≥30, eGFR ≥25, and K+ ≤4.8");
        }
        if (rawOutput.getKidneyFact() != null && rawOutput.getKidneyFact().getEgfr() != null && rawOutput.getKidneyFact().getEgfr() < 45.0 && rawOutput.getKidneyFact().getEgfr() >= 30.0) {
            out.getConditionalOptionsList().add("eGFR 30–44: Cap Metformin at 1000 mg/day; recheck q3 mo");
        }
        if (rawOutput.getKidneyFact() != null && rawOutput.getKidneyFact().getEgfr() != null && rawOutput.getKidneyFact().getEgfr() < 30.0) {
            out.getConditionalOptionsList().add("eGFR <30: Stop Metformin immediately");
        }
        if (rawOutput.getGlycemicFact() != null && Boolean.TRUE.equals(rawOutput.getGlycemicFact().getCatabolicSymptoms())) {
            out.getConditionalOptionsList().add("Catabolic state: Hold SGLT2i until resolved (eDKA risk)");
        }

        // 9. Glucose-Centric Assessment Summary (1 crisp line)
        Double curA1c = rawOutput.getGlycemicFact() != null ? rawOutput.getGlycemicFact().getCurrentA1c() : null;
        Double gap = rawOutput.getGlycemicFact() != null ? rawOutput.getGlycemicFact().getA1cGap() : null;
        if (curA1c != null) {
            if (rawOutput.getGlycemicFact().isSevereHyperglycemia()) {
                out.setGlucoseCentricAssessment(String.format("A1C %.1f%% (Severe) — start basal insulin (Fig. 8).", curA1c));
            } else if (gap != null && gap > 0) {
                out.setGlucoseCentricAssessment(String.format("A1C %.1f%% (+%.1f%% over goal) — intensify therapy.", curA1c, gap));
            } else {
                out.setGlucoseCentricAssessment(String.format("A1C %.1f%% (at goal) — maintain organ-protective plan.", curA1c));
            }
        }

        // 10. Determine Pathway Type and Selected Name
        boolean isSevereHyperglycemia = rawOutput.getGlycemicFact() != null && rawOutput.getGlycemicFact().isSevereHyperglycemia();

        if (isSevereHyperglycemia) {
            out.setPathwayType("SEVERE_HYPERGLYCEMIA");
            out.setSelectedPathwayName("Severe Hyperglycemia Pathway (Immediate Basal Insulin Initiation)");
            out.setEarlyCombinationRecommended(true);
        } else if (hasComorbidities) {
            out.setPathwayType("COMORBIDITY_CENTRIC");
            if (presentConditions.size() > 1) {
                out.setSelectedPathwayName("Multi-Comorbidity Cardiorenal Pathway (" + String.join(" + ", presentConditions) + ")");
            } else {
                out.setSelectedPathwayName(presentConditions.get(0) + " Centric Pathway (AACE 2026 Fig. 6)");
            }
        } else {
            out.setPathwayType("GLUCOSE_CENTRIC");
            if (rawOutput.getGlycemicFact() != null && rawOutput.getGlycemicFact().hasSevereHypoglycemiaRisk()) {
                out.setSelectedPathwayName("Glucose-Centric: High Risk of Hypoglycemia Scenario");
            } else if (rawOutput.getLifestyleFact() != null && rawOutput.getLifestyleFact().isOverweightOrObese()) {
                out.setSelectedPathwayName("Glucose-Centric: Overweight / Obesity (Weight Loss Priority) Scenario");
            } else if (rawOutput.getPatientFact() != null && Boolean.TRUE.equals(rawOutput.getPatientFact().getCostAccessBarrier())) {
                out.setSelectedPathwayName("Glucose-Centric: Cost / Access Barrier Scenario");
            } else {
                out.setSelectedPathwayName("Glucose-Centric: Standard Glycemic Control Pathway");
            }
        }

        // Check early combination flag from facts
        boolean hasEarlyCombo = rawOutput.getRecommendations().stream()
                .anyMatch(r -> (r.getRuleId() != null && r.getRuleId().contains("EARLY_COMBINATION")) || r.getRecommendationType() == ClinicalRecommendationFact.RecommendationType.CO_THERAPY);
        if (hasEarlyCombo) {
            out.setEarlyCombinationRecommended(true);
        }

        // 11. Compile Comprehensive Rationale String
        out.setConsolidatedRationale(String.join("\n\n", rationaleSteps));

        return out;
    }
}
