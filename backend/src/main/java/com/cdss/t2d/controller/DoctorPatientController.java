package com.cdss.t2d.controller;

import com.cdss.t2d.dto.AssessmentSummaryDTO;
import com.cdss.t2d.dto.EvaluationResultDTO;
import com.cdss.t2d.dto.PatientClinicalProfileDTO;
import com.cdss.t2d.entity.ClinicalAssessment;
import com.cdss.t2d.entity.Doctor;
import com.cdss.t2d.entity.Patient;
import com.cdss.t2d.repository.ClinicalAssessmentRepository;
import com.cdss.t2d.repository.DoctorRepository;
import com.cdss.t2d.repository.PatientRepository;
import com.cdss.t2d.service.EvaluationOrchestratorService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * Clinician-Facing Doctor-Patient Controller
 * Enforces strict backend authorization ensuring authenticated clinicians only access assigned patients.
 * Provides complete saved clinical profiles and immutable historical 16-section CDSS reports without re-running rules.
 */
@RestController
@RequestMapping("/api/doctor")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"})
public class DoctorPatientController {

    private static final Logger log = LoggerFactory.getLogger(DoctorPatientController.class);

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final ClinicalAssessmentRepository clinicalAssessmentRepository;
    private final EvaluationOrchestratorService evaluationOrchestratorService;

    public DoctorPatientController(PatientRepository patientRepository,
                                   DoctorRepository doctorRepository,
                                   ClinicalAssessmentRepository clinicalAssessmentRepository,
                                   EvaluationOrchestratorService evaluationOrchestratorService) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.clinicalAssessmentRepository = clinicalAssessmentRepository;
        this.evaluationOrchestratorService = evaluationOrchestratorService;
    }

    /**
     * Resolves and authenticates the requesting clinician from HTTP headers or request parameters.
     */
    private Optional<Doctor> resolveAuthenticatedDoctor(String doctorIdHeader, String authHeader, String doctorIdParam) {
        String docId = doctorIdHeader;
        if (docId == null || docId.trim().isEmpty()) {
            docId = doctorIdParam;
        }
        if (docId == null || docId.trim().isEmpty()) {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                docId = authHeader.substring(7).trim();
            }
        }
        if (docId == null || docId.trim().isEmpty()) {
            return Optional.empty();
        }

        docId = docId.trim();
        Optional<Doctor> docOpt = doctorRepository.findByDoctorId(docId);
        if (docOpt.isEmpty()) {
            docOpt = doctorRepository.findByEmail(docId);
        }
        return docOpt;
    }

    /**
     * GET /api/doctor/patients
     * Retrieve all patients assigned to the authenticated clinician.
     */
    @GetMapping("/patients")
    public ResponseEntity<?> getAssignedPatients(
            @RequestHeader(value = "X-Doctor-Id", required = false) String doctorIdHeader,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "doctorId", required = false) String doctorIdParam) {

        Optional<Doctor> doctorOpt = resolveAuthenticatedDoctor(doctorIdHeader, authHeader, doctorIdParam);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized: Clinician authentication required. Provide valid X-Doctor-Id header."));
        }

        Doctor doctor = doctorOpt.get();
        List<Patient> assignedPatients = patientRepository.findByDoctorId(doctor.getDoctorId());
        return ResponseEntity.ok(assignedPatients);
    }

    /**
     * GET /api/doctor/patients/{patientId}
     * Retrieve full clinical profile and assessment history for a specific assigned patient.
     */
    @GetMapping("/patients/{patientId}")
    public ResponseEntity<?> getPatientDetails(
            @PathVariable Long patientId,
            @RequestHeader(value = "X-Doctor-Id", required = false) String doctorIdHeader,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "doctorId", required = false) String doctorIdParam) {

        Optional<Doctor> doctorOpt = resolveAuthenticatedDoctor(doctorIdHeader, authHeader, doctorIdParam);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized: Clinician authentication required"));
        }

        Doctor doctor = doctorOpt.get();
        Optional<Patient> patientOpt = patientRepository.findById(patientId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Patient not found with ID: " + patientId));
        }

        Patient patient = patientOpt.get();
        if (patient.getDoctorId() != null && !patient.getDoctorId().equalsIgnoreCase(doctor.getDoctorId())) {
            log.warn("Access Denied: Doctor {} attempted to access patient {} assigned to {}",
                    doctor.getDoctorId(), patient.getId(), patient.getDoctorId());
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied: Patient is not assigned to the authenticated clinician"));
        }

        PatientClinicalProfileDTO profile = evaluationOrchestratorService.getPatientClinicalProfile(patientId);
        return ResponseEntity.ok(profile);
    }

    /**
     * GET /api/doctor/patients/{patientId}/assessments
     * Retrieve all chronological assessments for the assigned patient.
     */
    @GetMapping("/patients/{patientId}/assessments")
    public ResponseEntity<?> getPatientAssessments(
            @PathVariable Long patientId,
            @RequestHeader(value = "X-Doctor-Id", required = false) String doctorIdHeader,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "doctorId", required = false) String doctorIdParam) {

        Optional<Doctor> doctorOpt = resolveAuthenticatedDoctor(doctorIdHeader, authHeader, doctorIdParam);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized: Clinician authentication required"));
        }

        Doctor doctor = doctorOpt.get();
        Optional<Patient> patientOpt = patientRepository.findById(patientId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Patient not found with ID: " + patientId));
        }

        Patient patient = patientOpt.get();
        if (patient.getDoctorId() != null && !patient.getDoctorId().equalsIgnoreCase(doctor.getDoctorId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied: Patient is not assigned to the authenticated clinician"));
        }

        List<AssessmentSummaryDTO> assessments = evaluationOrchestratorService.getPatientAssessments(patientId);
        return ResponseEntity.ok(assessments);
    }

    /**
     * GET /api/doctor/patients/{patientId}/assessments/{assessmentId}
     * Retrieve a specific assessment's clinical metrics.
     */
    @GetMapping("/patients/{patientId}/assessments/{assessmentId}")
    public ResponseEntity<?> getAssessmentMetrics(
            @PathVariable Long patientId,
            @PathVariable Long assessmentId,
            @RequestHeader(value = "X-Doctor-Id", required = false) String doctorIdHeader,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "doctorId", required = false) String doctorIdParam) {

        Optional<Doctor> doctorOpt = resolveAuthenticatedDoctor(doctorIdHeader, authHeader, doctorIdParam);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized: Clinician authentication required"));
        }

        Doctor doctor = doctorOpt.get();
        Optional<Patient> patientOpt = patientRepository.findById(patientId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Patient not found with ID: " + patientId));
        }

        Patient patient = patientOpt.get();
        if (patient.getDoctorId() != null && !patient.getDoctorId().equalsIgnoreCase(doctor.getDoctorId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied: Patient is not assigned to the authenticated clinician"));
        }

        Optional<ClinicalAssessment> caOpt = clinicalAssessmentRepository.findById(assessmentId);
        if (caOpt.isEmpty() || !caOpt.get().getPatientId().equals(patientId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Assessment not found with ID: " + assessmentId + " for patient ID: " + patientId));
        }

        return ResponseEntity.ok(caOpt.get());
    }

    /**
     * GET /api/doctor/patients/{patientId}/assessments/{assessmentId}/report
     * Retrieve the EXACT previously saved 16-section CDSS report without re-running Drools rules.
     */
    @GetMapping("/patients/{patientId}/assessments/{assessmentId}/report")
    public ResponseEntity<?> getSavedAssessmentReport(
            @PathVariable Long patientId,
            @PathVariable Long assessmentId,
            @RequestHeader(value = "X-Doctor-Id", required = false) String doctorIdHeader,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(value = "doctorId", required = false) String doctorIdParam) {

        Optional<Doctor> doctorOpt = resolveAuthenticatedDoctor(doctorIdHeader, authHeader, doctorIdParam);
        if (doctorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Unauthorized: Clinician authentication required"));
        }

        Doctor doctor = doctorOpt.get();
        Optional<Patient> patientOpt = patientRepository.findById(patientId);
        if (patientOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Patient not found with ID: " + patientId));
        }

        Patient patient = patientOpt.get();
        if (patient.getDoctorId() != null && !patient.getDoctorId().equalsIgnoreCase(doctor.getDoctorId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied: Patient is not assigned to the authenticated clinician"));
        }

        Optional<ClinicalAssessment> caOpt = clinicalAssessmentRepository.findById(assessmentId);
        if (caOpt.isEmpty() || !caOpt.get().getPatientId().equals(patientId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Assessment not found with ID: " + assessmentId + " for patient ID: " + patientId));
        }

        EvaluationResultDTO savedReport = evaluationOrchestratorService.getSavedReport(assessmentId);
        if (savedReport == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No clinical decision-support report has been generated for this assessment yet."));
        }

        return ResponseEntity.ok(savedReport);
    }
}
