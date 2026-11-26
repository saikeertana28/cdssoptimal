package com.cdss.t2d.dto;

import java.time.LocalDateTime;

public class AssessmentSummaryDTO {
    private Long assessmentId;
    private LocalDateTime assessmentDate;
    private Double currentA1c;
    private Double targetA1c;
    private Double egfr;
    private Double uacr;
    private String bloodPressure;
    private String pathwayName;
    private boolean hasSavedReport;
    private LocalDateTime reportGeneratedAt;

    public AssessmentSummaryDTO() {}

    public AssessmentSummaryDTO(Long assessmentId, LocalDateTime assessmentDate, Double currentA1c, Double targetA1c,
                                Double egfr, Double uacr, String bloodPressure, String pathwayName,
                                boolean hasSavedReport, LocalDateTime reportGeneratedAt) {
        this.assessmentId = assessmentId;
        this.assessmentDate = assessmentDate;
        this.currentA1c = currentA1c;
        this.targetA1c = targetA1c;
        this.egfr = egfr;
        this.uacr = uacr;
        this.bloodPressure = bloodPressure;
        this.pathwayName = pathwayName;
        this.hasSavedReport = hasSavedReport;
        this.reportGeneratedAt = reportGeneratedAt;
    }

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public LocalDateTime getAssessmentDate() { return assessmentDate; }
    public void setAssessmentDate(LocalDateTime assessmentDate) { this.assessmentDate = assessmentDate; }

    public Double getCurrentA1c() { return currentA1c; }
    public void setCurrentA1c(Double currentA1c) { this.currentA1c = currentA1c; }

    public Double getTargetA1c() { return targetA1c; }
    public void setTargetA1c(Double targetA1c) { this.targetA1c = targetA1c; }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; }

    public Double getUacr() { return uacr; }
    public void setUacr(Double uacr) { this.uacr = uacr; }

    public String getBloodPressure() { return bloodPressure; }
    public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }

    public String getPathwayName() { return pathwayName; }
    public void setPathwayName(String pathwayName) { this.pathwayName = pathwayName; }

    public boolean isHasSavedReport() { return hasSavedReport; }
    public void setHasSavedReport(boolean hasSavedReport) { this.hasSavedReport = hasSavedReport; }

    public LocalDateTime getReportGeneratedAt() { return reportGeneratedAt; }
    public void setReportGeneratedAt(LocalDateTime reportGeneratedAt) { this.reportGeneratedAt = reportGeneratedAt; }
}
