package com.cdss.t2d.service;

import com.cdss.t2d.dto.MedicationAdjustmentDTOs.*;
import com.cdss.t2d.entity.ClinicalAssessment;
import com.cdss.t2d.entity.MedicationChangeRecord;
import com.cdss.t2d.entity.Patient;
import com.cdss.t2d.entity.PatientMedication;
import com.cdss.t2d.repository.ClinicalAssessmentRepository;
import com.cdss.t2d.repository.MedicationChangeRecordRepository;
import com.cdss.t2d.repository.PatientMedicationRepository;
import com.cdss.t2d.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MedicationAdjustmentService {

    private final PatientRepository patientRepository;
    private final PatientMedicationRepository patientMedicationRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final MedicationChangeRecordRepository medicationChangeRecordRepository;
    private final MedicationPrescribingGuideService prescribingGuideService;

    public MedicationAdjustmentService(PatientRepository patientRepository,
                                     PatientMedicationRepository patientMedicationRepository,
                                     ClinicalAssessmentRepository clinicalAssessmentRepository,
                                     MedicationChangeRecordRepository medicationChangeRecordRepository,
                                     MedicationPrescribingGuideService prescribingGuideService) {
        this.patientRepository = patientRepository;
        this.patientMedicationRepository = patientMedicationRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.medicationChangeRecordRepository = medicationChangeRecordRepository;
        this.prescribingGuideService = prescribingGuideService;
    }

    public MedicationAdjustmentEvaluationResultDTO evaluateAdjustments(MedicationAdjustmentEvaluationRequest req) {
        MedicationAdjustmentEvaluationResultDTO result = new MedicationAdjustmentEvaluationResultDTO();
        result.setPatientId(req.getPatientId());

        Optional<Patient> patientOpt = patientRepository.findById(req.getPatientId());
        String patientName = patientOpt.map(Patient::getFullName).orElse("Patient #" + req.getPatientId());
        result.setPatientName(patientName);

        Double updatedA1c = req.getUpdatedA1c() != null ? req.getUpdatedA1c() : 7.0;
        Double targetA1c = req.getTargetA1c() != null ? req.getTargetA1c() : 6.5;
        double a1cGap = Math.round((updatedA1c - targetA1c) * 10.0) / 10.0;

        result.setUpdatedA1c(updatedA1c);
        result.setTargetA1c(targetA1c);
        result.setA1cGap(a1cGap);

        // Glycemic status classification
        if (updatedA1c >= 10.0) {
            result.setGlycemicStatus("SEVERE_HYPERGLYCEMIA");
        } else if (a1cGap > 1.5) {
            result.setGlycemicStatus("SIGNIFICANTLY_ABOVE");
        } else if (a1cGap > 0.0) {
            result.setGlycemicStatus("ABOVE_TARGET");
        } else {
            result.setGlycemicStatus("AT_TARGET");
        }

        // Therapeutic inertia alert if above target
        boolean inertia = a1cGap > 0.0 && !"LOW".equalsIgnoreCase(req.getAdherenceStatus());
        result.setTherapeuticInertiaAlert(inertia);

        // Active medications from request or from database
        List<ActiveMedicationInputDTO> activeMeds = req.getCurrentMedications();
        if (activeMeds == null || activeMeds.isEmpty()) {
            List<PatientMedication> dbMeds = patientMedicationRepository.findByPatientIdAndIsActiveTrue(req.getPatientId());
            activeMeds = dbMeds.stream()
                    .map(m -> new ActiveMedicationInputDTO(m.getMedicationName(), m.getDrugClass(), m.getDosage(), m.getFrequency()))
                    .collect(Collectors.toList());
        }

        List<String> activeClasses = activeMeds.stream()
                .map(m -> m.getDrugClass() != null ? m.getDrugClass().toUpperCase() : "")
                .collect(Collectors.toList());

        List<String> activeMedNames = activeMeds.stream()
                .map(m -> m.getMedicationName() != null ? m.getMedicationName().toUpperCase() : "")
                .collect(Collectors.toList());

        Double egfr = req.getCurrentEgfr() != null ? req.getCurrentEgfr() : 60.0;
        Double weight = req.getCurrentWeightKg() != null ? req.getCurrentWeightKg() : 80.0;
        String tolerability = req.getTolerabilityNotes() != null ? req.getTolerabilityNotes().toLowerCase() : "";
        int hypoEvents = req.getHypoglycemiaEvents() != null ? req.getHypoglycemiaEvents() : 0;
        List<String> comorbidities = req.getActiveComorbidities() != null ? req.getActiveComorbidities() : new ArrayList<>();

        boolean hasHF = comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("HEART") || c.toUpperCase().contains("HF"));
        boolean hasCKD = comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("CKD") || c.toUpperCase().contains("KIDNEY")) || egfr < 60 || (req.getCurrentUacrMgG() != null && req.getCurrentUacrMgG() >= 30);
        boolean hasASCVD = comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("ASCVD") || c.toUpperCase().contains("CAD") || c.toUpperCase().contains("CORONARY") || c.toUpperCase().contains("INFARCT"));
        boolean hasStroke = comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("STROKE") || c.toUpperCase().contains("TIA"));
        boolean hasMASLD = comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("MASLD") || c.toUpperCase().contains("MASH") || c.toUpperCase().contains("LIVER") || c.toUpperCase().contains("STEAT"));
        boolean isObese = weight > 85 || comorbidities.stream().anyMatch(c -> c.toUpperCase().contains("OBES"));

        // =========================================================================
        // 1. DOSE OPTIMIZATION WITHIN APPROVED PRESCRIBING LIMITS
        // =========================================================================
        for (ActiveMedicationInputDTO med : activeMeds) {
            String medUpper = (med.getMedicationName() + " " + med.getDrugClass()).toUpperCase();
            String currentDoseStr = (med.getDosage() != null ? med.getDosage() : "");

            // Metformin Dose Optimization
            if (medUpper.contains("METFORMIN")) {
                if (egfr >= 45 && !tolerability.contains("gi") && !tolerability.contains("diarrhea") && !tolerability.contains("nausea")) {
                    if (currentDoseStr.contains("500") || currentDoseStr.contains("850") || currentDoseStr.contains("1000")) {
                        if (!currentDoseStr.contains("2000") && a1cGap > 0.0) {
                            result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                                    "DOSE_OPTIMIZATION",
                                    "Increase Metformin to 2000 mg/day",
                                    "Metformin",
                                    med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                    "Metformin 1000 mg BID with meals",
                                    "1000 mg",
                                    "Twice daily with meals",
                                    "eGFR " + egfr + " (≥45) allows full dose; adds ~0.5–0.8% A1C drop.",
                                    "Titrate +500 mg weekly up to 2000 mg/day.",
                                    "Take with meals; monitor GI symptoms.",
                                    "RECOMMENDED"
                            ));
                        }
                    }
                }
            }

            // Semaglutide Dose Optimization
            if (medUpper.contains("SEMAGLUTIDE") || (medUpper.contains("OZEMPIC"))) {
                if (currentDoseStr.contains("0.25") || currentDoseStr.contains("0.5")) {
                    if (a1cGap > 0.0) {
                        result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                                "DOSE_OPTIMIZATION",
                                "Increase Semaglutide to 1.0 mg weekly",
                                "Semaglutide SC",
                                med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                "Semaglutide 1.0 mg SC weekly",
                                "1.0 mg",
                                "Once weekly",
                                "A1C " + updatedA1c + "% above target (" + targetA1c + "%). Higher dose improves A1C and CV protection.",
                                "Step up every ≥4 weeks (0.5 → 1.0 → max 2.0 mg).",
                                "Watch for nausea; smaller meals help.",
                                "RECOMMENDED"
                        ));
                    }
                } else if (currentDoseStr.contains("1.0") || currentDoseStr.contains("1 mg")) {
                    if (a1cGap > 0.5) {
                        result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                                "DOSE_OPTIMIZATION",
                                "Increase Semaglutide to 2.0 mg weekly",
                                "Semaglutide SC",
                                med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                "Semaglutide 2.0 mg SC weekly",
                                "2.0 mg",
                                "Once weekly",
                                "A1C gap +" + a1cGap + "%. Max dose gives added A1C and weight drop.",
                                "Max approved dose: 2.0 mg weekly.",
                                "Confirm 1.0 mg tolerated first.",
                                "ROUTINE"
                        ));
                    }
                }
            }

            // Empagliflozin Dose Optimization
            if (medUpper.contains("EMPAGLIFLOZIN") || medUpper.contains("JARDIANCE")) {
                if (currentDoseStr.contains("10") && egfr >= 30 && a1cGap > 0.0) {
                    result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                            "DOSE_OPTIMIZATION",
                            "Increase Empagliflozin to 25 mg QD",
                            "Empagliflozin",
                            med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                            "Empagliflozin 25 mg PO QD",
                            "25 mg",
                            "Once daily",
                            "eGFR " + egfr + " (≥30). Higher dose lowers A1C further.",
                            "10 mg → 25 mg QD if eGFR ≥30.",
                            "Hydration; genital infection risk.",
                            "ROUTINE"
                    ));
                }
            }

            // Tirzepatide Dose Optimization
            if (medUpper.contains("TIRZEPATIDE") || medUpper.contains("MOUNJARO")) {
                if ((currentDoseStr.contains("2.5") || currentDoseStr.contains("5")) && a1cGap > 0.0) {
                    result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                            "DOSE_OPTIMIZATION",
                            "Increase Tirzepatide to 7.5 mg weekly",
                            "Tirzepatide",
                            med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                            "Tirzepatide 7.5 mg SC weekly",
                            "7.5 mg",
                            "Once weekly",
                            "Step-up titration adds further A1C and weight loss.",
                            "2.5 → 5 → 7.5 → 10 → 12.5 → 15 mg (q4 wks).",
                            "Monitor GI tolerability.",
                            "RECOMMENDED"
                    ));
                }
            }
        }

        // =========================================================================
        // 2. ADDING ANOTHER SUITABLE MEDICATION CLASS
        // =========================================================================
        if (a1cGap > 0.0 || hasHF || hasCKD || hasASCVD) {
            // Heart Failure Indication
            if (hasHF && !activeClasses.contains("SGLT2I")) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add SGLT2i (Dapagliflozin / Empagliflozin)",
                        "SGLT2 Inhibitor",
                        "None",
                        "Dapagliflozin 10 mg or Empagliflozin 10 mg QD",
                        "10 mg",
                        "Once daily",
                        "Priority 1 for Heart Failure — lowers HF hospitalization and CV death.",
                        "Can start down to eGFR ≥20 mL/min.",
                        "Check volume/diuretics; counsel on eDKA.",
                        "URGENT_SAFETY"
                ));
            }

            // Chronic Kidney Disease Indication
            if (hasCKD && !activeClasses.contains("SGLT2I") && egfr >= 20) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add SGLT2i for CKD Protection",
                        "SGLT2 Inhibitor",
                        "None",
                        "Empagliflozin 10 mg or Dapagliflozin 10 mg QD",
                        "10 mg",
                        "Once daily",
                        "CKD (eGFR " + egfr + ") — slows kidney decline and lowers CV events.",
                        "Initiate down to eGFR ≥20 mL/min.",
                        "Mild initial eGFR dip (≤30%) is expected.",
                        "RECOMMENDED"
                ));
            }

            // ASCVD / High Risk or CKD with Albuminuria: GLP-1 RA Indication
            if ((hasASCVD || (hasCKD && req.getCurrentUacrMgG() != null && req.getCurrentUacrMgG() >= 30) || hasStroke || isObese)
                    && !activeClasses.contains("GLP1_RA") && !activeClasses.contains("GIP_GLP1_RA")) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add GLP-1 RA (Semaglutide)",
                        "GLP-1 RA",
                        "None",
                        "Semaglutide 0.25 mg weekly × 4 wks, then 0.5 mg weekly",
                        "0.25 mg → 0.5 mg",
                        "Once weekly SC",
                        "Reduces MACE, supports weight loss, and protects kidneys.",
                        "AACE 2026 preferred cardiorenal add-on.",
                        "Stop DPP-4i before starting.",
                        "RECOMMENDED"
                ));
            }

            // Foundation Metformin if Naive
            if (!activeClasses.contains("METFORMIN") && egfr >= 30 && !hasHF) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add Metformin (eGFR " + egfr + ")",
                        "Metformin",
                        "None",
                        "Metformin 500 mg daily, then 500 mg BID after 1 wk",
                        "500 mg BID",
                        "With meals",
                        "Affordable, weight-neutral first-line agent (eGFR ≥30).",
                        "Titrate slowly with food.",
                        "Stop if eGFR <30 mL/min.",
                        "ROUTINE"
                ));
            }
        }

        // =========================================================================
        // 3. SWITCHING MEDICATION WHEN CLINICALLY JUSTIFIED
        // =========================================================================
        // Switch from Metformin due to GI intolerance
        if (activeClasses.contains("METFORMIN") && (tolerability.contains("diarrhea") || tolerability.contains("nausea") || tolerability.contains("gi") || tolerability.contains("vomit"))) {
            result.getMedicationSwitchOptions().add(new MedicationAdjustmentOptionDTO(
                    "MEDICATION_SWITCH",
                    "Switch Metformin → SGLT2i or DPP-4i",
                    "Metformin",
                    "Metformin (GI intolerance)",
                    "Stop Metformin; start Empagliflozin 10 mg or Linagliptin 5 mg QD",
                    "Empagliflozin 10 mg",
                    "Once daily",
                    "Persistent GI side effects; alternatives maintain control without GI distress.",
                    "Switch when intolerance impairs adherence.",
                    "Confirm GI symptoms resolve.",
                    "URGENT_SAFETY"
            ));
        }

        // Switch from Sulfonylurea due to Hypoglycemia
        if (activeClasses.contains("SULFONYLUREA") && (hypoEvents > 0 || tolerability.contains("hypo") || updatedA1c < 6.5)) {
            result.getMedicationSwitchOptions().add(new MedicationAdjustmentOptionDTO(
                    "MEDICATION_SWITCH",
                    "Switch Sulfonylurea → GLP-1 RA or SGLT2i",
                    "Sulfonylurea",
                    "Sulfonylurea (" + hypoEvents + " hypo events)",
                    "Stop SU; start Semaglutide 0.25 mg weekly or Empagliflozin 10 mg QD",
                    "Semaglutide 0.25 mg / Empagliflozin 10 mg",
                    "Weekly / Daily",
                    "Eliminates SU hypoglycemia risk; adds organ protection.",
                    "De-prescribe SU after hypoglycemia.",
                    "Monitor BG during switch.",
                    "URGENT_SAFETY"
            ));
        }

        // Switch from DPP-4i to GLP-1 RA or Tirzepatide for Superior Efficacy
        if (activeClasses.contains("DPP4I") && (a1cGap > 0.8 || isObese || hasASCVD || hasMASLD)) {
            result.getMedicationSwitchOptions().add(new MedicationAdjustmentOptionDTO(
                    "MEDICATION_SWITCH",
                    "Switch DPP-4i → Semaglutide or Tirzepatide",
                    "DPP-4 Inhibitor",
                    "DPP-4i (A1C " + updatedA1c + "%)",
                    "Stop DPP-4i; start Semaglutide 0.25 mg or Tirzepatide 2.5 mg weekly",
                    "Semaglutide 0.25 mg / Tirzepatide 2.5 mg",
                    "Once weekly SC",
                    "Stronger A1C drop (1.5–2.5%), weight loss, and CV/renal benefit.",
                    "Stop DPP-4i the day GLP-1 RA starts.",
                    "Review injection technique & titration.",
                    "RECOMMENDED"
            ));
        }

        // =========================================================================
        // 4. REDUCING OR DISCONTINUING MEDICATION (SAFETY DE-ESCALATION)
        // =========================================================================
        // Renal Metformin Cutoffs
        if (activeClasses.contains("METFORMIN")) {
            if (egfr < 30.0) {
                result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                        "SAFETY_DISCONTINUATION",
                        "Stop Metformin (eGFR <30)",
                        "Metformin",
                        "Metformin (eGFR " + egfr + ")",
                        "Discontinue Metformin",
                        "0 mg",
                        "Discontinued",
                        "Contraindicated at eGFR <30 (lactic acidosis risk).",
                        "FDA Boxed Warning; AACE 2026.",
                        "Use renal-safe option (SGLT2i/GLP-1/Insulin).",
                        "CRITICAL"
                ));
            } else if (egfr < 45.0) {
                result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                        "SAFETY_REDUCTION",
                        "Reduce Metformin to Max 1000 mg/day",
                        "Metformin",
                        "Metformin (eGFR " + egfr + ")",
                        "500 mg BID (max 1000 mg/day)",
                        "500 mg BID",
                        "Twice daily with meals",
                        "eGFR 30–44 — cap dose at 1000 mg/day.",
                        "AACE 2026 renal dosing rule.",
                        "Recheck eGFR in 3 months; stop if <30.",
                        "URGENT_SAFETY"
                ));
            }
        }

        // Incretin Duplication Guardrail
        if (activeClasses.contains("DPP4I") && (activeClasses.contains("GLP1_RA") || activeClasses.contains("GIP_GLP1_RA"))) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_DISCONTINUATION",
                    "Stop DPP-4i (Incretin Duplication)",
                    "DPP-4 Inhibitor",
                    "DPP-4i + GLP-1/GIP-GLP-1 active",
                    "Discontinue DPP-4i; continue GLP-1 RA",
                    "0 mg",
                    "Discontinued",
                    "No added benefit with GLP-1 RA; avoid duplication.",
                    "AACE 2026 Fig. 7/9.",
                    "Stop immediately (no washout needed).",
                    "CRITICAL"
            ));
        }

        // Heart Failure & TZD Contraindication
        if (hasHF && activeClasses.contains("TZD")) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_DISCONTINUATION",
                    "Stop Pioglitazone (Heart Failure)",
                    "Pioglitazone (TZD)",
                    "Active TZD in HF",
                    "Discontinue Pioglitazone",
                    "0 mg",
                    "Discontinued",
                    "Fluid retention worsens Heart Failure.",
                    "FDA Boxed Warning.",
                    "Switch to SGLT2i.",
                    "CRITICAL"
            ));
        }

        // Hypoglycemia De-escalation for SU/Insulin
        if (hypoEvents > 0 && activeClasses.contains("SULFONYLUREA")) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_REDUCTION",
                    "Cut Sulfonylurea Dose by 50%",
                    "Sulfonylurea",
                    "SU (" + hypoEvents + " hypo events)",
                    "Reduce by 50% or discontinue",
                    "50% of current dose",
                    "Once daily with meals",
                    "Prevents recurrent hypoglycemia.",
                    "AACE/ADA 2026 safety rule.",
                    "Review rescue carbs & glucose log.",
                    "URGENT_SAFETY"
            ));
        }

        // =========================================================================
        // 5. SEPARATE VERIFIED INSULIN INITIATION AND TITRATION PATHWAY
        // =========================================================================
        boolean severeHyperglycemia = updatedA1c >= 10.0;
        boolean highGap = a1cGap >= 2.0 && activeClasses.size() >= 2;

        if (severeHyperglycemia || highGap || activeClasses.contains("INSULIN")) {
            if (!activeClasses.contains("INSULIN")) {
                // Insulin Initiation
                result.getInsulinPathwayOptions().add(new MedicationAdjustmentOptionDTO(
                        "INSULIN_TITRATION",
                        "Start Basal Insulin (A1C " + updatedA1c + "%)",
                        "Basal Insulin (Glargine / Degludec)",
                        "Non-insulin (gap +" + a1cGap + "%)",
                        "10 U QD or ~" + Math.round(weight * 0.15) + " U/day (0.15 U/kg)",
                        "10 units (0.15 U/kg)",
                        "Once daily",
                        "A1C ≥10% or high gap despite dual therapy.",
                        "Titrate +2 U q3d to FBG 80–130; cut 10–20% if <70.",
                        "Teach injection, glucose log & Rule of 15.",
                        severeHyperglycemia ? "CRITICAL" : "RECOMMENDED"
                ));
            } else {
                // Insulin Titration for Existing Insulin User
                result.getInsulinPathwayOptions().add(new MedicationAdjustmentOptionDTO(
                        "INSULIN_TITRATION",
                        "Titrate Basal Insulin (Target FBG 80–130)",
                        "Basal Insulin",
                        "Active basal (A1C " + updatedA1c + "%)",
                        "+2 U every 3 days if FBG >130 mg/dL",
                        "+2 U q3d",
                        "Per fasting BG",
                        "A1C above target — structured basal titration.",
                        "FBG >130: +2 U | 80–130: hold | <70: cut 10–20%.",
                        "Watch overbasalization (>0.5 U/kg/day).",
                        "RECOMMENDED"
                ));
            }
        }

        // Summary statement
        int totalOpts = result.getDoseOptimizationOptions().size() + result.getClassAdditionOptions().size() +
                result.getMedicationSwitchOptions().size() + result.getSafetyReductionDiscontinuationOptions().size() +
                result.getInsulinPathwayOptions().size();
        result.setClinicalSummary(
                "A1C " + updatedA1c + "% vs ≤" + targetA1c + "% (Gap " + (a1cGap > 0 ? "+" + a1cGap : a1cGap) + "%) · eGFR " + egfr + " · " +
                activeMeds.size() + " meds · " + totalOpts + " options" +
                (inertia ? " · Intensify within 3 mo" : "")
        );

        return result;
    }

    @Transactional
    public MedicationChangeRecord applyAdjustment(ApplyAdjustmentRequestDTO req) {
        MedicationChangeRecord record = new MedicationChangeRecord();
        record.setPatientId(req.getPatientId());
        record.setFollowupId(req.getFollowupId());
        record.setChangeType(req.getChangeType());
        record.setPreviousMedicationName(req.getPreviousMedicationName());
        record.setPreviousDose(req.getPreviousDose());
        record.setPreviousFrequency(req.getPreviousFrequency());
        record.setNewMedicationName(req.getNewMedicationName());
        record.setNewDose(req.getNewDose());
        record.setNewFrequency(req.getNewFrequency());
        record.setReasonForChange(req.getReasonForChange());
        record.setChangeDate(LocalDateTime.now());
        record.setClinicalMetricsSnapshot(req.getClinicalMetricsSnapshot());
        record.setApprovingClinicianName(req.getApprovingClinicianName() != null ? req.getApprovingClinicianName() : "Treating Clinician");
        record.setApprovingClinicianId(req.getApprovingClinicianId());

        if (req.getNextReassessmentDate() != null && !req.getNextReassessmentDate().isEmpty()) {
            try {
                record.setNextReassessmentDate(LocalDate.parse(req.getNextReassessmentDate()));
            } catch (Exception e) {
                record.setNextReassessmentDate(LocalDate.now().plusMonths(3));
            }
        } else {
            // Default 3 months reassessment or 1 month for insulin
            if ("INSULIN_TITRATION".equalsIgnoreCase(req.getChangeType())) {
                record.setNextReassessmentDate(LocalDate.now().plusWeeks(4));
            } else {
                record.setNextReassessmentDate(LocalDate.now().plusMonths(3));
            }
        }
        record.setClinicianNotes(req.getClinicianNotes());

        MedicationChangeRecord saved = medicationChangeRecordRepository.save(record);

        // Update PatientMedication database table according to clinician's action
        updatePatientActiveMedications(req);

        return saved;
    }

    private void updatePatientActiveMedications(ApplyAdjustmentRequestDTO req) {
        Long patientId = req.getPatientId();
        String changeType = req.getChangeType();
        String prevMedName = req.getPreviousMedicationName();
        String newMedName = req.getNewMedicationName();
        String newDose = req.getNewDose();
        String newFreq = req.getNewFrequency();

        List<PatientMedication> activeMeds = patientMedicationRepository.findByPatientIdAndIsActiveTrue(patientId);

        if ("DOSE_OPTIMIZATION".equalsIgnoreCase(changeType) || "SAFETY_REDUCTION".equalsIgnoreCase(changeType)) {
            // Update dose of existing medication
            for (PatientMedication m : activeMeds) {
                if (prevMedName != null && m.getMedicationName().toUpperCase().contains(prevMedName.toUpperCase())) {
                    m.setDosage(newDose);
                    m.setFrequency(newFreq);
                    patientMedicationRepository.save(m);
                    return;
                }
            }
            // If not found by prevMedName, check if newMedName matches
            for (PatientMedication m : activeMeds) {
                if (newMedName != null && m.getMedicationName().toUpperCase().contains(newMedName.toUpperCase())) {
                    m.setDosage(newDose);
                    m.setFrequency(newFreq);
                    patientMedicationRepository.save(m);
                    return;
                }
            }
        } else if ("CLASS_ADDITION".equalsIgnoreCase(changeType) || "INSULIN_TITRATION".equalsIgnoreCase(changeType)) {
            // Add new active medication
            String drugClass = resolveDrugClass(newMedName);
            PatientMedication newMed = new PatientMedication(patientId, newMedName, drugClass, newDose, newFreq, true);
            patientMedicationRepository.save(newMed);
        } else if ("MEDICATION_SWITCH".equalsIgnoreCase(changeType)) {
            // Deactivate previous medication and add new medication
            for (PatientMedication m : activeMeds) {
                if (prevMedName != null && m.getMedicationName().toUpperCase().contains(prevMedName.toUpperCase())) {
                    m.setIsActive(false);
                    patientMedicationRepository.save(m);
                }
            }
            String drugClass = resolveDrugClass(newMedName);
            PatientMedication newMed = new PatientMedication(patientId, newMedName, drugClass, newDose, newFreq, true);
            patientMedicationRepository.save(newMed);
        } else if ("SAFETY_DISCONTINUATION".equalsIgnoreCase(changeType)) {
            // Deactivate medication
            for (PatientMedication m : activeMeds) {
                if (prevMedName != null && m.getMedicationName().toUpperCase().contains(prevMedName.toUpperCase())) {
                    m.setIsActive(false);
                    patientMedicationRepository.save(m);
                }
            }
        }
    }

    private String resolveDrugClass(String medName) {
        if (medName == null) return "ORAL_ANTIDIABETIC";
        String u = medName.toUpperCase();
        if (u.contains("METFORMIN")) return "METFORMIN";
        if (u.contains("EMPA") || u.contains("DAPA") || u.contains("CANA") || u.contains("SGLT2")) return "SGLT2I";
        if (u.contains("SEMA") || u.contains("DULA") || u.contains("LIRA") || u.contains("GLP-1") || u.contains("OZEMPIC")) return "GLP1_RA";
        if (u.contains("TIRZEPATIDE") || u.contains("MOUNJARO")) return "GIP_GLP1_RA";
        if (u.contains("SITA") || u.contains("LINA") || u.contains("SAXA") || u.contains("DPP")) return "DPP4I";
        if (u.contains("PIO") || u.contains("ACTOS") || u.contains("TZD")) return "TZD";
        if (u.contains("GLIME") || u.contains("GLICL") || u.contains("GLYB") || u.contains("SULFONYL")) return "SULFONYLUREA";
        if (u.contains("INSULIN") || u.contains("GLARGINE") || u.contains("DEGLUDEC")) return "INSULIN";
        return "ANTIDIABETIC";
    }

    public List<MedicationChangeRecord> getTreatmentHistory(Long patientId) {
        return medicationChangeRecordRepository.findByPatientIdOrderByChangeDateDesc(patientId);
    }
}
