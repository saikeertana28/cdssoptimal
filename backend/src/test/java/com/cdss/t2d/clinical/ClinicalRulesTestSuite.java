package com.cdss.t2d.clinical;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.AssessmentSubmissionDTO.MedicationDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.entity.TreatmentRecommendation;
import com.cdss.t2d.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("AACE 2026 Consensus Statement Automated Clinical Test Suite")
public class ClinicalRulesTestSuite {

    private ComorbidityAssessmentService comorbidityService;
    private A1CTargetEngineService a1cTargetService;
    private TreatmentPathwayEngineService pathwayEngine;
    private MedicationSafetyService safetyService;
    private Module1PrinciplesService module1Service;
    private Module2PrediabetesService module2Service;
    private Module3ClassificationService module3Service;
    private Module4DyslipidemiaService module4Service;
    private Module5HypertensionService module5Service;
    private Module8InsulinTitrationService module8Service;
    private Module9PharmacotherapyService module9Service;
    private Module10ObesityService module10Service;
    private Module11VaccineService module11Service;

    @BeforeEach
    void setUp() {
        comorbidityService = new ComorbidityAssessmentService();
        a1cTargetService = new A1CTargetEngineService();
        pathwayEngine = new TreatmentPathwayEngineService();
        safetyService = new MedicationSafetyService();
        module1Service = new Module1PrinciplesService();
        module2Service = new Module2PrediabetesService();
        module3Service = new Module3ClassificationService();
        module4Service = new Module4DyslipidemiaService();
        module5Service = new Module5HypertensionService();
        module8Service = new Module8InsulinTitrationService();
        module9Service = new Module9PharmacotherapyService();
        module10Service = new Module10ObesityService();
        module11Service = new Module11VaccineService();
    }

    @Test
    @DisplayName("Fig 6 Rule: Heart Failure prioritizes SGLT2i regardless of baseline A1C at target")
    void testHeartFailurePrioritizesSglt2iAtTargetA1c() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(6.2); // At target
        dto.setEgfr(55.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");

        ComorbidityAssessment ca = comorbidityService.evaluateComorbidities(dto, 1L);
        assertEquals("HF", ca.getPrimaryDominantComorbidity());

        A1CTargetAssessment target = a1cTargetService.calculateIndividualizedTarget(dto, 1L);
        assertEquals(6.5, target.getTargetA1c());

        TreatmentRecommendation rec = pathwayEngine.evaluatePathway(dto, ca, target, 1L);
        assertEquals("COMORBIDITY_CENTRIC", rec.getPathwayType());
        assertTrue(rec.getPrimaryOptions().contains("SGLT2"));
        assertTrue(rec.getExplanationRationale().contains("Heart Failure"));
    }

    @Test
    @DisplayName("Fig 6 & Safety Rule: TZD is Contraindicated in Heart Failure")
    void testTzdContraindicatedInHeartFailure() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.0);
        dto.setHasHeartFailure(true);
        dto.getActiveMedications().add(new MedicationDTO("Pioglitazone", "TZD", "30mg", "QD"));

        ComorbidityAssessment ca = comorbidityService.evaluateComorbidities(dto, 1L);
        var alerts = safetyService.performSafetyChecks(dto, ca, List.of("SGLT2i"));

        boolean hasTzdAlert = alerts.stream().anyMatch(a -> a.getCategory().equals("CONTRAINDICATION") && a.getMessage().contains("Thiazolidinediones"));
        assertTrue(hasTzdAlert, "Safety engine must raise critical contraindication for TZD in Heart Failure");
    }

    @Test
    @DisplayName("Fig 7 & Safety Rule: Incretin Duplication Blocker (DPP-4i + GLP-1 RA)")
    void testIncretinDuplicationBlocker() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.5);
        dto.getActiveMedications().add(new MedicationDTO("Sitagliptin", "DPP4I", "100mg", "QD"));

        ComorbidityAssessment ca = comorbidityService.evaluateComorbidities(dto, 1L);
        var alerts = safetyService.performSafetyChecks(dto, ca, List.of("GLP-1 RA (Semaglutide)"));

        boolean hasDuplicationAlert = alerts.stream().anyMatch(a -> a.getCategory().equals("DRUG_INTERACTION") && a.getMessage().contains("INCRETIN DUPLICATION"));
        assertTrue(hasDuplicationAlert, "Safety engine must strictly block concurrent DPP-4i with GLP-1 RA");
    }

    @Test
    @DisplayName("Fig 9 & Safety Rule: Metformin is strictly contraindicated when eGFR < 30 mL/min")
    void testMetforminContraindicatedSevereRenal() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.8);
        dto.setEgfr(26.0); // severe renal impairment
        dto.getActiveMedications().add(new MedicationDTO("Metformin", "METFORMIN", "1000mg", "BID"));

        ComorbidityAssessment ca = comorbidityService.evaluateComorbidities(dto, 1L);
        var alerts = safetyService.performSafetyChecks(dto, ca, List.of("Metformin"));

        boolean hasRenalBlock = alerts.stream().anyMatch(a -> a.getCategory().equals("RENAL_SAFETY") && a.getMessage().contains("CONTRAINDICATED"));
        assertTrue(hasRenalBlock, "Safety engine must block Metformin when eGFR < 30 mL/min");
    }

    @Test
    @DisplayName("Fig 3 & Corrigendum Rule: Corrected LADA C-peptide conversion (300 pmol/L = 0.9 ng/mL)")
    void testClassificationAndLadaCpeptideCorrigendum() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(9.2);
        dto.setBloodGlucoseMgDl(210.0);
        dto.setBmi(20.5); // Lean
        dto.setAge(28);   // Young onset
        dto.setCatabolicSymptoms(true);

        var mod3 = module3Service.evaluateClassification(dto);
        assertEquals("SUSPECT_T1D_LADA", mod3.getClassificationVerdict());
        assertTrue(mod3.getRecommendedWorkup().stream().anyMatch(w -> w.contains("0.9 ng/mL")),
                "Must state corrected 0.9 ng/mL threshold per 2026 Corrigendum");
    }

    @Test
    @DisplayName("Fig 8 Rule: Basal Insulin starting dose calculation and severe hyperglycemia")
    void testInsulinInitiationSevereHyperglycemia() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(10.5);
        dto.setBloodGlucoseMgDl(320.0);
        dto.setWeightKg(80.0);
        dto.setCatabolicSymptoms(true);

        var mod8 = module8Service.evaluateInsulinPathway(dto, 6.5);
        assertTrue(mod8.isInsulinIndicated());
        assertTrue(mod8.getClinicalTrigger().contains("SEVERE_HYPERGLYCEMIA"));
        assertEquals(20.0, mod8.getCalculatedStartingDoseUnits()); // 80 kg * 0.25 U/kg = 20 U for A1C >= 8%
        assertTrue(mod8.getCoTherapyDirectives().stream().anyMatch(d -> d.contains("DISCONTINUE SULFONYLUREA")));
    }

    @Test
    @DisplayName("Fig 4 & Table 2 Rule: Dyslipidemia Statin & Icosapent Ethyl (IPE) triggers")
    void testDyslipidemiaStatinAndIpe() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setAge(58);
        dto.setHasAscvdOrHighRisk(true);
        dto.setLdlMgDl(95.0);
        dto.setTriglyceridesMgDl(240.0);

        var mod4 = module4Service.evaluateDyslipidemia(dto);
        assertTrue(mod4.getRiskCategory().contains("VERY_HIGH_OR_EXTREME_RISK"));
        assertTrue(mod4.getLdlGoal().contains("<55 mg/dL"));
        assertTrue(mod4.getPrimaryStatinRecommendation().contains("High-Intensity Statin"));
        assertTrue(mod4.getTriglycerideActions().stream().anyMatch(a -> a.contains("Icosapent Ethyl (IPE)")));
    }

    @Test
    @DisplayName("Fig 5 Rule: Hypertension with Albuminuria mandates initial ACEi or ARB")
    void testHypertensionAlbuminuriaFirstLine() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setSystolicBp(156);
        dto.setDiastolicBp(96);
        dto.setUacrMgG(85.0); // Albuminuria

        var mod5 = module5Service.evaluateHypertension(dto);
        assertTrue(mod5.getBpClassification().contains("STAGE 2"));
        assertTrue(mod5.getTargetBp().contains("<120/70"));
        assertTrue(mod5.getInitialTherapyRecommendation().contains("ARB"));
        assertTrue(mod5.getCautionsAndContraindications().stream().anyMatch(c -> c.contains("ACE inhibitors and ARBs must NEVER be used concomitantly")));
    }

    @Test
    @DisplayName("Fig 10 Rule: Obesity Pharmacotherapy Tiers & Pregnancy Contraindication")
    void testObesityPharmacotherapyTiers() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setBmi(34.5);
        dto.setHasAscvdOrHighRisk(true);

        var mod10 = module10Service.evaluateObesity(dto);
        assertTrue(mod10.isObesityPharmacotherapyEligible());
        assertEquals(3, mod10.getRankedMedications().size());
        assertEquals("TIER_1_HIGHEST_EFFICACY", mod10.getRankedMedications().get(0).getTierRanking());
        assertTrue(mod10.getRankedMedications().get(0).getDrugName().contains("Tirzepatide"));
        assertEquals("TIER_1_HIGHEST_EFFICACY", mod10.getRankedMedications().get(1).getTierRanking());
        assertTrue(mod10.getRankedMedications().get(1).getDrugName().contains("Semaglutide"));
        assertEquals("TIER_2_HIGH_EFFICACY", mod10.getRankedMedications().get(2).getTierRanking());
        assertTrue(mod10.getRankedMedications().get(2).getDrugName().contains("Liraglutide"));

        // Verify deprecated sympathomimetic and combination agents are excluded
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("phentermine")), "Phentermine must be removed");
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("qsymia")), "Qsymia must be removed");
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("contrave")), "Contrave must be removed");
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("topiramate")), "Topiramate must be removed");
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("bupropion")), "Bupropion must be removed");
        assertFalse(mod10.getRankedMedications().stream().anyMatch(m -> m.getDrugName().toLowerCase().contains("adipex")), "Adipex must be removed");

        assertTrue(mod10.getMandatorySafetyContraindications().stream().anyMatch(m -> m.contains("PREGNANCY CONTRAINDICATION")));
    }

    @Test
    @DisplayName("Fig 11 Rule: Vaccine recommendations for Diabetic Adult")
    void testVaccineRecommendations() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setAge(54);
        dto.setHasCkd(true);
        dto.setEgfr(48.0);

        var mod11 = module11Service.evaluateVaccines(dto);
        assertTrue(mod11.getVaccinesDueCount() >= 5);
        assertTrue(mod11.getVaccineSchedule().stream().anyMatch(v -> v.getVaccineName().contains("Pneumococcal")));
        assertTrue(mod11.getVaccineSchedule().stream().anyMatch(v -> v.getVaccineName().contains("Shingrix")));
        assertTrue(mod11.getVaccineSchedule().stream().anyMatch(v -> v.getVaccineName().contains("RSV")));
    }
}
