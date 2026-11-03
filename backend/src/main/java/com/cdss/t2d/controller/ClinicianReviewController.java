package com.cdss.t2d.controller;

import com.cdss.t2d.dto.ClinicianDecisionDTO;
import com.cdss.t2d.entity.ClinicianDecision;
import com.cdss.t2d.repository.ClinicianDecisionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cdss/decisions")
@CrossOrigin(origins = "http://localhost:5173/")
public class ClinicianReviewController {

    private final ClinicianDecisionRepository clinicianDecisionRepository;

    public ClinicianReviewController(ClinicianDecisionRepository clinicianDecisionRepository) {
        this.clinicianDecisionRepository = clinicianDecisionRepository;
    }

    @PostMapping
    public ResponseEntity<ClinicianDecision> recordClinicianDecision(@RequestBody ClinicianDecisionDTO dto) {
        ClinicianDecision decision = new ClinicianDecision();
        decision.setRecommendationId(dto.getRecommendationId());
        decision.setClinicianName(dto.getClinicianName() != null ? dto.getClinicianName() : "Dr. Treating Clinician");
        decision.setDecisionStatus(dto.getDecisionStatus() != null ? dto.getDecisionStatus() : "ACCEPTED");
        decision.setFinalPrescribedRegimen(dto.getFinalPrescribedRegimen());
        decision.setClinicianNotes(dto.getClinicianNotes());

        ClinicianDecision saved = clinicianDecisionRepository.save(decision);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{recommendationId}")
    public ResponseEntity<ClinicianDecision> getDecisionByRecommendationId(@PathVariable Long recommendationId) {
        return clinicianDecisionRepository.findByRecommendationId(recommendationId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
