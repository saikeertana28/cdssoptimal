package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service facade for CDSS recommendation evaluation and explanation.
 * Delegates to the central EvaluationOrchestratorService.
 */
@Service
public class RecommendationExplanationService {

    private final EvaluationOrchestratorService evaluationOrchestratorService;

    public RecommendationExplanationService(EvaluationOrchestratorService evaluationOrchestratorService) {
        this.evaluationOrchestratorService = evaluationOrchestratorService;
    }

    @Transactional
    public EvaluationResultDTO processAndEvaluate(AssessmentSubmissionDTO dto) {
        return evaluationOrchestratorService.orchestrateEvaluation(dto);
    }
}
