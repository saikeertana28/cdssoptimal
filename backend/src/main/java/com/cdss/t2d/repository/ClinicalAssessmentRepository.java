package com.cdss.t2d.repository;

import com.cdss.t2d.entity.ClinicalAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClinicalAssessmentRepository extends JpaRepository<ClinicalAssessment, Long> {
    List<ClinicalAssessment> findByPatientIdOrderByAssessmentDateDesc(Long patientId);
    Optional<ClinicalAssessment> findFirstByPatientIdOrderByAssessmentDateDesc(Long patientId);
}
