package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "treatment_recommendations")
public class TreatmentRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long assessmentId;

    @Column(nullable = false)
    private String pathwayType; // COMORBIDITY_CENTRIC, GLUCOSE_CENTRIC, SEVERE_HYPERGLYCEMIA

    @Column(nullable = false)
    private String selectedPathwayName; // e.g. "Heart Failure Pathway (SGLT2i Priority)"

    @Column(columnDefinition = "TEXT", nullable = false)
    private String primaryOptions;

    @Column(columnDefinition = "TEXT")
    private String alternativeOptions;

    private Boolean earlyCombinationRecommended = false;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String explanationRationale;

    private LocalDateTime createdAt;

    public TreatmentRecommendation() {}

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public String getPathwayType() { return pathwayType; }
    public void setPathwayType(String pathwayType) { this.pathwayType = pathwayType; }

    public String getSelectedPathwayName() { return selectedPathwayName; }
    public void setSelectedPathwayName(String selectedPathwayName) { this.selectedPathwayName = selectedPathwayName; }

    public String getPrimaryOptions() { return primaryOptions; }
    public void setPrimaryOptions(String primaryOptions) { this.primaryOptions = primaryOptions; }

    public String getAlternativeOptions() { return alternativeOptions; }
    public void setAlternativeOptions(String alternativeOptions) { this.alternativeOptions = alternativeOptions; }

    public Boolean getEarlyCombinationRecommended() { return earlyCombinationRecommended; }
    public void setEarlyCombinationRecommended(Boolean earlyCombinationRecommended) { this.earlyCombinationRecommended = earlyCombinationRecommended; }

    public String getExplanationRationale() { return explanationRationale; }
    public void setExplanationRationale(String explanationRationale) { this.explanationRationale = explanationRationale; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
