export type JahresPunkt = {
  alter: number;
  jahr: number;
  eigen: number;
  wiederanlage: number;
  zulagen: number;
  rendite: number;
  kosten: number;
  kapital: number;
  eingezahltKumuliert: number;
  wiederanlageKumuliert: number;
  zulagenKumuliert: number;
};

export function projiziereKapital(params: {
  startAlter: number;
  zielAlter: number;
  startJahr: number;
  eigenbeitrag: number;
  wiederanlage?: number;
  jaehrlicheZulage: number;
  bonusEinmalig: number;
  rendite: number;
  kosten: number;
}): { punkte: JahresPunkt[]; kapital: number } {
  const jahre = Math.max(0, params.zielAlter - params.startAlter);
  const nettoRendite = params.rendite - params.kosten;
  const punkte: JahresPunkt[] = [];

  let kapital = 0;
  let eingezahlt = 0;
  let wiederanlageKum = 0;
  let zulagenKum = 0;

  punkte.push({
    alter: params.startAlter,
    jahr: params.startJahr,
    eigen: 0,
    wiederanlage: 0,
    zulagen: 0,
    rendite: 0,
    kosten: 0,
    kapital: 0,
    eingezahltKumuliert: 0,
    wiederanlageKumuliert: 0,
    zulagenKumuliert: 0,
  });

  for (let i = 0; i < jahre; i += 1) {
    const eigen = params.eigenbeitrag;
    const wiederanlage = Math.max(0, params.wiederanlage ?? 0);
    const zulagen = params.jaehrlicheZulage + (i === 0 ? params.bonusEinmalig : 0);
    const start = kapital + eigen + wiederanlage + zulagen;
    const nachRendite = start * (1 + nettoRendite);
    const renditeBetrag = start * params.rendite;
    const kostenBetrag = start * params.kosten;

    kapital = Math.max(0, nachRendite);
    eingezahlt += eigen;
    wiederanlageKum += wiederanlage;
    zulagenKum += zulagen;

    punkte.push({
      alter: params.startAlter + i + 1,
      jahr: params.startJahr + i + 1,
      eigen,
      wiederanlage,
      zulagen,
      rendite: renditeBetrag,
      kosten: kostenBetrag,
      kapital,
      eingezahltKumuliert: eingezahlt,
      wiederanlageKumuliert: wiederanlageKum,
      zulagenKumuliert: zulagenKum,
    });
  }

  return { punkte, kapital };
}

export function projiziereUngefoerdert(params: {
  jahre: number;
  eigenbeitrag: number;
  rendite: number;
  kosten: number;
  abgeltung: number;
}): { brutto: number; steuer: number; netto: number } {
  const nettoRendite = params.rendite - params.kosten;
  let kapital = 0;
  let eingezahlt = 0;
  for (let i = 0; i < params.jahre; i += 1) {
    kapital = (kapital + params.eigenbeitrag) * (1 + nettoRendite);
    eingezahlt += params.eigenbeitrag;
  }
  const gewinn = Math.max(0, kapital - eingezahlt);
  const steuer = gewinn * params.abgeltung;
  return { brutto: kapital, steuer, netto: kapital - steuer };
}

/** Monatliche Rate, wenn das Kapital über n Monate bei Restzins r aufgezehrt wird. */
export function monatlicheRate(
  kapital: number,
  monate: number,
  jahreszins: number,
): number {
  if (kapital <= 0 || monate <= 0) return 0;
  if (jahreszins === 0) return kapital / monate;
  const r = (1 + jahreszins) ** (1 / 12) - 1;
  return (kapital * r) / (1 - (1 + r) ** -monate);
}

export function auszahlplanErsteRate(
  kapital: number,
  restMonate: number,
  anteil: number,
): number {
  if (restMonate <= 0) return 0;
  return (kapital * anteil) / restMonate;
}

export function leibrenteMonatlich(
  kapital: number,
  restlebenserwartungJahre: number,
  rechnungszins: number,
): number {
  return monatlicheRate(kapital, restlebenserwartungJahre * 12, rechnungszins);
}

export type AuszahlJahr = {
  alter: number;
  kapitalStart: number;
  zinsen: number;
  rateMonat: number;
  auszahlungJahr: number;
  restAuszahlung: number;
  kapitalEnde: number;
};

/**
 * Gesetzlicher Auszahlplan: Restkapital bleibt angelegt, monatlich wird nur die
 * Rate entnommen. Die Rate wird zu Beginn und danach alle drei Jahre neu
 * gesetzt: mindestens 80 % des Kapitals geteilt durch die Restmonate.
 */
export function simuliereAuszahlplan(params: {
  kapital: number;
  startAlter: number;
  endeAlter: number;
  rendite: number;
  quote?: number;
  neuBerechnungJahre?: number;
}): {
  jahre: AuszahlJahr[];
  startRate: number;
  restAuszahlung: number;
  bruttoGesamt: number;
  zinsenGesamt: number;
} {
  const quote = params.quote ?? 0.8;
  const neuJahre = params.neuBerechnungJahre ?? 3;
  const jahreLaufzeit = Math.max(0, params.endeAlter - params.startAlter);
  const monate = jahreLaufzeit * 12;
  const jahreszins = Math.max(-0.99, params.rendite);
  const rMonat = (1 + jahreszins) ** (1 / 12) - 1;

  let rest = Math.max(0, params.kapital);
  let rate = 0;
  const jahre: AuszahlJahr[] = [];

  for (let y = 0; y < jahreLaufzeit; y += 1) {
    const kapitalStart = rest;
    let zinsen = 0;
    let auszahlungJahr = 0;

    for (let m = 0; m < 12; m += 1) {
      const abs = y * 12 + m;
      if (abs % (neuJahre * 12) === 0) {
        rate = auszahlplanErsteRate(rest, monate - abs, quote);
      }
      const vorZins = rest;
      rest = Math.max(0, rest * (1 + rMonat));
      zinsen += rest - vorZins;
      const zahlung = Math.min(rate, rest);
      rest -= zahlung;
      auszahlungJahr += zahlung;
    }

    const istLetztesJahr = y === jahreLaufzeit - 1;
    const restAuszahlung = istLetztesJahr ? Math.max(0, rest) : 0;
    if (istLetztesJahr) rest = 0;

    jahre.push({
      alter: params.startAlter + y,
      kapitalStart,
      zinsen,
      rateMonat: rate,
      auszahlungJahr,
      restAuszahlung,
      kapitalEnde: istLetztesJahr ? 0 : rest,
    });
  }

  const restAuszahlung = jahre.at(-1)?.restAuszahlung ?? 0;
  const bruttoGesamt =
    jahre.reduce((summe, jahr) => summe + jahr.auszahlungJahr, 0) +
    restAuszahlung;
  const zinsenGesamt = jahre.reduce((summe, jahr) => summe + jahr.zinsen, 0);

  return {
    jahre,
    startRate: jahre[0]?.rateMonat ?? 0,
    restAuszahlung,
    bruttoGesamt,
    zinsenGesamt,
  };
}
