import { EST_2026, SOLI_2026, SV_2027 } from "./constants";

export type Steuerklasse = "I" | "II" | "III" | "IV" | "V" | "VI";
export type Veranlagung = "einzel" | "zusammen";
export type Beschaeftigung =
  | "angestellt"
  | "beamte"
  | "selbststaendig"
  | "minijob"
  | "sonstige";

export function einkommensteuerGrundtarif(zveRaw: number): number {
  const x = Math.floor(Math.max(0, zveRaw));
  if (x <= EST_2026.grundfreibetrag) return 0;

  if (x <= EST_2026.zone1Ende) {
    const y = (x - EST_2026.grundfreibetrag) / 10000;
    return Math.floor((914.51 * y + 1400) * y);
  }

  if (x <= EST_2026.zone2Ende) {
    const z = (x - EST_2026.zone1Ende) / 10000;
    return Math.floor((173.1 * z + 2397) * z + 1034.87);
  }

  if (x <= EST_2026.zone3Ende) {
    return Math.floor(0.42 * x - 11135.63);
  }

  return Math.floor(0.45 * x - 19470.38);
}

export function einkommensteuer(
  zve: number,
  veranlagung: Veranlagung,
): number {
  if (veranlagung === "zusammen") {
    return 2 * einkommensteuerGrundtarif(zve / 2);
  }
  return einkommensteuerGrundtarif(zve);
}

export function solidaritaetszuschlag(
  est: number,
  veranlagung: Veranlagung,
): number {
  const freigrenze =
    veranlagung === "zusammen"
      ? SOLI_2026.freigrenzeSplitting
      : SOLI_2026.freigrenzeEinzel;
  if (est <= freigrenze) return 0;
  const voll = est * SOLI_2026.satz;
  const milderung = (est - freigrenze) * SOLI_2026.milderung;
  return Math.min(voll, milderung);
}

export function pflegeAnteilAn(kinder: number, alter: number): number {
  if (kinder <= 0 && alter >= 23) return 0.027;
  if (kinder <= 1) return 0.018;
  if (kinder === 2) return 0.0155;
  if (kinder === 3) return 0.013;
  if (kinder === 4) return 0.0105;
  return 0.008;
}

/** Abziehbare Vorsorge: Rentenversicherung AN+AG sowie Basis-KV und Pflege. */
export function vorsorgeAbzugArbeitnehmer(
  bruttoJahr: number,
  kinder: number,
  alter: number,
): number {
  const rvBasis = Math.min(bruttoJahr, SV_2027.bbgRvAvJahr);
  const kvPvBasis = Math.min(bruttoJahr, SV_2027.bbgKvPvJahr);
  const rv = rvBasis * SV_2027.rvSatzAn * 2;
  const kv = kvPvBasis * SV_2027.kvSatzAn;
  const pv = kvPvBasis * pflegeAnteilAn(kinder, alter);
  return rv + kv + pv;
}

export function schaetzeZve(params: {
  bruttoJahr: number;
  beschaeftigung: Beschaeftigung;
  steuerklasse: Steuerklasse;
  kinder: number;
  alter: number;
  weitereWerbungskosten: number;
}): { zve: number; schritte: { label: string; betrag: number }[] } {
  const schritte: { label: string; betrag: number }[] = [
    { label: "Jahresbrutto / Gewinn vor Steuer", betrag: params.bruttoJahr },
  ];

  let zve = params.bruttoJahr;

  const vorsorgeAbzug =
    params.beschaeftigung === "angestellt" ||
    params.beschaeftigung === "minijob"
      ? vorsorgeAbzugArbeitnehmer(
          params.bruttoJahr,
          params.kinder,
          params.alter,
        )
      : 0;

  if (vorsorgeAbzug > 0) {
    zve -= vorsorgeAbzug;
    schritte.push({
      label:
        "minus Vorsorgeaufwendungen (Rentenversicherung AN+AG, Kranken- und Pflegeversicherung)",
      betrag: -vorsorgeAbzug,
    });
  }

  if (
    params.beschaeftigung === "angestellt" ||
    params.beschaeftigung === "beamte" ||
    params.beschaeftigung === "minijob"
  ) {
    const wk = Math.max(
      EST_2026.arbeitnehmerPauschbetrag,
      params.weitereWerbungskosten,
    );
    zve -= wk;
    schritte.push({
      label: "minus Werbungskosten (mindestens Arbeitnehmer-Pauschbetrag 1.230 €)",
      betrag: -wk,
    });
  }

  if (vorsorgeAbzug <= EST_2026.sonderausgabenPauschbetrag) {
    zve -= EST_2026.sonderausgabenPauschbetrag;
    schritte.push({
      label: "minus Sonderausgaben-Pauschbetrag 36 €",
      betrag: -EST_2026.sonderausgabenPauschbetrag,
    });
  }

  if (params.steuerklasse === "II") {
    const entlastung =
      EST_2026.entlastungAlleinerziehend +
      Math.max(0, params.kinder - 1) * EST_2026.entlastungWeiteresKind;
    zve -= entlastung;
    schritte.push({
      label: "minus Entlastungsbetrag für Alleinerziehende",
      betrag: -entlastung,
    });
  }

  zve = Math.max(0, zve);
  schritte.push({
    label: "geschätztes zu versteuerndes Einkommen",
    betrag: zve,
  });

  return { zve, schritte };
}

export function steuerlast(params: {
  zve: number;
  veranlagung: Veranlagung;
  kirchensteuerSatz: number;
}): { est: number; soli: number; kirche: number; summe: number } {
  const est = einkommensteuer(params.zve, params.veranlagung);
  const soli = solidaritaetszuschlag(est, params.veranlagung);
  const kirche = est * params.kirchensteuerSatz;
  return { est, soli, kirche, summe: est + soli + kirche };
}

export function grenzsteuersatz(zve: number, veranlagung: Veranlagung): number {
  const basis = Math.max(0, zve);
  const delta = 100;
  const oben = einkommensteuer(basis + delta, veranlagung);
  const unten = einkommensteuer(basis, veranlagung);
  return (oben - unten) / delta;
}

/** Besteuerungsanteil der gesetzlichen Rente, Jahr des Rentenbeginns. */
export function rentenbesteuerungsanteil(jahr: number): number {
  if (jahr <= 2022) return 0.82;
  const anteil = 0.825 + (jahr - 2023) * 0.005;
  return Math.min(1, Math.max(0.825, anteil));
}

/** Ertragsanteil einer Leibrente nach § 22 EStG, Alter bei Rentenbeginn. */
export function ertragsanteilLeibrente(alterBeiBeginn: number): number {
  if (alterBeiBeginn <= 66) return 0.18;
  if (alterBeiBeginn === 67) return 0.17;
  if (alterBeiBeginn <= 69) return 0.16;
  return 0.15;
}
