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
                                    "Optimize Metformin to Maximum Approved Dose (2000 mg/day)",
                                    "Metformin",
                                    med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                    "Metformin 1000 mg twice daily with meals (Total 2000 mg/day)",
                                    "1000 mg",
                                    "Twice daily with meals",
                                    "Patient's eGFR is " + egfr + " mL/min (≥45 mL/min), permitting full dose titration. Titrating Metformin from 1000 mg to 2000 mg/day provides up to 0.5-0.8% further A1C reduction with low hypoglycemia risk.",
                                    "AACE/ADA 2026: Titrate by 500 mg weekly with meals up to 2000 mg/day maximum maintenance dose.",
                                    "Monitor for gastrointestinal tolerability. Advise patient to take with meals.",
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
                                "Titrate Semaglutide SC from 0.5 mg to 1.0 mg Weekly",
                                "Semaglutide SC",
                                med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                "Semaglutide SC 1.0 mg subcutaneously once weekly",
                                "1.0 mg",
                                "Once weekly",
                                "Patient has completed initial 4-week dose-escalation. A1C remains above target (" + updatedA1c + "% vs target " + targetA1c + "%). Escalating to 1.0 mg weekly significantly improves glycemic efficacy and cardiorenal risk reduction.",
                                "AACE/ADA 2026: Maintenance dose 0.5 mg weekly may be escalated to 1.0 mg weekly, and further up to 2.0 mg weekly after ≥4 weeks if needed.",
                                "Reinforce dietary portion control to minimize transient nausea.",
                                "RECOMMENDED"
                        ));
                    }
                } else if (currentDoseStr.contains("1.0") || currentDoseStr.contains("1 mg")) {
                    if (a1cGap > 0.5) {
                        result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                                "DOSE_OPTIMIZATION",
                                "Titrate Semaglutide SC to Maximum Approved Dose 2.0 mg Weekly",
                                "Semaglutide SC",
                                med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                                "Semaglutide SC 2.0 mg subcutaneously once weekly",
                                "2.0 mg",
                                "Once weekly",
                                "A1C gap of +" + a1cGap + "% persists. Increasing Semaglutide to maximum approved 2.0 mg weekly dose provides potent additional glycemic lowering and weight loss.",
                                "FDA/AACE Approved Maximum Dose: 2.0 mg SC once weekly.",
                                "Verify patient tolerance to 1.0 mg dose prior to escalation.",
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
                            "Titrate Empagliflozin from 10 mg to 25 mg Once Daily",
                            "Empagliflozin",
                            med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                            "Empagliflozin 25 mg orally once daily in the morning",
                            "25 mg",
                            "Once daily in the morning",
                            "eGFR is " + egfr + " mL/min (≥30 mL/min). Titrating to 25 mg daily provides additional glycemic control while maintaining proven cardiorenal protective benefits.",
                            "AACE/ADA 2026: 10 mg daily may be increased to 25 mg daily for additional glycemic lowering in eligible patients with eGFR ≥ 30.",
                            "Ensure adequate hydration; monitor for mycotic genital infections.",
                            "ROUTINE"
                    ));
                }
            }

            // Tirzepatide Dose Optimization
            if (medUpper.contains("TIRZEPATIDE") || medUpper.contains("MOUNJARO")) {
                if ((currentDoseStr.contains("2.5") || currentDoseStr.contains("5")) && a1cGap > 0.0) {
                    result.getDoseOptimizationOptions().add(new MedicationAdjustmentOptionDTO(
                            "DOSE_OPTIMIZATION",
                            "Titrate Tirzepatide (GIP/GLP-1 RA) to 7.5 mg or 10 mg Weekly",
                            "Tirzepatide",
                            med.getMedicationName() + " (" + med.getDosage() + " " + med.getFrequency() + ")",
                            "Tirzepatide 7.5 mg subcutaneously once weekly",
                            "7.5 mg",
                            "Once weekly",
                            "Tirzepatide titration by 2.5 mg every 4 weeks provides potent dose-dependent A1C and weight reduction for glycemic goal attainment.",
                            "Authoritative Titration: 2.5 mg -> 5 mg -> 7.5 mg -> 10 mg -> 12.5 mg -> max 15 mg weekly.",
                            "Monitor for gastrointestinal symptoms; ensure gradual dose steps.",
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
                        "Add SGLT2 Inhibitor with Proven Heart Failure Benefit (Dapagliflozin / Empagliflozin)",
                        "SGLT2 Inhibitor",
                        "None currently active",
                        "Dapagliflozin 10 mg QD OR Empagliflozin 10 mg QD",
                        "10 mg",
                        "Once daily in the morning",
                        "Patient has established Heart Failure. AACE 2026 & ADA guidelines place SGLT2 inhibitors as Priority 1 therapy to reduce HF hospitalizations and cardiovascular mortality, regardless of baseline A1C.",
                        "Authoritative guideline: SGLT2i initiation supported down to eGFR ≥ 20 mL/min for heart failure benefit.",
                        "Assess volume status and diuretic dose. Counsel on genital hygiene and euglycemic DKA precautions.",
                        "URGENT_SAFETY"
                ));
            }

            // Chronic Kidney Disease Indication
            if (hasCKD && !activeClasses.contains("SGLT2I") && egfr >= 20) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add SGLT2 Inhibitor for Renal Progression Delay (Empagliflozin / Dapagliflozin)",
                        "SGLT2 Inhibitor",
                        "None currently active",
                        "Empagliflozin 10 mg QD OR Dapagliflozin 10 mg QD",
                        "10 mg",
                        "Once daily",
                        "Patient has Chronic Kidney Disease (eGFR " + egfr + " mL/min or albuminuria). SGLT2 inhibitors slow CKD progression, reduce doubling of serum creatinine, and lower cardiovascular events.",
                        "ADA/AACE 2026: Initiate SGLT2i at eGFR ≥ 20 mL/min for organ protection.",
                        "Check baseline renal function; transient eGFR dip (up to 30%) upon initiation reflects hemodynamic reduction of intraglomerular pressure and is expected.",
                        "RECOMMENDED"
                ));
            }

            // ASCVD / High Risk or CKD with Albuminuria: GLP-1 RA Indication
            if ((hasASCVD || (hasCKD && req.getCurrentUacrMgG() != null && req.getCurrentUacrMgG() >= 30) || hasStroke || isObese)
                    && !activeClasses.contains("GLP1_RA") && !activeClasses.contains("GIP_GLP1_RA")) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add GLP-1 Receptor Agonist with Proven Cardiovascular & Renal Benefit (Semaglutide)",
                        "GLP-1 RA",
                        "None currently active",
                        "Semaglutide SC 0.25 mg once weekly x 4 weeks, then titrate to 0.5 mg once weekly",
                        "0.25 mg weekly x 4 wks -> 0.5 mg weekly",
                        "Once weekly subcutaneously",
                        "Patient has established ASCVD, vascular risk, or significant weight/renal management goals. GLP-1 RAs reduce MACE (nonfatal MI, nonfatal stroke, CV death) and provide profound glycemic and weight control.",
                        "ADA 2026 / AACE 2026: Preferred first-line/add-on agent with proven CV and renal benefits.",
                        "CRITICAL GUARDRAIL: If patient is taking a DPP-4 inhibitor, discontinue DPP-4i prior to initiating GLP-1 RA.",
                        "RECOMMENDED"
                ));
            }

            // Foundation Metformin if Naive
            if (!activeClasses.contains("METFORMIN") && egfr >= 30 && !hasHF) {
                result.getClassAdditionOptions().add(new MedicationAdjustmentOptionDTO(
                        "CLASS_ADDITION",
                        "Add Metformin Foundation Therapy (eGFR " + egfr + " mL/min)",
                        "Metformin",
                        "None currently active",
                        "Metformin 500 mg once daily with evening meal, titrate to 500 mg BID after 1 week",
                        "500 mg BID",
                        "With meals",
                        "Metformin remains an effective, weight-neutral, affordable foundation therapy when eGFR ≥ 30 mL/min.",
                        "Start at 500 mg daily with food and titrate weekly to minimize gastrointestinal effects.",
                        "Contraindicated if eGFR drops below 30 mL/min.",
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
                    "Switch Metformin to SGLT2 Inhibitor or DPP-4 Inhibitor due to GI Intolerance",
                    "Metformin",
                    "Metformin active with reported gastrointestinal intolerance",
                    "Discontinue Metformin -> Initiate Empagliflozin 10 mg QD OR Linagliptin 5 mg QD",
                    "Empagliflozin 10 mg",
                    "Once daily",
                    "Patient reports persistent GI adverse effects (nausea/diarrhea) impairing tolerability and adherence. Switching to an SGLT2 inhibitor (Empagliflozin) maintains effective glycemic control with cardiorenal protection and zero GI distress.",
                    "Clinical Practice Consensus: In severe biguanide intolerance, switch to an alternative well-tolerated class without delay.",
                    "Confirm complete resolution of GI symptoms after Metformin cessation.",
                    "URGENT_SAFETY"
            ));
        }

        // Switch from Sulfonylurea due to Hypoglycemia
        if (activeClasses.contains("SULFONYLUREA") && (hypoEvents > 0 || tolerability.contains("hypo") || updatedA1c < 6.5)) {
            result.getMedicationSwitchOptions().add(new MedicationAdjustmentOptionDTO(
                    "MEDICATION_SWITCH",
                    "Switch Sulfonylurea to GLP-1 RA or SGLT2i to Eliminate Severe Hypoglycemia Risk",
                    "Sulfonylurea (Glimepiride/Gliclazide)",
                    "Active Sulfonylurea with documented hypoglycemia events (" + hypoEvents + " episodes)",
                    "Discontinue Sulfonylurea -> Initiate Semaglutide SC 0.25 mg weekly OR Empagliflozin 10 mg QD",
                    "Semaglutide 0.25 mg / Empagliflozin 10 mg",
                    "Once weekly / Once daily",
                    "Sulfonylureas stimulate uncoupled insulin secretion, posing substantial risk of dangerous hypoglycemia. Switching to GLP-1 RA or SGLT2i eliminates intrinsic hypoglycemia risk while delivering weight loss and organ protection.",
                    "ADA/AACE 2026: De-prescribe or switch secretagogues in patients experiencing recurrent hypoglycemia.",
                    "Instruct patient to monitor blood glucose during transition period.",
                    "URGENT_SAFETY"
            ));
        }

        // Switch from DPP-4i to GLP-1 RA or Tirzepatide for Superior Efficacy
        if (activeClasses.contains("DPP4I") && (a1cGap > 0.8 || isObese || hasASCVD || hasMASLD)) {
            result.getMedicationSwitchOptions().add(new MedicationAdjustmentOptionDTO(
                    "MEDICATION_SWITCH",
                    "Switch DPP-4 Inhibitor to GLP-1 RA (Semaglutide) or GIP/GLP-1 RA (Tirzepatide)",
                    "DPP-4 Inhibitor (Sitagliptin/Linagliptin)",
                    "Active DPP-4 inhibitor with unmet glycemic/weight target (A1C " + updatedA1c + "%)",
                    "Discontinue DPP-4i -> Initiate Semaglutide SC 0.25 mg weekly OR Tirzepatide 2.5 mg weekly",
                    "Semaglutide 0.25 mg / Tirzepatide 2.5 mg",
                    "Once weekly subcutaneously",
                    "DPP-4 inhibitors have modest A1C reduction (~0.6-0.8%) and are weight neutral without proven MACE or weight benefit. Switching to injectable GLP-1 RA or dual incretin Tirzepatide provides 1.5-2.5% A1C lowering and profound cardiorenal/weight efficacy.",
                    "STRICT COMBINATION RULE: DPP-4 inhibitor must be discontinued on the day GLP-1 RA is initiated.",
                    "Counsel on injection technique and gradual dose titration.",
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
                        "MANDATORY CONTRAINDICATION: Discontinue Metformin Immediately (eGFR < 30 mL/min)",
                        "Metformin",
                        "Active Metformin with severe renal impairment (eGFR: " + egfr + " mL/min)",
                        "DISCONTINUE Metformin completely",
                        "0 mg",
                        "Discontinued",
                        "CRITICAL RENAL CONTRAINDICATION: Metformin is strictly contraindicated when eGFR < 30 mL/min/1.73m² due to impaired clearance and high risk of life-threatening lactic acidosis.",
                        "FDA Boxed Warning & ADA/AACE 2026: Metformin is contraindicated in severe renal impairment (eGFR < 30).",
                        "Provide alternative renal-safe therapy (e.g. SGLT2i, GLP-1 RA, or Insulin).",
                        "CRITICAL"
                ));
            } else if (egfr < 45.0) {
                result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                        "SAFETY_REDUCTION",
                        "Renal Dose Reduction: Reduce Metformin to Maximum 1000 mg/day (eGFR 30-44 mL/min)",
                        "Metformin",
                        "Active Metformin at higher dose with moderate renal impairment (eGFR: " + egfr + " mL/min)",
                        "Reduce Metformin to 500 mg twice daily (Max 1000 mg/day)",
                        "500 mg BID",
                        "Twice daily with meals",
                        "Patient's eGFR has declined to " + egfr + " mL/min (stage 3b CKD). Maximum safe Metformin dose is 1000 mg/day. Monitor renal function every 3 months.",
                        "Authoritative guideline: In patients with eGFR 30-44 mL/min, halve dose to maximum 1000 mg daily.",
                        "Reassess eGFR in 3 months; discontinue if eGFR drops below 30 mL/min.",
                        "URGENT_SAFETY"
                ));
            }
        }

        // Incretin Duplication Guardrail
        if (activeClasses.contains("DPP4I") && (activeClasses.contains("GLP1_RA") || activeClasses.contains("GIP_GLP1_RA"))) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_DISCONTINUATION",
                    "MANDATORY GUARDRAIL: Discontinue DPP-4 Inhibitor (Incretin Duplication)",
                    "DPP-4 Inhibitor",
                    "Simultaneous active DPP-4 inhibitor and GLP-1 RA / GIP-GLP-1 RA detected",
                    "DISCONTINUE DPP-4 inhibitor immediately; continue GLP-1 RA",
                    "0 mg",
                    "Discontinued",
                    "AACE 2026 STRICT RULE: Concurrent use of a DPP-4 inhibitor with a GLP-1 RA or GIP/GLP-1 RA is inappropriate. DPP-4 inhibitors provide no additive glycemic efficacy over pharmacological GLP-1 concentrations and unnecessarily increase drug burden.",
                    "AACE 2026 Consensus Statement Algorithm Step 8: Do not combine DPP-4i with GLP-1 RA or GIP/GLP-1 RA.",
                    "Stop DPP-4 inhibitor immediately without washout period.",
                    "CRITICAL"
            ));
        }

        // Heart Failure & TZD Contraindication
        if (hasHF && activeClasses.contains("TZD")) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_DISCONTINUATION",
                    "MANDATORY CONTRAINDICATION: Discontinue Pioglitazone (Heart Failure Exacerbation)",
                    "Pioglitazone (TZD)",
                    "Active Pioglitazone in patient with documented Heart Failure",
                    "DISCONTINUE Pioglitazone immediately",
                    "0 mg",
                    "Discontinued",
                    "CONTRAINDICATION: Thiazolidinediones cause renal sodium reabsorption and fluid retention, precipitating congestive heart failure and cardiac decompensation.",
                    "FDA Boxed Warning: TZDs cause or exacerbate congestive heart failure; contraindicated in symptomatic HF.",
                    "Switch to SGLT2 inhibitor (Dapagliflozin/Empagliflozin) for heart failure benefit.",
                    "CRITICAL"
            ));
        }

        // Hypoglycemia De-escalation for SU/Insulin
        if (hypoEvents > 0 && activeClasses.contains("SULFONYLUREA")) {
            result.getSafetyReductionDiscontinuationOptions().add(new MedicationAdjustmentOptionDTO(
                    "SAFETY_REDUCTION",
                    "Safety De-escalation: Reduce Sulfonylurea Dose by 50% or Taper Off",
                    "Sulfonylurea",
                    "Active Sulfonylurea with recurrent hypoglycemia (" + hypoEvents + " events)",
                    "Reduce Sulfonylurea dose by 50% (or discontinue in favor of low-hypoglycemia agent)",
                    "50% of current dose",
                    "Once daily with meals",
                    "Patient has experienced documented hypoglycemia. De-escalating sulfonylurea dose is necessary to protect against falls, cardiac arrhythmias, and cognitive impairment.",
                    "ADA Standards of Care 2026: Re-evaluate and reduce secretagogue dosing whenever hypoglycemia occurs.",
                    "Provide fast-acting carbohydrate rescue guidance and review glucose monitoring.",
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
                        "Verified Basal Insulin Initiation Pathway (A1C " + updatedA1c + "% - High Glycemic Gap)",
                        "Basal Insulin (Glargine U-100 or Degludec)",
                        "Non-insulin regimen (A1C gap of +" + a1cGap + "%)",
                        "Initiate Basal Insulin 10 units once daily at bedtime (or 0.1 - 0.2 units/kg/day = " + Math.round(weight * 0.15) + " units/day)",
                        "10 units (or 0.15 units/kg)",
                        "Once daily at bedtime or consistent time",
                        "Indication: Severe hyperglycemia (A1C ≥10.0%) or persistent failure to achieve glycemic control despite combination non-insulin therapies. Basal insulin rapidly overcomes glucotoxicity with predictable glucose lowering.",
                        "ADA/AACE 2026 Verified Protocol: Start 10 units daily or 0.1-0.2 units/kg/day. Titrate by 2 units every 3 days until fasting BG reaches 80-130 mg/dL without hypoglycemia. If fasting BG < 70 mg/dL, decrease dose by 10-20% immediately.",
                        "Patient education required: injection technique, glucose log, hypoglycemia recognition and rule of 15 rescue.",
                        severeHyperglycemia ? "CRITICAL" : "RECOMMENDED"
                ));
            } else {
                // Insulin Titration for Existing Insulin User
                result.getInsulinPathwayOptions().add(new MedicationAdjustmentOptionDTO(
                        "INSULIN_TITRATION",
                        "Verified Basal Insulin Titration Algorithm (Fasting Target 80 - 130 mg/dL)",
                        "Basal Insulin",
                        "Currently on Basal Insulin with A1C " + updatedA1c + "% (Gap: +" + a1cGap + "%)",
                        "Titrate Basal Insulin by 2 units every 3 days based on fasting blood glucose",
                        "+2 units every 3 days",
                        "Guided by fasting BG pattern",
                        "Patient's A1C remains above target. Structured patient-driven or clinician-guided titration by 2 units every 3 days safely normalizes fasting hyperglycemia while avoiding sudden hypoglycemia.",
                        "Authoritative Titration: Fasting BG > 130 mg/dL -> +2 units every 3 days. Fasting BG 80-130 mg/dL -> Maintain dose. Fasting BG < 70 mg/dL -> Reduce dose by 2-4 units (or 10-20%).",
                        "Monitor for overbasalization (basal dose > 0.5 units/kg/day). If basal dose exceeds 0.5 units/kg, assess for prandial insulin or GLP-1 RA addition.",
                        "RECOMMENDED"
                ));
            }
        }

        // Summary statement
        result.setClinicalSummary(
                "Follow-up visit assessment: Current HbA1c is " + updatedA1c + "% vs individualized target of " + targetA1c +
                "% (A1C Gap: " + (a1cGap > 0 ? "+" + a1cGap : a1cGap) + "%). " +
                (inertia ? "THERAPEUTIC INERTIA WARNING: Treatment intensification is indicated within ≤3 months. " : "") +
                "Active medications reviewed: " + activeMeds.size() + " agent(s). eGFR is " + egfr + " mL/min. " +
                "CDSS generated " + (result.getDoseOptimizationOptions().size() + result.getClassAdditionOptions().size() +
                result.getMedicationSwitchOptions().size() + result.getSafetyReductionDiscontinuationOptions().size() +
                result.getInsulinPathwayOptions().size()) + " source-supported adjustment options for clinician review."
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
