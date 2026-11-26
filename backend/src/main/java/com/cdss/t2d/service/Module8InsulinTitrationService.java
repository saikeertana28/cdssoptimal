package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 8: Initiating and Titrating Insulin Algorithm
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 8 (p. 506)
 */
@Service
public class Module8InsulinTitrationService {

    public static class Module8ResultDTO {
        private boolean insulinIndicated;
        private String clinicalTrigger; // SEVERE_HYPERGLYCEMIA, GLYCEMIC_FAILURE, OVERBASALIZATION, MAINTENANCE
        private String startingBasalRegimen;
        private Double calculatedStartingDoseUnits;
        private String titrationProtocol;
        private List<String> adjustableTitrationSteps = new ArrayList<>();
        private List<String> hypoglycemiaSafetyRules = new ArrayList<>();
        private boolean overbasalizationDetected;
        private String prandialInsulinGuidance;
        private List<String> coTherapyDirectives = new ArrayList<>();

        public boolean isInsulinIndicated() { return insulinIndicated; }
        public void setInsulinIndicated(boolean insulinIndicated) { this.insulinIndicated = insulinIndicated; }

        public String getClinicalTrigger() { return clinicalTrigger; }
        public void setClinicalTrigger(String clinicalTrigger) { this.clinicalTrigger = clinicalTrigger; }

        public String getStartingBasalRegimen() { return startingBasalRegimen; }
        public void setStartingBasalRegimen(String startingBasalRegimen) { this.startingBasalRegimen = startingBasalRegimen; }

        public Double getCalculatedStartingDoseUnits() { return calculatedStartingDoseUnits; }
        public void setCalculatedStartingDoseUnits(Double calculatedStartingDoseUnits) { this.calculatedStartingDoseUnits = calculatedStartingDoseUnits; }

        public String getTitrationProtocol() { return titrationProtocol; }
        public void setTitrationProtocol(String titrationProtocol) { this.titrationProtocol = titrationProtocol; }

        public List<String> getAdjustableTitrationSteps() { return adjustableTitrationSteps; }
        public void setAdjustableTitrationSteps(List<String> adjustableTitrationSteps) { this.adjustableTitrationSteps = adjustableTitrationSteps; }

        public List<String> getHypoglycemiaSafetyRules() { return hypoglycemiaSafetyRules; }
        public void setHypoglycemiaSafetyRules(List<String> hypoglycemiaSafetyRules) { this.hypoglycemiaSafetyRules = hypoglycemiaSafetyRules; }

        public boolean isOverbasalizationDetected() { return overbasalizationDetected; }
        public void setOverbasalizationDetected(boolean overbasalizationDetected) { this.overbasalizationDetected = overbasalizationDetected; }

        public String getPrandialInsulinGuidance() { return prandialInsulinGuidance; }
        public void setPrandialInsulinGuidance(String prandialInsulinGuidance) { this.prandialInsulinGuidance = prandialInsulinGuidance; }

        public List<String> getCoTherapyDirectives() { return coTherapyDirectives; }
        public void setCoTherapyDirectives(List<String> coTherapyDirectives) { this.coTherapyDirectives = coTherapyDirectives; }
    }
    public Module8ResultDTO evaluateInsulinPathway(AssessmentSubmissionDTO dto, Double targetA1c) {
        Module8ResultDTO res = new Module8ResultDTO();
        Double a1c = dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0;
        Double bg = dto.getBloodGlucoseMgDl();
        Double weightKg = dto.getWeightKg() != null ? dto.getWeightKg() : 75.0;
        boolean catabolic = Boolean.TRUE.equals(dto.getCatabolicSymptoms());
        boolean isAlreadyOnInsulin = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                .anyMatch(m -> m.getDrugClass() != null && m.getDrugClass().toUpperCase().contains("INSULIN"));
        boolean severeHyperglycemia = (a1c >= 10.0 || (bg != null && bg >= 300.0) || catabolic);
        boolean significantGap = (targetA1c != null && (a1c - targetA1c) >= 1.5);
        if (severeHyperglycemia) {
            res.setInsulinIndicated(true);
            res.setClinicalTrigger("SEVERE_HYPERGLYCEMIA (A1C ≥10.0% or Blood Glucose ≥300 mg/dL with symptoms)");
        } else if (isAlreadyOnInsulin) {
            res.setInsulinIndicated(true);
            res.setClinicalTrigger("MAINTENANCE_AND_TITRATION (Active Insulin Therapy)");
        } else if (significantGap) {
            res.setInsulinIndicated(true);
            res.setClinicalTrigger("UNMET_GLYCEMIC_GOALS (A1C gap ≥1.5% above target despite combination oral/incretin therapy)");
        } else {
            res.setInsulinIndicated(false);
            res.setClinicalTrigger("NOT_CURRENTLY_INDICATED");
            res.setTitrationProtocol("Current glycemic control and clinical presentation do not mandate insulin initiation. Continue non-insulin therapy.");
            return res;
        }
        // 1. Starting Basal Insulin Regimen (Fig. 8 Weight-Based Calculation)
        double dosePerKg;
        if (a1c < 8.0) {
            dosePerKg = 0.15; // midpoint of 0.1 - 0.2 U/kg/day
            res.setStartingBasalRegimen("Basal Insulin Analog (Glargine U-100/U-300 or Degludec): 0.1 to 0.2 U/kg/day.");
        } else {
            dosePerKg = 0.25; // midpoint of 0.2 - 0.3 U/kg/day
            res.setStartingBasalRegimen("Basal Insulin Analog (Glargine U-100/U-300 or Degludec): 0.2 to 0.3 U/kg/day (higher initial dose for A1C ≥8.0%).");
        }
        double calculatedDose = Math.round(weightKg * dosePerKg);
        res.setCalculatedStartingDoseUnits(calculatedDose);
        // 2. Basal Titration Algorithm (Fig. 8 Fixed vs. Adjustable)
        res.setTitrationProtocol("Titrate every 2 to 5 days to reach individualized fasting blood glucose target (80-130 mg/dL without hypoglycemia):");
        res.getAdjustableTitrationSteps().add("Fixed Titration: Increase basal dose by 2 Units every 2 to 5 days until fasting goal is achieved.");
        res.getAdjustableTitrationSteps().add("Adjustable FBG >180 mg/dL (>10.0 mmol/L): Add 20% more basal insulin.");
        res.getAdjustableTitrationSteps().add("Adjustable FBG 140 to 180 mg/dL (7.8-10.0 mmol/L): Add 10% more basal insulin.");
        res.getAdjustableTitrationSteps().add("Adjustable FBG 110 to 139 mg/dL (6.1-7.7 mmol/L): Add 1 Unit basal insulin.");
        // 3. Fasting Hypoglycemia Safety De-escalation (Fig. 8 Left Box)
        res.getHypoglycemiaSafetyRules().add("Fasting BG <70 mg/dL (3.9 mmol/L): Immediately DECREASE basal dose by 10% to 20%.");
        res.getHypoglycemiaSafetyRules().add("Fasting BG <40 mg/dL (2.2 mmol/L): Immediately DECREASE basal dose by 20% to 40% and contact healthcare team.");
        res.getHypoglycemiaSafetyRules().add("Acute Hypoglycemia Treatment (Rule of 15): Administer 15-20g rapidly absorbed oral glucose (glucose tablets, 4 oz juice). Recheck in 15 minutes.");
        res.getHypoglycemiaSafetyRules().add("Prescribe ready-to-use rescue glucagon (nasal powder or autoinjector) for all insulin-treated patients.");
        // 4. Overbasalization Check & Prandial Progression (Fig. 8 Footnote k)
        // Overbasalization defined as basal >0.5 U/kg/day or BeAM score (bedtime BG - fasting BG) >50 mg/dL
        double overbasalThreshold = weightKg * 0.5;
        if (calculatedDose > overbasalThreshold || isAlreadyOnInsulin) {
            res.setOverbasalizationDetected(true);
            res.setPrandialInsulinGuidance("OVERBASALIZATION WARNING: If basal insulin requirement exceeds 0.5 U/kg/day (" + (int)overbasalThreshold + " U/day) or BeAM score >50 mg/dL, continuing to escalate basal insulin increases hypoglycemia and weight gain without improving daytime control. Progress to Stepwise Prandial Insulin: Initiate rapid-acting insulin analog (Aspart, Lispro, Glulisine) with the largest meal of the day at 10% of basal dose or 5 Units. Titrate by 10-20% every 2-3 days.");
        } else {
            res.setOverbasalizationDetected(false);
            res.setPrandialInsulinGuidance("Basal insulin is the primary insulin modality. If postprandial glucose remains elevated despite optimized fasting glucose, consider adding a GLP-1 RA or stepwise prandial insulin.");
        }
        // 5. Co-Therapy & Safety Directives (Fig. 8 Footnotes a, d, h)
        res.getCoTherapyDirectives().add("DISCONTINUE SULFONYLUREA / GLINIDE: Sulfonylureas must be stopped when initiating basal insulin to prevent dangerous compounding of hypoglycemia risk.");
        res.getCoTherapyDirectives().add("BASAL ANALOG PREFERRED: Second-generation basal analogs (Glargine U-300 or Degludec) provide flatter pharmacokinetic profiles and significantly lower nocturnal hypoglycemia rates than NPH.");
        res.getCoTherapyDirectives().add("CONTINUE METFORMIN / SGLT2i / GLP-1 RA: Metformin maintains insulin sensitivity; SGLT2i and GLP-1 RA mitigate insulin-induced weight gain and provide organ protection.");
        return res;
    }
}
