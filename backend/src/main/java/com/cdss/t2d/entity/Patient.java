package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String mrn;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private Integer age;

    @Column(nullable = false)
    private String sex; // MALE, FEMALE, PREGNANT

    @Column(nullable = false)
    private Double heightCm;

    @Column(nullable = false)
    private Double weightKg;

    @Column(nullable = false)
    private Double bmi;

    private String pregnancyStatus = "NOT_APPLICABLE";

    private Boolean costAccessBarrier = false;

    @Column(name = "doctor_id")
    private String doctorId; // e.g. "DOC-101"

    @Column(columnDefinition = "TEXT")
    private String patientPreferenceNotes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Patient() {}

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        calculateBmi();
    }

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        calculateBmi();
    }

    public void calculateBmi() {
        if (heightCm != null && heightCm > 0 && weightKg != null && weightKg > 0) {
            double heightMeters = heightCm / 100.0;
            this.bmi = Math.round((weightKg / (heightMeters * heightMeters)) * 10.0) / 10.0;
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getSex() { return sex; }
    public void setSex(String sex) { this.sex = sex; }

    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; calculateBmi(); }

    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; calculateBmi(); }

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }

    public String getPregnancyStatus() { return pregnancyStatus; }
    public void setPregnancyStatus(String pregnancyStatus) { this.pregnancyStatus = pregnancyStatus; }

    public Boolean getCostAccessBarrier() { return costAccessBarrier; }
    public void setCostAccessBarrier(Boolean costAccessBarrier) { this.costAccessBarrier = costAccessBarrier; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getPatientPreferenceNotes() { return patientPreferenceNotes; }
    public void setPatientPreferenceNotes(String patientPreferenceNotes) { this.patientPreferenceNotes = patientPreferenceNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
