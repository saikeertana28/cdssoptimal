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
                "Administer 1 dose of seasonal influenza vaccine annually (inactivated or recombinant).",
                "Adults with diabetes have significantly higher rates of flu-related hospitalizations and ICU admissions. Standard or high-dose (if age ≥65)."
        ));
        due++;
        // 2. COVID-19
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "COVID-19",
                "DUE_PER_SCHEDULE",
                "Administer 1 or more updated doses per current CDC/ACIP recommendations and FDA approvals.",
                "Diabetes triples risk of severe COVID-19 illness, acute ketoacidosis, and mortality."
        ));
        due++;
        // 3. Pneumococcal Conjugate (All adults with DM age ≥19)
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "Pneumococcal (PCV20 / PCV21 or PCV15 + PPSV23)",
                "STRONGLY_RECOMMENDED",
                "Administer 1 dose of PCV20 OR PCV21; OR 1 dose of PCV15 followed by PPSV23 at ≥1 year (≥8 weeks if immunocompromised).",
                "Mandatory for all adults with diabetes mellitus age 19 and older due to increased risk of invasive pneumococcal disease and pneumonia bacteremia."
        ));
        due++;
        // 4. Hepatitis B
        if (age <= 59) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Hepatitis B",
                    "STRONGLY_RECOMMENDED (Age ≤59)",
                    "Complete a 2-, 3-, or 4-dose Hepatitis B vaccine series if not previously vaccinated.",
                    "ACIP guideline recommends universal Hepatitis B vaccination for all adults with diabetes aged 19 through 59 years due to blood-glucose monitoring exposure risks."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Hepatitis B",
                    "SHARED_CLINICAL_DECISION (Age ≥60)",
                    "Consider Hepatitis B vaccination based on risk of infection and quality of immune response.",
                    "In adults aged 60 and older, assess potential need for assisted monitoring or long-term care exposure."
            ));
        }
        // 5. RSV (Respiratory Syncytial Virus) (Fig. 11 Footnote c)
        boolean highRsvRisk = hasCkd || hasHf || hasAscvd || usesInsulin || usesSglt2i || (bmi != null && bmi > 40.0);
        if (age >= 60) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV (Respiratory Syncytial Virus)",
                    "STRONGLY_RECOMMENDED (Age ≥60)",
                    "Administer single dose of RSV vaccine (Arexvy, Abrysvo, or mRESVIA).",
                    "All adults with diabetes aged 60 and older are at elevated risk for severe RSV lower respiratory tract disease."
            ));
            due++;
        } else if (age >= 50 && highRsvRisk) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV (Respiratory Syncytial Virus)",
                    "INDICATED_HIGH_RISK (Age 50-59 + Comorbidities)",
                    "Administer single dose of RSV vaccine.",
                    "AACE 2026 Footnote c: Indicated for adults aged 50-59 years with diabetes complicated by CKD, cardiovascular disease, severe obesity (BMI >40), or on insulin/SGLT2i therapy."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "RSV (Respiratory Syncytial Virus)",
                    "NOT_CURRENTLY_INDICATED",
                    "Not routine for age <50 or age 50-59 without severe complications.",
                    "Re-evaluate at age 60 or upon complication onset."
            ));
        }
        // 6. Zoster (Shingrix / RZV) (All adults age ≥50)
        if (age >= 50) {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Recombinant Zoster Vaccine (RZV / Shingrix)",
                    "STRONGLY_RECOMMENDED (Age ≥50)",
                    "Administer 2 doses of Recombinant Zoster Vaccine (RZV) 2 to 6 months apart.",
                    "Prevents herpes zoster and postherpetic neuralgia; diabetes is an established independent risk factor for shingles reactivation."
            ));
            due++;
        } else {
            res.getVaccineSchedule().add(new VaccineItemDTO(
                    "Recombinant Zoster Vaccine (RZV / Shingrix)",
                    "AGE_RESTRICTED (Routine at Age ≥50)",
                    "Indicated starting at age 50 (or age ≥19 if severely immunocompromised).",
                    "Schedule upon patient reaching 50 years of age."
            ));
        }
        // 7. TDAP (Tetanus, Diphtheria, Pertussis)
        res.getVaccineSchedule().add(new VaccineItemDTO(
                "Tetanus, Diphtheria, Pertussis (Tdap / Td)",
                "DUE_EVERY_10_YEARS",
                "Administer Tdap booster every 10 years following completion of primary series.",
                "Routine decennial booster protection."
        ));
        due++;
        res.setTotalVaccinesAssessed(res.getVaccineSchedule().size());
        res.setVaccinesDueCount(due);
        res.getClinicalPracticeStandards().add("ASSESS: Review and update immunization status at every outpatient diabetes encounter.");
        res.getClinicalPracticeStandards().add("RECOMMEND: Clinician recommendation is the single strongest predictor of adult vaccine uptake; address patient hesitancy.");
        res.getClinicalPracticeStandards().add("DOCUMENT: Record all administered immunizations in state vaccine registries and patient EHR.");
        return res;
    }
}
