package com.cdss.t2d.clinical;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.dto.AssessmentSubmissionDTO.MedicationDTO;
import com.cdss.t2d.rules.config.DroolsConfig;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService.ConsolidatedClinicalOutput;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService.RuleExecutionOutput;
import com.cdss.t2d.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Verification of Patient Casebook Archetypes Against Actual Drools & CDSS Services")
public class PatientCasebookVerificationTest {

    private DroolsRuleExecutionService droolsService;
    private RecommendationConsolidationService consolidationService;
    private Module8InsulinTitrationService module8Service;

    @BeforeEach
    void setUp() throws IOException {
        var kieContainer = DroolsConfig.createKieContainer();
        droolsService = new DroolsRuleExecutionService(kieContainer);
        consolidationService = new RecommendationConsolidationService();
        module8Service = new Module8InsulinTitrationService();
    }

    @Test
    @DisplayName("Verify Case 1: Heart Failure + Stage 3b CKD (Robert Vance)")
    void verifyCase1_HF_CKD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.4);
        dto.setEgfr(42.0);
        dto.setUacrMgG(340.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasCkd(true);
        dto.setActiveMedications(List.of(
                new MedicationDTO("Metformin", "METFORMIN", "1000mg BID", "BID")
        ));

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-HF-SGLT2I-PRIMARY"), "Drools HF SGLT2i rule must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"), "Drools CKD SGLT2i rule must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-GLP1RA-PRIMARY"), "Drools CKD GLP-1 RA rule must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-02-METFORMIN-EGFR-30-44"), "Safety rule capping Metformin for eGFR 30-44 must fire");
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("SGLT2")), "Primary options must include SGLT2i");
    }

    @Test
    @DisplayName("Verify Case 2: Incretin Duplication Block (Elena Rostova)")
    void verifyCase2_IncretinBlock() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.9);
        dto.setHasAscvdOrHighRisk(true);
        dto.setBmi(34.6);
        dto.setActiveMedications(List.of(
                new MedicationDTO("Sitagliptin", "DPP4I", "100mg", "QD"),
                new MedicationDTO("Metformin", "METFORMIN", "1000mg BID", "BID")
        ));

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-03-INCRETIN-DUPLICATION-BLOCKER"), "Safety rule blocking DPP-4i + GLP-1 RA duplication must fire");
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("GLP-1 RA") || o.contains("Tirzepatide")), "GLP-1 or Tirzepatide indicated for ASCVD & obesity");
    }

    @Test
    @DisplayName("Verify Case 3: Severe Hyperglycemia A1C 10.8% (Marcus Brody)")
    void verifyCase3_SevereHyperglycemia() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(10.8);
        dto.setBloodGlucoseMgDl(318.0);
        dto.setWeightKg(95.0);
        dto.setCatabolicSymptoms(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        var mod8 = module8Service.evaluateInsulinPathway(dto, 6.5);

        assertTrue(mod8.isInsulinIndicated(), "Insulin must be indicated for severe hyperglycemia");
        assertEquals(23.75, mod8.getCalculatedStartingDoseUnits(), 1.0, "Starting basal dose calculated based on body weight");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-08-INSULIN-CALCULATION"), "Insulin calculation rule must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-08-OVERBASALIZATION-ALERT"), "Overbasalization vigilance rule must fire");
    }

    @Test
    @DisplayName("Verify Case 4: Geriatric Frailty & Hypoglycemia Unawareness (Arthur Pendelton)")
    void verifyCase4_GeriatricFrailty() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setAge(79);
        dto.setCurrentA1c(7.1);
        dto.setHypoglycemiaHistory("SEVERE");
        dto.setActiveMedications(List.of(
                new MedicationDTO("Glimepiride", "SULFONYLUREA", "4mg", "QD"),
                new MedicationDTO("Metformin", "METFORMIN", "500mg BID", "BID")
        ));

        RuleExecutionOutput raw = droolsService.executeRules(dto);

        assertTrue(raw.getFiredRuleIds().contains("R-TARGET-03-RELAX-ELDERLY-FRAIL"), "Target relaxation rule for age >= 75 must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-06-HYPOGLYCEMIA-SU-INSULIN"), "Safety alert for sulfonylurea with hypoglycemia history must fire");
    }

    @Test
    @DisplayName("Verify Case 5: MASLD / MASH with Obesity (Diana Morales)")
    void verifyCase5_MASLD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.1);
        dto.setBmi(36.8);
        dto.setHasMasldOrMash(true);

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-MASLD-SEMAGLUTIDE-PRIMARY"), "Semaglutide rule for MASLD must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-MASLD-TIRZEPATIDE-PRIMARY"), "Tirzepatide rule for MASLD must fire");
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("Tirzepatide")), "Tirzepatide must be included in primary options");
    }

    @Test
    @DisplayName("Verify Case 6: Triple Comorbidity - Heart Failure + CKD + ASCVD (Raymond Castillo)")
    void verifyCase6_TripleComorbidity_HF_CKD_ASCVD() {
        AssessmentSubmissionDTO dto = new AssessmentSubmissionDTO();
        dto.setCurrentA1c(8.4);
        dto.setEgfr(38.0);
        dto.setUacrMgG(310.0);
        dto.setHasHeartFailure(true);
        dto.setHfNyhaClass("II");
        dto.setHasCkd(true);
        dto.setHasAscvdOrHighRisk(true);
        dto.setActiveMedications(List.of(
                new MedicationDTO("Metformin", "METFORMIN", "1000mg BID", "BID"),
                new MedicationDTO("Atorvastatin", "STATIN", "80mg", "QD")
        ));

        RuleExecutionOutput raw = droolsService.executeRules(dto);
        ConsolidatedClinicalOutput consolidated = consolidationService.consolidate(raw);

        System.out.println("=== CASE 6 TRIPLE COMORBIDITY FIRED RULES ===");
        raw.getFiredRuleIds().forEach(r -> System.out.println("Rule: " + r));
        System.out.println("Selected Pathway: " + consolidated.getSelectedPathwayName());
        System.out.println("Primary Options: " + consolidated.getPrimaryOptionsList());
        System.out.println("Overlapping Benefits: " + consolidated.getOverlappingBenefitsSummaries());

        // Verify that the Triple Comorbidity synthesis rule fired
        assertTrue(raw.getFiredRuleIds().contains("R-MULTI-04-HF-CKD-ASCVD-TRIPLE"), "Triple comorbidity synthesis rule must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-HF-SGLT2I-PRIMARY"), "HF SGLT2i priority must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-CKD-SGLT2I-PRIMARY"), "CKD SGLT2i priority must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-AACE-06-ASCVD-GLP1RA-PRIMARY"), "ASCVD GLP-1 RA priority must fire");
        assertTrue(raw.getFiredRuleIds().contains("R-SAFE-02-METFORMIN-EGFR-30-44"), "Renal dose adjustment for eGFR 38 must fire");

        // Verify dual cardiorenal backbone in primary options
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("SGLT2")), "Must include SGLT2i");
        assertTrue(consolidated.getPrimaryOptionsList().stream().anyMatch(o -> o.contains("GLP-1")), "Must include GLP-1 RA");
    }
}
