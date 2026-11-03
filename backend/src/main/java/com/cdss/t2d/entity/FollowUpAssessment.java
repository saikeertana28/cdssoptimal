package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "followup_assessments")
public class FollowUpAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long patientId;

    private LocalDateTime followupDate;

    @Column(nullable = false)
    private Double newA1c;

    private Double targetA1c;
    private Double a1cGap;

    private Double newWeightKg;
    private Double newEgfr;
    private Double uacrMgG;
    private Double fastingGlucoseMgDl;
    private Integer systolicBp;
    private Integer diastolicBp;

    private String adherenceStatus = "HIGH"; // HIGH, MODERATE, LOW

    @Column(columnDefinition = "TEXT")
    private String sideEffectsReported; // Tolerability issues e.g. GI distress, nausea

    private Integer hypoglycemiaEventsCount = 0;
    private Boolean therapeuticInertiaWarning = false;

    private String doctorName;
    private String doctorId;

    @Column(columnDefinition = "TEXT")
    private String currentMedicationsSnapshot;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public FollowUpAssessment() {}

    @PrePersist
    public void onCreate() {
        if (this.followupDate == null) {
            this.followupDate = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public LocalDateTime getFollowupDate() { return followupDate; }
    public void setFollowupDate(LocalDateTime followupDate) { this.followupDate = followupDate; }

    public Double getNewA1c() { return newA1c; }
    public void setNewA1c(Double newA1c) { this.newA1c = newA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getA1cGap() { return a1cGap; }
    public void setA1cGap(Double a1cGap) { this.a1cGap = a1cGap; }

    public Double getNewWeightKg() { return newWeightKg; }
    public void setNewWeightKg(Double newWeightKg) { this.newWeightKg = newWeightKg; }

    public Double getNewEgfr() { return newEgfr; }
    public void setNewEgfr(Double newEgfr) { this.newEgfr = newEgfr; }

    public Double getUacrMgG() { return uacrMgG; }
    public void setUacrMgG(Double uacrMgG) { this.uacrMgG = uacrMgG; }

    public Double getFastingGlucoseMgDl() { return fastingGlucoseMgDl; }
    public void setFastingGlucoseMgDl(Double fastingGlucoseMgDl) { this.fastingGlucoseMgDl = fastingGlucoseMgDl; }

    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }

    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }

    public String getAdherenceStatus() { return adherenceStatus; }
    public void setAdherenceStatus(String adherenceStatus) { this.adherenceStatus = adherenceStatus; }

    public String getSideEffectsReported() { return sideEffectsReported; }
    public void setSideEffectsReported(String sideEffectsReported) { this.sideEffectsReported = sideEffectsReported; }

    public Integer getHypoglycemiaEventsCount() { return hypoglycemiaEventsCount; }
    public void setHypoglycemiaEventsCount(Integer hypoglycemiaEventsCount) { this.hypoglycemiaEventsCount = hypoglycemiaEventsCount; }

    public Boolean getTherapeuticInertiaWarning() { return therapeuticInertiaWarning; }
    public void setTherapeuticInertiaWarning(Boolean therapeuticInertiaWarning) { this.therapeuticInertiaWarning = therapeuticInertiaWarning; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getCurrentMedicationsSnapshot() { return currentMedicationsSnapshot; }
    public void setCurrentMedicationsSnapshot(String currentMedicationsSnapshot) { this.currentMedicationsSnapshot = currentMedicationsSnapshot; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
