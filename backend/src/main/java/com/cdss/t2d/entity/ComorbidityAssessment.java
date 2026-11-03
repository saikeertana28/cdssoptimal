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

    private Boolean hasCkd = false;
    private Boolean hasAscvdOrHighRisk = false;
    private Boolean hasStrokeOrTia = false;
    private Boolean hasMasldOrMash = false;

    private String primaryDominantComorbidity; // HF, CKD, ASCVD, STROKE_TIA, MASLD_MASH, NONE

    public ComorbidityAssessment() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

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

    public String getPrimaryDominantComorbidity() { return primaryDominantComorbidity; }
    public void setPrimaryDominantComorbidity(String primaryDominantComorbidity) { this.primaryDominantComorbidity = primaryDominantComorbidity; }
}
