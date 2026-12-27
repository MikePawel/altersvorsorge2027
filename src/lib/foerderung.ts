import { FOERDERUNG } from "./constants";

export type Foerderstatus = "unmittelbar" | "mittelbar" | "keine";

export function grundzulageUnmittelbar(eigenbeitrag: number): number {
  if (eigenbeitrag < FOERDERUNG.mindestbeitrag) return 0;
  const stufe1 = Math.min(eigenbeitrag, FOERDERUNG.stufe1Grenze);
  const stufe2 = Math.min(
    Math.max(eigenbeitrag - FOERDERUNG.stufe1Grenze, 0),
    FOERDERUNG.stufe2Grenze - FOERDERUNG.stufe1Grenze,
  );
  return stufe1 * FOERDERUNG.stufe1Satz + stufe2 * FOERDERUNG.stufe2Satz;
}

export function grundzulageMittelbar(
  eigenerBeitrag: number,
  partnerBeitrag: number,
): number {
  if (eigenerBeitrag < FOERDERUNG.mindestbeitrag) return 0;
  return Math.min(
    FOERDERUNG.mittelbarMaxGrundzulage,
    grundzulageUnmittelbar(partnerBeitrag),
  );
}

export function kinderzulage(
  eigenerBeitrag: number,
  beitragsbasis: number,
  kinderMitZulage: number,
): number {
  if (eigenerBeitrag < FOERDERUNG.mindestbeitrag || kinderMitZulage <= 0) {
    return 0;
  }
  const gefoerdert = Math.min(
    Math.max(0, beitragsbasis),
    FOERDERUNG.sonderausgabenEigenanteil,
  );
  const proKind = Math.min(
    FOERDERUNG.kinderzulageProKind,
    gefoerdert * FOERDERUNG.kinderzulageSatz,
  );
  return proKind * kinderMitZulage;
}

export function berufseinsteigerbonus(
  alter: number,
  status: Foerderstatus,
  eigenbeitrag: number,
): number {
  if (status !== "unmittelbar") return 0;
  if (alter >= FOERDERUNG.berufseinsteigerAlter) return 0;
  if (eigenbeitrag < FOERDERUNG.mindestbeitrag) return 0;
  return FOERDERUNG.berufseinsteigerbonus;
}

export function zulagenanspruch(params: {
  eigenbeitrag: number;
  status: Foerderstatus;
  kinderMitZulage: number;
  alter: number;
  partnerBeitrag: number;
}): {
  grundzulage: number;
  kinderzulage: number;
  bonus: number;
  summe: number;
  gefoerderterEigenbeitrag: number;
  ungefoerderterEigenbeitrag: number;
} {
  const eigen = Math.min(
    Math.max(0, params.eigenbeitrag),
    FOERDERUNG.maxEinzahlung,
  );
  const gefoerdert = Math.min(eigen, FOERDERUNG.sonderausgabenEigenanteil);
  const ungefoerdert = Math.max(0, eigen - FOERDERUNG.sonderausgabenEigenanteil);

  if (params.status === "keine") {
    return {
      grundzulage: 0,
      kinderzulage: 0,
      bonus: 0,
      summe: 0,
      gefoerderterEigenbeitrag: 0,
      ungefoerderterEigenbeitrag: eigen,
    };
  }

  const grund =
    params.status === "mittelbar"
      ? grundzulageMittelbar(eigen, params.partnerBeitrag)
      : grundzulageUnmittelbar(eigen);
  const kinder =
    params.status === "unmittelbar"
      ? kinderzulage(eigen, eigen, params.kinderMitZulage)
      : params.status === "mittelbar"
        ? kinderzulage(eigen, params.partnerBeitrag, params.kinderMitZulage)
        : 0;
  const bonus = berufseinsteigerbonus(params.alter, params.status, eigen);

  return {
    grundzulage: grund,
    kinderzulage: kinder,
    bonus,
    summe: grund + kinder + bonus,
    gefoerderterEigenbeitrag: gefoerdert,
    ungefoerderterEigenbeitrag: ungefoerdert,
  };
}

export function sonderausgabenAbzug(
  eigenbeitrag: number,
  zulagen: number,
  status: Foerderstatus,
): number {
  if (status !== "unmittelbar") return 0;
  return Math.min(eigenbeitrag, FOERDERUNG.sonderausgabenEigenanteil) + zulagen;
}
