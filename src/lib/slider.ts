/** Monatliche Sparstufen wie im Trade-Republic-Rechner: 10–150 in 10-€-Sprüngen, danach 30 €. */
export const SPAR_MIN = 10;
export const SPAR_MAX = 570;
export const SPAR_MITTE = 150;

export const SPAR_STUFEN: number[] = (() => {
  const stufen: number[] = [];
  for (let wert = SPAR_MIN; wert <= SPAR_MITTE; wert += 10) stufen.push(wert);
  for (let wert = SPAR_MITTE + 30; wert <= SPAR_MAX; wert += 30) stufen.push(wert);
  return stufen;
})();

export const SPAR_MARKEN = [10, 30, 50, 70, 90, 110, 130, 150, 210, 270, 330, 390, 450, 510, 570];

export function monatZuJahr(monat: number): number {
  return Math.round(monat * 12);
}

export function jahrZuMonat(jahr: number): number {
  return snapMonat(jahr / 12);
}

export function snapMonat(wert: number): number {
  let beste = SPAR_STUFEN[0];
  let abstand = Math.abs(wert - beste);
  for (const stufe of SPAR_STUFEN) {
    const neu = Math.abs(wert - stufe);
    if (neu < abstand) {
      beste = stufe;
      abstand = neu;
    }
  }
  return beste;
}

/** Erste Hälfte des Reglers: 10–150 €. Zweite Hälfte: 150–570 €. 150 € sitzt in der Mitte. */
export function monatZuAnteil(monat: number): number {
  const wert = snapMonat(monat);
  if (wert <= SPAR_MITTE) {
    return ((wert - SPAR_MIN) / (SPAR_MITTE - SPAR_MIN)) * 0.5;
  }
  return 0.5 + ((wert - SPAR_MITTE) / (SPAR_MAX - SPAR_MITTE)) * 0.5;
}

export function anteilZuMonat(anteil: number): number {
  const t = Math.min(1, Math.max(0, anteil));
  if (t <= 0.5) {
    return snapMonat(SPAR_MIN + (t / 0.5) * (SPAR_MITTE - SPAR_MIN));
  }
  return snapMonat(SPAR_MITTE + ((t - 0.5) / 0.5) * (SPAR_MAX - SPAR_MITTE));
}

export function naechsteStufe(monat: number, richtung: -1 | 1): number {
  const aktuell = snapMonat(monat);
  const index = SPAR_STUFEN.indexOf(aktuell);
  const next = Math.min(SPAR_STUFEN.length - 1, Math.max(0, index + richtung));
  return SPAR_STUFEN[next];
}
