package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 2: Prediabetes Assessment and Prevention
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 2 (p. 500)
 */
@Service
public class Module2PrediabetesService {

    public static class Module2ResultDTO {
        private boolean isPrediabetesEligible;
        private String diagnosticCategory;
        private String weightLossGoal;
        private List<String> primaryInterventions = new ArrayList<>();
        private List<String> pharmacologicalOptions = new ArrayList<>();
        private List<String> additionalConsiderations = new ArrayList<>();
        private String bariatricSurgeryEvaluation;
        private String routingDirective;

        public boolean isPrediabetesEligible() { return isPrediabetesEligible; }
        public void setPrediabetesEligible(boolean prediabetesEligible) { isPrediabetesEligible = prediabetesEligible; }

        public String getDiagnosticCategory() { return diagnosticCategory; }
        public void setDiagnosticCategory(String diagnosticCategory) { this.diagnosticCategory = diagnosticCategory; }

        public String getWeightLossGoal() { return weightLossGoal; }
        public void setWeightLossGoal(String weightLossGoal) { this.weightLossGoal = weightLossGoal; }

        public List<String> getPrimaryInterventions() { return primaryInterventions; }
        public void setPrimaryInterventions(List<String> primaryInterventions) { this.primaryInterventions = primaryInterventions; }

        public List<String> getPharmacologicalOptions() { return pharmacologicalOptions; }
        public void setPharmacologicalOptions(List<String> pharmacologicalOptions) { this.pharmacologicalOptions = pharmacologicalOptions; }

        public List<String> getAdditionalConsiderations() { return additionalConsiderations; }
        public void setAdditionalConsiderations(List<String> additionalConsiderations) { this.additionalConsiderations = additionalConsiderations; }

        public String getBariatricSurgeryEvaluation() { return bariatricSurgeryEvaluation; }
        public void setBariatricSurgeryEvaluation(String bariatricSurgeryEvaluation) { this.bariatricSurgeryEvaluation = bariatricSurgeryEvaluation; }

        public String getRoutingDirective() { return routingDirective; }
        public void setRoutingDirective(String routingDirective) { this.routingDirective = routingDirective; }
    }

    public Module2ResultDTO evaluatePrediabetes(AssessmentSubmissionDTO dto) {
        Module2ResultDTO res = new Module2ResultDTO();

        Double a1c = dto.getCurrentA1c();
        Double fbg = dto.getBloodGlucoseMgDl();
        Double bmi = dto.getBmi();
        if (bmi == null && dto.getHeightCm() != null && dto.getWeightKg() != null && dto.getHeightCm() > 0) {
            double hM = dto.getHeightCm() / 100.0;
            bmi = Math.round((dto.getWeightKg() / (hM * hM)) * 10.0) / 10.0;
        }

        boolean isA1cPrediabetes = (a1c != null && a1c >= 5.7 && a1c <= 6.4);
        boolean isIfgPrediabetes = (fbg != null && fbg >= 100.0 && fbg <= 125.0);
        boolean isOvertDiabetes = (a1c != null && a1c >= 6.5) || (fbg != null && fbg >= 126.0);

        if (isOvertDiabetes) {
            res.setPrediabetesEligible(false);
            res.setDiagnosticCategory("OVERT_DIABETES");
            res.setRoutingDirective("Overt diabetes confirmed — follow Algorithm 6/7.");
            return res;
        }

        if (isA1cPrediabetes || isIfgPrediabetes) {
            res.setPrediabetesEligible(true);
            res.setDiagnosticCategory(isA1cPrediabetes ? "PREDIABETES (A1C 5.7%–6.4%)" : "IFG (100–125 mg/dL)");
        } else {
            res.setPrediabetesEligible(false);
            res.setDiagnosticCategory("NORMOGLYCEMIA_OR_UNCONFIRMED");
            res.setRoutingDirective("Not prediabetes — recheck yearly.");
            return res;
        }

        // Goals of Prevention
        res.getPrimaryInterventions().add("Goals: prevent T2D, slow MASLD, lower CV risk.");
        res.getPrimaryInterventions().add("Lifestyle: DASH/Mediterranean diet, ≥150 min/wk exercise, no smoking.");
        res.getPrimaryInterventions().add("CV control: BP <130/80, statin if indicated.");

        // Stratification by Overweight / Obesity
        boolean isOverweightOrObese = (bmi != null && bmi >= 25.0); // Note: lower cut-off (23 kg/m2) applies to Asian descent
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        boolean hasMasld = Boolean.TRUE.equals(dto.getHasMasldOrMash());

        if (isOverweightOrObese) {
            res.setWeightLossGoal("Target >7–10% weight loss.");

            if (hasAscvd || hasMasld) {
                res.getPharmacologicalOptions().add("Semaglutide SC (weight loss, CV & MASH benefit).");
                res.getAdditionalConsiderations().add("Addresses comorbid ASCVD/MASLD alongside dysglycemia.");
            } else {
                res.getPharmacologicalOptions().add("Tirzepatide or Semaglutide (10–15%+ weight loss).");
                res.getPharmacologicalOptions().add("Alternative: Liraglutide 3.0 mg daily.");
            }

            // Bariatric Surgery Eligibility (AACE Criteria: BMI >= 40 or BMI >= 35 with complication)
            if (bmi >= 40.0 || (bmi >= 35.0 && (hasAscvd || hasMasld || Boolean.TRUE.equals(dto.getHasHeartFailure())))) {
                res.setBariatricSurgeryEvaluation("Consider bariatric surgery (BMI ≥40 or ≥35 with comorbidity).");
            }
        } else {
            // No Overweight / Obesity
            res.setWeightLossGoal("Maintain healthy weight (BMI <25).");
            res.getPharmacologicalOptions().add("Consider Metformin, Pioglitazone, or Acarbose.");
            res.getAdditionalConsiderations().add("If lean/autoimmune risk, check GAD65, IA-2, ZnT8.");
        }

        res.setRoutingDirective("Recheck A1C & FPG every 3–6 months.");
        return res;
    }
}
