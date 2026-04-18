export const fmt = (n) =>
  Math.round(n).toLocaleString("de-DE");

export const fmtE = (n) =>
  Math.round(n).toLocaleString("de-DE") + " €";

export const fmtPct = (n, dec = 1) =>
  n.toFixed(dec) + " %";

/** Zulagenberechnung nach AVRG */
export function calcGrundzulage(jahresBeitrag) {
  const stufe1 = Math.min(jahresBeitrag, 360) * 0.5;   // 50 Ct/€ bis 360 €
  const stufe2 = Math.max(0, Math.min(jahresBeitrag - 360, 1440)) * 0.25; // 25 Ct/€ bis 1.800 €
  return stufe1 + stufe2;
}

/** Grenzsteuer-Schätzung */
export function grenzsteuer(einkommen) {
  if (einkommen < 18000) return 0.14;
  if (einkommen < 35000) return 0.25;
  if (einkommen < 66000) return 0.35;
  return 0.42;
}

/** Future Value: Einmalbetrag + monatliche Einzahlung */
export function fv(start, monatlich, renditeJahr, jahre) {
  const r = renditeJahr / 12;
  let k = start;
  for (let i = 0; i < jahre * 12; i++) {
    k = (k + monatlich) * (1 + r);
  }
  return Math.round(k);
}

/** Rendite nach Kosten */
export function nettoRendite(bruttoRendite, ter) {
  return bruttoRendite - ter;
}
