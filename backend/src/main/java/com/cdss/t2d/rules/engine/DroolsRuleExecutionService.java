package com.cdss.t2d.rules.engine;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.rules.facts.*;
import org.kie.api.runtime.KieContainer;
import org.kie.api.runtime.KieSession;
import org.kie.api.runtime.rule.FactHandle;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DroolsRuleExecutionService {

    private static final Logger log = LoggerFactory.getLogger(DroolsRuleExecutionService.class);

    private final KieContainer kieContainer;

    public DroolsRuleExecutionService(KieContainer kieContainer) {
        this.kieContainer = kieContainer;
    }

    public static class RuleExecutionOutput {
        private final List<ClinicalRecommendationFact> recommendations = new ArrayList<>();
        private final List<SafetyAlertFact> safetyAlerts = new ArrayList<>();
        private final List<ClinicalConflictFact> clinicalConflicts = new ArrayList<>();
        private final List<OverlappingBenefitFact> overlappingBenefits = new ArrayList<>();
        private final List<MissingDataFact> missingDataFacts = new ArrayList<>();
        private final List<String> firedRuleIds = new ArrayList<>();
        private final Map<ComorbidityType, ComorbidityFact> evaluatedComorbidities = new LinkedHashMap<>();
        private PatientFact patientFact;
        private GlycemicFact glycemicFact;
        private KidneyFact kidneyFact;
        private LifestyleFact lifestyleFact;
        private CardiovascularFact cardiovascularFact;

        public List<ClinicalRecommendationFact> getRecommendations() { return recommendations; }
        public List<SafetyAlertFact> getSafetyAlerts() { return safetyAlerts; }
        public List<ClinicalConflictFact> getClinicalConflicts() { return clinicalConflicts; }
        public List<OverlappingBenefitFact> getOverlappingBenefits() { return overlappingBenefits; }
        public List<MissingDataFact> getMissingDataFacts() { return missingDataFacts; }
        public List<String> getFiredRuleIds() { return firedRuleIds; }
        public Map<ComorbidityType, ComorbidityFact> getEvaluatedComorbidities() { return evaluatedComorbidities; }

        public PatientFact getPatientFact() { return patientFact; }
        public void setPatientFact(PatientFact patientFact) { this.patientFact = patientFact; }

        public GlycemicFact getGlycemicFact() { return glycemicFact; }
        public void setGlycemicFact(GlycemicFact glycemicFact) { this.glycemicFact = glycemicFact; }

        public KidneyFact getKidneyFact() { return kidneyFact; }
        public void setKidneyFact(KidneyFact kidneyFact) { this.kidneyFact = kidneyFact; }

        public LifestyleFact getLifestyleFact() { return lifestyleFact; }
        public void setLifestyleFact(LifestyleFact lifestyleFact) { this.lifestyleFact = lifestyleFact; }

        public CardiovascularFact getCardiovascularFact() { return cardiovascularFact; }
        public void setCardiovascularFact(CardiovascularFact cardiovascularFact) { this.cardiovascularFact = cardiovascularFact; }
    }

    public RuleExecutionOutput executeRules(AssessmentSubmissionDTO dto) {
        log.info("Creating Drools session for patient: {} (MRN: {})", dto.getFullName(), dto.getMrn());
        KieSession kSession = kieContainer.newKieSession();
        RuleExecutionOutput output = new RuleExecutionOutput();

        try {
            // Track fired rules
            kSession.addEventListener(new org.kie.api.event.rule.DefaultAgendaEventListener() {
                @Override
                public void afterMatchFired(org.kie.api.event.rule.AfterMatchFiredEvent event) {
                    String ruleName = event.getMatch().getRule().getName();
                    log.info("Drools Rule Fired: {}", ruleName);
                    output.getFiredRuleIds().add(ruleName);
                }
            });

            // 1. Patient Fact
            PatientFact patientFact = new PatientFact();
            patientFact.setPatientId(dto.getPatientId());
            patientFact.setMrn(dto.getMrn());
            patientFact.setFullName(dto.getFullName());
            patientFact.setAge(dto.getAge());
            patientFact.setSex(dto.getSex());
            patientFact.setDiabetesDurationYears(dto.getDiabetesDurationYears());
            patientFact.setPregnancyStatus(dto.getPregnancyStatus());
            patientFact.setCostAccessBarrier(Boolean.TRUE.equals(dto.getCostAccessBarrier()));
            patientFact.setLimitedLifeExpectancy(Boolean.TRUE.equals(dto.getLimitedLifeExpectancy()));
            patientFact.setPatientPreferenceNotes(dto.getPatientPreferenceNotes());
            output.setPatientFact(patientFact);
            kSession.insert(patientFact);

            // 2. Glycemic Fact
            GlycemicFact glycemicFact = new GlycemicFact();
            glycemicFact.setCurrentA1c(dto.getCurrentA1c());
            glycemicFact.setPreviousA1c(dto.getPreviousA1c());
            glycemicFact.setBloodGlucoseMgDl(dto.getBloodGlucoseMgDl());
            glycemicFact.setCatabolicSymptoms(Boolean.TRUE.equals(dto.getCatabolicSymptoms()));
            glycemicFact.setHypoglycemiaHistory(dto.getHypoglycemiaHistory() != null ? dto.getHypoglycemiaHistory() : "NONE");
            glycemicFact.setMedicationAdherence(dto.getMedicationAdherence() != null ? dto.getMedicationAdherence() : "HIGH");
            output.setGlycemicFact(glycemicFact);
            kSession.insert(glycemicFact);

            // 3. Kidney Fact
            KidneyFact kidneyFact = new KidneyFact(dto.getEgfr(), dto.getUacrMgG());
            output.setKidneyFact(kidneyFact);
            kSession.insert(kidneyFact);

            // 4. Lifestyle Fact
            LifestyleFact lifestyleFact = new LifestyleFact(dto.getWeightKg(), dto.getHeightCm(), dto.getBmi());
            output.setLifestyleFact(lifestyleFact);
            kSession.insert(lifestyleFact);

            // 5. Cardiovascular Fact
            CardiovascularFact cvFact = new CardiovascularFact(
                    dto.getSystolicBp(),
                    dto.getDiastolicBp(),
                    dto.getLdlMgDl(),
                    dto.getHdlMgDl(),
                    dto.getTriglyceridesMgDl()
            );
            output.setCardiovascularFact(cvFact);
            kSession.insert(cvFact);

            // 6. Comorbidity Facts with explicit state representation
            // Heart Failure
            ComorbidityState hfState = ComorbidityState.fromBoolean(dto.getHasHeartFailure());
            ComorbidityFact hfFact = new ComorbidityFact(ComorbidityType.HEART_FAILURE, hfState, dto.getHfNyhaClass(),
                    dto.getHfNyhaClass() != null ? "NYHA " + dto.getHfNyhaClass() : null);
            output.getEvaluatedComorbidities().put(ComorbidityType.HEART_FAILURE, hfFact);
            kSession.insert(hfFact);

            // CKD: evaluate confirmed presence if flag is true OR if objective lab criteria met (eGFR < 60 or UACR >= 30)
            ComorbidityState ckdState;
            if (Boolean.TRUE.equals(dto.getHasCkd()) || (dto.getEgfr() != null && dto.getEgfr() < 60.0) || (dto.getUacrMgG() != null && dto.getUacrMgG() >= 30.0)) {
                ckdState = ComorbidityState.PRESENT;
            } else if (Boolean.FALSE.equals(dto.getHasCkd()) && dto.getEgfr() != null && dto.getEgfr() >= 60.0 && dto.getUacrMgG() != null && dto.getUacrMgG() < 30.0) {
                ckdState = ComorbidityState.ABSENT;
            } else if (dto.getHasCkd() == null && (dto.getEgfr() == null || dto.getUacrMgG() == null)) {
                ckdState = ComorbidityState.NOT_ASSESSED;
            } else {
                ckdState = ComorbidityState.fromBoolean(dto.getHasCkd());
            }
            ComorbidityFact ckdFact = new ComorbidityFact(ComorbidityType.CKD, ckdState, kidneyFact.getKdigoGStage(),
                    "eGFR: " + dto.getEgfr() + " mL/min, UACR: " + dto.getUacrMgG() + " mg/g");
            output.getEvaluatedComorbidities().put(ComorbidityType.CKD, ckdFact);
            kSession.insert(ckdFact);

            // ASCVD
            ComorbidityState ascvdState = ComorbidityState.fromBoolean(dto.getHasAscvdOrHighRisk());
            ComorbidityFact ascvdFact = new ComorbidityFact(ComorbidityType.ASCVD, ascvdState);
            output.getEvaluatedComorbidities().put(ComorbidityType.ASCVD, ascvdFact);
            kSession.insert(ascvdFact);

            // Stroke / TIA
            ComorbidityState strokeState = ComorbidityState.fromBoolean(dto.getHasStrokeOrTia());
            ComorbidityFact strokeFact = new ComorbidityFact(ComorbidityType.STROKE_TIA, strokeState);
            output.getEvaluatedComorbidities().put(ComorbidityType.STROKE_TIA, strokeFact);
            kSession.insert(strokeFact);

            // MASLD / MASH
            ComorbidityState masldState = ComorbidityState.fromBoolean(dto.getHasMasldOrMash());
            ComorbidityFact masldFact = new ComorbidityFact(ComorbidityType.MASLD_MASH, masldState);
            output.getEvaluatedComorbidities().put(ComorbidityType.MASLD_MASH, masldFact);
            kSession.insert(masldFact);

            // 7. Active Medications Facts
            if (dto.getActiveMedications() != null) {
                for (AssessmentSubmissionDTO.MedicationDTO medDto : dto.getActiveMedications()) {
                    if (medDto.getMedicationName() != null && !medDto.getMedicationName().trim().isEmpty()) {
                        MedicationFact medFact = new MedicationFact(
                                medDto.getMedicationName(),
                                medDto.getDrugClass(),
                                medDto.getDosage(),
                                medDto.getFrequency(),
                                true
                        );
                        kSession.insert(medFact);
                    }
                }
            }

            // Fire all Drools rules
            int firedCount = kSession.fireAllRules();
            log.info("Drools rule execution completed. Total rules activated: {}", firedCount);

            // Extract rule-generated facts
            for (Object fact : kSession.getObjects()) {
                if (fact instanceof ClinicalRecommendationFact) {
                    output.getRecommendations().add((ClinicalRecommendationFact) fact);
                } else if (fact instanceof SafetyAlertFact) {
                    output.getSafetyAlerts().add((SafetyAlertFact) fact);
                } else if (fact instanceof ClinicalConflictFact) {
                    output.getClinicalConflicts().add((ClinicalConflictFact) fact);
                } else if (fact instanceof OverlappingBenefitFact) {
                    output.getOverlappingBenefits().add((OverlappingBenefitFact) fact);
                } else if (fact instanceof MissingDataFact) {
                    output.getMissingDataFacts().add((MissingDataFact) fact);
                }
            }

        } finally {
            kSession.dispose();
        }

        return output;
    }
}
