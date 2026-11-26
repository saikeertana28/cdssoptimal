package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.rules.config.DroolsConfig;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import com.cdss.t2d.rules.facts.GlycemicFact;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class A1CTargetEngineService {

    private final DroolsRuleExecutionService droolsRuleExecutionService;

    @Autowired
    public A1CTargetEngineService(DroolsRuleExecutionService droolsRuleExecutionService) {
        this.droolsRuleExecutionService = droolsRuleExecutionService;
    }

    public A1CTargetEngineService() {
        try {
            this.droolsRuleExecutionService = new DroolsRuleExecutionService(DroolsConfig.createKieContainer());
        } catch (IOException e) {
            throw new RuntimeException("Failed to initialize Drools KIE Container for A1CTargetEngineService", e);
        }
    }

    public A1CTargetAssessment calculateIndividualizedTarget(AssessmentSubmissionDTO dto, Long assessmentId) {
        RuleExecutionOutput output = droolsRuleExecutionService.executeRules(dto);
        GlycemicFact g = output.getGlycemicFact();

        A1CTargetAssessment targetEntity = new A1CTargetAssessment();
        targetEntity.setAssessmentId(assessmentId);
        targetEntity.setTargetA1c(g.getTargetA1c());
        targetEntity.setTargetRangeMin(g.getTargetRangeMin());
        targetEntity.setTargetRangeMax(g.getTargetRangeMax());
        targetEntity.setA1cGap(g.getA1cGap());
        targetEntity.setGlycemicStatus(g.getGlycemicStatus());
        targetEntity.setRationale(g.getTargetRationale() != null ? g.getTargetRationale() : "AACE Baseline Target <=6.5%");

        return targetEntity;
    }
}
