package com.cdss.t2d.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "safety_alerts")
public class SafetyAlert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long recommendationId;

    @Column(nullable = false)
    private String severity; // HIGH, MEDIUM, LOW

    @Column(nullable = false)
    private String category; // RENAL_SAFETY, DRUG_INTERACTION, HYPOGLYCEMIA, CONTRAINDICATION

    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String clinicianAction;

    public SafetyAlert() {}

    public SafetyAlert(Long recommendationId, String severity, String category, String message, String clinicianAction) {
        this.recommendationId = recommendationId;
        this.severity = severity;
        this.category = category;
        this.message = message;
        this.clinicianAction = clinicianAction;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getRecommendationId() { return recommendationId; }
    public void setRecommendationId(Long recommendationId) { this.recommendationId = recommendationId; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getClinicianAction() { return clinicianAction; }
    public void setClinicianAction(String clinicianAction) { this.clinicianAction = clinicianAction; }
}
