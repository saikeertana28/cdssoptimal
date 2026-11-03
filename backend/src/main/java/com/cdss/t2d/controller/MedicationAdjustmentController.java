package com.cdss.t2d.controller;

import com.cdss.t2d.dto.MedicationAdjustmentDTOs.*;
import com.cdss.t2d.entity.MedicationChangeRecord;
import com.cdss.t2d.entity.PatientMedication;
import com.cdss.t2d.repository.PatientMedicationRepository;
import com.cdss.t2d.service.MedicationAdjustmentService;
import com.cdss.t2d.service.MedicationPrescribingGuideService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cdss/medications")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicationAdjustmentController {

    private final MedicationAdjustmentService medicationAdjustmentService;
    private final MedicationPrescribingGuideService prescribingGuideService;
    private final PatientMedicationRepository patientMedicationRepository;

    public MedicationAdjustmentController(MedicationAdjustmentService medicationAdjustmentService,
                                         MedicationPrescribingGuideService prescribingGuideService,
                                         PatientMedicationRepository patientMedicationRepository) {
        this.medicationAdjustmentService = medicationAdjustmentService;
        this.prescribingGuideService = prescribingGuideService;
        this.patientMedicationRepository = patientMedicationRepository;
    }

    @PostMapping("/evaluate-adjustments")
    public ResponseEntity<MedicationAdjustmentEvaluationResultDTO> evaluateAdjustments(
            @RequestBody MedicationAdjustmentEvaluationRequest req) {
        MedicationAdjustmentEvaluationResultDTO result = medicationAdjustmentService.evaluateAdjustments(req);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/apply-adjustment")
    public ResponseEntity<MedicationChangeRecord> applyAdjustment(@RequestBody ApplyAdjustmentRequestDTO req) {
        MedicationChangeRecord saved = medicationAdjustmentService.applyAdjustment(req);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/history/patient/{patientId}")
    public ResponseEntity<List<MedicationChangeRecord>> getTreatmentHistory(@PathVariable Long patientId) {
        return ResponseEntity.ok(medicationAdjustmentService.getTreatmentHistory(patientId));
    }

    @GetMapping("/active/patient/{patientId}")
    public ResponseEntity<List<PatientMedication>> getActiveMedications(@PathVariable Long patientId) {
        return ResponseEntity.ok(patientMedicationRepository.findByPatientIdAndIsActiveTrue(patientId));
    }

    @GetMapping("/prescribing-guide")
    public ResponseEntity<List<MedicationPrescribingGuideService.DrugPrescribingInfo>> getPrescribingGuide() {
        return ResponseEntity.ok(prescribingGuideService.getAllPrescribingGuides());
    }
}
