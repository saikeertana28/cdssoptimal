package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 10: Profiles of Pharmacotherapy for Obesity
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 10 (p. 508)
 */
@Service
public class Module10ObesityService {

    public static class Module10ResultDTO {
        private boolean isObesityPharmacotherapyEligible;
        private String bmiClassification;
        private Double bmi;
        private String weightLossTarget;
        private List<ObesityMedOptionDTO> rankedMedications = new ArrayList<>();
        private List<String> mandatorySafetyContraindications = new ArrayList<>();
        private String lifestyleFoundationSummary;

        public boolean isObesityPharmacotherapyEligible() { return isObesityPharmacotherapyEligible; }
        public void setObesityPharmacotherapyEligible(boolean obesityPharmacotherapyEligible) { isObesityPharmacotherapyEligible = obesityPharmacotherapyEligible; }

        public String getBmiClassification() { return bmiClassification; }
        public void setBmiClassification(String bmiClassification) { this.bmiClassification = bmiClassification; }

        public Double getBmi() { return bmi; }
        public void setBmi(Double bmi) { this.bmi = bmi; }

        public String getWeightLossTarget() { return weightLossTarget; }
        public void setWeightLossTarget(String weightLossTarget) { this.weightLossTarget = weightLossTarget; }

        public List<ObesityMedOptionDTO> getRankedMedications() { return rankedMedications; }
        public void setRankedMedications(List<ObesityMedOptionDTO> rankedMedications) { this.rankedMedications = rankedMedications; }

        public List<String> getMandatorySafetyContraindications() { return mandatorySafetyContraindications; }
        public void setMandatorySafetyContraindications(List<String> mandatorySafetyContraindications) { this.mandatorySafetyContraindications = mandatorySafetyContraindications; }

        public String getLifestyleFoundationSummary() { return lifestyleFoundationSummary; }
        public void setLifestyleFoundationSummary(String lifestyleFoundationSummary) { this.lifestyleFoundationSummary = lifestyleFoundationSummary; }
    }

    public static class ObesityMedOptionDTO {
        private String drugName;
        private String drugClass;
        private String expectedWeightLossPercent;
        private String startingAndMaxDose;
        private String tierRanking; // TIER_1_HIGHEST_EFFICACY, TIER_2_HIGH_EFFICACY, TIER_3_MODERATE, SHORT_TERM
        private String cardiometabolicBenefits;
        private String contraindicationsSummary;

        public ObesityMedOptionDTO() {}

        public ObesityMedOptionDTO(String drugName, String drugClass, String expectedWeightLossPercent,
                                   String startingAndMaxDose, String tierRanking,
                                   String cardiometabolicBenefits, String contraindicationsSummary) {
            this.drugName = drugName;
            this.drugClass = drugClass;
            this.expectedWeightLossPercent = expectedWeightLossPercent;
            this.startingAndMaxDose = startingAndMaxDose;
            this.tierRanking = tierRanking;
            this.cardiometabolicBenefits = cardiometabolicBenefits;
            this.contraindicationsSummary = contraindicationsSummary;
        }

        public String getDrugName() { return drugName; }
        public String getDrugClass() { return drugClass; }
        public String getExpectedWeightLossPercent() { return expectedWeightLossPercent; }
        public String getStartingAndMaxDose() { return startingAndMaxDose; }
        public String getTierRanking() { return tierRanking; }
        public String getCardiometabolicBenefits() { return cardiometabolicBenefits; }
        public String getContraindicationsSummary() { return contraindicationsSummary; }
    }

    public Module10ResultDTO evaluateObesity(AssessmentSubmissionDTO dto) {
        Module10ResultDTO res = new Module10ResultDTO();

        Double weightKg = dto.getWeightKg();
        Double heightCm = dto.getHeightCm();
        Double bmi = dto.getBmi();

        if (bmi == null && weightKg != null && heightCm != null && heightCm > 0) {
            double hM = heightCm / 100.0;
            bmi = Math.round((weightKg / (hM * hM)) * 10.0) / 10.0;
        }
        res.setBmi(bmi);

        if (bmi == null) {
            res.setObesityPharmacotherapyEligible(false);
            res.setBmiClassification("BMI NOT ASSESSED");
            res.setLifestyleFoundationSummary("Height and weight required to assess adiposity-based chronic disease.");
            return res;
        }

        boolean hasComplications = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk()) ||
                                   Boolean.TRUE.equals(dto.getHasHeartFailure()) ||
                                   Boolean.TRUE.equals(dto.getHasCkd()) ||
                                   Boolean.TRUE.equals(dto.getHasMasldOrMash()) ||
                                   (dto.getCurrentA1c() != null && dto.getCurrentA1c() >= 6.5) ||
                                   (dto.getSystolicBp() != null && dto.getSystolicBp() >= 130);

        if (bmi >= 30.0) {
            res.setObesityPharmacotherapyEligible(true);
            res.setBmiClassification("CLASS " + (bmi >= 40 ? "III" : bmi >= 35 ? "II" : "I") + " OBESITY (BMI " + bmi + ")");
            res.setWeightLossTarget("≥10–15% weight loss");
        } else if (bmi >= 27.0 && hasComplications) {
            res.setObesityPharmacotherapyEligible(true);
            res.setBmiClassification("OVERWEIGHT + COMORBIDITY (BMI " + bmi + ")");
            res.setWeightLossTarget("≥7–10% weight loss");
        } else {
            res.setObesityPharmacotherapyEligible(false);
            res.setBmiClassification(bmi < 25.0 ? "NORMAL WEIGHT (BMI " + bmi + ")" : "OVERWEIGHT (BMI " + bmi + ")");
            res.setWeightLossTarget("Weight maintenance");
            res.setLifestyleFoundationSummary("Diet and exercise; obesity drugs not indicated.");
            return res;
        }
        // Rank Anti-Obesity Pharmacotherapies (Fig. 10 Hierarchy)
        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Tirzepatide (Zepbound / Mounjaro)",
                "Dual GIP/GLP-1 RA",
                "15–21% loss",
                "2.5 mg → 10–15 mg weekly",
                "TIER_1_HIGHEST_EFFICACY",
                "Strong A1C drop, OSA (SURMOUNT-OSA), MASLD, BP.",
                "Avoid in MTC/MEN2 & pregnancy."
        ));
        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Semaglutide 2.4 mg (Wegovy)",
                "GLP-1 RA",
                "10–15% loss",
                "0.25 mg → 2.4 mg weekly",
                "TIER_1_HIGHEST_EFFICACY",
                "20% MACE drop (SELECT); HFpEF & MASH benefit.",
                "Avoid in MTC/MEN2 & pregnancy."
        ));

        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Liraglutide 3.0 mg (Saxenda)",
                "GLP-1 RA",
                "6–8% loss",
                "0.6 mg → 3.0 mg daily",
                "TIER_2_HIGH_EFFICACY",
                "CV safety (LEADER); slows prediabetes progression.",
                "Avoid in MTC/MEN2; daily injection."
        ));

        // Mandatory Safety Warnings (Fig. 10 Footnote c)
        res.getMandatorySafetyContraindications().add("PREGNANCY CONTRAINDICATION: Stop all anti-obesity drugs in pregnancy/breastfeeding.");
        res.getMandatorySafetyContraindications().add("No incretin duplication: stop DPP-4i when starting GLP-1 / Tirzepatide.");

        res.setLifestyleFoundationSummary("Pair with 500–750 kcal/day deficit and resistance training.");

        return res;
    }
}
