package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.EvaluationResultDTO.SafetyAlertDTO;
import com.cdss.t2d.entity.ComorbidityAssessment;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicationSafetyService {

    public List<SafetyAlertDTO> performSafetyChecks(AssessmentSubmissionDTO dto, ComorbidityAssessment ca, List<String> recommendedTherapies) {
        List<SafetyAlertDTO> alerts = new ArrayList<>();

        List<String> activeClasses = dto.getActiveMedications() != null
                ? dto.getActiveMedications().stream().map(m -> m.getDrugClass() != null ? m.getDrugClass().toUpperCase() : "").collect(Collectors.toList())
                : new ArrayList<>();

        Double egfr = dto.getEgfr();

        // 1. RENAL SAFETY: Metformin
        if (egfr != null) {
            if (egfr < 30.0) {
                if (activeClasses.contains("METFORMIN") || recommendedTherapies.contains("Metformin")) {
                    alerts.add(new SafetyAlertDTO(
                            "HIGH",
                            "RENAL_SAFETY",
                            "Metformin is CONTRAINDICATED in severe renal impairment (eGFR < 30 mL/min/1.73m²) due to risk of lactic acidosis.",
                            "Discontinue or avoid Metformin initiation. Select alternative renal-safe glycemic lowering agents."
                    ));
                }
            } else if (egfr < 45.0) {
                if (activeClasses.contains("METFORMIN") || recommendedTherapies.contains("Metformin")) {
                    alerts.add(new SafetyAlertDTO(
                            "MEDIUM",
                            "RENAL_SAFETY",
                            "eGFR is 30-44 mL/min/1.73m². Metformin maximum recommended dose is 1000 mg/day with frequent renal monitoring.",
                            "Reduce Metformin dose to maximum 500 mg twice daily and reassess eGFR every 3 months."
                    ));
                }
            }
        }

        // 2. DRUG COMBINATION SAFETY: DPP-4i + GLP-1 RA / GIP-GLP-1 RA (AACE 2026 STRICT RULE)
        boolean hasActiveDpp4 = activeClasses.contains("DPP4I");
        boolean recommendsGlp1 = recommendedTherapies.stream().anyMatch(t -> t.contains("GLP-1") || t.contains("Tirzepatide") || t.contains("Semaglutide") || t.contains("Dulaglutide") || t.contains("Liraglutide"));

        if (hasActiveDpp4 && recommendsGlp1) {
            alerts.add(new SafetyAlertDTO(
                    "HIGH",
                    "DRUG_INTERACTION",
                    "INCRETIN DUPLICATION ALERT: Patient is currently receiving a DPP-4 inhibitor. AACE guidelines explicitly forbid co-administering DPP-4 inhibitors with GLP-1 RA or GIP/GLP-1 RA.",
                    "Discontinue the DPP-4 inhibitor prior to initiating GLP-1 RA or GIP/GLP-1 RA therapy."
            ));
        }

        // 3. HEART FAILURE CONTRAINDICATIONS
        if (Boolean.TRUE.equals(ca.getHasHeartFailure())) {
            if (activeClasses.contains("TZD") || recommendedTherapies.stream().anyMatch(t -> t.contains("Pioglitazone") || t.contains("TZD"))) {
                alerts.add(new SafetyAlertDTO(
                        "HIGH",
                        "CONTRAINDICATION",
                        "Thiazolidinediones (Pioglitazone / Rosiglitazone) cause fluid retention and are CONTRAINDICATED in symptomatic Heart Failure (NYHA Class III/IV).",
                        "Avoid TZD therapy. Use SGLT2 inhibitors (Dapagliflozin/Empagliflozin) as preferred therapy."
                ));
            }
            if (activeClasses.contains("SAXAGLIPTIN")) {
                alerts.add(new SafetyAlertDTO(
                        "HIGH",
                        "CONTRAINDICATION",
                        "Saxagliptin is associated with increased heart failure hospitalization risk in patients with established HF.",
                        "Discontinue Saxagliptin and switch to an SGLT2 inhibitor."
                ));
            }
        }

        // 4. HYPOGLYCEMIA RISK
        if ("SEVERE".equalsIgnoreCase(dto.getHypoglycemiaHistory()) || "UNAWARENESS".equalsIgnoreCase(dto.getHypoglycemiaHistory())) {
            if (activeClasses.contains("SULFONYLUREA") || activeClasses.contains("INSULIN")) {
                alerts.add(new SafetyAlertDTO(
                        "HIGH",
                        "HYPOGLYCEMIA",
                        "High risk of recurrent severe hypoglycemia due to active Sulfonylurea or Insulin therapy combined with hypoglycemia history/unawareness.",
                        "De-escalate or taper Sulfonylurea/Insulin. Prioritize agents with low intrinsic hypoglycemia risk (GLP-1 RA, SGLT2i, DPP-4i)."
                ));
            }
        }

        // 5. FINERENONE RENAL THRESHOLD
        if (recommendedTherapies.stream().anyMatch(t -> t.contains("Finerenone"))) {
            if (egfr != null && egfr < 25.0) {
                alerts.add(new SafetyAlertDTO(
                        "HIGH",
                        "RENAL_SAFETY",
                        "Finerenone initiation requires eGFR ≥ 25 mL/min/1.73m² and serum potassium ≤ 4.8 mEq/L.",
                        "Hold Finerenone until eGFR ≥ 25 mL/min/1.73m² and monitor potassium."
                ));
            }
        }

        return alerts;
    }
}
