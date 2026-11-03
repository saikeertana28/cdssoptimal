package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "medication_change_records")
public class MedicationChangeRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long patientId;

    private Long followupId;

    @Column(nullable = false)
    private String changeType; // DOSE_OPTIMIZATION, CLASS_ADDITION, MEDICATION_SWITCH, SAFETY_DISCONTINUATION, SAFETY_REDUCTION, INSULIN_TITRATION

    private String previousMedicationName;
    private String previousDose;
    private String previousFrequency;

    @Column(nullable = false)
    private String newMedicationName;
    private String newDose;
    private String newFrequency;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String reasonForChange;

    @Column(nullable = false)
    private LocalDateTime changeDate;

    @Column(columnDefinition = "TEXT")
    private String clinicalMetricsSnapshot; // e.g. "HbA1c: 8.6%, eGFR: 48 mL/min, Weight: 84kg, BP: 132/84"

    @Column(nullable = false)
    private String approvingClinicianName;

    private String approvingClinicianId; // e.g. "DOC-101 (Lic: MD-883921)"

    private LocalDate nextReassessmentDate;

    @Column(columnDefinition = "TEXT")
    private String clinicianNotes;

    public MedicationChangeRecord() {}

    @PrePersist
    public void onCreate() {
        if (this.changeDate == null) {
            this.changeDate = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public Long getFollowupId() { return followupId; }
    public void setFollowupId(Long followupId) { this.followupId = followupId; }

    public String getChangeType() { return changeType; }
    public void setChangeType(String changeType) { this.changeType = changeType; }

    public String getPreviousMedicationName() { return previousMedicationName; }
    public void setPreviousMedicationName(String previousMedicationName) { this.previousMedicationName = previousMedicationName; }

    public String getPreviousDose() { return previousDose; }
    public void setPreviousDose(String previousDose) { this.previousDose = previousDose; }

    public String getPreviousFrequency() { return previousFrequency; }
    public void setPreviousFrequency(String previousFrequency) { this.previousFrequency = previousFrequency; }

    public String getNewMedicationName() { return newMedicationName; }
    public void setNewMedicationName(String newMedicationName) { this.newMedicationName = newMedicationName; }

    public String getNewDose() { return newDose; }
    public void setNewDose(String newDose) { this.newDose = newDose; }

    public String getNewFrequency() { return newFrequency; }
    public void setNewFrequency(String newFrequency) { this.newFrequency = newFrequency; }

    public String getReasonForChange() { return reasonForChange; }
    public void setReasonForChange(String reasonForChange) { this.reasonForChange = reasonForChange; }

    public LocalDateTime getChangeDate() { return changeDate; }
    public void setChangeDate(LocalDateTime changeDate) { this.changeDate = changeDate; }

    public String getClinicalMetricsSnapshot() { return clinicalMetricsSnapshot; }
    public void setClinicalMetricsSnapshot(String clinicalMetricsSnapshot) { this.clinicalMetricsSnapshot = clinicalMetricsSnapshot; }

    public String getApprovingClinicianName() { return approvingClinicianName; }
    public void setApprovingClinicianName(String approvingClinicianName) { this.approvingClinicianName = approvingClinicianName; }

    public String getApprovingClinicianId() { return approvingClinicianId; }
    public void setApprovingClinicianId(String approvingClinicianId) { this.approvingClinicianId = approvingClinicianId; }

    public LocalDate getNextReassessmentDate() { return nextReassessmentDate; }
    public void setNextReassessmentDate(LocalDate nextReassessmentDate) { this.nextReassessmentDate = nextReassessmentDate; }

    public String getClinicianNotes() { return clinicianNotes; }
    public void setClinicianNotes(String clinicianNotes) { this.clinicianNotes = clinicianNotes; }
}
