package com.cdss.t2d.repository;

import com.cdss.t2d.entity.CdssReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CdssReportRepository extends JpaRepository<CdssReport, Long> {
    Optional<CdssReport> findByAssessmentId(Long assessmentId);
    List<CdssReport> findByPatientIdOrderByGeneratedAtDesc(Long patientId);
    Optional<CdssReport> findFirstByPatientIdOrderByGeneratedAtDesc(Long patientId);
}
