package com.cdss.t2d.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String doctorId; // e.g. "DOC-101"

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String licenseNumber; // e.g. "MD-883921" or NPI

    @Column(nullable = false)
    private String specialization; // e.g. "Endocrinology & Diabetology"

    private String department; // e.g. "Center for Diabetes & Metabolic Health"

    private String role; // e.g. "Attending Diabetologist"

    private String phone;

    private Boolean isActive = true;

    private LocalDateTime createdAt;

    public Doctor() {}

    public Doctor(String doctorId, String fullName, String email, String password, String licenseNumber,
                  String specialization, String department, String role, String phone) {
        this.doctorId = doctorId;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.licenseNumber = licenseNumber;
        this.specialization = specialization;
        this.department = department;
        this.role = role;
        this.phone = phone;
        this.isActive = true;
    }

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }

    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
