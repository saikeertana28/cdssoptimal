package com.cdss.t2d.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class MedicationPrescribingGuideService {

    public static class DrugPrescribingInfo {
        private String drugName;
        private String drugClass;
        private String initialDose;
        private String titrationSchedule;
        private String maxApprovedDose;
        private double maxDailyDoseNumeric;
        private String renalConsiderations;
        private String safetyContraindications;
        private String comorbidityBenefits;

        public DrugPrescribingInfo(String drugName, String drugClass, String initialDose,
                                   String titrationSchedule, String maxApprovedDose,
                                   double maxDailyDoseNumeric, String renalConsiderations,
                                   String safetyContraindications, String comorbidityBenefits) {
            this.drugName = drugName;
            this.drugClass = drugClass;
            this.initialDose = initialDose;
            this.titrationSchedule = titrationSchedule;
            this.maxApprovedDose = maxApprovedDose;
            this.maxDailyDoseNumeric = maxDailyDoseNumeric;
            this.renalConsiderations = renalConsiderations;
            this.safetyContraindications = safetyContraindications;
            this.comorbidityBenefits = comorbidityBenefits;
        }

        public String getDrugName() { return drugName; }
        public String getDrugClass() { return drugClass; }
        public String getInitialDose() { return initialDose; }
        public String getTitrationSchedule() { return titrationSchedule; }
        public String getMaxApprovedDose() { return maxApprovedDose; }
        public double getMaxDailyDoseNumeric() { return maxDailyDoseNumeric; }
        public String getRenalConsiderations() { return renalConsiderations; }
        public String getSafetyContraindications() { return safetyContraindications; }
        public String getComorbidityBenefits() { return comorbidityBenefits; }
    }

    private final Map<String, DrugPrescribingInfo> prescribingDatabase = new LinkedHashMap<>();

    public MedicationPrescribingGuideService() {
        initPrescribingDatabase();
    }

    private void initPrescribingDatabase() {
        // 1. Metformin
        prescribingDatabase.put("METFORMIN", new DrugPrescribingInfo(
                "Metformin (Glucophage)",
                "METFORMIN",
                "500 mg once or twice daily with meals",
                "Titrate by 500 mg weekly as tolerated to reduce GI distress",
                "2000 mg/day (1000 mg BID with meals) [Max labeled 2550 mg/day]",
                2000.0,
                "eGFR ≥ 45: Full dose (up to 2000 mg/day). eGFR 30-44: Max 1000 mg/day (500 mg BID). eGFR < 30: CONTRAINDICATED (Discontinue immediately).",
                "Severe renal failure (eGFR < 30), metabolic acidosis, acute hypoxemic conditions.",
                "Weight neutral to modest weight loss, high glycemic efficacy, low cost."
        ));

        // 2. Empagliflozin
        prescribingDatabase.put("EMPAGLIFLOZIN", new DrugPrescribingInfo(
                "Empagliflozin (Jardiance)",
                "SGLT2I",
                "10 mg once daily in the morning",
                "May increase to 25 mg once daily if additional glycemic lowering is needed and eGFR ≥ 30",
                "25 mg once daily",
                25.0,
                "HF & CKD organ-protection benefit maintained down to eGFR ≥ 20 mL/min. Glycemic efficacy diminishes when eGFR < 45.",
                "History of serious hypersensitivity, dialysis. Hold for acute illness/surgery (euglycemic DKA risk).",
                "Proven HF hospitalization reduction (HFrEF/HFpEF), renal progression delay, cardiovascular death reduction."
        ));

        // 3. Dapagliflozin
        prescribingDatabase.put("DAPAGLIFLOZIN", new DrugPrescribingInfo(
                "Dapagliflozin (Farxiga)",
                "SGLT2I",
                "10 mg once daily in the morning",
                "Fixed standard dose (10 mg once daily); no further upward titration required",
                "10 mg once daily",
                10.0,
                "Initiate or continue down to eGFR ≥ 20 mL/min for HF and CKD protection.",
                "Dialysis, active ketoacidosis. Monitor volume status with loop diuretics.",
                "Heart Failure benefit (HFrEF & HFpEF), CKD progression delay, cardiovascular benefit."
        ));

        // 4. Semaglutide SC
        prescribingDatabase.put("SEMAGLUTIDE", new DrugPrescribingInfo(
                "Semaglutide SC (Ozempic)",
                "GLP1_RA",
                "0.25 mg once weekly for 4 weeks (dose escalation step, not for glycemic control)",
                "After 4 weeks at 0.25 mg, increase to 0.5 mg once weekly. If additional glycemic control needed after ≥4 weeks, increase to 1.0 mg once weekly, then max 2.0 mg once weekly.",
                "2.0 mg once weekly",
                2.0,
                "No dosage adjustment required for renal impairment. Safe down to severe CKD / dialysis.",
                "Personal or family history of Medullary Thyroid Carcinoma (MTC) or MEN 2; history of severe pancreatitis.",
                "Superior glycemic reduction, profound weight reduction, proven ASCVD risk reduction, MASH steatosis resolution, CKD progression delay."
        ));

        // 5. Tirzepatide
        prescribingDatabase.put("TIRZEPATIDE", new DrugPrescribingInfo(
                "Tirzepatide (Mounjaro)",
                "GIP_GLP1_RA",
                "2.5 mg once weekly for 4 weeks (treatment initiation step)",
                "After 4 weeks, titrate to 5 mg weekly. If needed, increase in 2.5 mg increments every 4 weeks: 7.5 mg -> 10 mg -> 12.5 mg -> 15 mg weekly.",
                "15 mg once weekly",
                15.0,
                "No dose adjustment required for renal impairment. Monitor renal function in patients with severe GI adverse reactions.",
                "Personal/family history of MTC or MEN2; severe gastrointestinal disease.",
                "Highest A1C lowering efficacy, greatest weight reduction among all non-insulin agents, substantial MASH fibrosis improvement."
        ));

        // 6. Dulaglutide
        prescribingDatabase.put("DULAGLUTIDE", new DrugPrescribingInfo(
                "Dulaglutide (Trulicity)",
                "GLP1_RA",
                "0.75 mg once weekly",
                "Increase to 1.5 mg weekly if needed. If additional glycemic control needed after ≥4 weeks, can increase to 3.0 mg then max 4.5 mg weekly.",
                "4.5 mg once weekly",
                4.5,
                "No dose adjustment required down to eGFR 15 mL/min.",
                "MTC/MEN2 history, severe gastroparesis.",
                "Proven ASCVD cardiovascular benefit, stroke secondary prevention, weight loss."
        ));

        // 7. Sitagliptin
        prescribingDatabase.put("SITAGLIPTIN", new DrugPrescribingInfo(
                "Sitagliptin (Januvia)",
                "DPP4I",
                "100 mg once daily",
                "Dose is fixed at 100 mg QD (adjusted only for renal impairment)",
                "100 mg once daily",
                100.0,
                "eGFR ≥ 45: 100 mg QD. eGFR 30-44: 50 mg QD. eGFR < 30: 25 mg QD.",
                "STRICT GUARDRAIL: Do NOT combine with GLP-1 RA or GIP/GLP-1 RA. History of pancreatitis.",
                "Weight neutral, low hypoglycemia risk, well-tolerated oral agent."
        ));

        // 8. Pioglitazone
        prescribingDatabase.put("PIOGLITAZONE", new DrugPrescribingInfo(
                "Pioglitazone (Actos)",
                "TZD",
                "15 mg once daily",
                "Titrate by 15 mg increments every 4-8 weeks up to max 45 mg once daily",
                "45 mg once daily",
                45.0,
                "No renal dose adjustment required.",
                "CONTRAINDICATED in symptomatic Heart Failure (NYHA Class III/IV); active bladder cancer, severe osteoporosis.",
                "Improves insulin sensitivity, secondary stroke prevention benefit, steatohepatitis benefit. Causes weight gain and fluid retention."
        ));

        // 9. Glimepiride
        prescribingDatabase.put("GLIMEPIRIDE", new DrugPrescribingInfo(
                "Glimepiride (Amaryl)",
                "SULFONYLUREA",
                "1 to 2 mg once daily with breakfast",
                "Titrate by 1-2 mg every 1-2 weeks based on blood glucose; max 8 mg daily",
                "8 mg once daily",
                8.0,
                "Increased risk of prolonged severe hypoglycemia in renal impairment; use conservative dosing.",
                "Severe hypoglycemia risk, sulfa allergy.",
                "Rapid glycemic lowering, generic low-cost. Causes hypoglycemia and weight gain."
        ));

        // 10. Basal Insulin
        prescribingDatabase.put("INSULIN_BASAL", new DrugPrescribingInfo(
                "Basal Insulin (Glargine U-100/U-300 / Degludec)",
                "INSULIN",
                "10 units once daily OR 0.1 to 0.2 units/kg/day once daily",
                "Titrate by 2 units every 3 days until fasting blood glucose is 80-130 mg/dL without hypoglycemia. If fasting BG < 70 mg/dL, decrease dose by 10-20% or 2-4 units.",
                "Individualized to glycemic target (monitor for overbasalization: dose > 0.5 units/kg/day)",
                100.0,
                "Insulin clearance decreases with declining eGFR; reduce dose and monitor glucose closely in CKD.",
                "Severe hypoglycemia episodes without glucagon/assistance, hypoglycemia unawareness.",
                "Universal glycemic lowering efficacy for severe hyperglycemia (A1C > 10% or BG > 300 mg/dL) or catabolic symptoms."
        ));
    }

    public List<DrugPrescribingInfo> getAllPrescribingGuides() {
        return new ArrayList<>(prescribingDatabase.values());
    }

    public DrugPrescribingInfo getPrescribingInfo(String drugKey) {
        if (drugKey == null) return null;
        String upper = drugKey.toUpperCase();
        for (Map.Entry<String, DrugPrescribingInfo> entry : prescribingDatabase.entrySet()) {
            if (upper.contains(entry.getKey())) {
                return entry.getValue();
            }
        }
        return null;
    }
}
