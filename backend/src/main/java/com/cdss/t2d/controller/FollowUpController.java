package com.cdss.t2d.controller;

import com.cdss.t2d.entity.FollowUpAssessment;
import com.cdss.t2d.service.FollowUpService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cdss/followup")
@CrossOrigin(origins = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173")
public class FollowUpController {

    private final FollowUpService followUpService;

    public FollowUpController(FollowUpService followUpService) {
        this.followUpService = followUpService;
    }

    @PostMapping
    public ResponseEntity<FollowUpAssessment> createFollowUp(@RequestBody FollowUpAssessment followup) {
        FollowUpAssessment saved = followUpService.recordFollowUp(followup);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<FollowUpAssessment>> getPatientFollowUps(@PathVariable Long patientId) {
        return ResponseEntity.ok(followUpService.getFollowUpsByPatient(patientId));
    }
}
