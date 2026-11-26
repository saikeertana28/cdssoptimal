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
                "METFORMIN", "Biguanides (Metformin)", "Metformin IR/ER (Glucophage)",
                "++ (~1.0-1.5% A1C lowering)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Decrease dose if eGFR 30-44 mL/min (max 1000 mg/d). Strictly CONTRAINDICATED if eGFR <30 mL/min (lactic acidosis danger).",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "SLIGHT_LOSS", "NEUTRAL",
                "MILD_TO_MODERATE (Diarrhea, nausea, bloating; mitigate with meal intake and titration)",
                "Vitamin B12 deficiency with long-term use (monitor levels periodically).", "$"
        ));

        // 2. GLP-1 RA
        profileMap.put("GLP1_RA", new DrugClassProfile(
                "GLP1_RA", "GLP-1 Receptor Agonists", "Semaglutide (Ozempic/Rybelsus), Dulaglutide (Trulicity), Liraglutide (Victoza)",
                "++/+++ (1.5-2.0% A1C lowering)", "BENEFIT (Proven MACE-3 reduction: CV death, nonfatal MI, nonfatal stroke)",
                "BENEFIT (Significant ischemic stroke reduction)", "POTENTIAL_BENEFIT (Obesity-related HFpEF functional improvement)",
                "BENEFIT (Kidney disease progression delay, albuminuria reduction; FLOW trial)",
                "No dose adjustment for semaglutide or dulaglutide across CKD spectrum. Exenatide not recommended if eGFR <45 and contraindicated if eGFR <30.",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "LOSS (Profound weight reduction up to 10-15%)",
                "BENEFIT (MASH resolution, hepatic steatosis and fibrosis regression; SYNERGY/STEP data)",
                "MODERATE (Nausea, vomiting, diarrhea, constipation; titrate every 4 weeks to mitigate)",
                "CONTRAINDICATED in personal/family history of Medullary Thyroid Carcinoma (MTC) or MEN2. History of pancreatitis caution. Incretin duplication with DPP-4i strictly forbidden.", "$$$"
        ));

        // 3. GIP / GLP-1 RA
        profileMap.put("GIP_GLP1_RA", new DrugClassProfile(
                "GIP_GLP1_RA", "Dual GIP/GLP-1 Receptor Agonists", "Tirzepatide (Mounjaro)",
                "++/++++ (Superior A1C lowering up to 2.0-2.5%)", "BENEFIT (SURPASS-CVOT non-inferior/superior to dulaglutide for MACE)",
                "BENEFIT", "POTENTIAL_BENEFIT (SUMMIT trial demonstrated symptom/functional class improvement in HFpEF)",
                "BENEFIT (Preserves eGFR decline and reduces progression to macroalbuminuria)",
                "No dosage adjustment necessary for renal impairment down to ESRD; monitor hydration.",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "LOSS (Maximum weight reduction up to 15-20.9%; SURMOUNT-2)",
                "POTENTIAL_BENEFIT (MASH resolution without fibrosis worsening)",
                "MODERATE (Gastrointestinal nausea, diarrhea, decreased appetite; gradual 4-week titration)",
                "OSA BENEFIT (SURMOUNT-OSA). Contraindicated in MTC/MEN2. Incretin duplication with DPP-4i strictly forbidden.", "$$$"
        ));

        // 4. SGLT2i
        profileMap.put("SGLT2I", new DrugClassProfile(
                "SGLT2I", "SGLT2 Inhibitors", "Empagliflozin (Jardiance), Dapagliflozin (Farxiga), Canagliflozin (Invokana)",
                "++ (0.7-1.0% A1C lowering; glycemic efficacy diminishes as eGFR falls)",
                "BENEFIT (Proven cardiovascular mortality and MACE benefit)", "BENEFIT (Canagliflozin hemorrhagic stroke / CV benefit)",
                "BENEFIT (Cornerstone therapy: 25-35% reduction in HF hospitalizations across HFrEF and HFpEF)",
                "BENEFIT (Primary renal outcome protection: slows eGFR loss, delays ESRD; CREDENCE, DAPA-CKD, EMPA-KIDNEY)",
                "Initiate down to eGFR ≥20 mL/min/1.73m² for cardiorenal protection; maintain down to dialysis.",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "MILD_LOSS (Caloric wasting via glucosuria; ~2-3 kg)",
                "POTENTIAL_BENEFIT (Reduces liver fat and intrahepatic lipid content)",
                "NONE (Well tolerated gastrointestinally)",
                "Genital mycotic infections, volume depletion, risk of Euglycemic DKA (hold 3-4 days prior to surgery or in acute illness/starvation).", "$$$"
        ));

        // 5. TZD
        profileMap.put("TZD", new DrugClassProfile(
                "TZD", "Thiazolidinediones", "Pioglitazone (Actos)",
                "++ (1.0-1.5% durable glycemic lowering)", "BENEFIT (Secondary ASCVD and stroke prevention; IRIS trial)",
                "BENEFIT (Significant ischemic stroke recurrence reduction)",
                "CONTRAINDICATED in NYHA Class III/IV Heart Failure (causes sodium/fluid retention, edema)", "NEUTRAL",
                "No dose adjustment required across renal impairment.",
                "NEUTRAL (Zero intrinsic hypoglycemia when used as monotherapy)", "GAIN (Fluid retention and subcutaneous fat deposition)",
                "BENEFIT (Biopsy-proven improvement in steatohepatitis and fibrosis in MASH)",
                "NONE",
                "Fracture risk in postmenopausal women, macular edema, potential bladder cancer signal. Start low (15 mg QD) and titrate slowly.", "$"
        ));

        // 6. DPP-4i
        profileMap.put("DPP4I", new DrugClassProfile(
                "DPP4I", "DPP-4 Inhibitors", "Linagliptin (Tradjenta), Sitagliptin (Januvia), Saxagliptin (Onglyza), Alogliptin (Nesina)",
                "+/++ (0.5-0.8% modest glycemic lowering)", "NEUTRAL (Cardiovascular safety confirmed in CVOTs)", "NEUTRAL",
                "Saxagliptin increases HF hospitalization risk; Alogliptin has potential warning. Sitagliptin/Linagliptin are neutral.", "NEUTRAL",
                "Linagliptin requires NO dose adjustment. Sitagliptin/Saxagliptin/Alogliptin require dose reduction in renal impairment.",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "NEUTRAL", "NEUTRAL",
                "NONE",
                "Rare bullous pemphigoid, severe joint pain/arthralgias. MANDATORY GUARDRAIL: Do not co-administer with GLP-1 RA or GIP/GLP-1 RA.", "$$"
        ));

        // 7. Sulfonylureas
        profileMap.put("SULFONYLUREA", new DrugClassProfile(
                "SULFONYLUREA", "Sulfonylureas", "Glimepiride (Amaryl), Glipizide (Glucotrol), Gliclazide",
                "++/+++ (Rapid initial A1C lowering; lacks durability)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Increased hypoglycemia risk in renal impairment. Glyburide strictly contraindicated in CKD.",
                "MODERATE_TO_HIGH (High risk of severe and prolonged hypoglycemia)", "GAIN (~2-4 kg)", "NEUTRAL",
                "NONE",
                "Accelerates beta-cell exhaustion. De-escalate or discontinue in elderly, renal disease, or upon insulin/GLP-1 initiation.", "$"
        ));

        // 8. Glinides
        profileMap.put("GLN", new DrugClassProfile(
                "GLN", "Meglitinides / Glinides", "Repaglinide (Prandin), Nateglinide (Starlix)",
                "+/++ (Short-acting secretagogue targeting postprandial glucose)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Repaglinide can be used in renal insufficiency with cautious titration.",
                "LOW_TO_MODERATE (Lower than SUs due to glucose-dependent duration)", "GAIN", "NEUTRAL",
                "NONE",
                "Requires dosing with each meal; risk of hypoglycemia if meal skipped.", "$$"
        ));

        // 9. Alpha-Glucosidase Inhibitors
        profileMap.put("AGI", new DrugClassProfile(
                "AGI", "Alpha-Glucosidase Inhibitors", "Acarbose (Precose), Miglitol (Glyset)",
                "+/++ (0.5-0.8% reduction in postprandial glucose)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Contraindicated if eGFR <25 mL/min/1.73m² or serum creatinine >2.0 mg/dL.",
                "NEUTRAL (Zero intrinsic hypoglycemia)", "NEUTRAL", "NEUTRAL",
                "MODERATE (Flatulence, diarrhea, abdominal distension due to colonic carbohydrate fermentation)",
                "Hypoglycemia (if combined with SU/insulin) must be treated with oral glucose (dextrose), not table sugar (sucrose).", "$$"
        ));

        // 10. Insulin
        profileMap.put("INSULIN", new DrugClassProfile(
                "INSULIN", "Insulins (Basal, Prandial, Premixed)", "Glargine (Lantus/Toujeo), Degludec (Tresiba), Aspart, Lispro",
                "++++ (Virtually unlimited glycemic efficacy; overcomes glucotoxicity)", "NEUTRAL", "NEUTRAL", "NEUTRAL", "NEUTRAL",
                "Hypoglycemia risk sharply elevated as eGFR falls due to reduced renal insulin clearance. Dose reduction required in advanced CKD.",
                "MODERATE_TO_HIGH (Highest risk of severe hypoglycemia)", "GAIN (Dose-dependent weight gain)", "POTENTIAL_BENEFIT (Reversal of hepatic glucotoxicity)",
                "NONE",
                "Mandatory patient education on injection technique, glucose self-monitoring/CGM, and fast-acting carbohydrate rescue.", "$"
        ));
    }

    public List<DrugClassProfile> getAllProfiles() {
        return new ArrayList<>(profileMap.values());
    }

    public DrugClassProfile getProfile(String classCode) {
        return profileMap.get(classCode.toUpperCase());
    }
}
