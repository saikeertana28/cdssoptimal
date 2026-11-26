package com.cdss.t2d.rules.facts;

public class GlycemicFact {
    private Double currentA1c;
    private Double previousA1c;
    private Double targetA1c = 6.5;
    private Double targetRangeMin = 6.0;
    private Double targetRangeMax = 6.5;
    private Double a1cGap = 0.0;
    private Double bloodGlucoseMgDl;
    private Boolean catabolicSymptoms = false;
    private String hypoglycemiaHistory = "NONE"; // NONE, MODERATE, SEVERE, UNAWARENESS
    private String medicationAdherence = "HIGH";
    private String glycemicStatus = "AT_TARGET"; // AT_TARGET, ABOVE_TARGET, SIGNIFICANTLY_ABOVE, SEVERE_HYPERGLYCEMIA
    private String targetRationale;

    public GlycemicFact() {}

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getPreviousA1c() { return previousA1c; }
    public void setPreviousA1c(Double previousA1c) { this.previousA1c = previousA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getTargetRangeMin() { return targetRangeMin; }
    public void setTargetRangeMin(Double targetRangeMin) { this.targetRangeMin = targetRangeMin; }

    public Double getTargetRangeMax() { return targetRangeMax; }
    public void setTargetRangeMax(Double targetRangeMax) { this.targetRangeMax = targetRangeMax; }

    public Double getA1cGap() { return a1cGap; }
    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

    public Double getBloodGlucoseMgDl() { return bloodGlucoseMgDl; }
    public void setBloodGlucoseMgDl(Double bloodGlucoseMgDl) { this.bloodGlucoseMgDl = bloodGlucoseMgDl; }

    public Boolean getCatabolicSymptoms() { return catabolicSymptoms; }
    public void setCatabolicSymptoms(Boolean catabolicSymptoms) { this.catabolicSymptoms = catabolicSymptoms; }

    public String getHypoglycemiaHistory() { return hypoglycemiaHistory; }
    public void setHypoglycemiaHistory(String hypoglycemiaHistory) { this.hypoglycemiaHistory = hypoglycemiaHistory; }

    public String getMedicationAdherence() { return medicationAdherence; }
    public void setMedicationAdherence(String medicationAdherence) { this.medicationAdherence = medicationAdherence; }

    public String getGlycemicStatus() { return glycemicStatus; }
    public void setGlycemicStatus(String glycemicStatus) { this.glycemicStatus = glycemicStatus; }

    public String getTargetRationale() { return targetRationale; }
    public void setTargetRationale(String targetRationale) { this.targetRationale = targetRationale; }

    public boolean isSevereHyperglycemia() {
        return (currentA1c != null && currentA1c >= 10.0)
                || (bloodGlucoseMgDl != null && bloodGlucoseMgDl >= 300.0)
                || Boolean.TRUE.equals(catabolicSymptoms);
    }

    public boolean hasSevereHypoglycemiaRisk() {
        return "SEVERE".equalsIgnoreCase(hypoglycemiaHistory) || "UNAWARENESS".equalsIgnoreCase(hypoglycemiaHistory);
    }

    public boolean isAboveTarget() {
        return a1cGap != null && a1cGap > 0.0;
    }

    public boolean isSignificantlyAboveTarget() {
        return a1cGap != null && a1cGap >= 1.5;
    }
}
