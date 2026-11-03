package com.cdss.t2d.controller;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.service.RecommendationExplanationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cdss")
@CrossOrigin(origins = "http://localhost:5173/")
public class CDSSRecommendationController {

    private final RecommendationExplanationService recommendationExplanationService;

    public CDSSRecommendationController(RecommendationExplanationService recommendationExplanationService) {
        this.recommendationExplanationService = recommendationExplanationService;
    }

    @PostMapping("/evaluate")
    public ResponseEntity<EvaluationResultDTO> evaluatePatientAssessment(@RequestBody AssessmentSubmissionDTO dto) {
        EvaluationResultDTO result = recommendationExplanationService.processAndEvaluate(dto);
        return ResponseEntity.ok(result);
    }
}
