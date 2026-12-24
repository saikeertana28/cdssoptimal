package com.cdss.t2d.clinical;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.AssessmentSubmissionDTO.MedicationDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.entity.TreatmentRecommendation;
import com.cdss.t2d.rules.config.DroolsConfig;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService.ConsolidatedClinicalOutput;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import com.cdss.t2d.rules.facts.ComorbidityState;
import com.cdss.t2d.rules.facts.ComorbidityType;
import com.cdss.t2d.service.A1CTargetEngineService;
import com.cdss.t2d.service.ComorbidityAssessmentService;
import com.cdss.t2d.service.MedicationSafetyService;
import com.cdss.t2d.service.Module1PrinciplesService;
import com.cdss.t2d.service.TreatmentPathwayEngineService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("AACE 2026 Drools Rule Engine & Multi-Comorbidity Test Suite")
public class DroolsMultipleComorbidityTestSuite {

    private DroolsRuleExecutionService droolsService;
    private RecommendationConsolidationService consolidationService;
    private TreatmentPathwayEngineService pathwayEngine;
    private ComorbidityAssessmentService comorbidityService;
    private A1CTargetEngineService a1cTargetService;
    private MedicationSafetyService safetyService;
    private Module1PrinciplesService module1Service;

    @BeforeEach
    void setUp() throws IOException {
        var kieContainer = DroolsConfig.createKieContainer();
        droolsService = new DroolsRuleExecutionService(kieContainer);
        consolidationService = new RecommendationConsolidationService();
        pathwayEngine = new TreatmentPathwayEngineService(droolsService, consolidationService);
        comorbidityService = new ComorbidityAssessmentService();
        a1cTargetService = new A1CTargetEngineService(droolsService);
        safetyService = new MedicationSafetyService(droolsService);
        module1Service = new Module1PrinciplesService();
    }

    @Test
    @DisplayName("1. Individual Comorbidity: Heart Failure Only")
    void testIndividualComorbidity_HF_Only() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.4);
        dto.setEgfr(65.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-HF-SGLT2I-PRIMARY"),
                "Drools HF rule must fire");
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("SGLT2")),
                "Primary option must include SGLT2 inhibitor");
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.HEART_FAILURE).getState().name());
        assertEquals("ABSENT", raw.getEvaluatedComorbidities().get(ComorbidityType.ASCVD).getState().name());
    }

    @Test
    @DisplayName("2. Individual Comorbidity: CKD Only")
    void testIndividualComorbidity_CKD_Only() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.8);
        dto.setEgfr(48.0);
        dto.setUacrMgG(85.0); // Albuminuria
        dto.setHasCkd(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-GLP1RA-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-FINERENONE-PERSISTENT-ALBUMINURIA"));
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("Finerenone")));

        // Rule text with "–", "≥", "≤" must not be garbled by the platform charset (e.g. "â€“", "â‰¥")
        String finerenone = consolidated.getPrimaryOptionsList().stream()
                .filter(o -> o.contains("Finerenone")).findFirst().orElseThrow();
        assertTrue(finerenone.contains("10\u201320 mg") && finerenone.contains("UACR \u226530"),
                "Garbled rule text: " + finerenone);
        assertFalse(finerenone.contains("\u00e2"), "Garbled rule text: " + finerenone);
    }

    @Test
    @DisplayName("3. Individual Comorbidity: ASCVD Only")
    void testIndividualComorbidity_ASCVD_Only() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.0);
        dto.setHasAscvdOrHighRisk(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-ASCVD-GLP1RA-PRIMARY"));
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("GLP-1 RA")));
    }

    @Test
    @DisplayName("4. Individual Comorbidity: Prior Stroke / TIA Only")
    void testIndividualComorbidity_Stroke_Only() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.6);
        dto.setHasStrokeOrTia(true);
        dto.setHasHeartFailure(false);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-STROKE-GLP1RA-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-STROKE-PIOGLITAZONE-CONSIDERATION"));
        assertTrue(consolidated.getAlternativeOptionsList().stream().anyMatch(o -> o.contains("Pioglitazone")),
                "Pioglitazone is considered in stroke without HF");
    }

    @Test
    @DisplayName("5. Individual Comorbidity: MASLD / MASH Only")
    void testIndividualComorbidity_MASLD_Only() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.9);
        dto.setHasMasldOrMash(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-MASLD-SEMAGLUTIDE-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-MASLD-TIRZEPATIDE-PRIMARY"));
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("Tirzepatide")));
    }

    @Test
    @DisplayName("6. Dual Comorbidity: HF + CKD (Evaluates both, consolidates SGLT2i, identifies overlapping benefit)")
    void testCombination_HF_plus_CKD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.5);
        dto.setEgfr(40.0);
        dto.setUacrMgG(150.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);
        dto.setHasCkd(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        // Verify both HF and CKD rules fired
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-HF-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-01-HF-PLUS-CKD"));

        // Neither condition discarded
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.HEART_FAILURE).getState().name());
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.CKD).getState().name());

        // Overlapping benefit recorded
        assertFalse(consolidated.getOverlappingBenefitsSummaries().isEmpty());
        assertTrue(consolidated.getOverlappingBenefitsSummaries().get(0).contains("SGLT2I"));

        // SGLT2i consolidated once, tagged with both indications, e.g. "... (Heart Failure + CKD)"
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("SGLT2") && o.contains(" + ")));
    }

    @Test
    @DisplayName("7. Dual Comorbidity: HF + ASCVD")
    void testCombination_HF_plus_ASCVD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.1);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);
        dto.setHasAscvdOrHighRisk(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-HF-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-ASCVD-GLP1RA-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-02-HF-PLUS-ASCVD"));
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("SGLT2")));
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("GLP-1")));
    }

    @Test
    @DisplayName("8. Dual Comorbidity: CKD + ASCVD")
    void testCombination_CKD_plus_ASCVD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.0);
        dto.setEgfr(50.0);
        dto.setUacrMgG(200.0);
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-ASCVD-GLP1RA-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-03-CKD-PLUS-ASCVD"));
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.CKD).getState().name());
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.ASCVD).getState().name());
    }

    @Test
    @DisplayName("9. Triple Comorbidity: HF + CKD + ASCVD")
    void testCombination_HF_plus_CKD_plus_ASCVD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.4);
        dto.setEgfr(38.0);
        dto.setUacrMgG(310.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        // All 3 conditions evaluated
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.HEART_FAILURE).getState().name());
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.CKD).getState().name());
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.ASCVD).getState().name());

        // Triple rule fired
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-04-HF-CKD-ASCVD-TRIPLE"));
        assertTrue(consolidated.getSelectedPathwayName().contains("Heart Failure") && consolidated.getSelectedPathwayName().contains("Chronic Kidney Disease"));
    }

    @Test
    @DisplayName("10. Multi-Comorbidity: CKD + ASCVD + Stroke/TIA")
    void testCombination_CKD_plus_ASCVD_plus_Stroke() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.0);
        dto.setEgfr(45.0);
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);
        dto.setHasStrokeOrTia(true);
        dto.setHasHeartFailure(false);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-ASCVD-GLP1RA-PRIMARY"));
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-STROKE-GLP1RA-PRIMARY"));
        assertEquals("PRESENT", raw.getEvaluatedComorbidities().get(ComorbidityType.STROKE_TIA).getState().name());
    }

    @Test
    @DisplayName("11. Multi-Comorbidity: HF + CKD + ASCVD + Stroke/TIA (Flags Pioglitazone Conflict)")
    void testCombination_HF_plus_CKD_plus_ASCVD_plus_Stroke() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.2);
        dto.setEgfr(42.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);
        dto.setHasStrokeOrTia(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        // Must flag conflict between Stroke Pioglitazone and Heart Failure TZD contraindication
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-05-STROKE-HF-CONFLICT"));
        assertFalse(consolidated.getClinicalConflictsSummaries().isEmpty());
        assertTrue(consolidated.getClinicalConflictsSummaries().get(0).contains("Pioglitazone"));

        // Pioglitazone must NOT be in primary options
        assertFalse(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("Pioglitazone")));
    }

    @Test
    @DisplayName("12. Pentad Comorbidity: All Five Comorbidities Together (HF + CKD + ASCVD + Stroke + MASLD)")
    void testCombination_AllFiveComorbiditiesTogether() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.7);
        dto.setEgfr(35.0);
        dto.setUacrMgG(220.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("III");
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);
        dto.setHasStrokeOrTia(true);
        dto.setHasMasldOrMash(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        // Every condition must be evaluated and confirmed
        for (var entry : raw.getEvaluatedComorbidities().entrySet()) {
            assertEquals("PRESENT", entry.getValue().getState().name(),
                    "Condition " + entry.getKey().getDisplayName() + " must be PRESENT");
        }

        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-07-ALL-FIVE-COMORBIDITIES"));
        assertTrue(consolidated.getSelectedPathwayName().contains("Multi-Comorbidity"));
        assertFalse(consolidated.getClinicalConflictsSummaries().isEmpty());
        assertFalse(consolidated.getOverlappingBenefitsSummaries().isEmpty());
    }

    @Test
    @DisplayName("13. Missing or Unknown Comorbidity Information (Never assumed absent)")
    void testMissingOrUnknownComorbidityInformation() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(7.5);
        // Leave all comorbidity flags null / unassessed
        dto.setHasHeartFailure(null);
        dto.setHasCkd(null);
        dto.setHasAscvdOrHighRisk(null);
        dto.setHasStrokeOrTia(null);
        dto.setHasMasldOrMash(null);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        for (var entry : raw.getEvaluatedComorbidities().entrySet()) {
            assertTrue(entry.getValue().getState().isUnknownOrNotAssessed(),
                    entry.getKey().getDisplayName() + " must be UNKNOWN or NOT_ASSESSED, never ABSENT");
        }
        assertFalse(consolidated.getMissingDataSummaries().isEmpty(),
                "Missing data audits must flag unassessed comorbidities");
    }

    @Test
    @DisplayName("14. Missing eGFR Audit Check")
    void testMissingEgfr() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.0);
        dto.setEgfr(null); // Missing eGFR!

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-COMMON-01-MISSING-EGFR"));
        assertTrue(consolidated.getMissingDataSummaries().stream().anyMatch(m -> m.contains("eGFR")),
                "Must flag missing eGFR");
    }

    @Test
    @DisplayName("15. Medication Duplication: Incretin Blocker (DPP-4i + GLP-1 RA)")
    void testMedicationDuplication() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.2);
        dto.setHasAscvdOrHighRisk(true); // Will recommend GLP-1 RA
        dto.getActiveMedications().add(new MedicationDTO("Sitagliptin", "DPP4I", "100mg", "QD"));

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-03-INCRETIN-DUPLICATION-BLOCKER"));
        assertTrue(consolidated.getSafetyAlerts().stream().anyMatch(a ->
                a.getCategory().equals("DRUG_INTERACTION") && a.getMessage().contains("INCRETIN DUPLICATION")));
    }

    @Test
    @DisplayName("16. Inappropriate Medication Combination: Dual RAAS Blocker Check")
    void testInappropriateMedicationCombinations() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setSystolicBp(155);
        dto.setDiastolicBp(95);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-05-AVOID-DUAL-RAAS"));
        assertTrue(consolidated.getSafetyAlerts().stream().anyMatch(a ->
                a.getMessage().contains("Avoid dual ACEi + ARB")));
    }

    @Test
    @DisplayName("17. Conflicting Treatment Considerations: Stroke vs Heart Failure")
    void testConflictingTreatmentConsiderations() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasAscvdOrHighRisk(false);
        dto.setHasStrokeOrTia(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-05-STROKE-HF-CONFLICT"));
        assertFalse(consolidated.getClinicalConflictsSummaries().isEmpty());
        assertTrue(consolidated.getClinicalConflictsSummaries().get(0).contains("Pioglitazone"));
        assertTrue(consolidated.getAlternativeOptionsList().stream().anyMatch(o -> o.contains("Withheld: Pioglitazone")));
    }

    @Test
    @DisplayName("18. Follow-Up Reassessment & Therapeutic Inertia Evaluation")
    void testFollowUpReassessment_TherapeuticInertia() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.6);
        dto.setPreviousA1c(8.5); // Persistent elevation across visits

        var mod1 = module1Service.evaluatePrinciples(dto, 6.5);
        assertTrue(mod1.isTherapeuticInertiaFlagged());
        assertTrue(mod1.getTherapeuticInertiaAlert().contains("intensify within 3 mo"));
    }
}
