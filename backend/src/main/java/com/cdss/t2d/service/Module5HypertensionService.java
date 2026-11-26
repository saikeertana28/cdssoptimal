package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 5: ASCVD Risk Reduction Algorithm: Hypertension
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 5 (p. 503)
 */
@Service
public class Module5HypertensionService {

    public static class Module5ResultDTO {
        private String bpClassification;
        private String targetBp;
        private String initialTherapyRecommendation;
        private List<String> addOnTherapySteps = new ArrayList<>();
        private List<String> cautionsAndContraindications = new ArrayList<>();
        private List<String> lifestyleGuidance = new ArrayList<>();
        private boolean resistantHypertensionFlagged;

        public String getBpClassification() { return bpClassification; }
        public void setBpClassification(String bpClassification) { this.bpClassification = bpClassification; }

        public String getTargetBp() { return targetBp; }
        public void setTargetBp(String targetBp) { this.targetBp = targetBp; }

        public String getInitialTherapyRecommendation() { return initialTherapyRecommendation; }
        public void setInitialTherapyRecommendation(String initialTherapyRecommendation) { this.initialTherapyRecommendation = initialTherapyRecommendation; }

        public List<String> getAddOnTherapySteps() { return addOnTherapySteps; }
        public void setAddOnTherapySteps(List<String> addOnTherapySteps) { this.addOnTherapySteps = addOnTherapySteps; }

        public List<String> getCautionsAndContraindications() { return cautionsAndContraindications; }
        public void setCautionsAndContraindications(List<String> cautionsAndContraindications) { this.cautionsAndContraindications = cautionsAndContraindications; }

        public List<String> getLifestyleGuidance() { return lifestyleGuidance; }
        public void setLifestyleGuidance(List<String> lifestyleGuidance) { this.lifestyleGuidance = lifestyleGuidance; }

        public boolean isResistantHypertensionFlagged() { return resistantHypertensionFlagged; }
        public void setResistantHypertensionFlagged(boolean resistantHypertensionFlagged) { this.resistantHypertensionFlagged = resistantHypertensionFlagged; }
    }

    public Module5ResultDTO evaluateHypertension(AssessmentSubmissionDTO dto) {
        Module5ResultDTO res = new Module5ResultDTO();

        Integer sbp = dto.getSystolicBp();
        Integer dbp = dto.getDiastolicBp();
        Double uacr = dto.getUacrMgG();
        Double egfr = dto.getEgfr();
        boolean hasAlbuminuria = (uacr != null && uacr >= 30.0);
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        boolean hasStroke = Boolean.TRUE.equals(dto.getHasStrokeOrTia());
        boolean hasCkd = Boolean.TRUE.equals(dto.getHasCkd()) || (egfr != null && egfr < 60.0);
        boolean isFrail = Boolean.TRUE.equals(dto.getLimitedLifeExpectancy());

        // 1. Individualized BP Target (Fig. 5 Footnote b)
        if (isFrail) {
            res.setTargetBp("<140/90 mmHg (Relaxed target due to frailty, orthostatic vulnerability, or limited life expectancy).");
        } else if (hasAlbuminuria || hasAscvd || hasStroke || hasCkd) {
            res.setTargetBp("<120/70 mmHg (Intensive target considered for adults with micro/macroalbuminuria, established ASCVD, stroke/TIA, or diabetic kidney disease).");
        } else {
            res.setTargetBp("<130/80 mmHg (Standard AACE target for the majority of adults with T2D).");
        }

        // 2. BP Staging
        if (sbp == null || dbp == null) {
            res.setBpClassification("BP NOT ASSESSED");
            res.setInitialTherapyRecommendation("Blood pressure measurement is required to evaluate hypertensive cardiovascular risk.");
            return res;
        }

        if (sbp < 120 && dbp < 80) {
            res.setBpClassification("OPTIMAL / NORMAL BP (" + sbp + "/" + dbp + " mmHg)");
            res.setInitialTherapyRecommendation("Blood pressure is within target. Maintain healthy lifestyle; reassess at each clinical encounter.");
        } else if (sbp <= 129 && dbp < 80) {
            res.setBpClassification("ELEVATED BP (" + sbp + "/" + dbp + " mmHg)");
            res.setInitialTherapyRecommendation("Implement nonpharmacological lifestyle therapy (DASH diet, sodium reduction, physical activity, weight loss).");
        } else if (sbp >= 150 || dbp >= 100) {
            res.setBpClassification("STAGE 2 HYPERTENSION - MARKED ELEVATION (" + sbp + "/" + dbp + " mmHg)");
            if (hasAlbuminuria) {
                res.setInitialTherapyRecommendation("INITIAL DUAL THERAPY MANDATED: Baseline SBP >150 and/or DBP >100 mmHg with albuminuria. Start ARB (or ACEi) PLUS Dihydropyridine Calcium Channel Blocker (Amlodipine 5-10 mg) OR Thiazide-like Diuretic (Chlorthalidone 12.5-25 mg / Indapamide).");
            } else {
                res.setInitialTherapyRecommendation("INITIAL DUAL THERAPY RECOMMENDED: Baseline SBP >150 and/or DBP >100 mmHg. Initiate 2 first-line agents of different classes: ARB (or ACEi) + Dihydropyridine CCB or Thiazide-like diuretic.");
            }
        } else {
            // Stage 1: SBP 130-149 or DBP 80-99
            res.setBpClassification("STAGE 1 HYPERTENSION (" + sbp + "/" + dbp + " mmHg)");
            if (hasAlbuminuria) {
                res.setInitialTherapyRecommendation("FIRST-LINE THERAPY: ARB or ACE inhibitor is mandatory as first-line due to demonstrated nephroprotective delay in CKD progression (e.g., Losartan 50-100 mg, Telmisartan 40-80 mg, or Lisinopril 10-20 mg).");
            } else {
                res.setInitialTherapyRecommendation("FIRST-LINE THERAPY: ARB or ACE inhibitor (preferred), or Dihydropyridine CCB (Amlodipine 5 mg), or Thiazide-like diuretic (Chlorthalidone 12.5-25 mg).");
            }
        }

        // 3. Stepwise Add-on Titration every 2-3 months (Fig. 5 Sequence)
        res.getAddOnTherapySteps().add("Step 2 (If not at goal on monotherapy): Add Dihydropyridine CCB (Amlodipine 5-10 mg QD) OR Thiazide-like diuretic (Chlorthalidone 12.5-25 mg or Indapamide 1.25-2.5 mg QD; preferred over HCTZ due to superior 24h duration and CV reduction).");
        res.getAddOnTherapySteps().add("Step 3 (Triple Therapy): ARB/ACEi + Dihydropyridine CCB + Thiazide-like Diuretic titrated to maximal tolerated doses.");
        res.getAddOnTherapySteps().add("Step 4 (Resistant Hypertension >140/90 on 3 agents): Add Mineralocorticoid Receptor Antagonist (Spironolactone 25-50 mg or Eplerenone) with frequent potassium/creatinine monitoring; or Combined Alpha-Beta Blocker (Carvedilol 12.5-25 mg BID / Labetalol); or Beta-1 Selective Blocker (Nebivolol).");
        res.getAddOnTherapySteps().add("Step 5 (Refractory Add-ons): Central alpha-2 agonist (Clonidine), Peripheral alpha-1 blocker (Doxazosin), or Hydralazine.");

        // Special Finerenone Cardiorenal note
        if (hasAlbuminuria && egfr != null && egfr >= 25.0) {
            res.getAddOnTherapySteps().add("Non-Steroidal MRA Note: Finerenone (10-20 mg QD) is indicated for CKD in T2D with UACR ≥30 mg/g and eGFR ≥25 mL/min; it provides cardiorenal protection and mild ancillary blood pressure lowering (1.5-3 mmHg SBP).");
        }

        // 4. Safety Guardrails & Contraindications (Fig. 5 Footnotes c, f)
        res.getCautionsAndContraindications().add("CRITICAL GUARDRAIL: ACE inhibitors and ARBs must NEVER be used concomitantly or with direct renin inhibitors (aliskiren) due to increased risk of hyperkalemia, syncope, and acute kidney injury without cardiovascular benefit (ONTARGET trial).");
        res.getCautionsAndContraindications().add("PREGNANCY CONTRAINDICATION: ACE inhibitors, ARBs, and MRAs are strictly contraindicated in pregnancy and women of childbearing potential without reliable contraception due to severe fetopathy and renal dysgenesis.");
        res.getCautionsAndContraindications().add("ELECTROLYTE MONITORING: Check serum creatinine and potassium within 1-2 weeks after initiating or titrating an ACEi, ARB, diuretic, or MRA.");

        // 5. Lifestyle Guidance
        res.getLifestyleGuidance().add("Sodium Restriction: Target <2,300 mg/day (ideally <1,500 mg/day in hypertension).");
        res.getLifestyleGuidance().add("DASH / Mediterranean Dietary Pattern: Emphasize potassium-rich fresh fruits, vegetables, whole grains, and low-fat dairy.");
        res.getLifestyleGuidance().add("Weight Reduction: Each 1 kg reduction in body weight produces ~1 mmHg drop in SBP.");

        return res;
    }
}
