package com.cdss.t2d.service;

import com.cdss.t2d.dto.AssessmentSubmissionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Module 11: Vaccine Recommendations for Adults with Diabetes Mellitus
 * Primary Source: 2026 AACE Consensus Statement Algorithm Figure 11 (p. 509)
 */
@Service
public class Module11VaccineService {
    public static class VaccineItemDTO {
        private String vaccineName;
        private String status; // DUE, UP_TO_DATE, STRONGLY_RECOMMENDED, AGE_RESTRICTED, UNASSESSED
        private String recommendationText;
        private String rationaleAndSchedule;
        public VaccineItemDTO() {}
        public VaccineItemDTO(String vaccineName, String status, String recommendationText, String rationaleAndSchedule) {
            this.vaccineName = vaccineName;
            this.status = status;
            this.recommendationText = recommendationText;
            this.rationaleAndSchedule = rationaleAndSchedule;
        }
        public String getVaccineName() { return vaccineName; }
        public String getStatus() { return status; }
        public String getRecommendationText() { return recommendationText; }
        public String getRationaleAndSchedule() { return rationaleAndSchedule; }
    }
    public static class Module11ResultDTO {
        private int totalVaccinesAssessed;
        private int vaccinesDueCount;
        private List<VaccineItemDTO> vaccineSchedule = new ArrayList<>();
        private List<String> clinicalPracticeStandards = new ArrayList<>();
        public int getTotalVaccinesAssessed() { return totalVaccinesAssessed; }
        public void setTotalVaccinesAssessed(int totalVaccinesAssessed) { this.totalVaccinesAssessed = totalVaccinesAssessed; }
        public int getVaccinesDueCount() { return vaccinesDueCount; }
        public void setVaccinesDueCount(int vaccinesDueCount) { this.vaccinesDueCount = vaccinesDueCount; }
        public List<VaccineItemDTO> getVaccineSchedule() { return vaccineSchedule; }
        public void setVaccineSchedule(List<VaccineItemDTO> vaccineSchedule) { this.vaccineSchedule = vaccineSchedule; }
        public List<String> getClinicalPracticeStandards() { return clinicalPracticeStandards; }
        public void setClinicalPracticeStandards(List<String> clinicalPracticeStandards) { this.clinicalPracticeStandards = clinicalPracticeStandards; }
    }
    public Module11ResultDTO evaluateVaccines(AssessmentSubmissionDTO dto) {
        Module11ResultDTO res = new Module11ResultDTO();
        int age = dto.getAge() != null ? dto.getAge() : 50;
        Double bmi = dto.getBmi();
        boolean hasCkd = Boolean.TRUE.equals(dto.getHasCkd()) || (dto.getEgfr() != null && dto.getEgfr() < 60);
        boolean hasHf = Boolean.TRUE.equals(dto.getHasHeartFailure());
        boolean hasAscvd = Boolean.TRUE.equals(dto.getHasAscvdOrHighRisk());
        boolean usesInsulin = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                .anyMatch(m -> m.getDrugClass() != null && m.getDrugClass().toUpperCase().contains("INSULIN"));
        boolean usesSglt2i = dto.getActiveMedications() != null && dto.getActiveMedications().stream()
                .anyMatch(m -> m.getDrugClass() != null && m.getDrugClass().toUpperCase().contains("SGLT2I"));
        int due = 0;
        // 1. Influenza (Annually)
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "Influenza (Flu)",
                "DUE_ANNUALLY",
                "1 dose every year.",
                "High-dose preferred if age ≥65."
        ));
        due++;
        // 2. COVID-19
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "COVID-19",
                "DUE_PER_SCHEDULE",
                "Updated annual CDC dose(s).",
                "Reduces severe illness and DKA risk."
        ));
        due++;
        // 3. Pneumococcal Conjugate (All adults with DM age ≥19)
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "Pneumococcal (PCV20 / PCV21)",
                "STRONGLY_RECOMMENDED",
                "1 dose PCV20/21, or PCV15 + PPSV23.",
                "All adults with diabetes age ≥19."
        ));
        due++;
        // 4. Hepatitis B
        if (age <= 59) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Hepatitis B",
                    "STRONGLY_RECOMMENDED",
                    "2-, 3-, or 4-dose series (age 19–59).",
                    "Universal ACIP recommendation."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Hepatitis B",
                    "SHARED_DECISION",
                    "Consider if exposure risk (age ≥60).",
                    "Shared clinical decision."
            ));
        }
        // 5. RSV (Respiratory Syncytial Virus) (Fig. 11 Footnote c)
        boolean highRsvRisk = hasCkd || hasHf || hasAscvd || usesInsulin || usesSglt2i || (bmi != null && bmi > 40.0);
        if (age >= 60) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV",
                    "STRONGLY_RECOMMENDED",
                    "Single dose (age ≥60).",
                    "Prevents severe lower respiratory disease."
            ));
            due++;
        } else if (age >= 50 && highRsvRisk) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV",
                    "INDICATED_HIGH_RISK",
                    "Single dose (age 50–59 + high risk).",
                    "CKD, CVD, BMI >40, or insulin/SGLT2i."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV",
                    "NOT_INDICATED",
                    "Not routine at this age/risk.",
                    "Reassess at age 60."
            ));
        }
        // 6. Zoster (Shingrix / RZV) (All adults age ≥50)
        if (age >= 50) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Shingrix (Zoster / RZV)",
                    "STRONGLY_RECOMMENDED",
                    "2 doses, 2–6 months apart (age ≥50).",
                    "Prevents shingles & neuralgia."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Shingrix (Zoster / RZV)",
                    "AGE_RESTRICTED",
                    "Routine at age ≥50.",
                    "Earlier if immunocompromised."
            ));
        }
        // 7. TDAP (Tetanus, Diphtheria, Pertussis)
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "Tdap / Td",
                "DUE_EVERY_10_YEARS",
                "Booster every 10 years.",
                "Routine adult protection."
        ));
        due++;
        res.setTotalVaccinesAssessed(res.getVaccineSchedule().size());
        res.setVaccinesDueCount(due);
        res.getClinicalPracticeStandards().add("Review vaccine status at every visit.");
        res.getClinicalPracticeStandards().add("Recommend due vaccines clearly.");
        res.getClinicalPracticeStandards().add("Document in EHR / registry.");
        return res;
    }
}
