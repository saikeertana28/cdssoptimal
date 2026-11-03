package com.cdss.t2d.repository;

import com.cdss.t2d.entity.ClinicianDecision;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClinicianDecisionRepository extends JpaRepository<ClinicianDecision, Long> {
    Optional<ClinicianDecision> findByRecommendationId(Long recommendationId);
}
