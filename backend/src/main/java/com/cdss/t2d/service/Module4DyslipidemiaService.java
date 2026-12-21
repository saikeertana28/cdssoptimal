package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 4: ASCVD Risk Reduction Algorithm: Dyslipidemia
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 4 & Table 2 (p. 502)
 */
@Service
public class Module4DyslipidemiaService {

    public static class Module4ResultDTO {
        private String riskCategory; // MODERATE_HIGH, HIGH_RISK, VERY_HIGH_EXTREME
        private String ldlGoal;
        private String primaryStatinRecommendation;
        private List<String> nonStatinAddOns = new ArrayList<>();
        private String triglycerideAssessment;
        private List<String> triglycerideActions = new ArrayList<>();
        private List<String> lifestyleAndSecondaryAdvice = new ArrayList<>();

        public String getRiskCategory() { return riskCategory; }
        public void setRiskCategory(String riskCategory) { this.riskCategory = riskCategory; }

        public String getLdlGoal() { return ldlGoal; }
        public void setLdlGoal(String ldlGoal) { this.ldlGoal = ldlGoal; }

        public String getPrimaryStatinRecommendation() { return primaryStatinRecommendation; }
        public void setPrimaryStatinRecommendation(String primaryStatinRecommendation) { this.primaryStatinRecommendation = primaryStatinRecommendation; }

        public List<String> getNonStatinAddOns() { return nonStatinAddOns; }
        public void setNonStatinAddOns(List<String> nonStatinAddOns) { this.nonStatinAddOns = nonStatinAddOns; }

        public String getTriglycerideAssessment() { return triglycerideAssessment; }
        public void setTriglycerideAssessment(String triglycerideAssessment) { this.triglycerideAssessment = triglycerideAssessment; }

        public List<String> getTriglycerideActions() { return triglycerideActions; }
        public void setTriglycerideActions(List<String> triglycerideActions) { this.triglycerideActions = triglycerideActions; }

        public List<String> getLifestyleAndSecondaryAdvice() { return lifestyleAndSecondaryAdvice; }
        public void setLifestyleAndSecondaryAdvice(List<String> lifestyleAndSecondaryAdvice) { this.lifestyleAndSecondaryAdvice = lifestyleAndSecondaryAdvice; }
    }

    public Module4ResultDTO evaluateDyslipidemia(AssessmentSubmissionDTO dto) {
        Module4ResultDTO res = new Module4ResultDTO();

        Double ldl = dto.getLdlMgDl();
        Double tg = dto.getTriglyceridesMgDl();
        Double hdl = dto.getHdlMgDl();
        Integer age = dto.getAge() != null ? dto.getAge() : 50;
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        boolean hasStroke = Boolean.TRUE.equals(dto.getHasStrokeOrTia());
        boolean hasCkd = Boolean.TRUE.equals(dto.getHasCkd()) || (dto.getEgfr() != null && dto.getEgfr() < 60);

        // 1. ASCVD Risk Stratification (AACE 2026 Fig. 4 Footnote c)
        if (hasAscvd || hasStroke) {
            res.setRiskCategory("VERY_HIGH_OR_EXTREME_RISK (ASCVD / Stroke)");
            res.setLdlGoal("LDL-C <55 mg/dL (≥50% reduction)");
            res.setPrimaryStatinRecommendation("High-Intensity Statin: Atorvastatin 40–80 mg or Rosuvastatin 20–40 mg QD");
        } else if (age >= 40 || hasCkd) {
            res.setRiskCategory("HIGH_RISK (Age ≥40 or CKD)");
            res.setLdlGoal("LDL-C <70 mg/dL (≥50% reduction)");
            res.setPrimaryStatinRecommendation("High-Intensity Statin (Atorvastatin 40–80 mg or Rosuvastatin 20–40 mg QD)");
        } else {
            res.setRiskCategory("MODERATE_TO_HIGH_RISK (Age <40, no ASCVD)");
            res.setLdlGoal("LDL-C <100 mg/dL (<70 if multiple risk factors)");
            res.setPrimaryStatinRecommendation("Moderate-Intensity Statin: Atorvastatin 10–20 mg or Rosuvastatin 5–10 mg QD");
        }

        // 2. Non-Statin Intensification (Fig. 4 Footnote f & h)
        if (ldl != null) {
            double targetNumeric = (hasAscvd || hasStroke) ? 55.0 : 70.0;
            if (ldl > targetNumeric) {
                res.getNonStatinAddOns().add("Add Ezetimibe 10 mg QD if LDL-C >" + (int)targetNumeric + " mg/dL on statin.");
                if (ldl > (targetNumeric + 30.0)) {
                    res.getNonStatinAddOns().add("Add PCSK9i (Evolocumab/Alirocumab) or Bempedoic acid 180 mg if still high.");
                }
            } else {
                res.getNonStatinAddOns().add("LDL-C at goal — continue statin; recheck yearly.");
            }
        } else {
            res.getNonStatinAddOns().add("Order lipid panel to guide therapy.");
        }

        // 3. Hypertriglyceridemia Management (Fig. 4 Footnotes k & m)
        if (tg != null) {
            if (tg >= 500.0) {
                res.setTriglycerideAssessment("Severe Hypertriglyceridemia (TG ≥500 mg/dL)");
                res.getTriglycerideActions().add("Add Fenofibrate 54–160 mg QD (avoid Gemfibrozil with statin).");
                res.getTriglycerideActions().add("Cut alcohol & fat (<15% kcal); optimize glucose.");
            } else if (tg >= 150.0) {
                res.setTriglycerideAssessment("Elevated Triglycerides (TG 150–499 mg/dL)");
                res.getTriglycerideActions().add("Add Icosapent Ethyl (IPE) 2 g BID if ASCVD/high risk on statin (REDUCE-IT).");
                res.getTriglycerideActions().add("Reduce refined carbs and simple sugars.");
            } else {
                res.setTriglycerideAssessment("Normal (TG <150 mg/dL)");
            }
        }

        // 4. Statin Intolerance Guidance
        res.getLifestyleAndSecondaryAdvice().add("If muscle symptoms: check Vit D/TSH; try Rosuvastatin/Pravastatin or alternate-day dosing.");
        res.getLifestyleAndSecondaryAdvice().add("Mediterranean diet, soluble fiber, no tobacco.");

        return res;
    }
}
