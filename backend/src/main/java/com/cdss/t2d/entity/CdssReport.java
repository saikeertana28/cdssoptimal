package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "cdss_reports")
public class CdssReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @Column(name = "assessment_id", nullable = false, unique = true)
    private Long assessmentId;

    @Column(name = "doctor_id")
    private String doctorId; // e.g. "DOC-101"

    @Column(name = "pathway_name")
    private String pathwayName;

    @Column(name = "generated_at", nullable = false)
    private LocalDateTime generatedAt;

    @Lob
    @Column(name = "report_payload_json", columnDefinition = "LONGTEXT", nullable = false)
    private String reportPayloadJson;

    public CdssReport() {}

    public CdssReport(Long patientId, Long assessmentId, String doctorId, String pathwayName, String reportPayloadJson) {
        this.patientId = patientId;
        this.assessmentId = assessmentId;
        this.doctorId = doctorId;
        this.pathwayName = pathwayName;
        this.reportPayloadJson = reportPayloadJson;
        this.generatedAt = LocalDateTime.now();
    }

    @PrePersist
    public void onCreate() {
        if (this.generatedAt == null) {
            this.generatedAt = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getPathwayName() { return pathwayName; }
    public void setPathwayName(String pathwayName) { this.pathwayName = pathwayName; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }

    public String getReportPayloadJson() { return reportPayloadJson; }
    public void setReportPayloadJson(String reportPayloadJson) { this.reportPayloadJson = reportPayloadJson; }
}
