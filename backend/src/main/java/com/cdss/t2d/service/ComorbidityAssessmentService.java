package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import com.cdss.t2d.entity.ComorbidityAssessment;
import com.cdss.t2d.rules.facts.ComorbidityState;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ComorbidityAssessmentService {

    public ComorbidityAssessment evaluateComorbidities(AssessmentSubmissionDTO dto, Long assessmentId) {
        ComorbidityAssessment ca = new ComorbidityAssessment();
        ca.setAssessmentId(assessmentId);

        // 1. Heart Failure
        boolean hasHf = Boolean.TRUE.equals(dto.getHasHeartFailure());
        ca.setHasHeartFailure(hasHf);
        ca.setHfNyhaClass(dto.getHfNyhaClass());
        ca.setHfState(hasHf ? ComorbidityState.PRESENT.name() : (dto.getHasHeartFailure() == null ? ComorbidityState.NOT_ASSESSED.name() : ComorbidityState.ABSENT.name()));

        // 2. Chronic Kidney Disease: Verified by explicit clinical diagnosis OR objective laboratory criteria
        boolean hasCkd = Boolean.TRUE.equals(dto.getHasCkd())
                || (dto.getEgfr() != null && dto.getEgfr() < 60.0)
                || (dto.getUacrMgG() != null && dto.getUacrMgG() >= 30.0);
        ca.setHasCkd(hasCkd);
        if (hasCkd) {
            ca.setCkdState(ComorbidityState.PRESENT.name());
        } else if (dto.getHasCkd() == null && (dto.getEgfr() == null || dto.getUacrMgG() == null)) {
            ca.setCkdState(ComorbidityState.NOT_ASSESSED.name());
        } else {
            ca.setCkdState(ComorbidityState.ABSENT.name());
        }

        // 3. Established ASCVD or High ASCVD Risk
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        ca.setHasAscvdOrHighRisk(hasAscvd);
        ca.setAscvdState(hasAscvd ? ComorbidityState.PRESENT.name() : (dto.getHasAscvdOrHighRisk() == null ? ComorbidityState.NOT_ASSESSED.name() : ComorbidityState.ABSENT.name()));

        // 4. Prior Stroke / TIA
        boolean hasStroke = Boolean.TRUE.equals(dto.getHasStrokeOrTia());
        ca.setHasStrokeOrTia(hasStroke);
        ca.setStrokeState(hasStroke ? ComorbidityState.PRESENT.name() : (dto.getHasStrokeOrTia() == null ? ComorbidityState.NOT_ASSESSED.name() : ComorbidityState.ABSENT.name()));

        // 5. MASLD / MASH
        boolean hasMasld = Boolean.TRUE.equals(dto.getHasMasldOrMash());
        ca.setHasMasldOrMash(hasMasld);
        ca.setMasldState(hasMasld ? ComorbidityState.PRESENT.name() : (dto.getHasMasldOrMash() == null ? ComorbidityState.NOT_ASSESSED.name() : ComorbidityState.ABSENT.name()));

        // Collect all confirmed active comorbidities (NEVER DISCARD ANY CONDITION)
        List<String> confirmed = new ArrayList<>();
        if (hasHf) confirmed.add("HF");
        if (hasCkd) confirmed.add("CKD");
        if (hasAscvd) confirmed.add("ASCVD");
        if (hasStroke) confirmed.add("STROKE_TIA");
        if (hasMasld) confirmed.add("MASLD_MASH");

        ca.setActiveComorbiditiesCount(confirmed.size());
        ca.setAllConfirmedComorbidities(String.join(",", confirmed));

        // For backward compatibility: Primary dominant or leading condition per AACE Fig. 6
        if (confirmed.isEmpty()) {
            ca.setPrimaryDominantComorbidity("NONE");
        } else if (confirmed.size() == 1) {
            ca.setPrimaryDominantComorbidity(confirmed.get(0));
        } else {
            // In multiple comorbidities, retain the leading category while preserving all in allConfirmedComorbidities
            ca.setPrimaryDominantComorbidity(confirmed.get(0));
        }

        return ca;
    }

    public List<String> getActiveComorbiditiesList(ComorbidityAssessment ca) {
        List<String> list = new ArrayList<>();
        if (Boolean.TRUE.equals(ca.getHasHeartFailure())) {
            list.add("Heart Failure (HF)" + (ca.getHfNyhaClass() != null ? " - " + ca.getHfNyhaClass() : ""));
        }
        if (Boolean.TRUE.equals(ca.getHasCkd())) {
            list.add("Chronic Kidney Disease (CKD)");
        }
        if (Boolean.TRUE.equals(ca.getHasAscvdOrHighRisk())) {
            list.add("Established ASCVD or High ASCVD Risk");
        }
        if (Boolean.TRUE.equals(ca.getHasStrokeOrTia())) {
            list.add("Prior Stroke / TIA");
        }
        if (Boolean.TRUE.equals(ca.getHasMasldOrMash())) {
            list.add("MASLD / MASH");
        }
        return list;
    }
}
