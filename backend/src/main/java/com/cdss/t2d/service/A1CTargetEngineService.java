package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.A1CTargetAssessment;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class A1CTargetEngineService {

    public A1CTargetAssessment calculateIndividualizedTarget(AssessmentSubmissionDTO dto, Long assessmentId) {
        A1CTargetAssessment targetEntity = new A1CTargetAssessment();
        targetEntity.setAssessmentId(assessmentId);

        double baseTarget = 6.5; // Baseline AACE 2026 standard for nonpregnant adults when safely achievable
        double targetMin = 6.0;
        double targetMax = 6.5;
        List<String> rationaleFactors = new ArrayList<>();

        rationaleFactors.add("Baseline nonpregnant adult standard target is ≤6.5% when safely achievable.");

        // Individualization adjustments
        boolean requiresRelaxation = false;

        if ("SEVERE".equalsIgnoreCase(dto.getHypoglycemiaHistory()) || "UNAWARENESS".equalsIgnoreCase(dto.getHypoglycemiaHistory())) {
            baseTarget += 0.5;
            targetMax = Math.max(targetMax, 7.5);
            requiresRelaxation = true;
            rationaleFactors.add("Relaxed target (+0.5% to 7.0-7.5%) due to severe hypoglycemia history or hypoglycemia unawareness to prevent life-threatening events.");
        }

        if (Boolean.TRUE.equals(dto.getLimitedLifeExpectancy()) || (dto.getAge() != null && dto.getAge() >= 75)) {
            baseTarget += 0.5;
            targetMax = Math.max(targetMax, 8.0);
            requiresRelaxation = true;
            rationaleFactors.add("Relaxed target (+0.5% up to 8.0%) due to advanced age (≥75) or limited life expectancy.");
        }

        if ((dto.getEgfr() != null && dto.getEgfr() < 30) || Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk())) {
            baseTarget += 0.5;
            targetMax = Math.max(targetMax, 7.5);
            requiresRelaxation = true;
            rationaleFactors.add("Relaxed target (+0.5%) due to advanced CKD (eGFR < 30) or severe cardiovascular disease.");
        }

        if (dto.getDiabetesDurationYears() != null && dto.getDiabetesDurationYears() >= 10.0) {
            baseTarget += 0.5;
            targetMax = Math.max(targetMax, 7.5);
            requiresRelaxation = true;
            rationaleFactors.add("Relaxed target (+0.5%) due to longstanding diabetes (≥10 years) difficult to control.");
        }

        // Cap individualized target between 6.5% and 8.0%
        double finalTarget = Math.min(8.0, Math.max(6.5, baseTarget));
        if (requiresRelaxation) {
            targetMin = 7.0;
            targetMax = finalTarget;
        } else {
            targetMin = 6.0;
            targetMax = 6.5;
        }

        targetEntity.setTargetA1c(Math.round(finalTarget * 10.0) / 10.0);
        targetEntity.setTargetRangeMin(Math.round(targetMin * 10.0) / 10.0);
        targetEntity.setTargetRangeMax(Math.round(targetMax * 10.0) / 10.0);

        double currentA1c = dto.getCurrentA1c() != null ? dto.getCurrentA1c() : 7.0;
        double gap = Math.round((currentA1c - finalTarget) * 10.0) / 10.0;
        targetEntity.setA1cGap(gap);

        // Glycemic status classification
        if (currentA1c >= 10.0 || (dto.getBloodGlucoseMgDl() != null && dto.getBloodGlucoseMgDl() >= 300.0) || Boolean.TRUE.equals(dto.getCatabolicSymptoms())) {
            targetEntity.setGlycemicStatus("SEVERE_HYPERGLYCEMIA");
        } else if (gap > 1.5) {
            targetEntity.setGlycemicStatus("SIGNIFICANTLY_ABOVE");
        } else if (gap > 0.0) {
            targetEntity.setGlycemicStatus("ABOVE_TARGET");
        } else {
            targetEntity.setGlycemicStatus("AT_TARGET");
        }

        targetEntity.setRationale(String.join(" | ", rationaleFactors));
        return targetEntity;
    }
}
