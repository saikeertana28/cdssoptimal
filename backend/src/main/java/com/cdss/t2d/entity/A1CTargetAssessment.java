package com.cdss.t2d.entity;

import jakarta.persistence.*;

//@Entity
//@Table(name = "a1c_target_assessments")
//public class A1CTargetAssessment {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//
//    @Column(nullable = false)
//    private Long assessmentId;
//
//    @Column(nullable = false)
//    private Double targetA1c;
//
//    @Column(nullable = false)
//    private Double targetRangeMin;
//
//    @Column(nullable = false)
//    private Double targetRangeMax;
//
//    @Column(nullable = false)
//    private Double a1cGap;
//
//    @Column(nullable = false)
//    private String glycemicStatus; // AT_TARGET, ABOVE_TARGET, SIGNIFICANTLY_ABOVE, SEVERE_HYPERGLYCEMIA
//
//    @Column(columnDefinition = "TEXT", nullable = false)
//    private String rationale;
//
//    public A1CTargetAssessment() {}
//
//    // Getters and Setters
//    public Long getId() { return id; }
//    public void setId(Long id) { this.id = id; }
//
//    public Long getAssessmentId() { return assessmentId; }
//    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }
//
//    public Double getTargetA1c() { return targetA1c; }
//    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }
//
//    public Double getTargetRangeMin() { return targetRangeMin; }
//    public void setTargetRangeMin(Double targetRangeMin) { this.targetRangeMin = targetRangeMin; }
//
//    public Double getTargetRangeMax() { return targetRangeMax; }
//    public void setTargetRangeMax(Double targetRangeMax) { this.targetRangeMax = targetRangeMax; }
//
//    public Double getA1cGap() { return a1cGap; }
//    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }
//
//    public String getGlycemicStatus() { return glycemicStatus; }
//    public void setGlycemicStatus(String glycemicStatus) { this.glycemicStatus = glycemicStatus; }
//
//    public String getRationale() { return rationale; }
//    public void setRationale(String rationale) { this.rationale = rationale; }
//}


@Entity
@Table(name = "a1c_target_assessments")
public class A1CTargetAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "assessment_id", nullable = false)
    private Long assessmentId;

    @Column(name = "target_a1c", nullable = false)
    private Double targetA1c;

    @Column(name = "target_range_min", nullable = false)
    private Double targetRangeMin;

    @Column(name = "target_range_max", nullable = false)
    private Double targetRangeMax;

    @Column(name = "a1c_gap", nullable = false)
    private Double a1cGap;

    @Column(name = "glycemic_status", nullable = false)
    private String glycemicStatus;

    @Column(name = "rationale", columnDefinition = "TEXT", nullable = false)
    private String rationale;

    public A1CTargetAssessment() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAssessmentId() {
        return assessmentId;
    }

    public void setAssessmentId(Long assessmentId) {
        this.assessmentId = assessmentId;
    }

    public Double getTargetA1c() {
        return targetA1c;
    }

    public void setTargetA1c(Double targetA1c) {
        this.targetA1c = targetA1c;
    }

    public Double getTargetRangeMin() {
        return targetRangeMin;
    }

    public void setTargetRangeMin(Double targetRangeMin) {
        this.targetRangeMin = targetRangeMin;
    }

    public Double getTargetRangeMax() {
        return targetRangeMax;
    }

    public void setTargetRangeMax(Double targetRangeMax) {
        this.targetRangeMax = targetRangeMax;
    }

    public Double getA1cGap() {
        return a1cGap;
    }

    public void setA1cGap(Double a1cGap) {
        this.a1cGap = a1cGap;
    }

    public String getGlycemicStatus() {
        return glycemicStatus;
    }

    public void setGlycemicStatus(String glycemicStatus) {
        this.glycemicStatus = glycemicStatus;
    }

    public String getRationale() {
        return rationale;
    }

    public void setRationale(String rationale) {
        this.rationale = rationale;
    }
}
