package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "clinical_assessments")
public class ClinicalAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @Column(name = "assessment_date")
    private LocalDateTime assessmentDate;

    @Column(name = "diabetes_duration_years", nullable = false)
    private Double diabetesDurationYears;

    @Column(name = "current_a1c", nullable = false)
    private Double currentA1c;

    @Column(name = "previous_a1c")
    private Double previousA1c;

    @Column(name = "blood_glucose_mg_dl")
    private Double bloodGlucoseMgDl;

    @Column(name = "egfr", nullable = false)
    private Double egfr;

    @Column(name = "serum_creatinine_mg_dl")
    private Double serumCreatinineMgDl;

    @Column(name = "uacr_mg_g")
    private Double uacrMgG;

    @Column(name = "systolic_bp")
    private Integer systolicBp;

    @Column(name = "diastolic_bp")
    private Integer diastolicBp;

    @Column(name = "ldl_mg_dl")
    private Double ldlMgDl;

    @Column(name = "hdl_mg_dl")
    private Double hdlMgDl;

    @Column(name = "triglycerides_mg_dl")
    private Double triglyceridesMgDl;

    @Column(name = "hypoglycemia_history")
    private String hypoglycemiaHistory = "NONE";

    @Column(name = "medication_adherence")
    private String medicationAdherence = "HIGH";

    @Column(name = "catabolic_symptoms")
    private Boolean catabolicSymptoms = false;

    @Column(name = "limited_life_expectancy")
    private Boolean limitedLifeExpectancy = false;


    public ClinicalAssessment() {}

    @PrePersist
    public void onCreate() {
        if (this.assessmentDate == null) {
            this.assessmentDate = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public LocalDateTime getAssessmentDate() { return assessmentDate; }
    public void setAssessmentDate(LocalDateTime assessmentDate) { this.assessmentDate = assessmentDate; }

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
}
