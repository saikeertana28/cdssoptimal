package com.cdss.t2d.repository;

import com.cdss.t2d.entity.A1CTargetAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface A1CTargetAssessmentRepository extends JpaRepository<A1CTargetAssessment, Long> {
    Optional<A1CTargetAssessment> findByAssessmentId(Long assessmentId);
}
