import { BUNDESLAENDER, FOERDERUNG, type BundeslandId } from "./constants";
import {
  sonderausgabenAbzug,
  zulagenanspruch,
  type Foerderstatus,
} from "./foerderung";
import {
  auszahlplanErsteRate,
  leibrenteMonatlich,
  monatlicheRate,
  projiziereKapital,
  projiziereUngefoerdert,
  type JahresPunkt,
} from "./projektion";
import {
  grenzsteuersatz,
  rentenbesteuerungsanteil,
  schaetzeZve,
  steuerlast,
  type Beschaeftigung,
  type Steuerklasse,
  type Veranlagung,
} from "./tax";

export type EinkommenZeitraum = "monat" | "jahr";

export type Eingaben = {
  alter: number;
  steuerklasse: Steuerklasse;
  veranlagung: Veranlagung;
  beschaeftigung: Beschaeftigung;
  foerderstatus: Foerderstatus;
  einkommen: number;
  einkommenZeitraum: EinkommenZeitraum;
  partnerEinkommen: number;
  zveManuell: boolean;
  zveWert: number;
  partnerZveWert: number;
  weitereWerbungskosten: number;
  kinder: number;
  kinderzulageAnzahl: number;
  kirchensteuer: boolean;
  bundesland: BundeslandId;
  eigenbeitrag: number;
  partnerBeitrag: number;
  rendite: number;
  kosten: number;
  auszahlungsbeginn: number;
  auszahlplanEnde: number;
  teilkapitalQuote: number;
  renteneinkommenMonat: number;
  erstattungWiederanlegen: boolean;
};

export type Ergebnis = {
  bruttoJahr: number;
  zve: number;
  zveSchritte: { label: string; betrag: number }[];
  partnerZve: number;
  haushaltsZve: number;
  grundzulage: number;
  kinderzulage: number;
  bonus: number;
  zulagenSumme: number;
  gefoerderterEigenbeitrag: number;
  ungefoerderterEigenbeitrag: number;
  sonderausgaben: number;
  steuerOhne: ReturnType<typeof steuerlast>;
  steuerMit: ReturnType<typeof steuerlast>;
  steuerersparnis: number;
  guenstigerpruefung: "zulage" | "sonderausgaben" | "keine";
  zusaetzlicheErstattung: number;
  gesamteFoerderung: number;
  effektiveEigenbelastung: number;
  foerderquote: number;
  grenzsteuersatz: number;
  kirchensteuerSatz: number;
  projektion: JahresPunkt[];
  kapitalMit67: number;
  kapitalUngefoerdert: number;
  eingezahltGesamt: number;
  zulagenGesamt: number;
  erstattungenGesamt: number;
  renditeGesamt: number;
  auszahlung: Auszahlungswege;
};

export type Auszahlungswege = {
  kapital: number;
  teilkapital: number;
  restkapital: number;
  auszahlplanMonate: number;
  auszahlplanErsteRate80: number;
  auszahlplanRateVoll: number;
  leibrente: number;
  leibrenteMitGarantieHinweis: string;
  mischRenteFest: number;
  mischRenteVariabelStart: number;
  mischRenteGesamt: number;
  gesetzlicheRenteMonat: number;
  steuerAuszahlungJahr: number;
  nettoAuszahlplanMonat: number;
  steuerLeibrenteJahr: number;
  nettoLeibrenteMonat: number;
  steuerMixJahr: number;
  nettoMixMonat: number;
  zusammenAuszahlplanMonat: number;
  zusammenLeibrenteMonat: number;
  zusammenMixMonat: number;
  nettoZusammenAuszahlplanMonat: number;
  nettoZusammenLeibrenteMonat: number;
  nettoZusammenMixMonat: number;
  besteuerungsanteilRente: number;
};

const STARTJAHR = 2027;

export function defaultEingaben(): Eingaben {
  return {
    alter: 32,
    steuerklasse: "I",
    veranlagung: "einzel",
    beschaeftigung: "angestellt",
    foerderstatus: "unmittelbar",
    einkommen: 3800,
    einkommenZeitraum: "monat",
    partnerEinkommen: 0,
    zveManuell: false,
    zveWert: 0,
    partnerZveWert: 0,
    weitereWerbungskosten: 1230,
    kinder: 0,
    kinderzulageAnzahl: 0,
    kirchensteuer: false,
    bundesland: "NW",
    eigenbeitrag: 1800,
    partnerBeitrag: 1800,
    rendite: 0.05,
    kosten: 0,
    auszahlungsbeginn: 67,
    auszahlplanEnde: 85,
    teilkapitalQuote: 0,
    renteneinkommenMonat: 1600,
    erstattungWiederanlegen: false,
  };
}

export function berechne(eingaben: Eingaben): Ergebnis {
  const bruttoJahr =
    eingaben.einkommenZeitraum === "monat"
      ? eingaben.einkommen * 12
      : eingaben.einkommen;

  const kirchensteuerSatz = eingaben.kirchensteuer
    ? (BUNDESLAENDER.find((land) => land.id === eingaben.bundesland)
        ?.kirchensteuer ?? 0.09)
    : 0;

  const zveSchaetzung = schaetzeZve({
    bruttoJahr,
    beschaeftigung: eingaben.beschaeftigung,
    steuerklasse: eingaben.steuerklasse,
    kinder: eingaben.kinder,
    alter: eingaben.alter,
    weitereWerbungskosten: eingaben.weitereWerbungskosten,
  });

  const zve = eingaben.zveManuell ? Math.max(0, eingaben.zveWert) : zveSchaetzung.zve;

  const partnerBrutto = eingaben.partnerEinkommen;
  const partnerSchaetzung = schaetzeZve({
    bruttoJahr: partnerBrutto,
    beschaeftigung: "angestellt",
    steuerklasse: "IV",
    kinder: eingaben.kinder,
    alter: eingaben.alter,
    weitereWerbungskosten: 1230,
  });
  const partnerZve =
    eingaben.veranlagung === "zusammen"
      ? eingaben.zveManuell
        ? Math.max(0, eingaben.partnerZveWert)
        : partnerSchaetzung.zve
      : 0;

  const haushaltsZve =
    eingaben.veranlagung === "zusammen" ? zve + partnerZve : zve;

  const zulagen = zulagenanspruch({
    eigenbeitrag: eingaben.eigenbeitrag,
    status: eingaben.foerderstatus,
    kinderMitZulage: eingaben.kinderzulageAnzahl,
    alter: eingaben.alter,
    partnerBeitrag: eingaben.partnerBeitrag,
  });

  const zulageFuerVergleich = zulagen.grundzulage + zulagen.kinderzulage;
  const sonderausgaben = sonderausgabenAbzug(
    eingaben.eigenbeitrag,
    zulageFuerVergleich,
    eingaben.foerderstatus,
  );

  const steuerOhne = steuerlast({
    zve: haushaltsZve,
    veranlagung: eingaben.veranlagung,
    kirchensteuerSatz,
  });
  const steuerMit = steuerlast({
    zve: Math.max(0, haushaltsZve - sonderausgaben),
    veranlagung: eingaben.veranlagung,
    kirchensteuerSatz,
  });
  const steuerersparnis = Math.max(0, steuerOhne.summe - steuerMit.summe);

  let guenstigerpruefung: Ergebnis["guenstigerpruefung"] = "keine";
  let zusaetzlicheErstattung = 0;
  if (
    eingaben.foerderstatus === "unmittelbar" &&
    zulageFuerVergleich + sonderausgaben > 0
  ) {
    if (steuerersparnis > zulageFuerVergleich) {
      guenstigerpruefung = "sonderausgaben";
      zusaetzlicheErstattung = steuerersparnis - zulageFuerVergleich;
    } else {
      guenstigerpruefung = "zulage";
    }
  } else if (eingaben.foerderstatus === "mittelbar") {
    guenstigerpruefung = "zulage";
  }

  const gesamteFoerderung = zulagen.summe + zusaetzlicheErstattung;
  const effektiveEigenbelastung = Math.max(
    0,
    eingaben.eigenbeitrag - zusaetzlicheErstattung,
  );
  const foerderquote =
    eingaben.eigenbeitrag > 0 ? gesamteFoerderung / eingaben.eigenbeitrag : 0;

  const jaehrlicheZulage = zulagen.grundzulage + zulagen.kinderzulage;
  const wiederanlage = eingaben.erstattungWiederanlegen
    ? zusaetzlicheErstattung
    : 0;

  const projektion = projiziereKapital({
    startAlter: eingaben.alter,
    zielAlter: eingaben.auszahlungsbeginn,
    startJahr: STARTJAHR,
    eigenbeitrag: eingaben.eigenbeitrag + wiederanlage,
    jaehrlicheZulage,
    bonusEinmalig: zulagen.bonus,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
  });

  const jahre = Math.max(0, eingaben.auszahlungsbeginn - eingaben.alter);
  const kapitalUngefoerdert = projiziereUngefoerdert({
    jahre,
    eigenbeitrag: eingaben.eigenbeitrag,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
    abgeltung: 0.26375 * (1 + kirchensteuerSatz),
  });

  const letzter = projektion.punkte[projektion.punkte.length - 1];
  const kapitalMit67 = letzter?.kapital ?? 0;
  const eingezahltGesamt = letzter?.eingezahltKumuliert ?? 0;
  const zulagenGesamt = letzter?.zulagenKumuliert ?? 0;
  const erstattungenGesamt = zusaetzlicheErstattung * jahre;
  const renditeGesamt = Math.max(
    0,
    kapitalMit67 - eingezahltGesamt - zulagenGesamt,
  );

  const auszahlung = berechneAuszahlung({
    kapital: kapitalMit67,
    eingaben,
    kirchensteuerSatz,
  });

  return {
    bruttoJahr,
    zve,
    zveSchritte: eingaben.zveManuell
      ? [{ label: "manuell eingetragenes zu versteuerndes Einkommen", betrag: zve }]
      : zveSchaetzung.schritte,
    partnerZve,
    haushaltsZve,
    grundzulage: zulagen.grundzulage,
    kinderzulage: zulagen.kinderzulage,
    bonus: zulagen.bonus,
    zulagenSumme: zulagen.summe,
    gefoerderterEigenbeitrag: zulagen.gefoerderterEigenbeitrag,
    ungefoerderterEigenbeitrag: zulagen.ungefoerderterEigenbeitrag,
    sonderausgaben,
    steuerOhne,
    steuerMit,
    steuerersparnis,
    guenstigerpruefung,
    zusaetzlicheErstattung,
    gesamteFoerderung,
    effektiveEigenbelastung,
    foerderquote,
    grenzsteuersatz: grenzsteuersatz(haushaltsZve, eingaben.veranlagung),
    kirchensteuerSatz,
    projektion: projektion.punkte,
    kapitalMit67,
    kapitalUngefoerdert,
    eingezahltGesamt,
    zulagenGesamt,
    erstattungenGesamt,
    renditeGesamt,
    auszahlung,
  };
}

function berechneAuszahlung(params: {
  kapital: number;
  eingaben: Eingaben;
  kirchensteuerSatz: number;
}): Auszahlungswege {
  const { kapital, eingaben } = params;
  const quote = Math.min(0.3, Math.max(0, eingaben.teilkapitalQuote));
  const teilkapital = kapital * quote;
  const restkapital = kapital - teilkapital;
  const start = eingaben.auszahlungsbeginn;
  const ende = Math.max(eingaben.auszahlplanEnde, 85);
  const monate = Math.max(1, (ende - start) * 12);
  const restzins = Math.max(0, eingaben.rendite - eingaben.kosten);

  const auszahlplanErsteRate80 = auszahlplanErsteRate(restkapital, monate, 0.8);
  const auszahlplanRateVoll = monatlicheRate(restkapital, monate, restzins);

  const restleben = Math.max(16, 90 - start);
  const leibrente = leibrenteMonatlich(restkapital, restleben, 0.01);
  const mischKapitalFest = restkapital * 0.8;
  const mischKapitalVariabel = restkapital * 0.2;
  const mischRenteFest = leibrenteMonatlich(mischKapitalFest, restleben, 0.01);
  const mischRenteVariabelStart = monatlicheRate(
    mischKapitalVariabel,
    restleben * 12,
    restzins,
  );
  const mischRenteGesamt = mischRenteFest + mischRenteVariabelStart;

  const rentenjahr = STARTJAHR + Math.max(0, start - eingaben.alter);
  const besteuerungsanteilRente = rentenbesteuerungsanteil(rentenjahr);
  const gesetzlicheRenteMonat = Math.max(0, eingaben.renteneinkommenMonat);
  const jahresRenteGesetzlich =
    gesetzlicheRenteMonat * 12 * besteuerungsanteilRente;
  const steuerNurRente = steuerlast({
    zve: Math.max(0, jahresRenteGesetzlich - 102),
    veranlagung: "einzel",
    kirchensteuerSatz: params.kirchensteuerSatz,
  });

  function steuerAufEinkommen(monatlich: number, einmalig: number) {
    return steuerlast({
      zve: Math.max(
        0,
        jahresRenteGesetzlich + monatlich * 12 + einmalig - 102,
      ),
      veranlagung: "einzel",
      kirchensteuerSatz: params.kirchensteuerSatz,
    }).summe;
  }

  function steuerAufDepot(monatlich: number, einmalig: number) {
    return Math.max(
      0,
      steuerAufEinkommen(monatlich, einmalig) - steuerNurRente.summe,
    );
  }

  const steuerAuszahlungJahr = steuerAufDepot(auszahlplanRateVoll, teilkapital);
  const steuerLeibrenteJahr = steuerAufDepot(leibrente, teilkapital);
  const steuerMixJahr = steuerAufDepot(mischRenteGesamt, teilkapital);
  const steuerGesamtAuszahlplan = steuerAufEinkommen(auszahlplanRateVoll, teilkapital);
  const steuerGesamtLeibrente = steuerAufEinkommen(leibrente, teilkapital);
  const steuerGesamtMix = steuerAufEinkommen(mischRenteGesamt, teilkapital);

  return {
    kapital,
    teilkapital,
    restkapital,
    auszahlplanMonate: monate,
    auszahlplanErsteRate80,
    auszahlplanRateVoll,
    leibrente,
    leibrenteMitGarantieHinweis:
      "Optional 10 oder 20 Jahre Rentengarantiezeit: Die Rate sinkt dafür etwas, Hinterbliebene erhalten die Rente in dieser Zeit weiter.",
    mischRenteFest,
    mischRenteVariabelStart,
    mischRenteGesamt,
    gesetzlicheRenteMonat,
    steuerAuszahlungJahr,
    nettoAuszahlplanMonat: auszahlplanRateVoll - steuerAuszahlungJahr / 12,
    steuerLeibrenteJahr,
    nettoLeibrenteMonat: leibrente - steuerLeibrenteJahr / 12,
    steuerMixJahr,
    nettoMixMonat: mischRenteGesamt - steuerMixJahr / 12,
    zusammenAuszahlplanMonat: gesetzlicheRenteMonat + auszahlplanRateVoll,
    zusammenLeibrenteMonat: gesetzlicheRenteMonat + leibrente,
    zusammenMixMonat: gesetzlicheRenteMonat + mischRenteGesamt,
    nettoZusammenAuszahlplanMonat:
      gesetzlicheRenteMonat +
      auszahlplanRateVoll -
      steuerGesamtAuszahlplan / 12,
    nettoZusammenLeibrenteMonat:
      gesetzlicheRenteMonat + leibrente - steuerGesamtLeibrente / 12,
    nettoZusammenMixMonat:
      gesetzlicheRenteMonat + mischRenteGesamt - steuerGesamtMix / 12,
    besteuerungsanteilRente,
  };
}

export function sliderMarken(): { wert: number; label: string }[] {
  return [
    { wert: 0, label: "0 €" },
    { wert: FOERDERUNG.mindestbeitrag, label: "120 € Minimum" },
    { wert: FOERDERUNG.stufe1Grenze, label: "360 € / 50 %" },
    { wert: FOERDERUNG.stufe2Grenze, label: "1.800 € Maximum Förderung" },
    { wert: FOERDERUNG.maxEinzahlung, label: "6.840 € Höchstbetrag" },
  ];
}
