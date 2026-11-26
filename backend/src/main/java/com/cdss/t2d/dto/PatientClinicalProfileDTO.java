package com.cdss.t2d.dto;

import com.cdss.t2d.entity.MedicationChangeRecord;
import com.cdss.t2d.entity.PatientMedication;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class PatientClinicalProfileDTO {

    // Patient Overview
    private Long id;
    private String mrn;
    private String fullName;
    private Integer age;
    private String sex;
    private String doctorId;
    private String doctorName;
    private LocalDateTime registrationDate;
    private Double diabetesDurationYears;
    private LocalDateTime latestAssessmentDate;

    // Anthropometrics & Lifestyle
    private Double heightCm;
    private Double weightKg;
    private Double bmi;
    private String pregnancyStatus;
    private Boolean costAccessBarrier;
    private String patientPreferenceNotes;

    // Latest Glycemic & Vitals
    private Double currentA1c;
    private Double targetA1c;
    private Double a1cGap;
    private Double previousA1c;
    private Double fastingGlucoseMgDl;
    private Double bloodGlucoseMgDl;
    private Integer systolicBp;
    private Integer diastolicBp;

    // Renal & KDIGO
    private Double egfr;
    private Double serumCreatinineMgDl;
    private Double uacrMgG;
    private String kdigoStage;

    // Lipids
    private Double ldlMgDl;
    private Double hdlMgDl;
    private Double triglyceridesMgDl;

    // Clinical Context & Risk Factors
    private String hypoglycemiaHistory;
    private String medicationAdherence;
    private Boolean catabolicSymptoms;
    private Boolean limitedLifeExpectancy;

    // Comorbidities
    private Boolean hasHeartFailure;
    private String hfNyhaClass;
    private Boolean hasCkd;
    private Boolean hasAscvdOrHighRisk;
    private Boolean hasStrokeOrTia;
    private Boolean hasMasldOrMash;
    private List<String> confirmedComorbidities = new ArrayList<>();

    // Medications
    private List<PatientMedication> activeMedications = new ArrayList<>();
    private List<MedicationChangeRecord> medicationHistory = new ArrayList<>();

    // Assessment History
    private List<AssessmentSummaryDTO> assessments = new ArrayList<>();

    // Latest Assessment ID & Saved Report availability
    private Long latestAssessmentId;
    private Boolean hasGeneratedReport = false;
    private EvaluationResultDTO latestReport;

    public PatientClinicalProfileDTO() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getSex() { return sex; }
    public void setSex(String sex) { this.sex = sex; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public LocalDateTime getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(LocalDateTime registrationDate) { this.registrationDate = registrationDate; }

    public Double getDiabetesDurationYears() { return diabetesDurationYears; }
    public void setDiabetesDurationYears(Double diabetesDurationYears) { this.diabetesDurationYears = diabetesDurationYears; }

    public LocalDateTime getLatestAssessmentDate() { return latestAssessmentDate; }
    public void setLatestAssessmentDate(LocalDateTime latestAssessmentDate) { this.latestAssessmentDate = latestAssessmentDate; }

    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }

    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }

    public String getPregnancyStatus() { return pregnancyStatus; }
    public void setPregnancyStatus(String pregnancyStatus) { this.pregnancyStatus = pregnancyStatus; }

    public Boolean getCostAccessBarrier() { return costAccessBarrier; }
    public void setCostAccessBarrier(Boolean costAccessBarrier) { this.costAccessBarrier = costAccessBarrier; }

    public String getPatientPreferenceNotes() { return patientPreferenceNotes; }
    public void setPatientPreferenceNotes(String patientPreferenceNotes) { this.patientPreferenceNotes = patientPreferenceNotes; }

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getA1cGap() { return a1cGap; }
    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

    public Double getPreviousA1c() { return previousA1c; }
    public void setPreviousA1c(Double previousA1c) { this.previousA1c = previousA1c; }

    public Double getFastingGlucoseMgDl() { return fastingGlucoseMgDl; }
    public void setFastingGlucoseMgDl(Double fastingGlucoseMgDl) { this.fastingGlucoseMgDl = fastingGlucoseMgDl; }

    public Double getBloodGlucoseMgDl() { return bloodGlucoseMgDl; }
    public void setBloodGlucoseMgDl(Double bloodGlucoseMgDl) { this.bloodGlucoseMgDl = bloodGlucoseMgDl; }

    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }

    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; }

    public Double getSerumCreatinineMgDl() { return serumCreatinineMgDl; }
    public void setSerumCreatinineMgDl(Double serumCreatinineMgDl) { this.serumCreatinineMgDl = serumCreatinineMgDl; }

    public Double getUacrMgG() { return uacrMgG; }
    public void setUacrMgG(Double uacrMgG) { this.uacrMgG = uacrMgG; }

    public String getKdigoStage() { return kdigoStage; }
    public void setKdigoStage(String kdigoStage) { this.kdigoStage = kdigoStage; }

    public Double getLdlMgDl() { return ldlMgDl; }
    public void setLdlMgDl(Double ldlMgDl) { this.ldlMgDl = ldlMgDl; }

    public Double getHdlMgDl() { return hdlMgDl; }
    public void setHdlMgDl(Double hdlMgDl) { this.hdlMgDl = hdlMgDl; }

    public Double getTriglyceridesMgDl() { return triglyceridesMgDl; }
    public void setTriglyceridesMgDl(Double triglyceridesMgDl) { this.triglyceridesMgDl = triglyceridesMgDl; }

    public String getHypoglycemiaHistory() { return hypoglycemiaHistory; }
    public void setHypoglycemiaHistory(String hypoglycemiaHistory) { this.hypoglycemiaHistory = hypoglycemiaHistory; }

    public String getMedicationAdherence() { return medicationAdherence; }
    public void setMedicationAdherence(String medicationAdherence) { this.medicationAdherence = medicationAdherence; }

    public Boolean getCatabolicSymptoms() { return catabolicSymptoms; }
    public void setCatabolicSymptoms(Boolean catabolicSymptoms) { this.catabolicSymptoms = catabolicSymptoms; }

    public Boolean getLimitedLifeExpectancy() { return limitedLifeExpectancy; }
    public void setLimitedLifeExpectancy(Boolean limitedLifeExpectancy) { this.limitedLifeExpectancy = limitedLifeExpectancy; }

    public Boolean getHasHeartFailure() { return hasHeartFailure; }
    public void setHasHeartFailure(Boolean hasHeartFailure) { this.hasHeartFailure = hasHeartFailure; }

    public String getHfNyhaClass() { return hfNyhaClass; }
    public void setHfNyhaClass(String hfNyhaClass) { this.hfNyhaClass = hfNyhaClass; }

    public Boolean getHasCkd() { return hasCkd; }
    public void setHasCkd(Boolean hasCkd) { this.hasCkd = hasCkd; }

    public Boolean getHasAscvdOrHighRisk() { return hasAscvdOrHighRisk; }
    public void setHasAscvdOrHighRisk(Boolean hasAscvdOrHighRisk) { this.hasAscvdOrHighRisk = hasAscvdOrHighRisk; }

    public Boolean getHasStrokeOrTia() { return hasStrokeOrTia; }
    public void setHasStrokeOrTia(Boolean hasStrokeOrTia) { this.hasStrokeOrTia = hasStrokeOrTia; }

    public Boolean getHasMasldOrMash() { return hasMasldOrMash; }
    public void setHasMasldOrMash(Boolean hasMasldOrMash) { this.hasMasldOrMash = hasMasldOrMash; }

    public List<String> getConfirmedComorbidities() { return confirmedComorbidities; }
    public void setConfirmedComorbidities(List<String> confirmedComorbidities) { this.confirmedComorbidities = confirmedComorbidities; }

    public List<PatientMedication> getActiveMedications() { return activeMedications; }
    public void setActiveMedications(List<PatientMedication> activeMedications) { this.activeMedications = activeMedications; }

    public List<MedicationChangeRecord> getMedicationHistory() { return medicationHistory; }
    public void setMedicationHistory(List<MedicationChangeRecord> medicationHistory) { this.medicationHistory = medicationHistory; }

    public List<AssessmentSummaryDTO> getAssessments() { return assessments; }
    public void setAssessments(List<AssessmentSummaryDTO> assessments) { this.assessments = assessments; }

    public Long getLatestAssessmentId() { return latestAssessmentId; }
    public void setLatestAssessmentId(Long latestAssessmentId) { this.latestAssessmentId = latestAssessmentId; }

    public Boolean getHasGeneratedReport() { return hasGeneratedReport; }
    public void setHasGeneratedReport(Boolean hasGeneratedReport) { this.hasGeneratedReport = hasGeneratedReport; }

    public EvaluationResultDTO getLatestReport() { return latestReport; }
    public void setLatestReport(EvaluationResultDTO latestReport) { this.latestReport = latestReport; }
}
