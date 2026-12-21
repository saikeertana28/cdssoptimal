package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 1: Principles of Diabetes Management
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 1 (p. 499)
 */
@Service
public class Module1PrinciplesService {

    public static class Module1ResultDTO {
        private String lifestylePrescription;
        private List<String> lifestyleDomains = new ArrayList<>();
        private String glycemicTargetGuidance;
        private boolean therapeuticInertiaFlagged;
        private String therapeuticInertiaAlert;
        private String dsmesRecommendation;
        private String cgmIndication;

        public String getLifestylePrescription() { return lifestylePrescription; }
        public void setLifestylePrescription(String lifestylePrescription) { this.lifestylePrescription = lifestylePrescription; }

        public List<String> getLifestyleDomains() { return lifestyleDomains; }
        public void setLifestyleDomains(List<String> lifestyleDomains) { this.lifestyleDomains = lifestyleDomains; }

        public String getGlycemicTargetGuidance() { return glycemicTargetGuidance; }
        public void setGlycemicTargetGuidance(String glycemicTargetGuidance) { this.glycemicTargetGuidance = glycemicTargetGuidance; }

        public boolean isTherapeuticInertiaFlagged() { return therapeuticInertiaFlagged; }
        public void setTherapeuticInertiaFlagged(boolean therapeuticInertiaFlagged) { this.therapeuticInertiaFlagged = therapeuticInertiaFlagged; }

        public String getTherapeuticInertiaAlert() { return therapeuticInertiaAlert; }
        public void setTherapeuticInertiaAlert(String therapeuticInertiaAlert) { this.therapeuticInertiaAlert = therapeuticInertiaAlert; }

        public String getDsmesRecommendation() { return dsmesRecommendation; }
        public void setDsmesRecommendation(String dsmesRecommendation) { this.dsmesRecommendation = dsmesRecommendation; }

        public String getCgmIndication() { return cgmIndication; }
        public void setCgmIndication(String cgmIndication) { this.cgmIndication = cgmIndication; }
    }

    public Module1ResultDTO evaluatePrinciples(AssessmentSubmissionDTO dto, Double targetA1c) {
        Module1ResultDTO result = new Module1ResultDTO();

        // 1. Foundational Lifestyle Intervention
        result.setLifestylePrescription("Lifestyle therapy accompanies every diabetes regimen.");
        result.getLifestyleDomains().add("Diet: Mediterranean or DASH; high fiber, low added sugar.");
        result.getLifestyleDomains().add("Activity: ≥150 min/wk aerobic + 2–3x/wk resistance.");
        result.getLifestyleDomains().add("Sleep: 7–9 hrs/night; screen for OSA.");
        result.getLifestyleDomains().add("Support: Stress care and smoking cessation.");

        // 2. Personalized Glycemic Target Guidance
        if (targetA1c != null) {
            if (targetA1c <= 6.5) {
                result.setGlycemicTargetGuidance("A1C target ≤6.5% (standard low-risk goal).");
            } else {
                result.setGlycemicTargetGuidance("A1C target " + targetA1c + "% (relaxed for safety).");
            }
        }

        // 3. Therapeutic Inertia Evaluation (AACE: Monitor and adjust therapy every ≤3 months if not at goal)
        Double currentA1c = dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0;
        Double previousA1c = dto.getPreviousA1c();
        boolean aboveGoal = (targetA1c != null && currentA1c > targetA1c);

        if (aboveGoal && previousA1c != null && previousA1c > targetA1c) {
            result.setTherapeuticInertiaFlagged(true);
            result.setTherapeuticInertiaAlert("A1C " + currentA1c + "% (prev " + previousA1c + "%) above goal ≤" + targetA1c + "% — intensify within 3 mo.");
        } else if (aboveGoal) {
            result.setTherapeuticInertiaFlagged(false);
            result.setTherapeuticInertiaAlert("A1C " + currentA1c + "% above goal ≤" + targetA1c + "% — reassess within 3 mo.");
        } else {
            result.setTherapeuticInertiaFlagged(false);
            result.setTherapeuticInertiaAlert("At target — monitor twice yearly.");
        }

        // 4. Diabetes Self-Management Education and Support (DSMES)
        result.setDsmesRecommendation("Offer DSMES at diagnosis, yearly, and with therapy changes.");

        // 5. Continuous Glucose Monitoring (CGM) Indication
        boolean usesInsulin = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                .anyMatch(m -> m.getDrugClass() != null && m.getDrugClass().toUpperCase().contains("INSULIN"));
        boolean hypoRisk = "SEVERE".equalsIgnoreCase(dto.getHypoglycemiaHistory()) || "UNAWARENESS".equalsIgnoreCase(dto.getHypoglycemiaHistory());

        if (usesInsulin || hypoRisk || currentA1c > 8.5) {
            result.setCgmIndication("CGM strongly recommended (insulin/hypo risk/A1C >8.5%; goal TIR >70%).");
        } else {
            result.setCgmIndication("Consider CGM for glucose patterns and lifestyle feedback.");
        }

        return result;
    }
}
