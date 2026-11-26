package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.entity.TreatmentRecommendation;
import com.cdss.t2d.rules.config.DroolsConfig;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService.ConsolidatedClinicalOutput;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;

/**
 * Treatment Pathway Engine Service
 * Powered by Drools Rule Engine & Recommendation Consolidation Service
 * Implements AACE 2026 Consensus Guidelines (Figures 6 & 7)
 */
@Service
public class TreatmentPathwayEngineService {

    private final DroolsRuleExecutionService droolsRuleExecutionService;
    private final RecommendationConsolidationService recommendationConsolidationService;

    @Autowired
    public TreatmentPathwayEngineService(DroolsRuleExecutionService droolsRuleExecutionService,
                                         RecommendationConsolidationService recommendationConsolidationService) {
        this.droolsRuleExecutionService = droolsRuleExecutionService;
        this.recommendationConsolidationService = recommendationConsolidationService;
    }

    /**
     * Fallback constructor for standalone unit testing without Spring context
     */
    public TreatmentPathwayEngineService() {
        try {
            this.droolsRuleExecutionService = new DroolsRuleExecutionService(DroolsConfig.createKieContainer());
            this.recommendationConsolidationService = new RecommendationConsolidationService();
        } catch (IOException e) {
            throw new RuntimeException("Failed to initialize Drools KIE Container for TreatmentPathwayEngineService", e);
        }
    }

    public TreatmentRecommendation evaluatePathway(AssessmentSubmissionDTO dto, ComorbidityAssessment ca, A1CTargetAssessment targetAssessment, Long assessmentId) {
        TreatmentRecommendation rec = new TreatmentRecommendation();
        rec.setAssessmentId(assessmentId);

        // Execute all clinical rules in Drools KIE Working Memory
        RuleExecutionOutput rawOutput = droolsRuleExecutionService.executeRules(dto);

        // Consolidate multi-rule outputs, deduplicate, and identify overlapping benefits / conflicts
        ConsolidatedClinicalOutput consolidated = recommendationConsolidationService.consolidate(rawOutput);

        rec.setPathwayType(consolidated.getPathwayType());
        rec.setSelectedPathwayName(consolidated.getSelectedPathwayName());
        rec.setPrimaryOptions(String.join("\n• ", consolidated.getPrimaryOptionsList()));
        rec.setAlternativeOptions(String.join("\n• ", consolidated.getAlternativeOptionsList()));
        rec.setConditionalOptions(String.join("\n• ", consolidated.getConditionalOptionsList()));
        rec.setEarlyCombinationRecommended(consolidated.isEarlyCombinationRecommended());
        rec.setReassessmentIntervalWeeks(consolidated.getReassessmentIntervalWeeks());
        rec.setExplanationRationale(consolidated.getConsolidatedRationale());
        rec.setExecutedRuleIds(String.join(", ", consolidated.getExecutedRuleIds()));
        rec.setOverlappingBenefits(String.join("\n• ", consolidated.getOverlappingBenefitsSummaries()));
        rec.setClinicalConflicts(String.join("\n• ", consolidated.getClinicalConflictsSummaries()));

        return rec;
    }

    public ConsolidatedClinicalOutput evaluateAndConsolidate(AssessmentSubmissionDTO dto) {
        RuleExecutionOutput rawOutput = droolsRuleExecutionService.executeRules(dto);
        return recommendationConsolidationService.consolidate(rawOutput);
    }

    public RuleExecutionOutput executeDroolsRulesDirectly(AssessmentSubmissionDTO dto) {
        return droolsRuleExecutionService.executeRules(dto);
    }
}
