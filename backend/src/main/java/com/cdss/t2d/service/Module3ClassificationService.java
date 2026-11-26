package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 3: Diabetes Diagnosis and Classification Algorithm
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 3 (p. 501)
 * Includes 2026 Corrigendum: LADA C-peptide threshold conversion 300 pmol/L = 0.9 ng/mL (not 1.8 ng/mL).
 */
@Service
public class Module3ClassificationService {

    public static class Module3ResultDTO {
        private boolean diabetesConfirmed;
        private String diagnosticEvidence;
        private String classificationVerdict; // CONFIRMED_T2D, SUSPECT_T1D_LADA, SUSPECT_SECONDARY, MONOGENIC_MODY, PENDING_CONFIRMATION
        private List<String> phenotypicalFindings = new ArrayList<>();
        private List<String> redFlagsAtypical = new ArrayList<>();
        private List<String> recommendedWorkup = new ArrayList<>();
        private String specialistReferralAdvice;
        private String routingDirective;

        public boolean isDiabetesConfirmed() { return diabetesConfirmed; }
        public void setDiabetesConfirmed(boolean diabetesConfirmed) { this.diabetesConfirmed = diabetesConfirmed; }

        public String getDiagnosticEvidence() { return diagnosticEvidence; }
        public void setDiagnosticEvidence(String diagnosticEvidence) { this.diagnosticEvidence = diagnosticEvidence; }

        public String getClassificationVerdict() { return classificationVerdict; }
        public void setClassificationVerdict(String classificationVerdict) { this.classificationVerdict = classificationVerdict; }

        public List<String> getPhenotypicalFindings() { return phenotypicalFindings; }
        public void setPhenotypicalFindings(List<String> phenotypicalFindings) { this.phenotypicalFindings = phenotypicalFindings; }

        public List<String> getRedFlagsAtypical() { return redFlagsAtypical; }
        public void setRedFlagsAtypical(List<String> redFlagsAtypical) { this.redFlagsAtypical = redFlagsAtypical; }

        public List<String> getRecommendedWorkup() { return recommendedWorkup; }
        public void setRecommendedWorkup(List<String> recommendedWorkup) { this.recommendedWorkup = recommendedWorkup; }

        public String getSpecialistReferralAdvice() { return specialistReferralAdvice; }
        public void setSpecialistReferralAdvice(String specialistReferralAdvice) { this.specialistReferralAdvice = specialistReferralAdvice; }

        public String getRoutingDirective() { return routingDirective; }
        public void setRoutingDirective(String routingDirective) { this.routingDirective = routingDirective; }
    }

    public Module3ResultDTO evaluateClassification(AssessmentSubmissionDTO dto) {
        Module3ResultDTO res = new Module3ResultDTO();

        Double a1c = dto.getCurrentA1c();
        Double fbg = dto.getBloodGlucoseMgDl();
        Double bmi = dto.getBmi();
        if (bmi == null && dto.getHeightCm() != null && dto.getWeightKg() != null && dto.getHeightCm() > 0) {
            double hM = dto.getHeightCm() / 100.0;
            bmi = Math.round((dto.getWeightKg() / (hM * hM)) * 10.0) / 10.0;
        }

        // 1. Diagnostic Thresholds (Step A)
        boolean a1cPositive = (a1c != null && a1c >= 6.5);
        boolean fbgPositive = (fbg != null && fbg >= 126.0);
        boolean severeGlucose = (fbg != null && fbg >= 200.0 && Boolean.TRUE.equals(dto.getCatabolicSymptoms()));

        if (a1cPositive || fbgPositive || severeGlucose) {
            res.setDiabetesConfirmed(true);
            res.setDiagnosticEvidence(String.format("Diabetes criteria verified: %s%s%s",
                    a1cPositive ? "A1C " + a1c + "% (≥6.5%) " : "",
                    fbgPositive ? "FPG " + fbg + " mg/dL (≥126 mg/dL) " : "",
                    severeGlucose ? "Random glucose " + fbg + " mg/dL + catabolic symptoms" : ""));
        } else {
            res.setDiabetesConfirmed(false);
            res.setDiagnosticEvidence("Current laboratory metrics are below overt diabetes thresholds (A1C <6.5% and FPG <126 mg/dL). If A1C 5.7%-6.4%, see Algorithm 2.");
            res.setClassificationVerdict("PENDING_CONFIRMATION");
            res.setRoutingDirective("Confirm diagnostic testing with repeat fasting plasma glucose or 75g 2-hour OGTT before initiating chronic T2D treatment.");
            return res;
        }

        // 2. Phenotype Confirmation (Step B)
        boolean hasOverweight = (bmi != null && bmi >= 25.0);
        boolean hasDyslipidemia = (dto.getTriglyceridesMgDl() != null && dto.getTriglyceridesMgDl() >= 150) ||
                                 (dto.getHdlMgDl() != null && dto.getHdlMgDl() < 40);

        if (hasOverweight) res.getPhenotypicalFindings().add("Overweight or obesity present (BMI " + bmi + " kg/m²).");
        if (hasDyslipidemia) res.getPhenotypicalFindings().add("Atherogenic dyslipidemia present (elevated TG or low HDL-C consistent with insulin resistance).");

        // 3. Red Flags for Non-T2D Etiologies (Step C)
        boolean isLean = (bmi != null && bmi < 23.0);
        boolean hasCatabolic = Boolean.TRUE.equals(dto.getCatabolicSymptoms());
        boolean youngOnset = (dto.getAge() != null && dto.getAge() < 35);

        if (isLean) res.getRedFlagsAtypical().add("Lean body habitus (BMI <23 kg/m² without overt insulin resistance signs).");
        if (hasCatabolic) res.getRedFlagsAtypical().add("Significant catabolic features (rapid weight loss, polyuria, ketosis risk).");
        if (youngOnset) res.getRedFlagsAtypical().add("Young age of onset (<35 years).");

        // 4. Classification Determination & Autoimmunity Rules (Step D & Corrigendum)
        if (isLean && (hasCatabolic || youngOnset)) {
            res.setClassificationVerdict("SUSPECT_T1D_LADA");
            res.setSpecialistReferralAdvice("URGENT ENDOCRINOLOGY REFERRAL: High suspicion of Latent Autoimmune Diabetes in Adults (LADA) or adult-onset Type 1 Diabetes.");
            res.getRecommendedWorkup().add("Order Islet Autoantibody Panel: Anti-GAD65, IA-2, ZnT8, and ICA (Note: ~10% of adult T1D may be autoantibody negative).");
            res.getRecommendedWorkup().add("Order Fasting C-peptide with Concomitant Glucose: Glucose must be >72 mg/dL (>4.0 mmol/L) for accurate C-peptide interpretation.");
            res.getRecommendedWorkup().add("2026 CORRIGENDUM RULE: Low C-peptide threshold is <300 pmol/L (0.9 ng/mL). Values <0.9 ng/mL confirm severe beta-cell failure and mandate insulin therapy.");
            res.setRoutingDirective("Initiate basal insulin; avoid SGLT2 inhibitors due to elevated risk of euglycemic DKA in insulin-deficient states.");
        } else if (youngOnset && !hasOverweight) {
            res.setClassificationVerdict("MONOGENIC_MODY");
            res.setSpecialistReferralAdvice("Refer to Endocrinologist / Clinical Genetics for Monogenic Diabetes (MODY) screening.");
            res.getRecommendedWorkup().add("Evaluate multi-generational family history of non-insulin dependent diabetes (3 successive generations).");
            res.getRecommendedWorkup().add("Perform genetic testing for HNF1A, HNF4A, and GCK mutations. HNF1A/HNF4A MODY often responds exquisitely to low-dose sulfonylureas.");
            res.setRoutingDirective("Proceed with caution. Screen for monogenic diabetes markers before committing to long-term T2D multi-agent therapy.");
        } else {
            // Confirmed T2D
            res.setClassificationVerdict("CONFIRMED_T2D");
            res.setSpecialistReferralAdvice("Patient meets consensus clinical criteria for established Type 2 Diabetes Mellitus.");
            res.setRoutingDirective("Proceed to Algorithm 6 (Comorbidities- and Complications-Centric Glycemic Control) and Algorithm 7 (Glucose-Centric Glycemic Control).");
        }

        return res;
    }
}
