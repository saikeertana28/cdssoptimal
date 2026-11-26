package com.cdss.t2d.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "comorbidity_assessments")
public class ComorbidityAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long assessmentId;

    private Boolean hasHeartFailure = false;
    private String hfNyhaClass; // CLASS_I, CLASS_II, CLASS_III, CLASS_IV
    private String hfState = "ABSENT"; // PRESENT, ABSENT, UNKNOWN, NOT_ASSESSED, HISTORICAL

    private Boolean hasCkd = false;
    private String ckdState = "ABSENT";

    private Boolean hasAscvdOrHighRisk = false;
    private String ascvdState = "ABSENT";

    private Boolean hasStrokeOrTia = false;
    private String strokeState = "ABSENT";

    private Boolean hasMasldOrMash = false;
    private String masldState = "ABSENT";

    private String primaryDominantComorbidity; // HF, CKD, ASCVD, STROKE_TIA, MASLD_MASH, MULTI_COMORBIDITY, NONE

    @Column(columnDefinition = "TEXT")
    private String allConfirmedComorbidities;

    private Integer activeComorbiditiesCount = 0;

    public ComorbidityAssessment() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Boolean getHasHeartFailure() { return hasHeartFailure; }
    public void setHasHeartFailure(Boolean hasHeartFailure) {
        this.hasHeartFailure = hasHeartFailure;
        if (Boolean.TRUE.equals(hasHeartFailure)) {
            this.hfState = "PRESENT";
        }
    }

    public String getHfNyhaClass() { return hfNyhaClass; }
    public void setHfNyhaClass(String hfNyhaClass) { this.hfNyhaClass = hfNyhaClass; }

    public String getHfState() { return hfState; }
    public void setHfState(String hfState) { this.hfState = hfState; }

    public Boolean getHasCkd() { return hasCkd; }
    public void setHasCkd(Boolean hasCkd) {
        this.hasCkd = hasCkd;
        if (Boolean.TRUE.equals(hasCkd)) {
            this.ckdState = "PRESENT";
        }
    }

    public String getCkdState() { return ckdState; }
    public void setCkdState(String ckdState) { this.ckdState = ckdState; }

    public Boolean getHasAscvdOrHighRisk() { return hasAscvdOrHighRisk; }
    public void setHasAscvdOrHighRisk(Boolean hasAscvdOrHighRisk) {
        this.hasAscvdOrHighRisk = hasAscvdOrHighRisk;
        if (Boolean.TRUE.equals(hasAscvdOrHighRisk)) {
            this.ascvdState = "PRESENT";
        }
    }

    public String getAscvdState() { return ascvdState; }
    public void setAscvdState(String ascvdState) { this.ascvdState = ascvdState; }

    public Boolean getHasStrokeOrTia() { return hasStrokeOrTia; }
    public void setHasStrokeOrTia(Boolean hasStrokeOrTia) {
        this.hasStrokeOrTia = hasStrokeOrTia;
        if (Boolean.TRUE.equals(hasStrokeOrTia)) {
            this.strokeState = "PRESENT";
        }
    }

    public String getStrokeState() { return strokeState; }
    public void setStrokeState(String strokeState) { this.strokeState = strokeState; }

    public Boolean getHasMasldOrMash() { return hasMasldOrMash; }
    public void setHasMasldOrMash(Boolean hasMasldOrMash) {
        this.hasMasldOrMash = hasMasldOrMash;
        if (Boolean.TRUE.equals(hasMasldOrMash)) {
            this.masldState = "PRESENT";
        }
    }

    public String getMasldState() { return masldState; }
    public void setMasldState(String masldState) { this.masldState = masldState; }

    public String getPrimaryDominantComorbidity() { return primaryDominantComorbidity; }
    public void setPrimaryDominantComorbidity(String primaryDominantComorbidity) { this.primaryDominantComorbidity = primaryDominantComorbidity; }

    public String getAllConfirmedComorbidities() { return allConfirmedComorbidities; }
    public void setAllConfirmedComorbidities(String allConfirmedComorbidities) { this.allConfirmedComorbidities = allConfirmedComorbidities; }

    public Integer getActiveComorbiditiesCount() { return activeComorbiditiesCount; }
    public void setActiveComorbiditiesCount(Integer activeComorbiditiesCount) { this.activeComorbiditiesCount = activeComorbiditiesCount; }
}
