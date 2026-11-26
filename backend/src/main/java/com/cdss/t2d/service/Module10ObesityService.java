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
            res.setBmiClassification("CLASS " + (bmi >= 40 ? "III (SEVERE)" : bmi >= 35 ? "II" : "I") + " OBESITY (BMI " + bmi + " kg/m²)");
            res.setWeightLossTarget("Target Weight Reduction: ≥10% to 15% total body weight loss to achieve glycemic remission and cardiorenal risk reduction.");
        } else if (bmi >= 27.0 && hasComplications) {
            res.setObesityPharmacotherapyEligible(true);
            res.setBmiClassification("OVERWEIGHT WITH ADIPOSITY-BASED COMPLICATIONS (BMI " + bmi + " kg/m² + T2D/CVD)");
            res.setWeightLossTarget("Target Weight Reduction: ≥7% to 10% total body weight loss to optimize cardiometabolic endpoints.");
        } else {
            res.setObesityPharmacotherapyEligible(false);
            res.setBmiClassification(bmi < 25.0 ? "NORMAL WEIGHT (BMI " + bmi + " kg/m²)" : "OVERWEIGHT WITHOUT COMORBIDITY (BMI " + bmi + " kg/m²)");
            res.setWeightLossTarget("Focus on weight maintenance and healthy lifestyle.");
            res.setLifestyleFoundationSummary("Prescribe medical nutrition therapy and structured exercise. Long-term anti-obesity pharmacotherapy not indicated at this BMI.");
            return res;
        }
        // Rank Anti-Obesity Pharmacotherapies (Fig. 10 Hierarchy)
        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Tirzepatide (Zepbound / Mounjaro)",
                "Dual GIP / GLP-1 Receptor Agonist",
                "Up to 15% - 20.9% mean weight loss (Highest Efficacy)",
                "Start 2.5 mg SQ weekly x 4 wks -> titrate by 2.5 mg every 4 wks -> target 10 mg or 15 mg weekly",
                "TIER_1_HIGHEST_EFFICACY",
                "Unsurpassed weight reduction, profound A1C lowering (up to 2.5%), improves obstructive sleep apnea (SURMOUNT-OSA), reduces blood pressure, improves MASLD.",
                "Contraindicated in MTC / MEN2 personal or family history; strictly contraindicated in pregnancy."
        ));
        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Semaglutide 2.4 mg (Wegovy)",
                "GLP-1 Receptor Agonist",
                "Up to 9.6% - 15% mean weight loss (Highest Efficacy)",
                "Start 0.25 mg SQ weekly x 4 wks -> 0.5 mg -> 1.0 mg -> 1.7 mg -> target 2.4 mg SQ weekly",
                "TIER_1_HIGHEST_EFFICACY",
                "SELECT trial: 20% reduction in MACE (CV death, MI, stroke) in overweight/obese adults; STEP-HFpEF functional improvement; MASH resolution.",
                "Contraindicated in MTC / MEN2; strictly contraindicated in pregnancy; history of pancreatitis caution."
        ));
        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Phentermine / Topiramate ER (Qsymia)",
                "Sympathomimetic Amine + Neurostabilizer",
                "Up to 8.6% - 9.3% mean weight loss",
                "Start 3.75/23 mg daily x 14 days -> 7.5/46 mg daily (maintenance) -> max 15/92 mg daily",
                "TIER_2_HIGH_EFFICACY",
                "Significant blood pressure and lipid improvements.",
                "STRICT TERATOGENICITY: Contraindicated in pregnancy (REMS program for fetal oral clefts). Avoid in glaucoma, hyperthyroidism, nephrolithiasis, or severe depression."
        ));

        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Liraglutide 3.0 mg (Saxenda)",
                "GLP-1 Receptor Agonist",
                "Up to 6% - 8% mean weight loss",
                "Start 0.6 mg SQ daily x 1 wk -> titrate weekly by 0.6 mg -> max 3.0 mg SQ daily",
                "TIER_2_HIGH_EFFICACY",
                "Delays progression from prediabetes to T2D; CV safety established in LEADER.",
                "Contraindicated in MTC / MEN2; daily injection requirement."
        ));

        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Naltrexone ER / Bupropion ER (Contrave)",
                "Opioid Antagonist + Aminoketone Antidepressant",
                "Up to 5% - 6% mean weight loss",
                "Start 1 tab (8/90 mg) daily -> titrate weekly to 2 tabs BID (32/360 mg/day)",
                "TIER_3_MODERATE_EFFICACY",
                "Suppresses appetite and food cravings; favorable in patients with emotional eating or smoking cessation goals.",
                "Contraindicated in seizure disorders, uncontrolled hypertension, chronic opioid use, bulimia/anorexia. FDA Black Box warning for suicidality."
        ));

        res.getRankedMedications().add(new ObesityMedOptionDTO(
                "Phentermine Monotherapy (Adipex-P)",
                "Centrally Acting Sympathomimetic",
                "Short-term weight loss (~3-5%)",
                "15 mg to 37.5 mg daily before breakfast",
                "SHORT_TERM_ONLY (≤3 Months)",
                "Low cost generic option for initial rapid weight reduction.",
                "FDA approved for SHORT-TERM USE ONLY (≤3 months; Footnote a). Contraindicated in established ASCVD, uncontrolled HTN, arrhythmias, glaucoma, or history of drug abuse."
        ));

        // Mandatory Safety Warnings (Fig. 10 Footnote c)
        res.getMandatorySafetyContraindications().add("PREGNANCY CONTRAINDICATION: All approved anti-obesity medications are strictly contraindicated during pregnancy and breastfeeding. Confirm negative pregnancy status and prescribe reliable contraception in all women of childbearing potential.");
        res.getMandatorySafetyContraindications().add("INCRETIN DUPLICATION BLOCKER: If Tirzepatide or Semaglutide is prescribed for obesity/T2D, discontinue any active DPP-4 inhibitor immediately.");

        res.setLifestyleFoundationSummary("Pharmacotherapy must be combined with a 500-750 kcal/day nutritional deficit, behavioral coaching, and progressive resistance training to preserve lean skeletal muscle mass during weight loss.");

        return res;
    }
}
