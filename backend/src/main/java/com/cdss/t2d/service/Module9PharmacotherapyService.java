package com.cdss.t2d.service;

import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Module 9: Profiles of Pharmacotherapy for Type 2 Diabetes
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 9 (p. 507)
 */
@Service
public class Module9PharmacotherapyService {

    public static class DrugClassProfile {
        private String classCode;
        private String className;
        private String representativeDrugs;
        private String glycemicEfficacy; // ++, ++/+++, ++/++++, ++++
        private String maceEffect;       // BENEFIT, NEUTRAL
        private String strokeEffect;     // BENEFIT, NEUTRAL
        private String chfEffect;        // BENEFIT, POTENTIAL_BENEFIT, CONTRAINDICATED, AVOID, NEUTRAL
        private String ckdEffect;        // BENEFIT, NEUTRAL
        private String renalConsiderations;
        private String hypoglycemiaRisk; // NEUTRAL, LOW_TO_MODERATE, MODERATE_TO_HIGH
        private String weightEffect;     // LOSS, MILD_LOSS, SLIGHT_LOSS, NEUTRAL, GAIN
        private String masldEffect;      // BENEFIT, POTENTIAL_BENEFIT, NEUTRAL
        private String giSymptoms;       // NONE, MILD_TO_MODERATE, MODERATE
        private String otherSafetyConsiderations;
        private String costCategory;     // $, $$, $$$, $$$$

        public DrugClassProfile(String classCode, String className, String representativeDrugs,
                                String glycemicEfficacy, String maceEffect, String strokeEffect,
                                String chfEffect, String ckdEffect, String renalConsiderations,
                                String hypoglycemiaRisk, String weightEffect, String masldEffect,
                                String giSymptoms, String otherSafetyConsiderations, String costCategory) {
            this.classCode = classCode;
            this.className = className;
            this.representativeDrugs = representativeDrugs;
            this.glycemicEfficacy = glycemicEfficacy;
            this.maceEffect = maceEffect;
            this.strokeEffect = strokeEffect;
            this.chfEffect = chfEffect;
            this.ckdEffect = ckdEffect;
            this.renalConsiderations = renalConsiderations;
            this.hypoglycemiaRisk = hypoglycemiaRisk;
            this.weightEffect = weightEffect;
            this.masldEffect = masldEffect;
            this.giSymptoms = giSymptoms;
            this.otherSafetyConsiderations = otherSafetyConsiderations;
            this.costCategory = costCategory;
        }

        public String getClassCode() { return classCode; }
        public String getClassName() { return className; }
        public String getRepresentativeDrugs() { return representativeDrugs; }
        public String getGlycemicEfficacy() { return glycemicEfficacy; }
        public String getMaceEffect() { return maceEffect; }
        public String getStrokeEffect() { return strokeEffect; }
        public String getChfEffect() { return chfEffect; }
        public String getCkdEffect() { return ckdEffect; }
        public String getRenalConsiderations() { return renalConsiderations; }
        public String getHypoglycemiaRisk() { return hypoglycemiaRisk; }
        public String getWeightEffect() { return weightEffect; }
        public String getMasldEffect() { return masldEffect; }
        public String getGiSymptoms() { return giSymptoms; }
        public String getOtherSafetyConsiderations() { return otherSafetyConsiderations; }
        public String getCostCategory() { return costCategory; }
    }

    private final Map<String, DrugClassProfile> profileMap = new LinkedHashMap<>();

    public Module9PharmacotherapyService() {
        initProfiles();
    }

    private void initProfiles() {
        // 1. Metformin
        profileMap.put("METFORMIN", new DrugClassProfile(
                "METFORMIN", "Biguanides (Metformin)", "Metformin IR/ER",
                "++ (1.0–1.5%)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "eGFR 30–44: max 1000 mg/d. <30: STOP.",
                "NEUTRAL", "SLIGHT_LOSS", "NEUTRAL",
                "Mild–Mod (GI)",
                "Monitor B12 long term.", "$"
        ));

        // 2. GLP-1 RA
        profileMap.put("GLP1_RA", new DrugClassProfile(
                "GLP1_RA", "GLP-1 Receptor Agonists", "Semaglutide, Dulaglutide, Liraglutide",
                "++/+++ (1.5–2.0%)", "BENEFIT",
                "BENEFIT", "POTENTIAL_BENEFIT (HFpEF)",
                "BENEFIT (FLOW)",
                "No adjustment (Sema/Dula). Avoid Exenatide if eGFR <45.",
                "NEUTRAL", "LOSS (10–15%)",
                "BENEFIT (MASH)",
                "Moderate (GI)",
                "Avoid in MTC/MEN2. Stop DPP-4i.", "$$$"
        ));

        // 3. GIP / GLP-1 RA
        profileMap.put("GIP_GLP1_RA", new DrugClassProfile(
                "GIP_GLP1_RA", "Dual GIP/GLP-1 RA", "Tirzepatide",
                "++/++++ (2.0–2.5%)", "BENEFIT",
                "BENEFIT", "POTENTIAL_BENEFIT (HFpEF)",
                "BENEFIT",
                "No renal adjustment needed.",
                "NEUTRAL", "LOSS (15–21%)",
                "BENEFIT (MASH)",
                "Moderate (GI)",
                "OSA benefit. Avoid in MTC/MEN2. Stop DPP-4i.", "$$$"
        ));

        // 4. SGLT2i
        profileMap.put("SGLT2I", new DrugClassProfile(
                "SGLT2I", "SGLT2 Inhibitors", "Empagliflozin, Dapagliflozin, Canagliflozin",
                "++ (0.7–1.0%)",
                "BENEFIT", "BENEFIT",
                "BENEFIT (HF)",
                "BENEFIT (CKD)",
                "Start down to eGFR ≥20 for HF/CKD.",
                "NEUTRAL", "MILD_LOSS (2–3 kg)",
                "POTENTIAL_BENEFIT",
                "NONE",
                "Genital infection, eDKA (hold pre-op).", "$$$"
        ));

        // 5. TZD
        profileMap.put("TZD", new DrugClassProfile(
                "TZD", "Thiazolidinediones", "Pioglitazone",
                "++ (1.0–1.5%)", "BENEFIT (IRIS)",
                "BENEFIT (Stroke)",
                "CONTRAINDICATED in HF", "NEUTRAL",
                "No renal adjustment.",
                "NEUTRAL", "GAIN",
                "BENEFIT (MASH)",
                "NONE",
                "Edema, fracture risk. Avoid in HF.", "$"
        ));

        // 6. DPP-4i
        profileMap.put("DPP4I", new DrugClassProfile(
                "DPP4I", "DPP-4 Inhibitors", "Linagliptin, Sitagliptin, Saxagliptin",
                "+/++ (0.5–0.8%)", "NEUTRAL", "NEUTRAL",
                "Saxagliptin: AVOID in HF", "NEUTRAL",
                "Linagliptin: no adj. Others: renal adj.",
                "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "NONE",
                "Do NOT combine with GLP-1 RA.", "$$"
        ));

        // 7. Sulfonylureas
        profileMap.put("SULFONYLUREA", new DrugClassProfile(
                "SULFONYLUREA", "Sulfonylureas", "Glimepiride, Glipizide, Gliclazide",
                "++/+++ (high)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Avoid Glyburide in CKD; higher hypo risk.",
                "MOD–HIGH", "GAIN (2–4 kg)", "NEUTRAL",
                "NONE",
                "Avoid in elderly / hypo risk.", "$"
        ));

        // 8. Glinides
        profileMap.put("GLN", new DrugClassProfile(
                "GLN", "Glinides", "Repaglinide, Nateglinide",
                "+/++", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Repaglinide OK with caution in CKD.",
                "LOW–MOD", "GAIN", "NEUTRAL",
                "NONE",
                "Take with meals; skip if meal missed.", "$$"
        ));

        // 9. Alpha-Glucosidase Inhibitors
        profileMap.put("AGI", new DrugClassProfile(
                "AGI", "Alpha-Glucosidase Inhibitors", "Acarbose, Miglitol",
                "+/++ (0.5–0.8%)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Avoid if eGFR <25 or Cr >2.0.",
                "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Moderate (GI gas)",
                "Treat hypo with pure glucose (dextrose).", "$$"
        ));

        // 10. Insulin
        profileMap.put("INSULIN", new DrugClassProfile(
                "INSULIN", "Insulins", "Glargine, Degludec, Aspart, Lispro",
                "++++ (highest)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Lower dose in CKD (hypo risk).",
                "MOD–HIGH", "GAIN", "POTENTIAL_BENEFIT",
                "NONE",
                "Educate on SMBG/CGM & Rule of 15.", "$"
        ));
    }

    public List<DrugClassProfile> getAllProfiles() {
        return new ArrayList<>(profileMap.values());
    }

    public DrugClassProfile getProfile(String classCode) {
        return profileMap.get(classCode.toUpperCase());
    }
}
