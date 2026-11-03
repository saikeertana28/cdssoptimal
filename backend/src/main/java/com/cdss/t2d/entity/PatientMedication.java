package com.cdss.t2d.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "patient_medications")
public class PatientMedication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long patientId;

    @Column(nullable = false)
    private String medicationName;

    @Column(nullable = false)
    private String drugClass; // METFORMIN, SGLT2I, GLP1_RA, GIP_GLP1_RA, DPP4I, TZD, SULFONYLUREA, INSULIN, FINERENONE

    private String dosage;
    private String frequency;
    private Boolean isActive = true;

    public PatientMedication() {}

    public PatientMedication(Long patientId, String medicationName, String drugClass, String dosage, String frequency, Boolean isActive) {
        this.patientId = patientId;
        this.medicationName = medicationName;
        this.drugClass = drugClass;
        this.dosage = dosage;
        this.frequency = frequency;
        this.isActive = isActive;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getMedicationName() { return medicationName; }
    public void setMedicationName(String medicationName) { this.medicationName = medicationName; }

    public String getDrugClass() { return drugClass; }
    public void setDrugClass(String drugClass) { this.drugClass = drugClass; }

    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }

    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
