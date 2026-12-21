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
            res.setTargetBp("<140/90 mmHg (relaxed — frailty)");
        } else if (hasAlbuminuria || hasAscvd || hasStroke || hasCkd) {
            res.setTargetBp("<120/70 mmHg (intensive — CKD/ASCVD/albuminuria)");
        } else {
            res.setTargetBp("<130/80 mmHg (standard T2D target)");
        }

        // 2. BP Staging
        if (sbp == null || dbp == null) {
            res.setBpClassification("BP NOT ASSESSED");
            res.setInitialTherapyRecommendation("Measure sitting BP to stage risk.");
            return res;
        }

        if (sbp < 120 && dbp < 80) {
            res.setBpClassification("OPTIMAL / NORMAL BP (" + sbp + "/" + dbp + " mmHg)");
            res.setInitialTherapyRecommendation("At target — maintain lifestyle.");
        } else if (sbp <= 129 && dbp < 80) {
            res.setBpClassification("ELEVATED BP (" + sbp + "/" + dbp + " mmHg)");
            res.setInitialTherapyRecommendation("DASH diet, low sodium, exercise, weight loss.");
        } else if (sbp >= 150 || dbp >= 100) {
            res.setBpClassification("STAGE 2 HYPERTENSION (" + sbp + "/" + dbp + " mmHg)");
            if (hasAlbuminuria) {
                res.setInitialTherapyRecommendation("Start dual therapy: ARB/ACEi + Amlodipine 5–10 mg or Chlorthalidone 12.5–25 mg.");
            } else {
                res.setInitialTherapyRecommendation("Start dual therapy: ARB/ACEi + CCB or thiazide-like diuretic.");
            }
        } else {
            // Stage 1: SBP 130-149 or DBP 80-99
            res.setBpClassification("STAGE 1 HYPERTENSION (" + sbp + "/" + dbp + " mmHg)");
            if (hasAlbuminuria) {
                res.setInitialTherapyRecommendation("First-line ARB or ACEi (e.g., Losartan 50–100 mg or Lisinopril 10–20 mg) for albuminuria.");
            } else {
                res.setInitialTherapyRecommendation("First-line: ARB/ACEi, Amlodipine 5 mg, or Chlorthalidone 12.5–25 mg.");
            }
        }

        // 3. Stepwise Add-on Titration every 2-3 months (Fig. 5 Sequence)
        res.getAddOnTherapySteps().add("Step 2: Add Amlodipine 5–10 mg or Chlorthalidone 12.5–25 mg / Indapamide.");
        res.getAddOnTherapySteps().add("Step 3: ARB/ACEi + CCB + thiazide-like diuretic.");
        res.getAddOnTherapySteps().add("Step 4 (Resistant): Add Spironolactone 25–50 mg, Eplerenone, or Carvedilol/Nebivolol.");
        res.getAddOnTherapySteps().add("Step 5 (Refractory): Clonidine, Doxazosin, or Hydralazine.");

        // Special Finerenone Cardiorenal note
        if (hasAlbuminuria && egfr != null && egfr >= 25.0) {
            res.getAddOnTherapySteps().add("Consider Finerenone 10–20 mg QD (CKD + UACR ≥30, eGFR ≥25).");
        }

        // 4. Safety Guardrails & Contraindications (Fig. 5 Footnotes c, f)
        res.getCautionsAndContraindications().add("ACE inhibitors and ARBs must NEVER be used concomitantly (hyperkalemia / AKI risk).");
        res.getCautionsAndContraindications().add("Avoid ACEi, ARB, and MRA in pregnancy.");
        res.getCautionsAndContraindications().add("Recheck Cr and K+ in 1–2 weeks after starting/titrating RAASi, diuretic, or MRA.");

        // 5. Lifestyle Guidance
        res.getLifestyleGuidance().add("Sodium <2,300 mg/day (ideal <1,500 mg/day).");
        res.getLifestyleGuidance().add("DASH or Mediterranean diet.");
        res.getLifestyleGuidance().add("1 kg weight loss ≈ 1 mmHg SBP drop.");

        return res;
    }
}
