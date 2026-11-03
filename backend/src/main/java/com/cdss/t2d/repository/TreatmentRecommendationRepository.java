package com.cdss.t2d.repository;

import com.cdss.t2d.entity.TreatmentRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TreatmentRecommendationRepository extends JpaRepository<TreatmentRecommendation, Long> {
    Optional<TreatmentRecommendation> findByAssessmentId(Long assessmentId);
}
