package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.SafetyAlertDTO;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.rules.config.DroolsConfig;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import com.cdss.t2d.rules.facts.ClinicalRecommendationFact;
import com.cdss.t2d.rules.facts.ClinicalRecommendationFact.RecommendationType;
import com.cdss.t2d.rules.facts.SafetyAlertFact;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;

@Service
public class MedicationSafetyService {

    private final DroolsRuleExecutionService droolsRuleExecutionService;

    @Autowired
    public MedicationSafetyService(DroolsRuleExecutionService droolsRuleExecutionService) {
        this.droolsRuleExecutionService = droolsRuleExecutionService;
    }

    /**
     * Fallback constructor for standalone unit testing without Spring context
     */
    public MedicationSafetyService() {
        try {
            this.droolsRuleExecutionService = new DroolsRuleExecutionService(DroolsConfig.createKieContainer());
        } catch (IOException e) {
            throw new RuntimeException("Failed to initialize Drools KIE Container for MedicationSafetyService", e);
        }
    }

    public List<SafetyAlertDTO> performSafetyChecks(AssessmentSubmissionDTO dto, ComorbidityAssessment ca, List<String> recommendedTherapies) {
        // Execute safety rules through Drools Rule Engine
        RuleExecutionOutput output = droolsRuleExecutionService.executeRules(dto);

        // Convert Drools SafetyAlertFacts to DTOs
        List<SafetyAlertDTO> alerts = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        for (SafetyAlertFact fact : output.getSafetyAlerts()) {
            String key = fact.getCategory() + ":" + fact.getMessage();
            if (seen.add(key)) {
                alerts.add(new SafetyAlertDTO(
                        fact.getSeverity(),
                        fact.getCategory(),
                        fact.getMessage(),
                        fact.getClinicianAction()
                ));
            }
        }

        // Check if any recommended therapy from external input triggers additional safety guardrails
        if (recommendedTherapies != null) {
            boolean recommendsGlp1 = recommendedTherapies.stream().anyMatch(t ->
                    t.contains("GLP-1") || t.contains("Tirzepatide") || t.contains("Semaglutide") || t.contains("Dulaglutide"));
            boolean hasActiveDpp4 = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                    .anyMatch(m -> "DPP4I".equalsIgnoreCase(m.getDrugClass()));

            if (recommendsGlp1 && hasActiveDpp4) {
                String dupKey = "DRUG_INTERACTION:INCRETIN DUPLICATION";
                if (!seen.stream().anyMatch(k -> k.contains("INCRETIN DUPLICATION"))) {
                    alerts.add(new SafetyAlertDTO(
                            "HIGH",
                            "DRUG_INTERACTION",
                            "INCRETIN DUPLICATION ALERT: Patient is currently receiving a DPP-4 inhibitor. AACE guidelines explicitly forbid co-administering DPP-4 inhibitors with GLP-1 RA or GIP/GLP-1 RA.",
                            "Discontinue the DPP-4 inhibitor prior to initiating GLP-1 RA or GIP/GLP-1 RA therapy."
                    ));
                }
            }

            boolean recommendsMetformin = recommendedTherapies.stream().anyMatch(t -> t.contains("Metformin"));
            if (recommendsMetformin && dto.getEgfr() != null && dto.getEgfr() < 30.0) {
                if (!seen.stream().anyMatch(k -> k.contains("Metformin is strictly CONTRAINDICATED"))) {
                    alerts.add(new SafetyAlertDTO(
                            "HIGH",
                            "RENAL_SAFETY",
                            "Metformin is CONTRAINDICATED in severe renal impairment (eGFR < 30 mL/min/1.73m²) due to risk of lactic acidosis.",
                            "Discontinue or avoid Metformin initiation. Select alternative renal-safe glycemic lowering agents."
                    ));
                }
            }

            boolean recommendsFinerenone = recommendedTherapies.stream().anyMatch(t -> t.contains("Finerenone"));
            if (recommendsFinerenone && dto.getEgfr() != null && dto.getEgfr() < 25.0) {
                if (!seen.stream().anyMatch(k -> k.contains("Finerenone initiation requires eGFR"))) {
                    alerts.add(new SafetyAlertDTO(
                            "HIGH",
                            "RENAL_SAFETY",
                            "Finerenone initiation requires eGFR >= 25 mL/min/1.73m² and serum potassium <= 4.8 mEq/L.",
                            "Hold Finerenone until eGFR >= 25 mL/min/1.73m² and monitor potassium."
                    ));
                }
            }
        }

        return alerts;
    }
}
