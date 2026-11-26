package com.cdss.t2d.dto;

import java.util.ArrayList;
import java.util.List;

public class AssessmentSubmissionDTO {

    // Patient Demographics
    private Long patientId;
    private String doctorId;
    private String mrn;
    private String fullName;
    private Integer age;
    private String sex;
    private Double heightCm;
    private Double weightKg;
    private String pregnancyStatus;
    private Boolean costAccessBarrier;
    private String patientPreferenceNotes;
    private Double bmi;
    // Clinical Metrics
    private Double diabetesDurationYears;
    private Double currentA1c;
    private Double previousA1c;
    private Double bloodGlucoseMgDl;
    private Double egfr;
    private Double serumCreatinineMgDl;
    private Double uacrMgG;
    private Integer systolicBp;
    private Integer diastolicBp;
    private Double ldlMgDl;
    private Double hdlMgDl;
    private Double triglyceridesMgDl;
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

    // Current Medications
    private List<MedicationDTO> activeMedications = new ArrayList<>();

    public static class MedicationDTO {
        private String medicationName;
        private String drugClass; // METFORMIN, SGLT2I, GLP1_RA, GIP_GLP1_RA, DPP4I, TZD, SULFONYLUREA, INSULIN, FINERENONE
        private String dosage;
        private String frequency;

        public MedicationDTO() {}

        public MedicationDTO(String medicationName, String drugClass, String dosage, String frequency) {
            this.medicationName = medicationName;
            this.drugClass = drugClass;
            this.dosage = dosage;
            this.frequency = frequency;
        }

        public String getMedicationName() { return medicationName; }
        public void setMedicationName(String medicationName) { this.medicationName = medicationName; }

        public String getDrugClass() { return drugClass; }
        public void setDrugClass(String drugClass) { this.drugClass = drugClass; }

        public String getDosage() { return dosage; }
        public void setDosage(String dosage) { this.dosage = dosage; }

        public String getFrequency() { return frequency; }
        public void setFrequency(String frequency) { this.frequency = frequency; }
    }

    public AssessmentSubmissionDTO() {}

    // Getters and Setters
    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Double getBmi(){
        return bmi;
    }
    public void setBmi(Double bmi){
        this.bmi=bmi;
    }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getSex() { return sex; }
    public void setSex(String sex) { this.sex = sex; }

    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }

    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }

    public String getPregnancyStatus() { return pregnancyStatus; }
    public void setPregnancyStatus(String pregnancyStatus) { this.pregnancyStatus = pregnancyStatus; }

    public Boolean getCostAccessBarrier() { return costAccessBarrier; }
    public void setCostAccessBarrier(Boolean costAccessBarrier) { this.costAccessBarrier = costAccessBarrier; }

    public String getPatientPreferenceNotes() { return patientPreferenceNotes; }
    public void setPatientPreferenceNotes(String patientPreferenceNotes) { this.patientPreferenceNotes = patientPreferenceNotes; }

    public Double getDiabetesDurationYears() { return diabetesDurationYears; }
    public void setDiabetesDurationYears(Double diabetesDurationYears) { this.diabetesDurationYears = diabetesDurationYears; }

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getPreviousA1c() { return previousA1c; }
    public void setPreviousA1c(Double previousA1c) { this.previousA1c = previousA1c; }

    public Double getBloodGlucoseMgDl() { return bloodGlucoseMgDl; }
    public void setBloodGlucoseMgDl(Double bloodGlucoseMgDl) { this.bloodGlucoseMgDl = bloodGlucoseMgDl; }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; }

    public Double getSerumCreatinineMgDl() { return serumCreatinineMgDl; }
    public void setSerumCreatinineMgDl(Double serumCreatinineMgDl) { this.serumCreatinineMgDl = serumCreatinineMgDl; }

    public Double getUacrMgG() { return uacrMgG; }
    public void setUacrMgG(Double uacrMgG) { this.uacrMgG = uacrMgG; }

    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }

    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }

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

    public List<MedicationDTO> getActiveMedications() { return activeMedications; }
    public void setActiveMedications(List<MedicationDTO> activeMedications) { this.activeMedications = activeMedications; }
}
