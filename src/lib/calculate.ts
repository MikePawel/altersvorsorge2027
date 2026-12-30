import {
  AUSZAHLUNG,
  BUNDESLAENDER,
  EST_2026,
  FOERDERUNG,
  type BundeslandId,
} from "./constants";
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
  simuliereAuszahlplan,
  type AuszahlJahr,
  type JahresPunkt,
} from "./projektion";
import {
  ertragsanteilLeibrente,
  grenzsteuersatz,
  kvPvRenteJahr,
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
  wiederanlageGesamt: number;
  renditeGesamt: number;
  kapitalOhneReinvest: number;
  kapitalMitReinvest: number;
  auszahlung: Auszahlungswege;
  endabrechnung: Endabrechnung;
};

export type Endabrechnung = {
  kapital: number;
  eingezahlt: number;
  zulagen: number;
  zinsen: number;
  zinsenInAuszahlung: number;
  auszahlplanJahre: number;
  auszahlplanBruttoJahr: number;
  auszahlplanBruttoGesamt: number;
  steuerJahr: number;
  steuerSatzAufDepot: number;
  zveImAlter: number;
  spitzensteuersatzAb: number;
  steuerAufDepotGesamt: number;
  auszahlplanNettoGesamt: number;
  erstattungBehalten: number;
  gesamtZurueck: number;
  foerderungVomStaat: number;
  eingezahltMitZins: number;
  staatMitZins: number;
  staatNetto: number;
  mehrAlsEingezahlt: number;
  vergleichNormalesDepot: number;
  privatBrutto: number;
  privatSteuer: number;
  steuerSatzGesamt: number;
  vorteilGegenueberDepot: number;
  vergleich30: VergleichSzenario;
  vergleichOhne: VergleichSzenario;
};

export type VergleichSzenario = {
  quote: number;
  depotEinmal: number;
  privatEinmal: number;
  depotSteuerEinmal: number;
  privatSteuerEinmal: number;
  depotNettoEinmal: number;
  privatNettoEinmal: number;
  depotRest: number;
  privatRest: number;
  depotAuszahlungBisEnde: number;
  privatAuszahlungBisEnde: number;
  depotSteuerBisEnde: number;
  privatSteuerBisEnde: number;
  depotNettoBisEnde: number;
  privatNettoBisEnde: number;
  vorteilNachSteuer: number;
};

export type Auszahlungswege = {
  kapital: number;
  teilkapital: number;
  restkapital: number;
  auszahlplanMonate: number;
  auszahlplanErsteRate80: number;
  auszahlplanRateVoll: number;
  geldfluss: AuszahlJahr[];
  restAuszahlung: number;
  steuerPlanJahre: number[];
  steuerPlanGesamt: number;
  planBruttoGesamt: number;
  planZinsenGesamt: number;
  leibrente: number;
  leibrenteMitGarantieHinweis: string;
  mischRenteFest: number;
  mischRenteVariabelStart: number;
  mischRenteGesamt: number;
  gesetzlicheRenteMonat: number;
  steuerAuszahlungJahr: number;
  steuerAuszahlungFolgejahr: number;
  nettoAuszahlplanMonat: number;
  steuerLeibrenteJahr: number;
  steuerLeibrenteFolgejahr: number;
  nettoLeibrenteMonat: number;
  steuerMixJahr: number;
  steuerMixFolgejahr: number;
  nettoMixMonat: number;
  zusammenAuszahlplanMonat: number;
  zusammenLeibrenteMonat: number;
  zusammenMixMonat: number;
  nettoZusammenAuszahlplanMonat: number;
  nettoZusammenLeibrenteMonat: number;
  nettoZusammenMixMonat: number;
  besteuerungsanteilRente: number;
  teilkapitalSteuer: number;
  teilkapitalNetto: number;
  steuerpflichtigAuszahlplanJahr: number;
  anteilGefoerdert: number;
  ungGewinnAnteil: number;
  kvPvRenteJahr: number;
  kvPvRenteMonat: number;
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
    bundesland: eingaben.bundesland,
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
    bundesland: eingaben.bundesland,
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
  const jahre = Math.max(0, eingaben.auszahlungsbeginn - eingaben.alter);
  const projektionOhne = projiziereKapital({
    startAlter: eingaben.alter,
    zielAlter: eingaben.auszahlungsbeginn,
    startJahr: STARTJAHR,
    eigenbeitrag: eingaben.eigenbeitrag,
    jaehrlicheZulage,
    bonusEinmalig: zulagen.bonus,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
  });
  const projektionMit = projiziereKapital({
    startAlter: eingaben.alter,
    zielAlter: eingaben.auszahlungsbeginn,
    startJahr: STARTJAHR,
    eigenbeitrag: eingaben.eigenbeitrag,
    wiederanlage: zusaetzlicheErstattung,
    jaehrlicheZulage,
    bonusEinmalig: zulagen.bonus,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
  });
  const projektion = eingaben.erstattungWiederanlegen
    ? projektionMit
    : projektionOhne;

  const privat = projiziereUngefoerdert({
    jahre,
    eigenbeitrag: eingaben.eigenbeitrag,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
    abgeltung: 0.26375 * (1 + kirchensteuerSatz),
  });
  const kapitalUngefoerdert = privat.netto;

  const letzter = projektion.punkte[projektion.punkte.length - 1];
  const kapitalMit67 = letzter?.kapital ?? 0;
  const eingezahltGesamt = letzter?.eingezahltKumuliert ?? 0;
  const wiederanlageGesamt = letzter?.wiederanlageKumuliert ?? 0;
  const zulagenGesamt = letzter?.zulagenKumuliert ?? 0;
  const erstattungenGesamt = zusaetzlicheErstattung * jahre;
  const renditeGesamt = Math.max(
    0,
    kapitalMit67 - eingezahltGesamt - wiederanlageGesamt - zulagenGesamt,
  );
  const kapitalOhneReinvest =
    projektionOhne.punkte[projektionOhne.punkte.length - 1]?.kapital ?? 0;
  const kapitalMitReinvest =
    projektionMit.punkte[projektionMit.punkte.length - 1]?.kapital ?? 0;
  const eigenFuerToepfe = eingaben.erstattungWiederanlegen
    ? eingaben.eigenbeitrag + zusaetzlicheErstattung
    : eingaben.eigenbeitrag;
  const toepfe = teileKapital({
    jahre,
    eigenbeitrag: eigenFuerToepfe,
    status: eingaben.foerderstatus,
    jaehrlicheZulage,
    bonusEinmalig: zulagen.bonus,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
  });
  const topfSumme = toepfe.gefoerdert + toepfe.ungefoerdert;
  const topfSkala = topfSumme > 0 ? kapitalMit67 / topfSumme : 1;

  const auszahlung = berechneAuszahlung({
    kapital: kapitalMit67,
    eingaben,
    kirchensteuerSatz,
    jahre,
    kapitalGefoerdert: toepfe.gefoerdert * topfSkala,
    kapitalUngefoerdert: toepfe.ungefoerdert * topfSkala,
    ungefoerderteBeitraege: toepfe.ungefoerderteBeitraege,
  });

  const auszahlplanJahre = auszahlung.auszahlplanMonate / 12;
  const steuerAufDepotGesamt = auszahlung.steuerPlanGesamt;
  const auszahlplanBruttoJahr = auszahlung.auszahlplanRateVoll * 12;
  const auszahlplanBruttoGesamt =
    auszahlung.teilkapital + auszahlung.planBruttoGesamt;
  const auszahlplanNettoGesamt = auszahlplanBruttoGesamt - steuerAufDepotGesamt;
  const eigeneEinzahlung = eingaben.eigenbeitrag * jahre;
  const erstattungBehalten = eingaben.erstattungWiederanlegen
    ? 0
    : erstattungenGesamt;
  const gesamtZurueck = auszahlplanNettoGesamt + erstattungBehalten;
  const foerderungVomStaat = zulagenGesamt + erstattungenGesamt;
  const toepfeMitZins = kapitalToepfeMitZins({
    jahre,
    eigenbeitrag: eingaben.eigenbeitrag,
    wiederanlage: eingaben.erstattungWiederanlegen ? zusaetzlicheErstattung : 0,
    jaehrlicheZulage,
    bonusEinmalig: zulagen.bonus,
    rendite: eingaben.rendite,
    kosten: eingaben.kosten,
  });
  const auszahlFaktor =
    kapitalMit67 > 0 ? auszahlplanBruttoGesamt / kapitalMit67 : 1;
  const eingezahltMitZins = toepfeMitZins.eigen * auszahlFaktor;
  const staatMitZins =
    toepfeMitZins.staatImVertrag * auszahlFaktor + erstattungBehalten;
  const abgeltung = 0.26375 * (1 + kirchensteuerSatz);
  const vergleichParams = {
    kapital: kapitalMit67,
    privatBrutto: privat.brutto,
    eigeneEinzahlung,
    erstattungBehalten,
    eingaben,
    kirchensteuerSatz,
    jahre,
    kapitalGefoerdert: toepfe.gefoerdert * topfSkala,
    kapitalUngefoerdert: toepfe.ungefoerdert * topfSkala,
    ungefoerderteBeitraege: toepfe.ungefoerderteBeitraege,
    abgeltung,
  };
  const vergleich30 = berechneVergleich({
    ...vergleichParams,
    quote: AUSZAHLUNG.teilkapitalQuote,
  });
  const vergleichOhne = berechneVergleich({
    ...vergleichParams,
    quote: 0,
  });
  const zveImAlter = Math.max(
    0,
    auszahlung.gesetzlicheRenteMonat *
      12 *
      auszahlung.besteuerungsanteilRente +
      auszahlung.steuerpflichtigAuszahlplanJahr -
      auszahlung.kvPvRenteJahr -
      102,
  );
  const endabrechnung: Endabrechnung = {
    kapital: kapitalMit67,
    eingezahlt: eigeneEinzahlung,
    zulagen: zulagenGesamt,
    zinsen: renditeGesamt,
    zinsenInAuszahlung: Math.max(0, auszahlung.planZinsenGesamt),
    auszahlplanJahre,
    auszahlplanBruttoJahr,
    auszahlplanBruttoGesamt,
    steuerJahr: auszahlung.steuerAuszahlungFolgejahr,
    steuerSatzAufDepot:
      auszahlplanBruttoJahr > 0
        ? auszahlung.steuerAuszahlungFolgejahr / auszahlplanBruttoJahr
        : 0,
    zveImAlter,
    spitzensteuersatzAb: EST_2026.zone2Ende,
    steuerAufDepotGesamt,
    auszahlplanNettoGesamt,
    erstattungBehalten,
    gesamtZurueck,
    foerderungVomStaat,
    eingezahltMitZins,
    staatMitZins,
    staatNetto: foerderungVomStaat - steuerAufDepotGesamt,
    mehrAlsEingezahlt: gesamtZurueck - eigeneEinzahlung,
    vergleichNormalesDepot: kapitalUngefoerdert,
    privatBrutto: privat.brutto,
    privatSteuer: privat.steuer,
    steuerSatzGesamt:
      auszahlplanBruttoGesamt > 0
        ? steuerAufDepotGesamt / auszahlplanBruttoGesamt
        : 0,
    vorteilGegenueberDepot: gesamtZurueck - kapitalUngefoerdert,
    vergleich30,
    vergleichOhne,
  };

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
    wiederanlageGesamt,
    renditeGesamt,
    kapitalOhneReinvest,
    kapitalMitReinvest,
    auszahlung,
    endabrechnung,
  };
}

function berechneVergleich(params: {
  quote: number;
  kapital: number;
  privatBrutto: number;
  eigeneEinzahlung: number;
  erstattungBehalten: number;
  eingaben: Eingaben;
  kirchensteuerSatz: number;
  jahre: number;
  kapitalGefoerdert: number;
  kapitalUngefoerdert: number;
  ungefoerderteBeitraege: number;
  abgeltung: number;
}): VergleichSzenario {
  const quote = Math.min(0.3, Math.max(0, params.quote));
  const vergleichAuszahlung = berechneAuszahlung({
    kapital: params.kapital,
    eingaben: { ...params.eingaben, teilkapitalQuote: quote },
    kirchensteuerSatz: params.kirchensteuerSatz,
    jahre: params.jahre,
    kapitalGefoerdert: params.kapitalGefoerdert,
    kapitalUngefoerdert: params.kapitalUngefoerdert,
    ungefoerderteBeitraege: params.ungefoerderteBeitraege,
  });
  const depotEinmal = vergleichAuszahlung.teilkapital;
  const depotSteuerEinmal = vergleichAuszahlung.teilkapitalSteuer;
  const depotNettoEinmal = vergleichAuszahlung.teilkapitalNetto;
  const depotRest = vergleichAuszahlung.restkapital;
  const depotAuszahlungBisEnde =
    vergleichAuszahlung.teilkapital + vergleichAuszahlung.planBruttoGesamt;
  const depotSteuerBisEnde = vergleichAuszahlung.steuerPlanGesamt;
  const depotNettoBisEnde =
    depotAuszahlungBisEnde - depotSteuerBisEnde + params.erstattungBehalten;
  const privatEinmal = params.privatBrutto * quote;
  const privatRest = params.privatBrutto - privatEinmal;
  const privatGewinnAnteil =
    params.privatBrutto > 0
      ? Math.max(0, 1 - params.eigeneEinzahlung / params.privatBrutto)
      : 0;
  const privatSteuerEinmal = privatEinmal * privatGewinnAnteil * params.abgeltung;
  const privatNettoEinmal = privatEinmal - privatSteuerEinmal;
  const privatPlan = simuliereAuszahlplan({
    kapital: privatRest,
    startAlter: params.eingaben.auszahlungsbeginn,
    endeAlter: params.eingaben.auszahlplanEnde,
    rendite: Math.max(0, params.eingaben.rendite - params.eingaben.kosten),
    quote: AUSZAHLUNG.auszahlplanMindestanteil,
    neuBerechnungJahre: AUSZAHLUNG.auszahlplanNeuberechnungJahre,
  });
  const privatAuszahlungBisEnde = privatEinmal + privatPlan.bruttoGesamt;
  const privatSteuerBisEnde =
    Math.max(0, privatAuszahlungBisEnde - params.eigeneEinzahlung) *
    params.abgeltung;
  const privatNettoBisEnde = privatAuszahlungBisEnde - privatSteuerBisEnde;

  return {
    quote,
    depotEinmal,
    privatEinmal,
    depotSteuerEinmal,
    privatSteuerEinmal,
    depotNettoEinmal,
    privatNettoEinmal,
    depotRest,
    privatRest,
    depotAuszahlungBisEnde,
    privatAuszahlungBisEnde,
    depotSteuerBisEnde,
    privatSteuerBisEnde,
    depotNettoBisEnde,
    privatNettoBisEnde,
    vorteilNachSteuer: depotNettoBisEnde - privatNettoBisEnde,
  };
}

function kapitalToepfeMitZins(params: {
  jahre: number;
  eigenbeitrag: number;
  wiederanlage: number;
  jaehrlicheZulage: number;
  bonusEinmalig: number;
  rendite: number;
  kosten: number;
}): { eigen: number; staatImVertrag: number } {
  const nettoRendite = params.rendite - params.kosten;
  let eigen = 0;
  let staatImVertrag = 0;

  for (let i = 0; i < params.jahre; i += 1) {
    const zulagen =
      params.jaehrlicheZulage + (i === 0 ? params.bonusEinmalig : 0);
    eigen = Math.max(0, (eigen + params.eigenbeitrag) * (1 + nettoRendite));
    staatImVertrag = Math.max(
      0,
      (staatImVertrag + Math.max(0, params.wiederanlage) + zulagen) *
        (1 + nettoRendite),
    );
  }

  return { eigen, staatImVertrag };
}

function teileKapital(params: {
  jahre: number;
  eigenbeitrag: number;
  status: Foerderstatus;
  jaehrlicheZulage: number;
  bonusEinmalig: number;
  rendite: number;
  kosten: number;
}): {
  gefoerdert: number;
  ungefoerdert: number;
  ungefoerderteBeitraege: number;
} {
  const nettoRendite = params.rendite - params.kosten;
  const gefoerderterEigen =
    params.status === "keine"
      ? 0
      : Math.min(params.eigenbeitrag, FOERDERUNG.sonderausgabenEigenanteil);
  const ungefoerderterEigen = Math.max(0, params.eigenbeitrag - gefoerderterEigen);

  let gefoerdert = 0;
  let ungefoerdert = 0;
  let ungefoerderteBeitraege = 0;

  for (let i = 0; i < params.jahre; i += 1) {
    const zulagen =
      params.jaehrlicheZulage + (i === 0 ? params.bonusEinmalig : 0);
    gefoerdert = Math.max(0, (gefoerdert + gefoerderterEigen + zulagen) * (1 + nettoRendite));
    ungefoerdert = Math.max(
      0,
      (ungefoerdert + ungefoerderterEigen) * (1 + nettoRendite),
    );
    ungefoerderteBeitraege += ungefoerderterEigen;
  }

  return { gefoerdert, ungefoerdert, ungefoerderteBeitraege };
}

function berechneAuszahlung(params: {
  kapital: number;
  eingaben: Eingaben;
  kirchensteuerSatz: number;
  jahre: number;
  kapitalGefoerdert: number;
  kapitalUngefoerdert: number;
  ungefoerderteBeitraege: number;
}): Auszahlungswege {
  const { kapital, eingaben } = params;
  const quote = Math.min(0.3, Math.max(0, eingaben.teilkapitalQuote));
  const teilkapital = kapital * quote;
  const restkapital = kapital - teilkapital;
  const start = eingaben.auszahlungsbeginn;
  const ende = Math.max(eingaben.auszahlplanEnde, 85);
  const monate = Math.max(1, (ende - start) * 12);
  const restzins = Math.max(0, eingaben.rendite - eingaben.kosten);

  const plan = simuliereAuszahlplan({
    kapital: restkapital,
    startAlter: start,
    endeAlter: ende,
    rendite: restzins,
    quote: AUSZAHLUNG.auszahlplanMindestanteil,
    neuBerechnungJahre: AUSZAHLUNG.auszahlplanNeuberechnungJahre,
  });
  const auszahlplanErsteRate80 = auszahlplanErsteRate(
    restkapital,
    monate,
    AUSZAHLUNG.auszahlplanMindestanteil,
  );
  const auszahlplanRateVoll = plan.startRate;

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
  const kvPvRente = kvPvRenteJahr(gesetzlicheRenteMonat, eingaben.kinder);
  const steuerNurRente = steuerlast({
    zve: Math.max(0, jahresRenteGesetzlich - kvPvRente.summe - 102),
    veranlagung: eingaben.veranlagung,
    kirchensteuerSatz: params.kirchensteuerSatz,
  });

  const topfSumme = params.kapitalGefoerdert + params.kapitalUngefoerdert;
  const anteilGefoerdert =
    topfSumme > 0 ? params.kapitalGefoerdert / topfSumme : 1;
  const anteilUngefoerdert = 1 - anteilGefoerdert;
  const ungGewinnAnteil =
    params.kapitalUngefoerdert > 0
      ? Math.max(
          0,
          1 - params.ungefoerderteBeitraege / params.kapitalUngefoerdert,
        )
      : 0;
  const halbUnterschied = start >= 62 && params.jahre > 12;
  const ertragsanteil = ertragsanteilLeibrente(start);

  function steuerpflichtigAuszahlplan(brutto: number) {
    const gefoerdert = brutto * anteilGefoerdert;
    const unterschied = brutto * anteilUngefoerdert * ungGewinnAnteil;
    return gefoerdert + (halbUnterschied ? unterschied * 0.5 : unterschied);
  }

  function steuerpflichtigLeibrente(bruttoJahr: number) {
    return (
      bruttoJahr * anteilGefoerdert +
      bruttoJahr * anteilUngefoerdert * ertragsanteil
    );
  }

  function steuerpflichtigMixJahr() {
    return (
      steuerpflichtigLeibrente(mischRenteFest * 12) +
      steuerpflichtigAuszahlplan(mischRenteVariabelStart * 12)
    );
  }

  function steuerAufEinkommen(steuerpflichtigDepot: number) {
    return steuerlast({
      zve: Math.max(
        0,
        jahresRenteGesetzlich + steuerpflichtigDepot - kvPvRente.summe - 102,
      ),
      veranlagung: eingaben.veranlagung,
      kirchensteuerSatz: params.kirchensteuerSatz,
    }).summe;
  }

  function steuerAufDepot(steuerpflichtigDepot: number) {
    return Math.max(
      0,
      steuerAufEinkommen(steuerpflichtigDepot) - steuerNurRente.summe,
    );
  }

  const erstePlanJahr = plan.jahre[0];
  const zweitePlanJahr = plan.jahre[1] ?? erstePlanJahr;
  const steuerpflichtigPlanJahr = steuerpflichtigAuszahlplan(
    erstePlanJahr?.auszahlungJahr ?? 0,
  );
  const steuerpflichtigPlanErstesJahr = steuerpflichtigAuszahlplan(
    (erstePlanJahr?.auszahlungJahr ?? 0) + teilkapital,
  );
  const steuerpflichtigPlanFolgejahr = steuerpflichtigAuszahlplan(
    zweitePlanJahr?.auszahlungJahr ?? 0,
  );
  const steuerpflichtigLeibrenteJahr = steuerpflichtigLeibrente(leibrente * 12);
  const steuerpflichtigLeibrenteErstesJahr =
    steuerpflichtigLeibrenteJahr + steuerpflichtigAuszahlplan(teilkapital);
  const steuerpflichtigMix = steuerpflichtigMixJahr();
  const steuerpflichtigMixErstesJahr =
    steuerpflichtigMix + steuerpflichtigAuszahlplan(teilkapital);

  const steuerAuszahlungJahr = steuerAufDepot(steuerpflichtigPlanErstesJahr);
  const steuerAuszahlungFolgejahr = steuerAufDepot(
    teilkapital > 0 ? steuerpflichtigPlanFolgejahr : steuerpflichtigPlanJahr,
  );
  const steuerPlanJahre = plan.jahre.map((jahr, index) => {
    const brutto =
      jahr.auszahlungJahr +
      (index === 0 ? teilkapital : 0) +
      jahr.restAuszahlung;
    return steuerAufDepot(steuerpflichtigAuszahlplan(brutto));
  });
  const steuerPlanGesamt = steuerPlanJahre.reduce(
    (summe, steuer) => summe + steuer,
    0,
  );
  const steuerPlanOhneTeilErstesJahr = steuerAufDepot(steuerpflichtigPlanJahr);
  const steuerLeibrenteJahr = steuerAufDepot(steuerpflichtigLeibrenteErstesJahr);
  const steuerLeibrenteFolgejahr = steuerAufDepot(steuerpflichtigLeibrenteJahr);
  const steuerMixJahr = steuerAufDepot(steuerpflichtigMixErstesJahr);
  const steuerMixFolgejahr = steuerAufDepot(steuerpflichtigMix);
  const steuerGesamtAuszahlplanFolge = steuerAufEinkommen(steuerpflichtigPlanJahr);
  const steuerGesamtLeibrenteFolge = steuerAufEinkommen(
    steuerpflichtigLeibrenteJahr,
  );
  const steuerGesamtMixFolge = steuerAufEinkommen(steuerpflichtigMix);
  const teilkapitalSteuer = Math.max(
    0,
    steuerAuszahlungJahr - steuerPlanOhneTeilErstesJahr,
  );

  return {
    kapital,
    teilkapital,
    restkapital,
    auszahlplanMonate: monate,
    auszahlplanErsteRate80,
    auszahlplanRateVoll,
    geldfluss: plan.jahre,
    restAuszahlung: plan.restAuszahlung,
    steuerPlanJahre,
    steuerPlanGesamt,
    planBruttoGesamt: plan.bruttoGesamt,
    planZinsenGesamt: plan.zinsenGesamt,
    leibrente,
    leibrenteMitGarantieHinweis:
      "Optional 10 oder 20 Jahre Rentengarantiezeit: Die Rate sinkt dafür etwas, Hinterbliebene erhalten die Rente in dieser Zeit weiter.",
    mischRenteFest,
    mischRenteVariabelStart,
    mischRenteGesamt,
    gesetzlicheRenteMonat,
    steuerAuszahlungJahr,
    steuerAuszahlungFolgejahr,
    nettoAuszahlplanMonat:
      auszahlplanRateVoll - steuerAuszahlungFolgejahr / 12,
    steuerLeibrenteJahr,
    steuerLeibrenteFolgejahr,
    nettoLeibrenteMonat: leibrente - steuerLeibrenteFolgejahr / 12,
    steuerMixJahr,
    steuerMixFolgejahr,
    nettoMixMonat: mischRenteGesamt - steuerMixFolgejahr / 12,
    zusammenAuszahlplanMonat: gesetzlicheRenteMonat + auszahlplanRateVoll,
    zusammenLeibrenteMonat: gesetzlicheRenteMonat + leibrente,
    zusammenMixMonat: gesetzlicheRenteMonat + mischRenteGesamt,
    nettoZusammenAuszahlplanMonat:
      gesetzlicheRenteMonat +
      auszahlplanRateVoll -
      kvPvRente.summe / 12 -
      steuerGesamtAuszahlplanFolge / 12,
    nettoZusammenLeibrenteMonat:
      gesetzlicheRenteMonat +
      leibrente -
      kvPvRente.summe / 12 -
      steuerGesamtLeibrenteFolge / 12,
    nettoZusammenMixMonat:
      gesetzlicheRenteMonat +
      mischRenteGesamt -
      kvPvRente.summe / 12 -
      steuerGesamtMixFolge / 12,
    besteuerungsanteilRente,
    teilkapitalSteuer,
    teilkapitalNetto: Math.max(0, teilkapital - teilkapitalSteuer),
    steuerpflichtigAuszahlplanJahr: steuerpflichtigPlanJahr,
    anteilGefoerdert,
    ungGewinnAnteil,
    kvPvRenteJahr: kvPvRente.summe,
    kvPvRenteMonat: kvPvRente.summe / 12,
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
