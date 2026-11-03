package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.entity.TreatmentRecommendation;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class TreatmentPathwayEngineService {

    public TreatmentRecommendation evaluatePathway(AssessmentSubmissionDTO dto, ComorbidityAssessment ca, A1CTargetAssessment targetAssessment, Long assessmentId) {
        TreatmentRecommendation rec = new TreatmentRecommendation();
        rec.setAssessmentId(assessmentId);

        Double currentA1c = dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0;
        Double bg = dto.getBloodGlucoseMgDl();
        Boolean catabolic = Boolean.TRUE.equals(dto.getCatabolicSymptoms());

        List<String> primaryOptions = new ArrayList<>();
        List<String> altOptions = new ArrayList<>();
        List<String> rationaleSteps = new ArrayList<>();

        // 1. SEVERE HYPERGLYCEMIA CHECK (AACE 2026 Step 3 Glucose-Centric)
        if (currentA1c >= 10.0 || (bg != null && bg >= 300.0) || catabolic) {
            rec.setPathwayType("SEVERE_HYPERGLYCEMIA");
            rec.setSelectedPathwayName("Severe Hyperglycemia Pathway (Insulin Initiation)");
            
            primaryOptions.add("Initiate Basal Insulin (e.g., Insulin Glargine or Degludec) ± Prandial Insulin");
            altOptions.add("Consider short-term insulin stabilization before transition to non-insulin agents once glucose toxicity resolves.");
            altOptions.add("GLP-1 RA alone is NOT preferred for immediate severe glycemic control.");
            altOptions.add("Use SGLT2 inhibitors with extreme caution (risk of Euglycemic DKA in catabolic state).");

            rationaleSteps.add("CRITICAL ALERT: Current A1C (" + currentA1c + "%) ≥10.0% or Blood Glucose (" + (bg != null ? bg : "N/A") + " mg/dL) ≥300 mg/dL or catabolic features present.");
            rationaleSteps.add("AACE 2026 guideline mandates immediate Basal Insulin initiation for rapid glucose toxicity resolution.");
            rec.setEarlyCombinationRecommended(true);

        } else if (!"NONE".equals(ca.getPrimaryDominantComorbidity())) {
            // 2. COMORBIDITY-CENTRIC PATHWAY (AACE 2026 Comorbidities Hierarchy)
            rec.setPathwayType("COMORBIDITY_CENTRIC");
            String dominant = ca.getPrimaryDominantComorbidity();

            switch (dominant) {
                case "HF":
                    rec.setSelectedPathwayName("Heart Failure Centric Pathway (SGLT2i Priority)");
                    primaryOptions.add("SGLT2 Inhibitor with proven HF benefit (Dapagliflozin 10mg QD or Empagliflozin 10mg QD)");
                    altOptions.add("Consider GLP-1 RA in selected patients (e.g., obesity-related HFpEF for weight loss & glycemic control).");
                    altOptions.add("If eGFR ≥ 30 mL/min, add Metformin if additional glycemic lowering is needed.");
                    rationaleSteps.add("Primary Comorbidity Identified: Heart Failure (HF). AACE 2026 hierarchy prioritizes SGLT2 inhibitors independent of baseline A1C or background metformin.");
                    rationaleSteps.add("AVOID: TZDs (Pioglitazone) in symptomatic HF or NYHA III/IV; avoid Saxagliptin due to increased HF hospitalization risk.");
                    break;

                case "CKD":
                    rec.setSelectedPathwayName("Chronic Kidney Disease Centric Pathway (SGLT2i & GLP-1 RA / Finerenone)");
                    primaryOptions.add("SGLT2 Inhibitor with proven kidney benefit (Canagliflozin, Empagliflozin, or Dapagliflozin)");
                    primaryOptions.add("GLP-1 RA with proven benefit (Semaglutide, Liraglutide, or Dulaglutide) for additional ASCVD risk reduction & glycemic control.");
                    if (dto.getUacrMgG() != null && dto.getUacrMgG() >= 30.0 && dto.getEgfr() != null && dto.getEgfr() >= 25.0) {
                        primaryOptions.add("Consider Finerenone (Non-steroidal MRA) for persistent albuminuria (UACR ≥30 mg/g & eGFR ≥25 mL/min).");
                    }
                    altOptions.add("SGLT2 inhibitor + Finerenone combination provides synergistic renal protection.");
                    rationaleSteps.add("Primary Comorbidity Identified: Chronic Kidney Disease (CKD). SGLT2i is preferred first-line for renal benefit. Benefits persist even at lower eGFR levels.");
                    rationaleSteps.add("Add GLP-1 RA for dual renal/cardiovascular protection and glycemic control.");
                    break;

                case "ASCVD":
                    rec.setSelectedPathwayName("Established ASCVD / High Risk Centric Pathway (GLP-1 RA Priority)");
                    primaryOptions.add("GLP-1 RA with proven CV benefit (Semaglutide subcutaneous, Liraglutide, or Dulaglutide)");
                    altOptions.add("Alternative / Additional: SGLT2 Inhibitor with proven CV benefit (Empagliflozin or Canagliflozin).");
                    altOptions.add("Combination GLP-1 RA + SGLT2i provides additive cardiovascular risk reduction.");
                    rationaleSteps.add("Primary Comorbidity Identified: Established ASCVD or High ASCVD Risk.");
                    rationaleSteps.add("AACE 2026 guideline recommends GLP-1 RA with proven CV benefit as preferred first-line therapy independent of A1C or metformin use.");
                    break;

                case "STROKE_TIA":
                    rec.setSelectedPathwayName("Prior Stroke / TIA Centric Pathway (GLP-1 RA / Pioglitazone)");
                    primaryOptions.add("GLP-1 RA with proven CV/Stroke benefit (Semaglutide, Dulaglutide, or Liraglutide)");
                    altOptions.add("Selected Patients: Pioglitazone may be considered (especially with insulin resistance or prior ischemic stroke/TIA). Use with caution (weight gain, fluid retention, fracture risk).");
                    rationaleSteps.add("Primary Comorbidity Identified: Prior Stroke / TIA.");
                    rationaleSteps.add("GLP-1 RA is preferred for vascular protection. Pioglitazone is an alternative in secondary stroke prevention for selected patients.");
                    break;

                case "MASLD_MASH":
                    rec.setSelectedPathwayName("MASLD / MASH Centric Pathway (Incretin Priority)");
                    primaryOptions.add("GLP-1 RA (Semaglutide - evidence for MASH resolution & fibrosis improvement)");
                    primaryOptions.add("GIP / GLP-1 RA (Tirzepatide - substantial MASH resolution & weight reduction)");
                    altOptions.add("Additional Option: Pioglitazone (may be considered in T2D with steatohepatitis; use with caution for weight gain/edema).");
                    rationaleSteps.add("Primary Comorbidity Identified: MASLD / MASH.");
                    rationaleSteps.add("AACE 2026 prioritizes potent incretin therapies (GLP-1 RA or dual GIP/GLP-1 RA Tirzepatide) for hepatic steatosis and fibrosis resolution.");
                    break;
            }

            // Check if additional glycemic lowering is required on top of comorbidity agent
            if (targetAssessment.getA1cGap() > 0.0) {
                if (dto.getEgfr() != null && dto.getEgfr() >= 30.0 && !primaryOptions.contains("Metformin")) {
                    altOptions.add("Add Metformin (if eGFR ≥30 mL/min) if A1C remains above individualized target.");
                }
            }

        } else {
            // 3. GLUCOSE-CENTRIC PATHWAY (AACE 2026 Step 3 Glucose-Centric Scenarios)
            rec.setPathwayType("GLUCOSE_CENTRIC");

            if ("SEVERE".equalsIgnoreCase(dto.getHypoglycemiaHistory()) || "UNAWARENESS".equalsIgnoreCase(dto.getHypoglycemiaHistory())) {
                rec.setSelectedPathwayName("Glucose-Centric: High Risk of Hypoglycemia Scenario");
                primaryOptions.add("GLP-1 RA (Semaglutide / Dulaglutide) or GIP/GLP-1 RA (Tirzepatide)");
                primaryOptions.add("SGLT2 Inhibitor (Dapagliflozin / Empagliflozin)");
                altOptions.add("DPP-4 Inhibitor (Linagliptin / Sitagliptin) [Do NOT combine with GLP-1 RA]");
                altOptions.add("TZD (Pioglitazone)");
                rationaleSteps.add("Glucose-Centric Scenario: High Hypoglycemia Risk. Prioritize agents with zero/minimal intrinsic hypoglycemia risk.");
                rationaleSteps.add("LESS PREFERRED: Sulfonylureas, Glinides, Insulin (high risk of severe hypoglycemia).");

            } else if (dto.getWeightKg() != null && dto.getBmi() != null && dto.getBmi() >= 25.0) {
                rec.setSelectedPathwayName("Glucose-Centric: Overweight / Obesity (Weight Loss Priority) Scenario");
                primaryOptions.add("GIP / GLP-1 RA (Tirzepatide - highest weight loss efficacy)");
                primaryOptions.add("GLP-1 RA (Semaglutide - high weight loss efficacy)");
                altOptions.add("SGLT2 Inhibitor (Empagliflozin / Dapagliflozin / Canagliflozin - modest weight loss)");
                altOptions.add("Metformin (weight neutral to modest reduction)");
                rationaleSteps.add("Glucose-Centric Scenario: Weight Management Priority (BMI = " + dto.getBmi() + " kg/m²).");
                rationaleSteps.add("AACE 2026 strongly recommends Tirzepatide (GIP/GLP-1 RA) or Semaglutide (GLP-1 RA) for glycemic control with weight loss.");
                rationaleSteps.add("LESS PREFERRED: Sulfonylurea, Glinide, TZD, Insulin (associated with weight gain).");

            } else if (Boolean.TRUE.equals(dto.getCostAccessBarrier())) {
                rec.setSelectedPathwayName("Glucose-Centric: Cost / Access Barrier Scenario");
                primaryOptions.add("Metformin (low cost first-line)");
                primaryOptions.add("Sulfonylurea (Glimepiride / Gliclazide - low cost)");
                altOptions.add("TZD (Pioglitazone - low cost generic)");
                altOptions.add("Glinide (Repaglinide)");
                rationaleSteps.add("Glucose-Centric Scenario: Cost or Access Barrier Identified.");
                rationaleSteps.add("Utilize affordable generic options while monitoring for hypoglycemia and weight changes.");

            } else {
                rec.setSelectedPathwayName("Glucose-Centric: Standard Glycemic Control Pathway");
                primaryOptions.add("Metformin (if eGFR ≥30 mL/min and no contraindication)");
                altOptions.add("Add GLP-1 RA, GIP/GLP-1 RA, or SGLT2i based on efficacy, weight loss, and patient preference.");
                rationaleSteps.add("Glucose-Centric Scenario: No dominant special scenario.");
                rationaleSteps.add("Start Metformin first-line, then step-up therapy based on A1C gap and patient preferences.");
            }
        }

        // 4. EARLY COMBINATION THERAPY EVALUATION (AACE 2026 Rule Step 4)
        double a1cGap = targetAssessment.getA1cGap();
        boolean isNewlyDiagnosed = (dto.getDiabetesDurationYears() != null && dto.getDiabetesDurationYears() <= 0.5);

        if (isNewlyDiagnosed && currentA1c >= 7.5) {
            rec.setEarlyCombinationRecommended(true);
            rationaleSteps.add("EARLY COMBINATION RULE: Newly diagnosed T2D with baseline A1C (" + currentA1c + "%) ≥7.5%. Recommend initial dual combination therapy (e.g., Metformin + GLP-1 RA or SGLT2i).");
        } else if (currentA1c > 9.0 || a1cGap > 1.5) {
            rec.setEarlyCombinationRecommended(true);
            rationaleSteps.add("EARLY COMBINATION RULE: A1C (" + currentA1c + "%) >9.0% or A1C gap (" + a1cGap + "%) >1.5% above target. Recommend starting 2 or more combination therapies at diagnosis/intensification.");
        }

        rec.setPrimaryOptions(String.join("\n• ", primaryOptions));
        rec.setAlternativeOptions(String.join("\n• ", altOptions));
        rec.setExplanationRationale(String.join("\n\n", rationaleSteps));

        return rec;
    }
}
