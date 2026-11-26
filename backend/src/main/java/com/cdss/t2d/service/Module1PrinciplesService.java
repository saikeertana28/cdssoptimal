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
        result.setLifestylePrescription("Healthy lifestyle therapy is the foundation of all diabetes management and must accompany every pharmacological regimen.");
        result.getLifestyleDomains().add("Nutrition: Structured dietary pattern emphasizing high fiber, plant-rich foods, Mediterranean or DASH pattern, minimizing added sugars and ultra-processed carbohydrates.");
        result.getLifestyleDomains().add("Physical Activity: Minimum 150 minutes/week of moderate-to-vigorous aerobic exercise spread over at least 3 days, plus 2-3 sessions/week of resistance training.");
        result.getLifestyleDomains().add("Sleep Hygiene: Target 7-9 hours of consistent, restorative sleep nightly; screen for obstructive sleep apnea if snoring, daytime somnolence, or resistant hypertension is present.");
        result.getLifestyleDomains().add("Behavioral Support: Ongoing behavioral counseling, stress reduction, and structured smoking cessation support.");

        // 2. Personalized Glycemic Target Guidance
        if (targetA1c != null) {
            if (targetA1c <= 6.5) {
                result.setGlycemicTargetGuidance("Individualized A1C Target ≤6.5%: Appropriate for this patient to prevent microvascular and macrovascular complications without undue hypoglycemia risk.");
            } else {
                result.setGlycemicTargetGuidance("Individualized A1C Target " + targetA1c + "%: Relaxed target selected due to elevated hypoglycemia risk, frailty, advanced complications, or limited life expectancy.");
            }
        }

        // 3. Therapeutic Inertia Evaluation (AACE: Monitor and adjust therapy every ≤3 months if not at goal)
        Double currentA1c = dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0;
        Double previousA1c = dto.getPreviousA1c();
        boolean aboveGoal = (targetA1c != null && currentA1c > targetA1c);

        if (aboveGoal && previousA1c != null && previousA1c > targetA1c) {
            result.setTherapeuticInertiaFlagged(true);
            result.setTherapeuticInertiaAlert("THERAPEUTIC INERTIA WARNING: Current A1C (" + currentA1c + "%) and previous A1C (" + previousA1c + "%) remain above the individualized target (≤" + targetA1c + "%). AACE 2026 guidelines recommend timely treatment intensification every ≤3 months to avoid clinical inertia and reduce long-term complication risks.");
        } else if (aboveGoal) {
            result.setTherapeuticInertiaFlagged(false);
            result.setTherapeuticInertiaAlert("A1C is currently above target (" + currentA1c + "% vs. goal ≤" + targetA1c + "%). Reassess glycemic control and consider dose optimization or class addition within 3 months.");
        } else {
            result.setTherapeuticInertiaFlagged(false);
            result.setTherapeuticInertiaAlert("Glycemic control is at or below target. Maintain current regimen with monitoring at least twice yearly.");
        }

        // 4. Diabetes Self-Management Education and Support (DSMES)
        result.setDsmesRecommendation("Refer or re-enroll patient in Diabetes Self-Management Education and Support (DSMES) at diagnosis, annually, and upon any therapeutic change or complication onset.");

        // 5. Continuous Glucose Monitoring (CGM) Indication
        boolean usesInsulin = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                .anyMatch(m -> m.getDrugClass() != null && m.getDrugClass().toUpperCase().contains("INSULIN"));
        boolean hypoRisk = "SEVERE".equalsIgnoreCase(dto.getHypoglycemiaHistory()) || "UNAWARENESS".equalsIgnoreCase(dto.getHypoglycemiaHistory());

        if (usesInsulin || hypoRisk || currentA1c > 8.5) {
            result.setCgmIndication("STRONGLY RECOMMENDED: Implement Continuous Glucose Monitoring (CGM) as early as feasible. Patient is at high risk for hypoglycemia, on insulin, or has significant glycemic variability. CGM provides Time-in-Range (TIR >70%) and Glucose Management Indicator (GMI) data.");
        } else {
            result.setCgmIndication("RECOMMENDED: Consider real-time or intermittently scanned CGM for biofeedback, lifestyle modification, and glycemic pattern identification.");
        }

        return result;
    }
}
