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
            res.setRoutingDirective("Patient laboratory findings confirm overt diabetes mellitus (A1C ≥6.5% or FPG ≥126 mg/dL). Algorithm 2 is superseded; proceed to Algorithm 6 (Comorbidities-Centric) & Algorithm 7 (Glucose-Centric).");
            return res;
        }

        if (isA1cPrediabetes || isIfgPrediabetes) {
            res.setPrediabetesEligible(true);
            res.setDiagnosticCategory(isA1cPrediabetes ? "PREDIABETES (A1C 5.7%-6.4%)" : "IMPAIRED FASTING GLUCOSE (100-125 mg/dL)");
        } else {
            res.setPrediabetesEligible(false);
            res.setDiagnosticCategory("NORMOGLYCEMIA_OR_UNCONFIRMED");
            res.setRoutingDirective("Current parameters do not meet prediabetes criteria (A1C 5.7%-6.4% or FPG 100-125 mg/dL). Reassess annually.");
            return res;
        }

        // Goals of Prevention
        res.getPrimaryInterventions().add("Primary Goals: Prevent progression to overt T2D, prevent progression of MASLD to cirrhosis, reduce ASCVD risk factors, promote sustained weight loss, and improve quality of life.");
        res.getPrimaryInterventions().add("Comprehensive Lifestyle Intervention: Intensive dietary modification (Mediterranean or DASH pattern), physical activity (≥150 min/wk moderate aerobic + resistance), sleep hygiene, and smoking cessation.");
        res.getPrimaryInterventions().add("Cardiovascular Risk Reduction: Target blood pressure <130/80 mmHg and manage atherogenic dyslipidemia with statin therapy if indicated.");

        // Stratification by Overweight / Obesity
        boolean isOverweightOrObese = (bmi != null && bmi >= 25.0); // Note: lower cut-off (23 kg/m2) applies to Asian descent
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        boolean hasMasld = Boolean.TRUE.equals(dto.getHasMasldOrMash());

        if (isOverweightOrObese) {
            res.setWeightLossGoal("Target Weight Loss: >7% to 10% total body weight reduction via lifestyle intervention and evidence-based pharmacotherapy.");

            if (hasAscvd || hasMasld) {
                res.getPharmacologicalOptions().add("Preferred Incretin Therapy: Semaglutide (Subcutaneous) — Proven efficacy for weight reduction >10%, delays T2D progression, and approved for MASH with moderate-to-advanced fibrosis.");
                res.getAdditionalConsiderations().add("Comorbid ASCVD or MASLD present: Semaglutide directly improves hepatic steatosis and cardiovascular risk profile while reversing dysglycemia.");
            } else {
                res.getPharmacologicalOptions().add("Preferred Incretin Therapies: Tirzepatide (GIP/GLP-1 RA) or Semaglutide (GLP-1 RA) — High-potency agents achieving >10-15% weight loss.");
                res.getPharmacologicalOptions().add("Alternative Anti-Obesity Agents: Phentermine/Topiramate ER, Naltrexone ER/Bupropion ER, or Orlistat.");
            }

            // Bariatric Surgery Eligibility (AACE Criteria: BMI >= 40 or BMI >= 35 with complication)
            if (bmi >= 40.0 || (bmi >= 35.0 && (hasAscvd || hasMasld || Boolean.TRUE.equals(dto.getHasHeartFailure())))) {
                res.setBariatricSurgeryEvaluation("BARIATRIC SURGERY ELIGIBILITY: Patient has BMI ≥40 kg/m² (or ≥35 kg/m² with adiposity-based complication). Metabolic bariatric surgery should be considered as a durable option to prevent progression to T2D.");
            }
        } else {
            // No Overweight / Obesity
            res.setWeightLossGoal("Body weight is within normal range (BMI <25 kg/m²). Focus on maintaining healthy weight, physical activity, and muscle mass.");
            res.getPharmacologicalOptions().add("Oral Diabetes Prevention Agents: Consider Metformin (850 mg BID or 1000 mg BID), Pioglitazone, or Acarbose to delay progression to T2D.");
            res.getAdditionalConsiderations().add("Screening for Stage 2 Type 1 Diabetes: In individuals with prediabetes and lean body habitus or personal/family history of autoimmunity, screen for islet autoantibodies (GAD65, IA-2, ZnT8) and route to Algorithm 3 (Diabetes Classification).");
        }

        res.setRoutingDirective("Monitor A1C and fasting glucose every 3-6 months. If progression to overt diabetes occurs (A1C ≥6.5%), immediately transition to Algorithm 6 & Algorithm 7.");
        return res;
    }
}
