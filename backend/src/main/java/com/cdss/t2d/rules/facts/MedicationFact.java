package com.cdss.t2d.rules.facts;

public class MedicationFact {
    private String medicationName;
    private String drugClass; // METFORMIN, SGLT2I, GLP1_RA, GIP_GLP1_RA, DPP4I, TZD, SULFONYLUREA, INSULIN, FINERENONE, STATIN, ACEI, ARB, CCB, DIURETIC, MRA, FIBRATE, IPE
    private String dosage;
    private String frequency;
    private boolean active = true;

    public MedicationFact() {}

    public MedicationFact(String medicationName, String drugClass, String dosage, String frequency, boolean active) {
        this.medicationName = medicationName;
        this.drugClass = drugClass != null ? drugClass.trim().toUpperCase() : "";
        this.dosage = dosage;
        this.frequency = frequency;
        this.active = active;
    }

    public String getMedicationName() { return medicationName; }
    public void setMedicationName(String medicationName) { this.medicationName = medicationName; }

    public String getDrugClass() { return drugClass; }
    public void setDrugClass(String drugClass) { this.drugClass = drugClass != null ? drugClass.trim().toUpperCase() : ""; }

    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }

    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public boolean isClass(String queryClass) {
        if (drugClass == null || queryClass == null) return false;
        return drugClass.equalsIgnoreCase(queryClass.trim());
    }

    public boolean isIncretin() {
        return isClass("DPP4I") || isClass("GLP1_RA") || isClass("GIP_GLP1_RA");
    }

    public boolean isGlp1Family() {
        return isClass("GLP1_RA") || isClass("GIP_GLP1_RA");
    }
}
