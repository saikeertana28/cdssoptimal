package com.cdss.t2d.rules.facts;

public class ComorbidityFact {
    private ComorbidityType type;
    private ComorbidityState state;
    private String details;
    private String severityOrSubtype; // e.g., NYHA Class for HF, KDIGO stage for CKD

    public ComorbidityFact() {}

    public ComorbidityFact(ComorbidityType type, ComorbidityState state) {
        this.type = type;
        this.state = state != null ? state : ComorbidityState.NOT_ASSESSED;
    }

    public ComorbidityFact(ComorbidityType type, ComorbidityState state, String severityOrSubtype, String details) {
        this.type = type;
        this.state = state != null ? state : ComorbidityState.NOT_ASSESSED;
        this.severityOrSubtype = severityOrSubtype;
        this.details = details;
    }

    public ComorbidityType getType() { return type; }
    public void setType(ComorbidityType type) { this.type = type; }

    public ComorbidityState getState() { return state; }
    public void setState(ComorbidityState state) { this.state = state; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public String getSeverityOrSubtype() { return severityOrSubtype; }
    public void setSeverityOrSubtype(String severityOrSubtype) { this.severityOrSubtype = severityOrSubtype; }

    public boolean isPresent() {
        return state != null && state.isConfirmedPresent();
    }

    public boolean isAbsent() {
        return state != null && state.isConfirmedAbsent();
    }

    public boolean isUnknownOrNotAssessed() {
        return state == null || state.isUnknownOrNotAssessed();
    }

    public boolean isHistorical() {
        return state == ComorbidityState.HISTORICAL;
    }
}
