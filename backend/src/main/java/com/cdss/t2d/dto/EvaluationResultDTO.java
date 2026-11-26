package com.cdss.t2d.dto;

import com.cdss.t2d.service.Module1PrinciplesService.Module1ResultDTO;
import com.cdss.t2d.service.Module2PrediabetesService.Module2ResultDTO;
import com.cdss.t2d.service.Module3ClassificationService.Module3ResultDTO;
import com.cdss.t2d.service.Module4DyslipidemiaService.Module4ResultDTO;
import com.cdss.t2d.service.Module5HypertensionService.Module5ResultDTO;
import com.cdss.t2d.service.Module8InsulinTitrationService.Module8ResultDTO;
import com.cdss.t2d.service.Module9PharmacotherapyService.DrugClassProfile;
import com.cdss.t2d.service.Module10ObesityService.Module10ResultDTO;
import com.cdss.t2d.service.Module11VaccineService.Module11ResultDTO;

import java.util.ArrayList;
import java.util.List;

public class EvaluationResultDTO {

    private Long assessmentId;
    private Long recommendationId;
    private Long patientId;
    private String patientName;
    private String mrn;

    // Patient Summary Metrics
    private Double currentA1c;
    private Double targetA1c;
    private Double a1cGap;
    private Double bmi;
    private Double egfr;
    private Double uacr;
    private Integer systolicBp;
    private Integer diastolicBp;
    private Double ldl;
    private Double triglycerides;
    private String currentMedicationsSummary;

    // Comorbidity Hierarchy & Multi-Comorbidity Analysis
    private String dominantComorbidity; // HF, CKD, ASCVD, STROKE_TIA, MASLD_MASH, MULTI_COMORBIDITY, NONE
    private List<String> activeComorbiditiesList = new ArrayList<>();
    private java.util.Map<String, String> evaluatedComorbidityStates = new java.util.LinkedHashMap<>();
    private List<String> overlappingBenefits = new ArrayList<>();
    private List<String> clinicalConflicts = new ArrayList<>();
    private List<String> missingDataAudits = new ArrayList<>();
    private List<String> executedRuleIds = new ArrayList<>();

    // Selected Pathway Details
    private String pathwayType; // COMORBIDITY_CENTRIC, GLUCOSE_CENTRIC, SEVERE_HYPERGLYCEMIA
    private String selectedPathwayName;
    private List<String> primaryOptionsList = new ArrayList<>();
    private List<String> alternativeOptionsList = new ArrayList<>();
    private List<String> conditionalOptionsList = new ArrayList<>();
    private String glucoseCentricAssessment;
    private Boolean earlyCombinationRecommended = false;

    // Safety Checks & Alerts
    private List<SafetyAlertDTO> safetyAlerts = new ArrayList<>();

    // Structured Rationale & Explanation Breakdown
    private ExplanationBreakdownDTO explanationBreakdown;

    // All 11 AACE 2026 Modules
    private Module1ResultDTO module1Principles;
    private Module2ResultDTO module2Prediabetes;
    private Module3ResultDTO module3Classification;
    private Module4ResultDTO module4Dyslipidemia;
    private Module5ResultDTO module5Hypertension;
    private Module8ResultDTO module8Insulin;
    private List<DrugClassProfile> module9DrugProfiles = new ArrayList<>();
    private Module10ResultDTO module10Obesity;
    private Module11ResultDTO module11Vaccines;

    // 16-Section Explainable Clinical CDS Report
    private ComprehensiveReport16SectionDTO comprehensive16SectionReport;

    // Clinician Disclaimer
    private String disclaimer = "Clinical decision support recommendation — clinician review required. Final treatment decision remains with the clinician.";

    public static class SafetyAlertDTO {
        private String severity; // HIGH, MEDIUM, LOW
        private String category; // RENAL_SAFETY, DRUG_INTERACTION, HYPOGLYCEMIA, CONTRAINDICATION
        private String message;
        private String clinicianAction;

        public SafetyAlertDTO() {}

        public SafetyAlertDTO(String severity, String category, String message, String clinicianAction) {
            this.severity = severity;
            this.category = category;
            this.message = message;
            this.clinicianAction = clinicianAction;
        }

        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }

        public String getClinicianAction() { return clinicianAction; }
        public void setClinicianAction(String clinicianAction) { this.clinicianAction = clinicianAction; }
    }

    public static class ExplanationBreakdownDTO {
        private String patientFactor;
        private String individualizedTargetRationale;
        private String a1cGapCalculation;
        private String dominantConditionRationale;
        private String recommendedPathwayRationale;
        private String safetyConsiderationsSummary;
        private String alternativeConsiderationsSummary;

        public ExplanationBreakdownDTO() {}

        public String getPatientFactor() { return patientFactor; }
        public void setPatientFactor(String patientFactor) { this.patientFactor = patientFactor; }

        public String getIndividualizedTargetRationale() { return individualizedTargetRationale; }
        public void setIndividualizedTargetRationale(String individualizedTargetRationale) { this.individualizedTargetRationale = individualizedTargetRationale; }

        public String getA1cGapCalculation() { return a1cGapCalculation; }
        public void setA1cGapCalculation(String a1cGapCalculation) { this.a1cGapCalculation = a1cGapCalculation; }

        public String getDominantConditionRationale() { return dominantConditionRationale; }
        public void setDominantConditionRationale(String dominantConditionRationale) { this.dominantConditionRationale = dominantConditionRationale; }

        public String getRecommendedPathwayRationale() { return recommendedPathwayRationale; }
        public void setRecommendedPathwayRationale(String recommendedPathwayRationale) { this.recommendedPathwayRationale = recommendedPathwayRationale; }

        public String getSafetyConsiderationsSummary() { return safetyConsiderationsSummary; }
        public void setSafetyConsiderationsSummary(String safetyConsiderationsSummary) { this.safetyConsiderationsSummary = safetyConsiderationsSummary; }

        public String getAlternativeConsiderationsSummary() { return alternativeConsiderationsSummary; }
        public void setAlternativeConsiderationsSummary(String alternativeConsiderationsSummary) { this.alternativeConsiderationsSummary = alternativeConsiderationsSummary; }
    }

    public static class ComprehensiveReport16SectionDTO {
        private String sec1PatientOverview;
        private String sec2KeyClinicalMeasurements;
        private String sec3DiagnosisAndClassification;
        private String sec4PrediabetesOrGlycemicControl;
        private String sec5CardiovascularRiskAndLipids;
        private String sec6HypertensionAssessment;
        private String sec7KidneyFunctionKdigo;
        private String sec8ComorbiditiesHierarchy;
        private String sec9PotentialPharmacologyPathways;
        private String sec10InsulinTitrationWorkflow;
        private String sec11ObesityAndLifestyle;
        private String sec12VaccineRecommendations;
        private String sec13SafetyAlertsAndMissingData;
        private String sec14EvidenceSummaryAndLandmarkTrials;
        private String sec15MonitoringSchedule;
        private String sec16ClinicianReviewAndApprovalNotice;

        public String getSec1PatientOverview() { return sec1PatientOverview; }
        public void setSec1PatientOverview(String s) { this.sec1PatientOverview = s; }

        public String getSec2KeyClinicalMeasurements() { return sec2KeyClinicalMeasurements; }
        public void setSec2KeyClinicalMeasurements(String s) { this.sec2KeyClinicalMeasurements = s; }

        public String getSec3DiagnosisAndClassification() { return sec3DiagnosisAndClassification; }
        public void setSec3DiagnosisAndClassification(String s) { this.sec3DiagnosisAndClassification = s; }

        public String getSec4PrediabetesOrGlycemicControl() { return sec4PrediabetesOrGlycemicControl; }
        public void setSec4PrediabetesOrGlycemicControl(String s) { this.sec4PrediabetesOrGlycemicControl = s; }

        public String getSec5CardiovascularRiskAndLipids() { return sec5CardiovascularRiskAndLipids; }
        public void setSec5CardiovascularRiskAndLipids(String s) { this.sec5CardiovascularRiskAndLipids = s; }

        public String getSec6HypertensionAssessment() { return sec6HypertensionAssessment; }
        public void setSec6HypertensionAssessment(String s) { this.sec6HypertensionAssessment = s; }

        public String getSec7KidneyFunctionKdigo() { return sec7KidneyFunctionKdigo; }
        public void setSec7KidneyFunctionKdigo(String s) { this.sec7KidneyFunctionKdigo = s; }

        public String getSec8ComorbiditiesHierarchy() { return sec8ComorbiditiesHierarchy; }
        public void setSec8ComorbiditiesHierarchy(String s) { this.sec8ComorbiditiesHierarchy = s; }

        public String getSec9PotentialPharmacologyPathways() { return sec9PotentialPharmacologyPathways; }
        public void setSec9PotentialPharmacologyPathways(String s) { this.sec9PotentialPharmacologyPathways = s; }

        public String getSec10InsulinTitrationWorkflow() { return sec10InsulinTitrationWorkflow; }
        public void setSec10InsulinTitrationWorkflow(String s) { this.sec10InsulinTitrationWorkflow = s; }

        public String getSec11ObesityAndLifestyle() { return sec11ObesityAndLifestyle; }
        public void setSec11ObesityAndLifestyle(String s) { this.sec11ObesityAndLifestyle = s; }

        public String getSec12VaccineRecommendations() { return sec12VaccineRecommendations; }
        public void setSec12VaccineRecommendations(String s) { this.sec12VaccineRecommendations = s; }

        public String getSec13SafetyAlertsAndMissingData() { return sec13SafetyAlertsAndMissingData; }
        public void setSec13SafetyAlertsAndMissingData(String s) { this.sec13SafetyAlertsAndMissingData = s; }

        public String getSec14EvidenceSummaryAndLandmarkTrials() { return sec14EvidenceSummaryAndLandmarkTrials; }
        public void setSec14EvidenceSummaryAndLandmarkTrials(String s) { this.sec14EvidenceSummaryAndLandmarkTrials = s; }

        public String getSec15MonitoringSchedule() { return sec15MonitoringSchedule; }
        public void setSec15MonitoringSchedule(String s) { this.sec15MonitoringSchedule = s; }

        public String getSec16ClinicianReviewAndApprovalNotice() { return sec16ClinicianReviewAndApprovalNotice; }
        public void setSec16ClinicianReviewAndApprovalNotice(String s) { this.sec16ClinicianReviewAndApprovalNotice = s; }
    }

    public EvaluationResultDTO() {}

    // Getters and Setters
    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getA1cGap() { return a1cGap; }
    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; }

    public Double getUacr() { return uacr; }
    public void setUacr(Double uacr) { this.uacr = uacr; }

    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }

    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }

    public Double getLdl() { return ldl; }
    public void setLdl(Double ldl) { this.ldl = ldl; }

    public Double getTriglycerides() { return triglycerides; }
    public void setTriglycerides(Double triglycerides) { this.triglycerides = triglycerides; }

    public String getCurrentMedicationsSummary() { return currentMedicationsSummary; }
    public void setCurrentMedicationsSummary(String currentMedicationsSummary) { this.currentMedicationsSummary = currentMedicationsSummary; }

    public String getDominantComorbidity() { return dominantComorbidity; }
    public void setDominantComorbidity(String dominantComorbidity) { this.dominantComorbidity = dominantComorbidity; }

    public List<String> getActiveComorbiditiesList() { return activeComorbiditiesList; }
    public void setActiveComorbiditiesList(List<String> activeComorbiditiesList) { this.activeComorbiditiesList = activeComorbiditiesList; }

    public java.util.Map<String, String> getEvaluatedComorbidityStates() { return evaluatedComorbidityStates; }
    public void setEvaluatedComorbidityStates(java.util.Map<String, String> evaluatedComorbidityStates) { this.evaluatedComorbidityStates = evaluatedComorbidityStates; }

    public List<String> getOverlappingBenefits() { return overlappingBenefits; }
    public void setOverlappingBenefits(List<String> overlappingBenefits) { this.overlappingBenefits = overlappingBenefits; }

    public List<String> getClinicalConflicts() { return clinicalConflicts; }
    public void setClinicalConflicts(List<String> clinicalConflicts) { this.clinicalConflicts = clinicalConflicts; }

    public List<String> getMissingDataAudits() { return missingDataAudits; }
    public void setMissingDataAudits(List<String> missingDataAudits) { this.missingDataAudits = missingDataAudits; }

    public List<String> getExecutedRuleIds() { return executedRuleIds; }
    public void setExecutedRuleIds(List<String> executedRuleIds) { this.executedRuleIds = executedRuleIds; }

    public String getPathwayType() { return pathwayType; }
    public void setPathwayType(String pathwayType) { this.pathwayType = pathwayType; }

    public String getSelectedPathwayName() { return selectedPathwayName; }
    public void setSelectedPathwayName(String selectedPathwayName) { this.selectedPathwayName = selectedPathwayName; }

    public List<String> getPrimaryOptionsList() { return primaryOptionsList; }
    public void setPrimaryOptionsList(List<String> primaryOptionsList) { this.primaryOptionsList = primaryOptionsList; }

    public List<String> getAlternativeOptionsList() { return alternativeOptionsList; }
    public void setAlternativeOptionsList(List<String> alternativeOptionsList) { this.alternativeOptionsList = alternativeOptionsList; }

    public List<String> getConditionalOptionsList() { return conditionalOptionsList; }
    public void setConditionalOptionsList(List<String> conditionalOptionsList) { this.conditionalOptionsList = conditionalOptionsList; }

    public String getGlucoseCentricAssessment() { return glucoseCentricAssessment; }
    public void setGlucoseCentricAssessment(String glucoseCentricAssessment) { this.glucoseCentricAssessment = glucoseCentricAssessment; }

    public Boolean getEarlyCombinationRecommended() { return earlyCombinationRecommended; }
    public void setEarlyCombinationRecommended(Boolean earlyCombinationRecommended) { this.earlyCombinationRecommended = earlyCombinationRecommended; }

    public List<SafetyAlertDTO> getSafetyAlerts() { return safetyAlerts; }
    public void setSafetyAlerts(List<SafetyAlertDTO> safetyAlerts) { this.safetyAlerts = safetyAlerts; }

    public ExplanationBreakdownDTO getExplanationBreakdown() { return explanationBreakdown; }
    public void setExplanationBreakdown(ExplanationBreakdownDTO explanationBreakdown) { this.explanationBreakdown = explanationBreakdown; }

    public Module1ResultDTO getModule1Principles() { return module1Principles; }
    public void setModule1Principles(Module1ResultDTO module1Principles) { this.module1Principles = module1Principles; }

    public Module2ResultDTO getModule2Prediabetes() { return module2Prediabetes; }
    public void setModule2Prediabetes(Module2ResultDTO module2Prediabetes) { this.module2Prediabetes = module2Prediabetes; }

    public Module3ResultDTO getModule3Classification() { return module3Classification; }
    public void setModule3Classification(Module3ResultDTO module3Classification) { this.module3Classification = module3Classification; }

    public Module4ResultDTO getModule4Dyslipidemia() { return module4Dyslipidemia; }
    public void setModule4Dyslipidemia(Module4ResultDTO module4Dyslipidemia) { this.module4Dyslipidemia = module4Dyslipidemia; }

    public Module5ResultDTO getModule5Hypertension() { return module5Hypertension; }
    public void setModule5Hypertension(Module5ResultDTO module5Hypertension) { this.module5Hypertension = module5Hypertension; }

    public Module8ResultDTO getModule8Insulin() { return module8Insulin; }
    public void setModule8Insulin(Module8ResultDTO module8Insulin) { this.module8Insulin = module8Insulin; }

    public List<DrugClassProfile> getModule9DrugProfiles() { return module9DrugProfiles; }
    public void setModule9DrugProfiles(List<DrugClassProfile> module9DrugProfiles) { this.module9DrugProfiles = module9DrugProfiles; }

    public Module10ResultDTO getModule10Obesity() { return module10Obesity; }
    public void setModule10Obesity(Module10ResultDTO module10Obesity) { this.module10Obesity = module10Obesity; }

    public Module11ResultDTO getModule11Vaccines() { return module11Vaccines; }
    public void setModule11Vaccines(Module11ResultDTO module11Vaccines) { this.module11Vaccines = module11Vaccines; }

    public ComprehensiveReport16SectionDTO getComprehensive16SectionReport() { return comprehensive16SectionReport; }
    public void setComprehensive16SectionReport(ComprehensiveReport16SectionDTO comprehensive16SectionReport) { this.comprehensive16SectionReport = comprehensive16SectionReport; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
