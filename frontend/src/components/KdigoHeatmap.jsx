import React from 'react';

/**
 * KDIGO CKD Classification & Risk Heatmap Grid
 * eGFR (G1-G5) vs. Persistent Albuminuria UACR (A1-A3)
 */
export default function KdigoHeatmap({ egfr, uacr, showPatientLocation = true }) {
  // Determine eGFR Stage
  const getEgfrStage = (val) => {
    if (val == null || val === '') return null;
    const num = Number(val);
    if (num >= 90) return 'G1';
    if (num >= 60) return 'G2';
    if (num >= 45) return 'G3a';
    if (num >= 30) return 'G3b';
    if (num >= 15) return 'G4';
    return 'G5';
  };

  // Determine UACR Stage
  const getUacrStage = (val) => {
    if (val == null || val === '') return null;
    const num = Number(val);
    if (num < 30) return 'A1';
    if (num <= 300) return 'A2';
    return 'A3';
  };

  const currentG = getEgfrStage(egfr);
  const currentA = getUacrStage(uacr);

  const egfrRows = [
    { code: 'G1', label: '≥ 90 mL/min', desc: 'Normal / High', range: 'Normal or high renal clearance' },
    { code: 'G2', label: '60–89 mL/min', desc: 'Mildly Decreased', range: 'Mildly reduced relative to young adult' },
    { code: 'G3a', label: '45–59 mL/min', desc: 'Mild–Mod Decreased', range: 'Mildly to moderately decreased' },
    { code: 'G3b', label: '30–44 mL/min', desc: 'Mod–Sev Decreased', range: 'Moderately to severely decreased' },
    { code: 'G4', label: '15–29 mL/min', desc: 'Severely Decreased', range: 'Severely decreased (prepare for KRT)' },
    { code: 'G5', label: '< 15 mL/min', desc: 'Kidney Failure', range: 'ESRD / Dialysis dependence' }
  ];

  const uacrCols = [
    { code: 'A1', label: 'A1: Normal to Mild', range: '< 30 mg/g' },
    { code: 'A2', label: 'A2: Moderately Increased', range: '30–300 mg/g (Microalbuminuria)' },
    { code: 'A3', label: 'A3: Severely Increased', range: '> 300 mg/g (Macroalbuminuria)' }
  ];

  // Risk definition map: { low: '#dcfce7'/'#15803d', mod: '#fef9c3'/'#854d0e', high: '#ffedd5'/'#c2410c', vhigh: '#fee2e2'/'#b91c1c' }
  const getRiskInfo = (g, a) => {
    if (g === 'G1' || g === 'G2') {
      if (a === 'A1') return { level: 'Low Risk', bg: '#dcfce7', text: '#166534', border: '#86efac' };
      if (a === 'A2') return { level: 'Moderate Risk', bg: '#fef9c3', text: '#854d0e', border: '#fde047' };
      return { level: 'High Risk', bg: '#ffedd5', text: '#c2410c', border: '#fdba74' };
    }
    if (g === 'G3a') {
      if (a === 'A1') return { level: 'Moderate Risk', bg: '#fef9c3', text: '#854d0e', border: '#fde047' };
      if (a === 'A2') return { level: 'High Risk', bg: '#ffedd5', text: '#c2410c', border: '#fdba74' };
      return { level: 'Very High Risk', bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
    }
    if (g === 'G3b') {
      if (a === 'A1') return { level: 'High Risk', bg: '#ffedd5', text: '#c2410c', border: '#fdba74' };
      return { level: 'Very High Risk', bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
      // a3 is also vhigh
    }
    // G4 and G5 are all very high risk
    return { level: 'Very High Risk', bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
  };

  const patientRisk = (currentG && currentA) ? getRiskInfo(currentG, currentA) : null;

  return (
    <div style={{ background: '#ffffff', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid var(--border-color)', marginTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
            KDIGO CKD Staging & Cardiorenal Risk Heatmap
          </h4>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Prognosis of Chronic Kidney Disease by eGFR Category and Persistent Albuminuria
          </p>
        </div>
        {showPatientLocation && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {patientRisk ? (
              <span
                style={{
                  background: patientRisk.bg,
                  color: patientRisk.text,
                  border: `1px solid ${patientRisk.border}`,
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.82rem',
                  fontWeight: 700
                }}
              >
                ● Current: Stage {currentG}{currentA} ({patientRisk.level})
              </span>
            ) : (
              <span className="badge badge-teal" style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#64748b', borderColor: '#cbd5e1' }}>
                {(!egfr && !uacr)
                  ? 'Enter eGFR & UACR to plot KDIGO risk'
                  : (!egfr ? 'eGFR needed for staging' : 'UACR needed for 2D staging')}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 2D Heatmap Grid */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '4px', fontSize: '0.8rem', textAlign: 'center' }}>
          <thead>
            <tr>
              <th
                rowSpan={2}
                style={{
                  background: '#f1f5f9',
                  padding: '8px',
                  borderRadius: '6px',
                  color: '#334155',
                  width: '180px',
                  textAlign: 'left'
                }}
              >
                eGFR Categories
              </th>
              <th
                colSpan={3}
                style={{
                  background: '#0f766e',
                  color: '#ffffff',
                  padding: '6px',
                  borderRadius: '6px',
                  fontWeight: 600
                }}
              >
                Persistent Albuminuria Categories (UACR)
              </th>
            </tr>
            <tr>
              {uacrCols.map((col) => (
                <th
                  key={col.code}
                  style={{
                    background: currentA === col.code ? '#0284c7' : '#e2e8f0',
                    color: currentA === col.code ? '#ffffff' : '#1e293b',
                    padding: '8px',
                    borderRadius: '6px',
                    fontWeight: 600,
                    border: currentA === col.code ? '2px solid #0284c7' : 'none'
                  }}
                >
                  <div>{col.label}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.9 }}>{col.range}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {egfrRows.map((row) => (
              <tr key={row.code}>
                <td
                  style={{
                    background: currentG === row.code ? '#0284c7' : '#f8fafc',
                    color: currentG === row.code ? '#ffffff' : '#1e293b',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    textAlign: 'left',
                    fontWeight: 600,
                    border: currentG === row.code ? '2px solid #0284c7' : '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{row.code}: {row.desc}</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>{row.label}</div>
                </td>
                {uacrCols.map((col) => {
                  const isCurrent = currentG === row.code && currentA === col.code;
                  const isRowActive = currentG === row.code && !currentA;
                  const isColActive = currentA === col.code && !currentG;
                  const risk = getRiskInfo(row.code, col.code);

                  return (
                    <td
                      key={col.code}
                      style={{
                        background: risk.bg,
                        color: risk.text,
                        padding: '10px 8px',
                        borderRadius: '6px',
                        fontWeight: isCurrent ? 800 : 600,
                        border: isCurrent
                          ? '3px solid #0f172a'
                          : isRowActive || isColActive
                          ? '2px dashed #64748b'
                          : `1px solid ${risk.border}`,
                        position: 'relative',
                        boxShadow: isCurrent ? '0 0 10px rgba(0,0,0,0.25)' : 'none'
                      }}
                    >
                      {isCurrent && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-6px',
                            background: '#0f172a',
                            color: '#ffffff',
                            borderRadius: '999px',
                            padding: '2px 6px',
                            fontSize: '0.65rem',
                            fontWeight: 700
                          }}
                        >
                          YOU ARE HERE
                        </div>
                      )}
                      <div>{risk.level}</div>
                      <div style={{ fontSize: '0.68rem', opacity: 0.85 }}>
                        {row.code} / {col.code}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend & Guideline Recommendation Footnote */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 12, height: 12, background: '#dcfce7', border: '1px solid #86efac', borderRadius: 3, display: 'inline-block' }}></span>
            <span>Low Risk (Annual screen)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 12, height: 12, background: '#fef9c3', border: '1px solid #fde047', borderRadius: 3, display: 'inline-block' }}></span>
            <span>Moderate Risk (1–2x/yr)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 12, height: 12, background: '#ffedd5', border: '1px solid #fdba74', borderRadius: 3, display: 'inline-block' }}></span>
            <span>High Risk (2–3x/yr)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 12, height: 12, background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 3, display: 'inline-block' }}></span>
            <span>Very High Risk (3–4x/yr + Nephrology)</span>
          </div>
        </div>
        <div style={{ color: 'var(--text-muted)' }}>
          Source: KDIGO 2024 / AACE 2026 Consensus Statement Fig. 6 & Fig. 9
        </div>
      </div>
    </div>
  );
}
