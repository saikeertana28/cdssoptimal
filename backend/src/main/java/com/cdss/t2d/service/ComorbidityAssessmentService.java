package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.ComorbidityAssessment;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ComorbidityAssessmentService {

    public ComorbidityAssessment evaluateComorbidities(AssessmentSubmissionDTO dto, Long assessmentId) {
        ComorbidityAssessment ca = new ComorbidityAssessment();
        ca.setAssessmentId(assessmentId);

        ca.setHasHeartFailure(Boolean.TRUE.equals(dto.getHasHeartFailure()));
        ca.setHfNyhaClass(dto.getHfNyhaClass());

        ca.setHasCkd(Boolean.TRUE.equals(dto.getHasCkd()) || (dto.getEgfr() != null && dto.getEgfr() < 60) || (dto.getUacrMgG() != null && dto.getUacrMgG() >= 30));
        ca.setHasAscvdOrHighRisk(Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk()));
        ca.setHasStrokeOrTia(Boolean.TRUE.equals(dto.getHasStrokeOrTia()));
        ca.setHasMasldOrMash(Boolean.TRUE.equals(dto.getHasMasldOrMash()));

        // AACE 2026 Hierarchy: Heart Failure > CKD > ASCVD/High Risk > Stroke/TIA > MASLD/MASH
        if (ca.getHasHeartFailure()) {
            ca.setPrimaryDominantComorbidity("HF");
        } else if (ca.getHasCkd()) {
            ca.setPrimaryDominantComorbidity("CKD");
        } else if (ca.getHasAscvdOrHighRisk()) {
            ca.setPrimaryDominantComorbidity("ASCVD");
        } else if (ca.getHasStrokeOrTia()) {
            ca.setPrimaryDominantComorbidity("STROKE_TIA");
        } else if (ca.getHasMasldOrMash()) {
            ca.setPrimaryDominantComorbidity("MASLD_MASH");
        } else {
            ca.setPrimaryDominantComorbidity("NONE");
        }

        return ca;
    }

    public List<String> getActiveComorbiditiesList(ComorbidityAssessment ca) {
        List<String> list = new ArrayList<>();
        if (Boolean.TRUE.equals(ca.getHasHeartFailure())) list.add("Heart Failure (HF)" + (ca.getHfNyhaClass() != null ? " - " + ca.getHfNyhaClass() : ""));
        if (Boolean.TRUE.equals(ca.getHasCkd())) list.add("Chronic Kidney Disease (CKD)");
        if (Boolean.TRUE.equals(ca.getHasAscvdOrHighRisk())) list.add("Established ASCVD or High ASCVD Risk");
        if (Boolean.TRUE.equals(ca.getHasStrokeOrTia())) list.add("Prior Stroke / TIA");
        if (Boolean.TRUE.equals(ca.getHasMasldOrMash())) list.add("MASLD / MASH");
        return list;
    }
}
