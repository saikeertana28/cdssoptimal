package com.cdss.t2d.repository;

import com.cdss.t2d.entity.ComorbidityAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ComorbidityAssessmentRepository extends JpaRepository<ComorbidityAssessment, Long> {
    Optional<ComorbidityAssessment> findByAssessmentId(Long assessmentId);
}
