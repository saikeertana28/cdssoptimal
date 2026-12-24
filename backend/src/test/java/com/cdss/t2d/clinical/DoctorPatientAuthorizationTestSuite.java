package com.cdss.t2d.clinical;

import com.cdss.t2d.controller.DoctorPatientController;
import com.cdss.t2d.dto.AssessmentSummaryDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.dto.PatientClinicalProfileDTO;
import com.cdss.t2d.entity.ClinicalAssessment;
import com.cdss.t2d.entity.Doctor;
import com.cdss.t2d.entity.Patient;
import com.cdss.t2d.repository.ClinicalAssessmentRepository;
import com.cdss.t2d.repository.DoctorRepository;
import com.cdss.t2d.repository.PatientRepository;
import com.cdss.t2d.rules.consolidation.RecommendationConsolidationService;
import com.cdss.t2d.rules.engine.DroolsRuleExecutionService;
import com.cdss.t2d.rules.facts.ClinicalRecommendationFact;
import com.cdss.t2d.rules.facts.GlycemicFact;
import com.cdss.t2d.rules.facts.KidneyFact;
import com.cdss.t2d.service.EvaluationOrchestratorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.lang.reflect.Proxy;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Doctor-Patient Authorization & Section 9 Guideline Compliance Test Suite")
public class DoctorPatientAuthorizationTestSuite {

    private Doctor doctor101;
    private Doctor doctor102;
    private Patient assignedPatient;
    private Patient unassignedPatient;

    private PatientRepository patientRepository;
    private DoctorRepository doctorRepository;
    private ClinicalAssessmentRepository clinicalAssessmentRepository;
    private StubEvaluationOrchestratorService evaluationOrchestratorService;
    private DoctorPatientController controller;

    static class StubEvaluationOrchestratorService extends EvaluationOrchestratorService {
        PatientClinicalProfileDTO profileToReturn;
        EvaluationResultDTO reportToReturn;
        List<AssessmentSummaryDTO> assessmentsToReturn = new ArrayList<>();
        int getSavedReportCallCount = 0;

        public StubEvaluationOrchestratorService() {
            super(null, null, null, null, null, null, null, null, null, null,
                    null, null, null, null, null, null, null, null, null, null, null, null, null);
        }

        @Override
        public PatientClinicalProfileDTO getPatientClinicalProfile(Long patientId) {
            return profileToReturn;
        }

        @Override
        public EvaluationResultDTO getSavedReport(Long assessmentId) {
            getSavedReportCallCount++;
            return reportToReturn;
        }

        @Override
        public List<AssessmentSummaryDTO> getPatientAssessments(Long patientId) {
            return assessmentsToReturn;
        }
    }

    @SuppressWarnings("unchecked")
    private static <T> T createProxy(Class<T> iface, java.lang.reflect.InvocationHandler handler) {
        return (T) Proxy.newProxyInstance(iface.getClassLoader(), new Class<?>[]{iface}, handler);
    }

    @BeforeEach
    void setUp() {
        // Doctor 101: Dr. Sarah Jenkins
        doctor101 = new Doctor();
        doctor101.setId(1L);
        doctor101.setDoctorId("DOC-101");
        doctor101.setFullName("Dr. Sarah Jenkins, MD");
        doctor101.setEmail("dr.jenkins@hospital.org");

        // Doctor 102: Dr. Michael Chen
        doctor102 = new Doctor();
        doctor102.setId(2L);
        doctor102.setDoctorId("DOC-102");
        doctor102.setFullName("Dr. Michael Chen, MD");
        doctor102.setEmail("dr.chen@hospital.org");

        // Patient assigned to DOC-101 (Robert Miller)
        assignedPatient = new Patient();
        assignedPatient.setId(10L);
        assignedPatient.setMrn("MRN-100234");
        assignedPatient.setFullName("Robert Miller");
        assignedPatient.setDoctorId("DOC-101");
        assignedPatient.setAge(62);
        assignedPatient.setSex("MALE");

        // Patient assigned to DOC-102 (David Kim)
        unassignedPatient = new Patient();
        unassignedPatient.setId(20L);
        unassignedPatient.setMrn("MRN-100238");
        unassignedPatient.setFullName("David Kim");
        unassignedPatient.setDoctorId("DOC-102");
        unassignedPatient.setAge(58);
        unassignedPatient.setSex("MALE");

        // Fast In-Memory Proxy for DoctorRepository
        doctorRepository = createProxy(DoctorRepository.class, (proxy, method, args) -> {
            String name = method.getName();
            if ("findByDoctorId".equals(name)) {
                String id = (String) args[0];
                if ("DOC-101".equals(id)) return Optional.of(doctor101);
                if ("DOC-102".equals(id)) return Optional.of(doctor102);
                return Optional.empty();
            } else if ("findByEmail".equals(name)) {
                String email = (String) args[0];
                if ("dr.jenkins@hospital.org".equalsIgnoreCase(email)) return Optional.of(doctor101);
                if ("dr.chen@hospital.org".equalsIgnoreCase(email)) return Optional.of(doctor102);
                return Optional.empty();
            }
            return null;
        });

        // Fast In-Memory Proxy for PatientRepository
        patientRepository = createProxy(PatientRepository.class, (proxy, method, args) -> {
            String name = method.getName();
            if ("findById".equals(name)) {
                Long id = (Long) args[0];
                if (Long.valueOf(10L).equals(id)) return Optional.of(assignedPatient);
                if (Long.valueOf(20L).equals(id)) return Optional.of(unassignedPatient);
                return Optional.empty();
            } else if ("findByDoctorId".equals(name)) {
                String docId = (String) args[0];
                if ("DOC-101".equals(docId)) return List.of(assignedPatient);
                if ("DOC-102".equals(docId)) return List.of(unassignedPatient);
                return List.of();
            }
            return null;
        });

        // Fast In-Memory Proxy for ClinicalAssessmentRepository
        clinicalAssessmentRepository = createProxy(ClinicalAssessmentRepository.class, (proxy, method, args) -> {
            String name = method.getName();
            if ("findById".equals(name)) {
                Long id = (Long) args[0];
                if (Long.valueOf(101L).equals(id)) {
                    ClinicalAssessment ca = new ClinicalAssessment();
                    ca.setId(101L);
                    ca.setPatientId(10L);
                    ca.setCurrentA1c(8.9);
                    ca.setAssessmentDate(LocalDateTime.now().minusMonths(6));
                    return Optional.of(ca);
                } else if (Long.valueOf(102L).equals(id)) {
                    ClinicalAssessment ca = new ClinicalAssessment();
                    ca.setId(102L);
                    ca.setPatientId(10L);
                    ca.setCurrentA1c(7.8);
                    ca.setAssessmentDate(LocalDateTime.now());
                    return Optional.of(ca);
                }
                return Optional.empty();
            }
            return null;
        });

        evaluationOrchestratorService = new StubEvaluationOrchestratorService();
        controller = new DoctorPatientController(
                patientRepository,
                doctorRepository,
                clinicalAssessmentRepository,
                evaluationOrchestratorService
        );
    }

    // =========================================================================
    // PART A: DOCTOR-PATIENT AUTHORIZATION TESTS (Requirements 6 & 7)
    // =========================================================================

    @Test
    @DisplayName("Auth Test 1: Authenticated doctor accessing assigned patient returns 200 with complete profile")
    void testAssignedDoctorAccessAllowed() {
        PatientClinicalProfileDTO mockProfile = new PatientClinicalProfileDTO();
        mockProfile.setId(10L);
        mockProfile.setFullName("Robert Miller");
        mockProfile.setMrn("MRN-100234");
        mockProfile.setAge(62);
        mockProfile.setSex("MALE");
        mockProfile.setDoctorName("Dr. Sarah Jenkins, MD");
        evaluationOrchestratorService.profileToReturn = mockProfile;

        ResponseEntity<?> response = controller.getPatientDetails(10L, "DOC-101", null, null);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof PatientClinicalProfileDTO);
        PatientClinicalProfileDTO resProfile = (PatientClinicalProfileDTO) response.getBody();
        assertEquals("Robert Miller", resProfile.getFullName());
    }

    @Test
    @DisplayName("Auth Test 2: Unauthenticated request (missing doctor identifier) returns 401 Unauthorized")
    void testUnauthenticatedRequestReturns401() {
        ResponseEntity<?> response = controller.getPatientDetails(10L, null, null, null);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof Map);
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertTrue(body.get("error").toString().contains("Unauthorized"));
    }

    @Test
    @DisplayName("Auth Test 3: Doctor accessing patient assigned to another doctor returns 403 Forbidden")
    void testCrossDoctorAccessDeniedWith403() {
        // DOC-101 attempts to access patient 20 (assigned to DOC-102)
        ResponseEntity<?> response = controller.getPatientDetails(20L, "DOC-101", null, null);

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof Map);
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertTrue(body.get("error").toString().contains("Access denied"));
    }

    @Test
    @DisplayName("Auth Test 4: Accessing non-existent patient ID returns 404 Not Found")
    void testNonExistentPatientReturns404() {
        ResponseEntity<?> response = controller.getPatientDetails(999L, "DOC-101", null, null);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    @DisplayName("Auth Test 5: Historical report retrieval returns exact saved report without re-running Drools")
    void testHistoricalReportRetrievalWithoutReRunningRules() {
        EvaluationResultDTO savedHistoricalReport = new EvaluationResultDTO();
        savedHistoricalReport.setAssessmentId(101L);
        savedHistoricalReport.setPatientName("Robert Miller");
        savedHistoricalReport.setCurrentA1c(8.9);
        savedHistoricalReport.setSelectedPathwayName("Comorbidity-Centric Glycemic Pathway (CKD Stage 3a)");

        EvaluationResultDTO.ComprehensiveReport16SectionDTO report16 = new EvaluationResultDTO.ComprehensiveReport16SectionDTO();
        report16.setSec1PatientOverview("Historical Report for Robert Miller - Age 62");
        report16.setSec9PotentialPharmacologyPathways("Historical Figure 6 & 7 Recommendations: SGLT2i + Metformin");
        savedHistoricalReport.setComprehensive16SectionReport(report16);

        evaluationOrchestratorService.reportToReturn = savedHistoricalReport;

        ResponseEntity<?> response = controller.getSavedAssessmentReport(10L, 101L, "DOC-101", null, null);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof EvaluationResultDTO);

        EvaluationResultDTO result = (EvaluationResultDTO) response.getBody();
        assertEquals(8.9, result.getCurrentA1c());
        assertEquals("Historical Report for Robert Miller - Age 62", result.getComprehensive16SectionReport().getSec1PatientOverview());
        assertEquals(1, evaluationOrchestratorService.getSavedReportCallCount);
    }

    @Test
    @DisplayName("Auth Test 6: Patient with clinical data but NO generated report returns 404 with clear message")
    void testNoReportGeneratedReturns404WithMessage() {
        evaluationOrchestratorService.reportToReturn = null; // No report saved yet

        ResponseEntity<?> response = controller.getSavedAssessmentReport(10L, 102L, "DOC-101", null, null);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() instanceof Map);
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertTrue(body.get("error").toString().contains("No clinical decision-support report has been generated"));
    }

    // =========================================================================
    // PART B: SECTION 9 PRESENTATION & GUIDELINE COMPLIANCE TESTS (Requirements 9, 10, 11)
    // =========================================================================

    @Test
    @DisplayName("Section 9 Test 1: Section 9 excludes statins, ACEi/ARBs, vaccines and obesity-only drugs from Primary Options")
    void testSection9ExcludesUnrelatedMedications() {
        RecommendationConsolidationService consolidator = new RecommendationConsolidationService();
        DroolsRuleExecutionService.RuleExecutionOutput rawOutput = new DroolsRuleExecutionService.RuleExecutionOutput();

        // 1. Primary pharmacotherapy recommendation (Figure 6 SGLT2i)
        ClinicalRecommendationFact sglt2iFact = new ClinicalRecommendationFact();
        sglt2iFact.setRuleId("R-AACE-06-CKD-SGLT2I");
        sglt2iFact.setModuleName("CKD");
        sglt2iFact.setConditionName("Chronic Kidney Disease");
        sglt2iFact.setDrugClass("SGLT2I");
        sglt2iFact.setMedicationOrDirective("Empagliflozin 10-25mg QD");
        sglt2iFact.setClinicalDomain("PHARMACOTHERAPY");
        sglt2iFact.setRecommendationRole(ClinicalRecommendationFact.RecommendationRole.PREFERRED);
        rawOutput.getRecommendations().add(sglt2iFact);

        // 2. Statin fact from Module 4 (DYSLIPIDEMIA domain)
        ClinicalRecommendationFact statinFact = new ClinicalRecommendationFact();
        statinFact.setRuleId("R-AACE-04-HIGH-INTENSITY-STATIN");
        statinFact.setModuleName("Dyslipidemia");
        statinFact.setConditionName("Dyslipidemia");
        statinFact.setDrugClass("STATIN");
        statinFact.setMedicationOrDirective("Atorvastatin 40-80mg");
        statinFact.setClinicalDomain("DYSLIPIDEMIA");
        rawOutput.getRecommendations().add(statinFact);

        // 3. ACEi fact from Module 5 (HYPERTENSION domain)
        ClinicalRecommendationFact aceiFact = new ClinicalRecommendationFact();
        aceiFact.setRuleId("R-AACE-05-ACEI-CKD");
        aceiFact.setModuleName("Hypertension");
        aceiFact.setConditionName("Hypertension with Albuminuria");
        aceiFact.setDrugClass("ACEI");
        aceiFact.setMedicationOrDirective("Lisinopril 10-40mg");
        aceiFact.setClinicalDomain("HYPERTENSION");
        rawOutput.getRecommendations().add(aceiFact);

        // 4. Vaccine fact from Module 11 (VACCINES domain)
        ClinicalRecommendationFact vaccineFact = new ClinicalRecommendationFact();
        vaccineFact.setRuleId("R-AACE-11-INFLUENZA");
        vaccineFact.setModuleName("Vaccine");
        vaccineFact.setConditionName("Immunization");
        vaccineFact.setDrugClass("VACCINE");
        vaccineFact.setMedicationOrDirective("Influenza Vaccine Annual");
        vaccineFact.setClinicalDomain("VACCINES");
        rawOutput.getRecommendations().add(vaccineFact);

        // Consolidate output
        RecommendationConsolidationService.ConsolidatedClinicalOutput output = consolidator.consolidate(rawOutput);

        // Assert: Primary options list must contain ONLY PHARMACOTHERAPY (SGLT2i)
        List<String> primaryOptions = output.getPrimaryOptionsList();
        assertNotNull(primaryOptions);
        assertEquals(1, primaryOptions.size());
        assertTrue(primaryOptions.get(0).contains("SGLT2") || primaryOptions.get(0).contains("Empagliflozin"));

        // Verify statins, ACEi/ARBs and vaccines are NOT in Section 9 primary options
        boolean containsStatin = primaryOptions.stream().anyMatch(s -> s.toLowerCase().contains("statin") || s.toLowerCase().contains("atorvastatin"));
        boolean containsAcei = primaryOptions.stream().anyMatch(s -> s.toLowerCase().contains("lisinopril") || s.toLowerCase().contains("acei"));
        boolean containsVaccine = primaryOptions.stream().anyMatch(s -> s.toLowerCase().contains("influenza") || s.toLowerCase().contains("vaccine"));

        assertFalse(containsStatin, "Section 9 primary options must not contain statin recommendations");
        assertFalse(containsAcei, "Section 9 primary options must not contain ACEi/ARB recommendations");
        assertFalse(containsVaccine, "Section 9 primary options must not contain vaccine recommendations");
    }

    @Test
    @DisplayName("Section 9 Test 2: Alternative Options & Intensification panel is populated and never artificially empty")
    void testAlternativeOptionsArePopulatedAndGuidelineGrounded() {
        RecommendationConsolidationService consolidator = new RecommendationConsolidationService();
        DroolsRuleExecutionService.RuleExecutionOutput rawOutput = new DroolsRuleExecutionService.RuleExecutionOutput();

        // Preferred GLP-1 RA recommendation
        ClinicalRecommendationFact glp1Fact = new ClinicalRecommendationFact();
        glp1Fact.setDrugClass("GLP1_RA");
        glp1Fact.setMedicationOrDirective("Semaglutide 0.5-2.0mg weekly");
        glp1Fact.setClinicalDomain("PHARMACOTHERAPY");
        glp1Fact.setRecommendationRole(ClinicalRecommendationFact.RecommendationRole.PREFERRED);
        rawOutput.getRecommendations().add(glp1Fact);

        // Alternative DPP-4i recommendation
        ClinicalRecommendationFact dpp4iFact = new ClinicalRecommendationFact();
        dpp4iFact.setDrugClass("DPP4I");
        dpp4iFact.setMedicationOrDirective("Sitagliptin 100mg QD");
        dpp4iFact.setClinicalDomain("PHARMACOTHERAPY");
        dpp4iFact.setRecommendationRole(ClinicalRecommendationFact.RecommendationRole.ALTERNATIVE);
        dpp4iFact.setRationale("Guideline alternative when GLP-1 RA not tolerated");
        rawOutput.getRecommendations().add(dpp4iFact);

        RecommendationConsolidationService.ConsolidatedClinicalOutput output = consolidator.consolidate(rawOutput);

        List<String> altOptions = output.getAlternativeOptionsList();
        assertNotNull(altOptions);
        assertFalse(altOptions.isEmpty(), "Alternative options panel must not be empty when alternatives exist");
        assertTrue(altOptions.stream().anyMatch(opt -> opt.contains("DPP-4") || opt.contains("Sitagliptin") || opt.contains("Alternative")),
                "Alternative options should include guideline-grounded alternative agent");
    }

    @Test
    @DisplayName("Section 9 Test 3: Conditional options properly screen Metformin eGFR cap and Finerenone prerequisites")
    void testConditionalOptionsScreenMetforminRenalCapAndFinerenone() {
        RecommendationConsolidationService consolidator = new RecommendationConsolidationService();
        DroolsRuleExecutionService.RuleExecutionOutput rawOutput = new DroolsRuleExecutionService.RuleExecutionOutput();

        // Kidney Fact with eGFR 38 (Stage 3b) and persistent albuminuria (UACR 150)
        KidneyFact kf = new KidneyFact(38.0, 150.0);
        rawOutput.setKidneyFact(kf);

        GlycemicFact gf = new GlycemicFact();
        gf.setCurrentA1c(8.4);
        gf.setTargetA1c(6.5);
        gf.setA1cGap(1.9);
        rawOutput.setGlycemicFact(gf);

        RecommendationConsolidationService.ConsolidatedClinicalOutput output = consolidator.consolidate(rawOutput);

        List<String> conditional = output.getConditionalOptionsList();
        assertNotNull(conditional);
        assertFalse(conditional.isEmpty());

        // Metformin dose reduction required for eGFR 30-44 mL/min
        assertTrue(conditional.stream().anyMatch(c -> c.contains("Cap Metformin at 1000 mg/day")),
                "Expected Metformin Renal Cap warning when eGFR is 38 mL/min");

        // Finerenone prerequisite warning for CKD with persistent albuminuria
        assertTrue(conditional.stream().anyMatch(c -> c.contains("Finerenone")),
                "Expected Finerenone conditional option for CKD with persistent albuminuria");
    }
}
