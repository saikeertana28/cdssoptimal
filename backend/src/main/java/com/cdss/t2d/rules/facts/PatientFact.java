package com.cdss.t2d.rules.facts;

public class PatientFact {
    private Long patientId;
    private String mrn;
    private String fullName;
    private Integer age;
    private String sex;
    private Double diabetesDurationYears;
    private String pregnancyStatus;
    private Boolean costAccessBarrier = false;
    private Boolean limitedLifeExpectancy = false;
    private String patientPreferenceNotes;

    public PatientFact() {}

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getMrn() { return mrn; }
    public void setMrn(String mrn) { this.mrn = mrn; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getSex() { return sex; }
    public void setSex(String sex) { this.sex = sex; }

    public Double getDiabetesDurationYears() { return diabetesDurationYears; }
    public void setDiabetesDurationYears(Double diabetesDurationYears) { this.diabetesDurationYears = diabetesDurationYears; }

    public String getPregnancyStatus() { return pregnancyStatus; }
    public void setPregnancyStatus(String pregnancyStatus) { this.pregnancyStatus = pregnancyStatus; }

    public Boolean getCostAccessBarrier() { return costAccessBarrier; }
    public void setCostAccessBarrier(Boolean costAccessBarrier) { this.costAccessBarrier = costAccessBarrier; }

    public Boolean getLimitedLifeExpectancy() { return limitedLifeExpectancy; }
    public void setLimitedLifeExpectancy(Boolean limitedLifeExpectancy) { this.limitedLifeExpectancy = limitedLifeExpectancy; }

    public String getPatientPreferenceNotes() { return patientPreferenceNotes; }
    public void setPatientPreferenceNotes(String patientPreferenceNotes) { this.patientPreferenceNotes = patientPreferenceNotes; }

    public boolean isPregnant() {
        return "PREGNANT".equalsIgnoreCase(pregnancyStatus);
    }

    public boolean isElderly() {
        return age != null && age >= 75;
    }

    public boolean isLongstandingDiabetes() {
        return diabetesDurationYears != null && diabetesDurationYears >= 10.0;
    }

    public boolean isNewlyDiagnosed() {
        return diabetesDurationYears != null && diabetesDurationYears <= 0.5;
    }
}
