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
            res.setClinicalTrigger("SEVERE_HYPERGLYCEMIA (A1C ≥10% or BG ≥300 mg/dL)");
        } else if (isAlreadyOnInsulin) {
            res.setInsulinIndicated(true);
            res.setClinicalTrigger("MAINTENANCE_AND_TITRATION (on insulin)");
        } else if (significantGap) {
            res.setInsulinIndicated(true);
            res.setClinicalTrigger("UNMET_GLYCEMIC_GOALS (A1C gap ≥1.5%)");
        } else {
            res.setInsulinIndicated(false);
            res.setClinicalTrigger("NOT_CURRENTLY_INDICATED");
            res.setTitrationProtocol("Continue non-insulin therapy.");
            return res;
        }
        // 1. Starting Basal Insulin Regimen (Fig. 8 Weight-Based Calculation)
        double dosePerKg;
        if (a1c < 8.0) {
            dosePerKg = 0.15; // midpoint of 0.1 - 0.2 U/kg/day
            res.setStartingBasalRegimen("Glargine or Degludec: 0.1–0.2 U/kg/day");
        } else {
            dosePerKg = 0.25; // midpoint of 0.2 - 0.3 U/kg/day
            res.setStartingBasalRegimen("Glargine or Degludec: 0.2–0.3 U/kg/day");
        }
        double calculatedDose = Math.round(weightKg * dosePerKg);
        res.setCalculatedStartingDoseUnits(calculatedDose);
        // 2. Basal Titration Algorithm (Fig. 8 Fixed vs. Adjustable)
        res.setTitrationProtocol("Titrate q2–5 days; goal FBG 80–130 mg/dL:");
        res.getAdjustableTitrationSteps().add("Fixed: +2 U every 2–5 days until at goal.");
        res.getAdjustableTitrationSteps().add("FBG >180 mg/dL: +20% dose.");
        res.getAdjustableTitrationSteps().add("FBG 140–180 mg/dL: +10% dose.");
        res.getAdjustableTitrationSteps().add("FBG 110–139 mg/dL: +1 U.");
        // 3. Fasting Hypoglycemia Safety De-escalation (Fig. 8 Left Box)
        res.getHypoglycemiaSafetyRules().add("FBG <70 mg/dL: cut basal 10–20%.");
        res.getHypoglycemiaSafetyRules().add("FBG <40 mg/dL: cut basal 20–40%; call clinician.");
        res.getHypoglycemiaSafetyRules().add("Rule of 15: 15–20 g fast carbs; recheck in 15 min.");
        res.getHypoglycemiaSafetyRules().add("Prescribe rescue glucagon.");
        // 4. Overbasalization Check & Prandial Progression (Fig. 8 Footnote k)
        double overbasalThreshold = weightKg * 0.5;
        if (calculatedDose > overbasalThreshold || isAlreadyOnInsulin) {
            res.setOverbasalizationDetected(true);
            res.setPrandialInsulinGuidance("If basal >0.5 U/kg/d (" + (int)overbasalThreshold + " U) or BeAM >50 mg/dL: add prandial rapid-acting insulin (5 U or 10% of basal) at largest meal.");
        } else {
            res.setOverbasalizationDetected(false);
            res.setPrandialInsulinGuidance("If postprandial BG stays high after FBG control, add GLP-1 RA or prandial insulin.");
        }
        // 5. Co-Therapy & Safety Directives (Fig. 8 Footnotes a, d, h)
        res.getCoTherapyDirectives().add("DISCONTINUE SULFONYLUREA / glinide when starting insulin.");
        res.getCoTherapyDirectives().add("Prefer Glargine U-300 or Degludec (less nocturnal hypo).");
        res.getCoTherapyDirectives().add("Continue Metformin, SGLT2i, and/or GLP-1 RA.");
        return res;
    }
}
