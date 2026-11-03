package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "clinician_decisions")
public class ClinicianDecision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long recommendationId;

    @Column(nullable = false)
    private String clinicianName;

    @Column(nullable = false)
    private String decisionStatus; // ACCEPTED, MODIFIED, REJECTED

    @Column(columnDefinition = "TEXT", nullable = false)
    private String finalPrescribedRegimen;

    @Column(columnDefinition = "TEXT")
    private String clinicianNotes;

    private LocalDateTime decisionTimestamp;

    public ClinicianDecision() {}

    @PrePersist
    public void onCreate() {
        this.decisionTimestamp = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public String getClinicianName() { return clinicianName; }
    public void setClinicianName(String clinicianName) { this.clinicianName = clinicianName; }

    public String getDecisionStatus() { return decisionStatus; }
    public void setDecisionStatus(String decisionStatus) { this.decisionStatus = decisionStatus; }

    public String getFinalPrescribedRegimen() { return finalPrescribedRegimen; }
    public void setFinalPrescribedRegimen(String finalPrescribedRegimen) { this.finalPrescribedRegimen = finalPrescribedRegimen; }

    public String getClinicianNotes() { return clinicianNotes; }
    public void setClinicianNotes(String clinicianNotes) { this.clinicianNotes = clinicianNotes; }

    public LocalDateTime getDecisionTimestamp() { return decisionTimestamp; }
    public void setDecisionTimestamp(LocalDateTime decisionTimestamp) { this.decisionTimestamp = decisionTimestamp; }
}
