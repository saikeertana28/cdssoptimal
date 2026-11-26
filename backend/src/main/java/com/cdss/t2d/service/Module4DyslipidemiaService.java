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
            res.setRiskCategory("VERY_HIGH_OR_EXTREME_RISK (Established ASCVD / Prior Stroke)");
            res.setLdlGoal("LDL-C Goal: <55 mg/dL (<1.4 mmol/L) with ≥50% reduction from untreated baseline.");
            res.setPrimaryStatinRecommendation("High-Intensity Statin Therapy: Atorvastatin 40-80 mg QD OR Rosuvastatin 20-40 mg QD.");
        } else if (age >= 40 || hasCkd) {
            res.setRiskCategory("HIGH_RISK (T2D Age ≥40 years or Comorbid CKD)");
            res.setLdlGoal("LDL-C Goal: <70 mg/dL (<1.8 mmol/L) with ≥50% reduction from baseline.");
            res.setPrimaryStatinRecommendation("High-Intensity Statin Therapy (Atorvastatin 40-80 mg or Rosuvastatin 20-40 mg QD) or maximally tolerated moderate-intensity statin.");
        } else {
            res.setRiskCategory("MODERATE_TO_HIGH_RISK (T2D Age <40 years without documented ASCVD)");
            res.setLdlGoal("LDL-C Goal: <100 mg/dL (<2.6 mmol/L) or <70 mg/dL if multiple cardiometabolic risk factors coexist.");
            res.setPrimaryStatinRecommendation("Moderate-Intensity Statin Therapy (Atorvastatin 10-20 mg or Rosuvastatin 5-10 mg QD).");
        }

        // 2. Non-Statin Intensification (Fig. 4 Footnote f & h)
        if (ldl != null) {
            double targetNumeric = (hasAscvd || hasStroke) ? 55.0 : 70.0;
            if (ldl > targetNumeric) {
                res.getNonStatinAddOns().add("Step 1 Add-on: Ezetimibe 10 mg QD added to maximally tolerated statin if LDL-C remains >" + (int)targetNumeric + " mg/dL.");
                if (ldl > (targetNumeric + 30.0)) {
                    res.getNonStatinAddOns().add("Step 2 Add-on: If LDL-C remains significantly above goal on Statin + Ezetimibe, consider PCSK9 Monoclonal Antibody (Evolocumab 140 mg Q2W or Alirocumab 75-150 mg Q2W) or Bempedoic Acid (180 mg QD).");
                }
            } else {
                res.getNonStatinAddOns().add("LDL-C is currently at or near individualized target. Maintain current statin regimen with annual lipid panel monitoring.");
            }
        } else {
            res.getNonStatinAddOns().add("Lipid panel is incomplete. Fasting or non-fasting lipid profile (LDL-C, HDL-C, Non-HDL-C, TG) is required to calibrate therapy.");
        }

        // 3. Hypertriglyceridemia Management (Fig. 4 Footnotes k & m)
        if (tg != null) {
            if (tg >= 500.0) {
                res.setTriglycerideAssessment("SEVERE HYPERTRIGLYCERIDEMIA (TG ≥500 mg/dL [≥5.65 mmol/L])");
                res.getTriglycerideActions().add("URGENT PANCREATITIS PREVENTION: Add a Fibrate (Fenofibrate 54-160 mg QD; avoid Gemfibrozil due to severe myopathy interaction with statins).");
                res.getTriglycerideActions().add("Address Secondary Causes: Strict elimination of alcohol, rapid optimization of glycemic control, low-fat diet (<15% total calories), and hold estrogen/diuretic therapies if applicable.");
            } else if (tg >= 150.0) {
                res.setTriglycerideAssessment("ELEVATED TRIGLYCERIDES (TG 150-499 mg/dL [1.7-5.6 mmol/L])");
                res.getTriglycerideActions().add("AACE 2026 Table 2 / Footnote k Directive: If patient has established ASCVD or ≥2 ASCVD risk factors on maximally tolerated statin with controlled LDL-C, add Icosapent Ethyl (IPE) 2 g BID (4 g/day) to reduce cardiovascular death and ischemic events (REDUCE-IT trial).");
                res.getTriglycerideActions().add("Intensify dietary lifestyle (eliminate simple sugars, reduce refined carbohydrates) and optimize glycemic control.");
            } else {
                res.setTriglycerideAssessment("Triglycerides are within normal reference range (<150 mg/dL).");
            }
        }

        // 4. Statin Intolerance Guidance
        res.getLifestyleAndSecondaryAdvice().add("Statin Intolerance Management: In patients experiencing statin-associated muscle symptoms, correct underlying contributors (Vitamin D deficiency, hypothyroidism, drug interactions). Consider hydrophilic statins (Rosuvastatin or Pravastatin) or low-dose alternate-day dosing.");
        res.getLifestyleAndSecondaryAdvice().add("Cardiovascular Dietary Modification: Increase soluble dietary fiber, replace saturated/trans fats with monounsaturated fats (Mediterranean dietary pattern), and eliminate tobacco use.");

        return res;
    }
}
