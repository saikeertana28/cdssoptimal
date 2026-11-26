package com.cdss.t2d.rules.facts;

public enum ComorbidityType {
    HEART_FAILURE("Heart Failure", "HF", 1),
    CKD("Chronic Kidney Disease", "CKD", 2),
    ASCVD("Established ASCVD / High CV Risk", "ASCVD", 3),
    STROKE_TIA("Prior Stroke / TIA", "STROKE_TIA", 4),
    MASLD_MASH("Metabolic Dysfunction-Associated Steatohepatitis", "MASLD_MASH", 5),
    SEVERE_OBESITY("Severe Obesity (BMI >= 35)", "OBESITY", 6);

    private final String displayName;
    private final String code;
    private final int aaceFigure6Order;

    ComorbidityType(String displayName, String code, int aaceFigure6Order) {
        this.displayName = displayName;
        this.code = code;
        this.aaceFigure6Order = aaceFigure6Order;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getCode() {
        return code;
    }

    public int getAaceFigure6Order() {
        return aaceFigure6Order;
    }
}
