package com.cdss.t2d.rules.facts;

public class LifestyleFact {
    private Double weightKg;
    private Double heightCm;
    private Double bmi;
    private String bmiClassification; // NORMAL, OVERWEIGHT, OBESE_I, OBESE_II, OBESE_III
    private String targetWeightLoss;
    private boolean obesityPharmacotherapyEligible;

    public LifestyleFact() {}

    public LifestyleFact(Double weightKg, Double heightCm, Double bmi) {
        this.weightKg = weightKg;
        this.heightCm = heightCm;
        this.bmi = bmi;
        calculateBmi();
    }

    public void calculateBmi() {
        if (bmi == null && weightKg != null && heightCm != null && heightCm > 0) {
            double hM = heightCm / 100.0;
            bmi = Math.round((weightKg / (hM * hM)) * 10.0) / 10.0;
        }

        if (bmi != null) {
            if (bmi >= 40.0) {
                bmiClassification = "OBESE_III";
                targetWeightLoss = "≥10% to 15%";
                obesityPharmacotherapyEligible = true;
            } else if (bmi >= 35.0) {
                bmiClassification = "OBESE_II";
                targetWeightLoss = "≥10% to 15%";
                obesityPharmacotherapyEligible = true;
            } else if (bmi >= 30.0) {
                bmiClassification = "OBESE_I";
                targetWeightLoss = "≥10% to 15%";
                obesityPharmacotherapyEligible = true;
            } else if (bmi >= 27.0) {
                bmiClassification = "OVERWEIGHT_COMORBID";
                targetWeightLoss = "≥7% to 10%";
                obesityPharmacotherapyEligible = true; // In T2D adults with BMI >= 27
            } else if (bmi >= 25.0) {
                bmiClassification = "OVERWEIGHT";
                targetWeightLoss = "≥5% to 7%";
                obesityPharmacotherapyEligible = false;
            } else {
                bmiClassification = "NORMAL";
                targetWeightLoss = "Weight maintenance";
                obesityPharmacotherapyEligible = false;
            }
        } else {
            bmiClassification = "UNKNOWN";
        }
    }

    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; calculateBmi(); }

    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; calculateBmi(); }

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; calculateBmi(); }

    public String getBmiClassification() { return bmiClassification; }
    public void setBmiClassification(String bmiClassification) { this.bmiClassification = bmiClassification; }

    public String getTargetWeightLoss() { return targetWeightLoss; }
    public void setTargetWeightLoss(String targetWeightLoss) { this.targetWeightLoss = targetWeightLoss; }

    public boolean isObesityPharmacotherapyEligible() { return obesityPharmacotherapyEligible; }
    public void setObesityPharmacotherapyEligible(boolean obesityPharmacotherapyEligible) { this.obesityPharmacotherapyEligible = obesityPharmacotherapyEligible; }

    public boolean isOverweightOrObese() {
        return bmi != null && bmi >= 25.0;
    }
}
