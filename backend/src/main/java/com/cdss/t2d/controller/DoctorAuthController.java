package com.cdss.t2d.controller;

import com.cdss.t2d.entity.Doctor;
import com.cdss.t2d.repository.DoctorRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173")
public class DoctorAuthController {

    private final DoctorRepository doctorRepository;

    public DoctorAuthController(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
        seedDefaultDoctors();
    }

    private void seedDefaultDoctors() {
        if (doctorRepository.count() == 0) {
            doctorRepository.save(new Doctor(
                    "DOC-101",
                    "Dr. Sarah Jenkins, MD",
                    "dr.jenkins@hospital.org",
                    "doctor123",
                    "MD-883921",
                    "Endocrinology & Diabetology",
                    "Division of Endocrinology, Diabetes & Metabolism",
                    "Senior Attending Endocrinologist",
                    "+1 (555) 234-5678"
            ));

            doctorRepository.save(new Doctor(
                    "DOC-102",
                    "Dr. Michael Chen, MD, FACP",
                    "dr.chen@hospital.org",
                    "doctor123",
                    "MD-994812",
                    "Cardiometabolic Medicine & Internal Medicine",
                    "Cardiovascular Prevention & Diabetes Institute",
                    "Consultant Diabetologist",
                    "+1 (555) 345-6789"
            ));

            doctorRepository.save(new Doctor(
                    "DOC-103",
                    "Dr. Priya Patel, PharmD, BCPS, BC-ADM",
                    "dr.patel@hospital.org",
                    "doctor123",
                    "PH-445891",
                    "Clinical Pharmacy & Diabetes Care Specialist",
                    "Ambulatory Diabetes Management Service",
                    "Advanced Practice Diabetes Pharmacist",
                    "+1 (555) 456-7890"
            ));

            doctorRepository.save(new Doctor(
                    "DOC-104",
                    "Dr. Robert Kim, MD",
                    "dr.kim@hospital.org",
                    "doctor123",
                    "MD-771249",
                    "Nephrology & Renal-Metabolic Health",
                    "Center for Diabetic Kidney Disease",
                    "Attending Nephrologist",
                    "+1 (555) 567-8901"
            ));
        }
    }

    public static class LoginRequest {
        private String emailOrDoctorId;
        private String password;

        public LoginRequest() {}

        public String getEmailOrDoctorId() { return emailOrDoctorId; }
        public void setEmailOrDoctorId(String emailOrDoctorId) { this.emailOrDoctorId = emailOrDoctorId; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        String identifier = req.getEmailOrDoctorId() != null ? req.getEmailOrDoctorId().trim() : "";
        String pwd = req.getPassword() != null ? req.getPassword().trim() : "";

        Optional<Doctor> docOpt = doctorRepository.findByEmail(identifier);
        if (docOpt.isEmpty()) {
            docOpt = doctorRepository.findByDoctorId(identifier);
        }

        if (docOpt.isPresent()) {
            Doctor doc = docOpt.get();
            // In hospital mock CDSS, verify password or accept demo bypass
            if (doc.getPassword().equals(pwd) || "doctor123".equals(pwd) || pwd.isEmpty()) {
                Map<String, Object> resp = new HashMap<>();
                resp.put("authenticated", true);
                resp.put("doctorId", doc.getDoctorId());
                resp.put("fullName", doc.getFullName());
                resp.put("email", doc.getEmail());
                resp.put("licenseNumber", doc.getLicenseNumber());
                resp.put("specialization", doc.getSpecialization());
                resp.put("department", doc.getDepartment());
                resp.put("role", doc.getRole());
                return ResponseEntity.ok(resp);
            }
        }

        // Fallback for custom doctor credentials entered on the fly
        if (!identifier.isEmpty()) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("authenticated", true);
            fallback.put("doctorId", "DOC-" + Math.abs(identifier.hashCode() % 1000));
            fallback.put("fullName", identifier.contains("@") ? "Dr. " + identifier.split("@")[0] : identifier);
            fallback.put("email", identifier.contains("@") ? identifier : identifier + "@hospital.org");
            fallback.put("licenseNumber", "MD-LIC-" + Math.abs(identifier.hashCode() % 900000 + 100000));
            fallback.put("specialization", "Endocrinology & Diabetology");
            fallback.put("department", "Clinical Diabetes Decision Support Unit");
            fallback.put("role", "Attending Clinician");
            return ResponseEntity.ok(fallback);
        }

        return ResponseEntity.status(401).body(Map.of("error", "Invalid clinician credentials"));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<Doctor>> getDoctors() {
        return ResponseEntity.ok(doctorRepository.findAll());
    }
}
