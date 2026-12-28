/** Förderregeln der privaten Altersvorsorge ab 1. Januar 2027 (Altersvorsorgereformgesetz). */
export const FOERDERUNG = {
  mindestbeitrag: 120,
  stufe1Grenze: 360,
  stufe1Satz: 0.5,
  stufe2Grenze: 1800,
  stufe2Satz: 0.25,
  maxGrundzulage: 540,
  kinderzulageProKind: 300,
  kinderzulageSatz: 1,
  berufseinsteigerbonus: 200,
  berufseinsteigerAlter: 25,
  maxEinzahlung: 6840,
  mittelbarMaxGrundzulage: 175,
  sonderausgabenEigenanteil: 1800,
} as const;

/**
 * Einkommensteuertarif 2026 nach § 32a EStG.
 * Das Einkommensteuerreformgesetz 2027 war zum Jahresende 2026 nicht beschlossen;
 * die Lohnabrechnung startet 2027 zunächst mit dem Programmablaufplan 2026.
 */
export const EST_2026 = {
  grundfreibetrag: 12348,
  zone1Ende: 17799,
  zone2Ende: 69878,
  zone3Ende: 277825,
  arbeitnehmerPauschbetrag: 1230,
  sonderausgabenPauschbetrag: 36,
  entlastungAlleinerziehend: 4260,
  entlastungWeiteresKind: 240,
} as const;

export const SOLI_2026 = {
  freigrenzeEinzel: 20350,
  freigrenzeSplitting: 40700,
  satz: 0.055,
  milderung: 0.119,
} as const;

/** Sozialversicherung 2027 (Stand Kabinett / DRV, Dezember 2026). */
export const SV_2027 = {
  rvSatzAn: 0.093,
  rvSatzAnMinijob: 0.036,
  avSatzAn: 0.013,
  kvSatzAn: 0.0875, // 7,3 % + halber durchschnittlicher Zusatzbeitrag 2,9 %
  kvSatzErmaessigt: 0.14,
  kvZusatzDurchschnitt: 0.029,
  kvKrankengeldKuerzung: 0.04,
  kvSatzRentner: 0.0875, // 7,3 % + halber Zusatzbeitrag, ohne Krankengeldkürzung
  pvSatzBasis: 0.036,
  pvSatzKinderlos: 0.045,
  bbgRvAvJahr: 106200,
  bbgKvPvJahr: 76500,
  bbgKvPvMonat: 6375,
  bezugsgroesseMonat: 4130,
} as const;

export const AUSZAHLUNG = {
  fruehestesAlter: 65,
  spaetestesAlter: 70,
  regelalter: 67,
  auszahlplanMindestalter: 85,
  teilkapitalQuote: 0.3,
  auszahlplanMindestanteil: 0.8,
  auszahlplanNeuberechnungJahre: 3,
} as const;

export const BUNDESLAENDER = [
  { id: "BW", name: "Baden-Württemberg", kirchensteuer: 0.08 },
  { id: "BY", name: "Bayern", kirchensteuer: 0.08 },
  { id: "BE", name: "Berlin", kirchensteuer: 0.09 },
  { id: "BB", name: "Brandenburg", kirchensteuer: 0.09 },
  { id: "HB", name: "Bremen", kirchensteuer: 0.09 },
  { id: "HH", name: "Hamburg", kirchensteuer: 0.09 },
  { id: "HE", name: "Hessen", kirchensteuer: 0.09 },
  { id: "MV", name: "Mecklenburg-Vorpommern", kirchensteuer: 0.09 },
  { id: "NI", name: "Niedersachsen", kirchensteuer: 0.09 },
  { id: "NW", name: "Nordrhein-Westfalen", kirchensteuer: 0.09 },
  { id: "RP", name: "Rheinland-Pfalz", kirchensteuer: 0.09 },
  { id: "SL", name: "Saarland", kirchensteuer: 0.09 },
  { id: "SN", name: "Sachsen", kirchensteuer: 0.09 },
  { id: "ST", name: "Sachsen-Anhalt", kirchensteuer: 0.09 },
  { id: "SH", name: "Schleswig-Holstein", kirchensteuer: 0.09 },
  { id: "TH", name: "Thüringen", kirchensteuer: 0.09 },
] as const;

export type BundeslandId = (typeof BUNDESLAENDER)[number]["id"];
