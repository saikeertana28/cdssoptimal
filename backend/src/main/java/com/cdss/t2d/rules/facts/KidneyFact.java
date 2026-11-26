package com.cdss.t2d.rules.facts;

public class KidneyFact {
    private Double egfr;
    private Double uacrMgG;
    private String kdigoGStage; // G1, G2, G3a, G3b, G4, G5
    private String kdigoAStage; // A1, A2, A3
    private boolean severeRenalImpairment; // eGFR < 30
    private boolean moderateRenalImpairment; // eGFR 30-44
    private boolean persistentAlbuminuria; // UACR >= 30
    private boolean sglt2iInitiationEligible; // eGFR >= 20
    private boolean finerenoneEligible; // UACR >= 30 && eGFR >= 25

    public KidneyFact() {}

    public KidneyFact(Double egfr, Double uacrMgG) {
        this.egfr = egfr;
        this.uacrMgG = uacrMgG;
        calculateStaging();
    }

    public void calculateStaging() {
        if (egfr != null) {
            if (egfr >= 90) kdigoGStage = "G1";
            else if (egfr >= 60) kdigoGStage = "G2";
            else if (egfr >= 45) kdigoGStage = "G3a";
            else if (egfr >= 30) kdigoGStage = "G3b";
            else if (egfr >= 15) kdigoGStage = "G4";
            else kdigoGStage = "G5";

            severeRenalImpairment = egfr < 30.0;
            moderateRenalImpairment = egfr >= 30.0 && egfr < 45.0;
            sglt2iInitiationEligible = egfr >= 20.0;
        } else {
            kdigoGStage = "G_UNKNOWN";
        }

        if (uacrMgG != null) {
            if (uacrMgG < 30) kdigoAStage = "A1";
            else if (uacrMgG <= 300) kdigoAStage = "A2";
            else kdigoAStage = "A3";

            persistentAlbuminuria = uacrMgG >= 30.0;
        } else {
            kdigoAStage = "A_UNKNOWN";
        }

        finerenoneEligible = persistentAlbuminuria && egfr != null && egfr >= 25.0;
    }

    public Double getEgfr() { return egfr; }
    public void setEgfr(Double egfr) { this.egfr = egfr; calculateStaging(); }

    public Double getUacrMgG() { return uacrMgG; }
    public void setUacrMgG(Double uacrMgG) { this.uacrMgG = uacrMgG; calculateStaging(); }

    public String getKdigoGStage() { return kdigoGStage; }
    public void setKdigoGStage(String kdigoGStage) { this.kdigoGStage = kdigoGStage; }

    public String getKdigoAStage() { return kdigoAStage; }
    public void setKdigoAStage(String kdigoAStage) { this.kdigoAStage = kdigoAStage; }

    public boolean isSevereRenalImpairment() { return severeRenalImpairment; }
    public boolean isModerateRenalImpairment() { return moderateRenalImpairment; }
    public boolean isPersistentAlbuminuria() { return persistentAlbuminuria; }
    public boolean isSglt2iInitiationEligible() { return sglt2iInitiationEligible; }
    public boolean isFinerenoneEligible() { return finerenoneEligible; }

    public boolean isEgfrMissing() {
        return egfr == null;
    }

    public boolean isUacrMissing() {
        return uacrMgG == null;
    }
}
