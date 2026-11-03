package com.cdss.t2d.repository;

import com.cdss.t2d.entity.FollowUpAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FollowUpAssessmentRepository extends JpaRepository<FollowUpAssessment, Long> {
    List<FollowUpAssessment> findByPatientIdOrderByFollowupDateDesc(Long patientId);
}
