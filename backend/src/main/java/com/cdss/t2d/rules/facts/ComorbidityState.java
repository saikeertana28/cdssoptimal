package com.cdss.t2d.rules.facts;

/**
 * Representation of comorbidity presence status.
 * Per AACE 2026 CDS requirements:
 * - PRESENT: Confirmed active clinical condition
 * - ABSENT: Confirmed not present
 * - UNKNOWN: Unknown / unconfirmed status (cannot be assumed absent)
 * - NOT_ASSESSED: Clinician has not yet assessed or entered lab data
 * - HISTORICAL: Past history of condition, potentially inactive or resolved
 */
public enum ComorbidityState {
    PRESENT,
    ABSENT,
    UNKNOWN,
    NOT_ASSESSED,
    HISTORICAL;

    public boolean isConfirmedPresent() {
        return this == PRESENT;
    }

    public boolean isConfirmedAbsent() {
        return this == ABSENT;
    }

    public boolean isUnknownOrNotAssessed() {
        return this == UNKNOWN || this == NOT_ASSESSED;
    }

    public static ComorbidityState fromBoolean(Boolean value) {
        if (value == null) {
            return NOT_ASSESSED;
        }
        return value ? PRESENT : ABSENT;
    }

    public static ComorbidityState parse(String str, Boolean fallbackBool) {
        if (str != null && !str.trim().isEmpty()) {
            try {
                return ComorbidityState.valueOf(str.trim().toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }
        return fromBoolean(fallbackBool);
    }
}
