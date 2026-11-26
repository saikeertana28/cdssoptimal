package com.cdss.t2d.rules.facts;

public class CardiovascularFact {
    private Integer systolicBp;
    private Integer diastolicBp;
    private String bpClassification;
    private String targetBp;
    private Double ldlMgDl;
    private Double hdlMgDl;
    private Double triglyceridesMgDl;
    private String lipidRiskCategory; // EXTREME, VERY_HIGH, HIGH, MODERATE
    private String ldlGoal;

    public CardiovascularFact() {}

    public CardiovascularFact(Integer systolicBp, Integer diastolicBp, Double ldlMgDl, Double hdlMgDl, Double triglyceridesMgDl) {
        this.systolicBp = systolicBp;
        this.diastolicBp = diastolicBp;
        this.ldlMgDl = ldlMgDl;
        this.hdlMgDl = hdlMgDl;
        this.triglyceridesMgDl = triglyceridesMgDl;
    }

    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }

    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }

    public String getBpClassification() { return bpClassification; }
    public void setBpClassification(String bpClassification) { this.bpClassification = bpClassification; }

    public String getTargetBp() { return targetBp; }
    public void setTargetBp(String targetBp) { this.targetBp = targetBp; }

    public Double getLdlMgDl() { return ldlMgDl; }
    public void setLdlMgDl(Double ldlMgDl) { this.ldlMgDl = ldlMgDl; }

    public Double getHdlMgDl() { return hdlMgDl; }
    public void setHdlMgDl(Double hdlMgDl) { this.hdlMgDl = hdlMgDl; }

    public Double getTriglyceridesMgDl() { return triglyceridesMgDl; }
    public void setTriglyceridesMgDl(Double triglyceridesMgDl) { this.triglyceridesMgDl = triglyceridesMgDl; }

    public String getLipidRiskCategory() { return lipidRiskCategory; }
    public void setLipidRiskCategory(String lipidRiskCategory) { this.lipidRiskCategory = lipidRiskCategory; }

    public String getLdlGoal() { return ldlGoal; }
    public void setLdlGoal(String ldlGoal) { this.ldlGoal = ldlGoal; }

    public boolean isStage2Hypertension() {
        return (systolicBp != null && systolicBp >= 150) || (diastolicBp != null && diastolicBp >= 100);
    }

    public boolean isSevereHypertriglyceridemia() {
        return triglyceridesMgDl != null && triglyceridesMgDl >= 500.0;
    }

    public boolean isElevatedTriglycerides() {
        return triglyceridesMgDl != null && triglyceridesMgDl >= 150.0 && triglyceridesMgDl < 500.0;
    }
}
