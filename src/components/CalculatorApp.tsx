"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AuszahlChart } from "@/components/AuszahlChart";
import { GrowthChart } from "@/components/GrowthChart";
import { MonthlySlider } from "@/components/MonthlySlider";
import {
  berechne,
  defaultEingaben,
  type Eingaben,
} from "@/lib/calculate";
import { BUNDESLAENDER } from "@/lib/constants";
import { clamp, formatEuro, formatPercent } from "@/lib/format";
import type { Foerderstatus } from "@/lib/foerderung";
import { jahrZuMonat, monatZuJahr } from "@/lib/slider";
import type { Beschaeftigung, Steuerklasse, Veranlagung } from "@/lib/tax";

const STEUERKLASSEN: { id: Steuerklasse; text: string }[] = [
  { id: "I", text: "I" },
  { id: "II", text: "II" },
  { id: "III", text: "III" },
  { id: "IV", text: "IV" },
  { id: "V", text: "V" },
  { id: "VI", text: "VI" },
];

export function CalculatorApp() {
  const [eingaben, setEingaben] = useState<Eingaben>(defaultEingaben);
  const [vergleichMitTeilkapital, setVergleichMitTeilkapital] = useState(true);
  const ergebnis = useMemo(() => berechne(eingaben), [eingaben]);
  const vergleich = vergleichMitTeilkapital
    ? ergebnis.endabrechnung.vergleich30
    : ergebnis.endabrechnung.vergleichOhne;

  function patch(partial: Partial<Eingaben>) {
    setEingaben((prev) => ({ ...prev, ...partial }));
  }

  const monatlich =
    eingaben.einkommenZeitraum === "monat"
      ? eingaben.einkommen
      : eingaben.einkommen / 12;
  const sparMonat = jahrZuMonat(eingaben.eigenbeitrag);
  const staatMonat = (ergebnis.grundzulage + ergebnis.kinderzulage) / 12;
  const zinseszins = ergebnis.renditeGesamt;
  const jahre = Math.max(0, eingaben.auszahlungsbeginn - eingaben.alter);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-10">
      <header className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-soft">
          Altersvorsorgedepot · ab 2027
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
          Was legt der Staat monatlich dazu?
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Orientierung nach den Regeln ab 2027. Keine Steuerberatung.
        </p>
      </header>

      <section className="card mb-4 p-4 md:p-5">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Field label="Alter">
            <NumberField
              value={eingaben.alter}
              min={16}
              max={69}
              onChange={(alter) => patch({ alter })}
            />
          </Field>
          <Field label="Steuerklasse">
            <select
              className="input"
              value={eingaben.steuerklasse}
              onChange={(e) => {
                const steuerklasse = e.target.value as Steuerklasse;
                const verheiratet = ["III", "IV", "V"].includes(steuerklasse);
                patch({
                  steuerklasse,
                  veranlagung: verheiratet ? "zusammen" : "einzel",
                });
              }}
            >
              {STEUERKLASSEN.map((klasse) => (
                <option key={klasse.id} value={klasse.id}>
                  {klasse.text}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label={
              eingaben.einkommenZeitraum === "monat"
                ? "Brutto / Monat"
                : "Brutto / Jahr"
            }
          >
            <div className="flex gap-1.5">
              <NumberField
                value={eingaben.einkommen}
                min={0}
                onChange={(einkommen) => patch({ einkommen })}
              />
              <select
                className="input w-[4.6rem] px-2"
                value={eingaben.einkommenZeitraum}
                onChange={(e) => {
                  const zeitraum = e.target.value as Eingaben["einkommenZeitraum"];
                  const aktuellJahr =
                    eingaben.einkommenZeitraum === "monat"
                      ? eingaben.einkommen * 12
                      : eingaben.einkommen;
                  patch({
                    einkommenZeitraum: zeitraum,
                    einkommen:
                      zeitraum === "monat"
                        ? Math.round(aktuellJahr / 12)
                        : aktuellJahr,
                  });
                }}
              >
                <option value="monat">Mo</option>
                <option value="jahr">Jahr</option>
              </select>
            </div>
          </Field>
          <Field label="Kinderzulage">
            <NumberField
              value={eingaben.kinderzulageAnzahl}
              min={0}
              max={10}
              onChange={(n) =>
                patch({
                  kinderzulageAnzahl: n,
                  kinder: Math.max(eingaben.kinder, n),
                })
              }
            />
          </Field>
          {eingaben.veranlagung === "zusammen" ? (
            <Field label="Jahresbrutto Partner">
              <NumberField
                value={eingaben.partnerEinkommen}
                min={0}
                onChange={(partnerEinkommen) => patch({ partnerEinkommen })}
              />
            </Field>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          {formatEuro(monatlich)} brutto im Monat · {formatEuro(monatlich * 12)} brutto im Jahr
        </p>

        <div className="mt-3 max-w-xs">
          <Field label="Gesetzliche Rente / Monat brutto">
            <NumberField
              value={eingaben.renteneinkommenMonat}
              min={0}
              onChange={(renteneinkommenMonat) => patch({ renteneinkommenMonat })}
            />
          </Field>
          <p className="mt-1 text-xs leading-5 text-ink-soft">
            Wichtig für später: Davon hängt die Einkommensteuer in der Rente ab.
          </p>
        </div>

        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">
            Weitere Angaben
          </summary>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Field label="Beschäftigung">
              <select
                className="input"
                value={eingaben.beschaeftigung}
                onChange={(e) => {
                  const beschaeftigung = e.target.value as Beschaeftigung;
                  patch({
                    beschaeftigung,
                    foerderstatus:
                      beschaeftigung === "sonstige" ? "keine" : "unmittelbar",
                  });
                }}
              >
                <option value="angestellt">angestellt</option>
                <option value="beamte">Beamtin / Beamter</option>
                <option value="selbststaendig">selbstständig</option>
                <option value="minijob">Minijob mit RV-Pflicht</option>
                <option value="sonstige">nicht selbst förderberechtigt</option>
              </select>
            </Field>
            {eingaben.beschaeftigung === "beamte" ? (
              <p className="text-xs leading-5 text-ink-soft md:col-span-2">
                Bei Beamtinnen und Beamten zieht der Rechner keine private
                Krankenversicherung ab, weil der Beitrag ohne Angabe unbekannt
                ist. Die Steuerersparnis kann deshalb höher ausfallen.
              </p>
            ) : null}
            {eingaben.beschaeftigung === "selbststaendig" ? (
              <p className="text-xs leading-5 text-ink-soft md:col-span-2">
                Für Selbstständige nimmt der Rechner die freiwillige gesetzliche
                Krankenversicherung zum ermäßigten Satz ohne Krankengeld plus
                volle Pflegeversicherung an. Eine private Absicherung kann
                anders ausfallen.
              </p>
            ) : null}
            <Field label="Förderstatus">
              <select
                className="input"
                value={eingaben.foerderstatus}
                onChange={(e) =>
                  patch({ foerderstatus: e.target.value as Foerderstatus })
                }
              >
                <option value="unmittelbar">unmittelbar</option>
                <option value="mittelbar">mittelbar über Ehepartner</option>
                <option value="keine">nicht förderberechtigt</option>
              </select>
            </Field>
            <Field label="Veranlagung">
              <select
                className="input"
                value={eingaben.veranlagung}
                onChange={(e) =>
                  patch({ veranlagung: e.target.value as Veranlagung })
                }
              >
                <option value="einzel">Einzelveranlagung</option>
                <option value="zusammen">Zusammenveranlagung</option>
              </select>
            </Field>
            <Field label="Kinder im Haushalt">
              <NumberField
                value={eingaben.kinder}
                min={0}
                max={10}
                onChange={(kinder) => patch({ kinder })}
              />
            </Field>
            <Field label="Bundesland">
              <select
                className="input"
                value={eingaben.bundesland}
                onChange={(e) =>
                  patch({
                    bundesland: e.target.value as Eingaben["bundesland"],
                  })
                }
              >
                {BUNDESLAENDER.map((land) => (
                  <option key={land.id} value={land.id}>
                    {land.name}
                  </option>
                ))}
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input
                type="checkbox"
                checked={eingaben.kirchensteuer}
                onChange={(e) => patch({ kirchensteuer: e.target.checked })}
              />
              Kirchensteuerpflichtig
            </label>
            {eingaben.foerderstatus === "mittelbar" ? (
              <Field label="Eigenbeitrag der unmittelbar berechtigten Person / Jahr">
                <NumberField
                  value={eingaben.partnerBeitrag}
                  min={0}
                  max={6840}
                  onChange={(partnerBeitrag) => patch({ partnerBeitrag })}
                />
              </Field>
            ) : null}
            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input
                type="checkbox"
                checked={eingaben.zveManuell}
                onChange={(e) => patch({ zveManuell: e.target.checked })}
              />
              zu versteuerndes Einkommen selbst eintragen
            </label>
            {eingaben.zveManuell ? (
              <>
                <Field label="Dein zvE">
                  <NumberField
                    value={eingaben.zveWert}
                    min={0}
                    onChange={(zveWert) => patch({ zveWert })}
                  />
                </Field>
                {eingaben.veranlagung === "zusammen" ? (
                  <Field label="zvE Partner">
                    <NumberField
                      value={eingaben.partnerZveWert}
                      min={0}
                      onChange={(partnerZveWert) => patch({ partnerZveWert })}
                    />
                  </Field>
                ) : null}
              </>
            ) : null}
          </div>
        </details>
      </section>

      <section className="mb-4">
        <p className="text-sm text-ink-soft">
          Vermögen mit {eingaben.auszahlungsbeginn} · brutto im Vertrag
        </p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
          {formatEuro(ergebnis.kapitalMit67)}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          davon {formatEuro(zinseszins)} Zinseszins in {jahre} Jahren. Die
          Steuer kommt erst bei der Auszahlung.
        </p>
        <div className="mt-4">
          <GrowthChart punkte={ergebnis.projektion} />
        </div>
        <div
          className={`mt-4 grid gap-2 ${
            ergebnis.wiederanlageGesamt > 0 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"
          }`}
        >
          <MiniStat
            label="Einzahlungen"
            value={`${formatEuro(ergebnis.eingezahltGesamt)} im Vertrag`}
          />
          {ergebnis.wiederanlageGesamt > 0 ? (
            <MiniStat
              label="Erstattung wiederangelegt"
              value={`${formatEuro(ergebnis.wiederanlageGesamt)} im Vertrag`}
            />
          ) : null}
          <MiniStat
            label="Zulagen"
            value={`${formatEuro(ergebnis.zulagenGesamt)} im Vertrag`}
          />
          <MiniStat
            label="Zinseszins"
            value={`${formatEuro(zinseszins)} brutto`}
          />
        </div>
      </section>

      <section className="mb-4">
        <MonthlySlider
          monat={sparMonat}
          staatMonat={staatMonat}
          onChange={(monat) => patch({ eigenbeitrag: monatZuJahr(monat) })}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <MiniStat
            label="Dein Beitrag"
            value={`${formatEuro(sparMonat)} Einzahlung / Monat`}
          />
          <MiniStat
            label="Staat"
            value={`+${formatEuro(staatMonat)} Zulage / Monat`}
          />
          <MiniStat
            label="Im Vertrag"
            value={`${formatEuro(sparMonat + staatMonat)} Einzahlung + Zulage / Monat`}
          />
          <MiniStat
            label="Steuerersparnis / Jahr"
            value={`${formatEuro(ergebnis.zusaetzlicheErstattung)} Erstattung`}
          />
        </div>
        {ergebnis.bonus > 0 ? (
          <p className="mt-2 text-sm text-ink-soft">
            Zusätzlich einmalig {formatEuro(ergebnis.bonus)} Berufseinsteigerbonus
            im ersten Jahr.
          </p>
        ) : null}
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <div className="grid gap-5 md:grid-cols-2">
          <PercentControl
            label="Erwartete Rendite pro Jahr"
            value={eingaben.rendite}
            min={0}
            max={0.3}
            step={0.001}
            onChange={(rendite) => patch({ rendite })}
          />
          <PercentControl
            label="Kosten pro Jahr"
            value={eingaben.kosten}
            min={0}
            max={0.02}
            step={0.0005}
            onChange={(kosten) => patch({ kosten })}
          />
        </div>

        <div className="mt-5">
          <p className="text-xs font-medium text-ink-soft">Beginn der Auszahlung</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[65, 66, 67, 68, 69, 70].map((alter) => (
              <button
                key={alter}
                type="button"
                onClick={() => patch({ auszahlungsbeginn: alter })}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  eingaben.auszahlungsbeginn === alter
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink"
                }`}
              >
                {alter}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-5 text-ink-soft">
            Mit 67 ist der häufigste Start, gesetzlich fest ist das Alter aber
            nicht. Die Auszahlungsphase darf frühestens mit 65 und spätestens
            mit 70 beginnen. Früher geht es nur, wenn schon vorher eine
            gesetzliche Altersrente oder eine vergleichbare Versorgung läuft.
            Späterer Beginn lässt das Kapital länger steuerfrei arbeiten.
          </p>
        </div>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Förderung und Steuer</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <MiniStat label="Grundzulage / Jahr" value={formatEuro(ergebnis.grundzulage)} />
          <MiniStat label="Kinderzulage / Jahr" value={formatEuro(ergebnis.kinderzulage)} />
          <MiniStat
            label="Steuerersparnis / Jahr"
            value={`${formatEuro(ergebnis.zusaetzlicheErstattung)} Erstattung`}
          />
        </div>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          {ergebnis.guenstigerpruefung === "sonderausgaben"
            ? "Der Sonderausgabenabzug ist günstiger als die Zulage allein."
            : ergebnis.guenstigerpruefung === "zulage"
              ? "Die Zulage ist günstiger oder gleich hoch."
              : "Keine Förderung in diesem Szenario."}{" "}
          Gesamter Fördervorteil {formatEuro(ergebnis.gesamteFoerderung)} im Jahr.
          zvE {formatEuro(ergebnis.zve)}, Grenzbelastung etwa{" "}
          {formatPercent(ergebnis.grenzsteuersatz)}.
        </p>

        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">
            So wird gerechnet
          </summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-ink-soft">
            <li>
              Unter 120 € Eigenbeitrag im Jahr gibt es keine Zulage. Aktuell{" "}
              {formatEuro(eingaben.eigenbeitrag)} = {formatEuro(sparMonat)} Einzahlung im Monat.
            </li>
            <li>
              Stufe 1: {formatEuro(Math.min(eingaben.eigenbeitrag, 360))} × 50 %
              = {formatEuro(Math.min(eingaben.eigenbeitrag, 360) * 0.5)}.
            </li>
            <li>Stufe 2: der Teil zwischen 360 € und 1.800 € × 25 %.</li>
            <li>
              Kinderzulage 1 € je Euro, höchstens 300 € je Kind. Bonus nur unter 25.
            </li>
            <li>
              Monatlich vom Staat: ({formatEuro(ergebnis.grundzulage)} +{" "}
              {formatEuro(ergebnis.kinderzulage)}) / 12 = {formatEuro(staatMonat)}.
            </li>
            <li>
              Sonderausgaben {formatEuro(ergebnis.sonderausgaben)} = geförderter
              Eigenbeitrag plus Grund- und Kinderzulage. Der Berufseinsteigerbonus
              bleibt bei der Günstigerprüfung außen vor.
            </li>
            {ergebnis.zveSchritte.map((schritt) => (
              <li key={schritt.label}>
                {schritt.label}: {formatEuro(schritt.betrag)}
              </li>
            ))}
            <li>
              Steuer ohne Abzug {formatEuro(ergebnis.steuerOhne.summe)}, mit Abzug{" "}
              {formatEuro(ergebnis.steuerMit.summe)}. Differenz{" "}
              {formatEuro(ergebnis.steuerersparnis)}. Liegt sie über der Zulage,
              erstattet das Finanzamt den Mehrbetrag.
            </li>
            <li>
              Jedes Jahr: Kapital + Einzahlung
              {ergebnis.wiederanlageGesamt > 0 ? " + wiederangelegte Erstattung" : ""}{" "}
              + Zulage, darauf Nettorendite{" "}
              {formatPercent(eingaben.rendite - eingaben.kosten)}. Zinseszins ist
              der Zuwachs auf Einzahlungen
              {ergebnis.wiederanlageGesamt > 0 ? ", wiederangelegte Erstattung" : ""}{" "}
              und Zulagen: {formatEuro(zinseszins)}.
            </li>
            <li>
              Vergleich normales Depot nach Abgeltungsteuer: etwa{" "}
              {formatEuro(ergebnis.kapitalUngefoerdert)} netto.
            </li>
            <li>
              Auszahlplan: Restkapital bleibt angelegt. Start-Rate{" "}
              {formatEuro(ergebnis.auszahlung.restkapital)} × 80 % /{" "}
              {ergebnis.auszahlung.auszahlplanMonate} ={" "}
              {formatEuro(ergebnis.auszahlung.auszahlplanRateVoll, true)} brutto.
              Alle drei Jahre neu. Mit {eingaben.auszahlplanEnde} Rest{" "}
              {formatEuro(ergebnis.auszahlung.restAuszahlung)} brutto.
            </li>
          </ol>
        </details>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Steuerersparnis über die Jahre</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Die zusätzliche Steuererstattung kommt einmal im Jahr über die
          Einkommensteuererklärung. Hier ist sie über die Ansparzeit
          hochgerechnet. Die Zulage ist darin nicht enthalten, sie liegt schon
          im Vertrag.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
          <MiniStat
            label="Pro Jahr"
            value={formatEuro(ergebnis.zusaetzlicheErstattung)}
          />
          <MiniStat
            label={`Über ${jahre} Jahre`}
            value={formatEuro(ergebnis.erstattungenGesamt)}
          />
          <MiniStat
            label="Kapital mit Reinvestition"
            value={`${formatEuro(ergebnis.kapitalMitReinvest)} brutto`}
          />
        </div>
        <div className="mt-3">
          <Field label="Potenzielle Reinvestierung">
            <select
              className="input"
              value={eingaben.erstattungWiederanlegen ? "anlegen" : "behalten"}
              onChange={(e) =>
                patch({
                  erstattungWiederanlegen: e.target.value === "anlegen",
                })
              }
            >
              <option value="behalten">Erstattung behalten</option>
              <option value="anlegen">Erstattung wieder anlegen</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          {eingaben.erstattungWiederanlegen
            ? `Die Erstattung fließt jedes Jahr zurück in den Vertrag. Das Kapital mit ${eingaben.auszahlungsbeginn} steigt dadurch von ${formatEuro(ergebnis.kapitalOhneReinvest)} auf ${formatEuro(ergebnis.kapitalMitReinvest)} brutto.`
            : `Ohne Reinvestition bleiben ${formatEuro(ergebnis.erstattungenGesamt)} als Erstattung bei dir. Würdest du sie wieder anlegen, läge das Kapital mit ${eingaben.auszahlungsbeginn} bei ${formatEuro(ergebnis.kapitalMitReinvest)} statt ${formatEuro(ergebnis.kapitalOhneReinvest)} brutto.`}
        </p>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Lohnt sich das?</h2>
        <div className="mt-3">
          <p className="text-xs font-medium text-ink-soft">Auszahlung im Vergleich</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setVergleichMitTeilkapital(true)}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                vergleichMitTeilkapital
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink"
              }`}
            >
              30 % direkt
            </button>
            <button
              type="button"
              onClick={() => setVergleichMitTeilkapital(false)}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                vergleichMitTeilkapital
                  ? "border-line bg-white text-ink"
                  : "border-ink bg-ink text-white"
              }`}
            >
              Ohne 30 %
            </button>
          </div>
        </div>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
          <p className="border-b border-line bg-muted px-3 py-2 text-xs leading-5 text-ink-soft">
            {vergleichMitTeilkapital
              ? `Annahme: Mit ${eingaben.auszahlungsbeginn} werden 30 % direkt ausgezahlt. Beide Seiten mit Zins bis ${eingaben.auszahlungsbeginn}.`
              : `Annahme: Mit ${eingaben.auszahlungsbeginn} wird nichts auf einmal ausgezahlt. Beide Seiten mit Zins bis ${eingaben.auszahlungsbeginn}.`}
          </p>
          <table className="w-full text-left text-xs">
            <thead className="bg-muted text-ink-soft">
              <tr>
                <th className="px-3 py-2 font-medium"></th>
                <th className="px-3 py-2 font-medium">Depot</th>
                <th className="px-3 py-2 font-medium">Privat</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <td className="px-3 py-2 text-ink-soft">Selbst eingezahlt</td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(ergebnis.endabrechnung.eingezahlt)}
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(ergebnis.endabrechnung.eingezahlt)}
                </td>
              </tr>
              <tr className="border-t border-line">
                <td className="px-3 py-2 text-ink-soft">Staat zahlt ein</td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(ergebnis.endabrechnung.foerderungVomStaat)}
                </td>
                <td className="px-3 py-2 tabular-nums">{formatEuro(0)}</td>
              </tr>
              <tr className="border-t border-line">
                <td className="px-3 py-2 text-ink-soft">
                  Mit Zins bis {eingaben.auszahlungsbeginn}
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(ergebnis.endabrechnung.kapital)}
                  <span className="mt-0.5 block text-ink-soft">brutto</span>
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(ergebnis.endabrechnung.privatBrutto)}
                  <span className="mt-0.5 block text-ink-soft">brutto</span>
                </td>
              </tr>
              {vergleichMitTeilkapital ? (
                <>
                  <tr className="border-t border-line">
                    <td className="px-3 py-2 text-ink-soft">
                      30 % mit {eingaben.auszahlungsbeginn}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(vergleich.depotEinmal)}
                      <span className="mt-0.5 block text-ink-soft">brutto</span>
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(vergleich.privatEinmal)}
                      <span className="mt-0.5 block text-ink-soft">brutto</span>
                    </td>
                  </tr>
                  <tr className="border-t border-line bg-muted">
                    <td className="px-3 py-2 font-medium">
                      Steuer auf diese 30 %
                    </td>
                    <td className="px-3 py-2 font-medium tabular-nums">
                      {formatEuro(vergleich.depotSteuerEinmal)}
                      <span className="mt-0.5 block font-normal text-ink-soft">
                        mit {formatEuro(eingaben.renteneinkommenMonat)} Rente
                      </span>
                    </td>
                    <td className="px-3 py-2 font-medium tabular-nums">
                      {formatEuro(vergleich.privatSteuerEinmal)}
                      <span className="mt-0.5 block font-normal text-ink-soft">
                        Abgeltungsteuer
                      </span>
                    </td>
                  </tr>
                  <tr className="border-t border-line">
                    <td className="px-3 py-2 font-medium">
                      Netto aus den 30 %
                    </td>
                    <td className="px-3 py-2 font-medium tabular-nums">
                      {formatEuro(vergleich.depotNettoEinmal)}
                    </td>
                    <td className="px-3 py-2 font-medium tabular-nums">
                      {formatEuro(vergleich.privatNettoEinmal)}
                    </td>
                  </tr>
                </>
              ) : null}
              {vergleichMitTeilkapital ? (
                <tr className="border-t border-line">
                  <td className="px-3 py-2 text-ink-soft">Rest im Topf</td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatEuro(vergleich.depotRest)}
                    <span className="mt-0.5 block text-ink-soft">brutto</span>
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {formatEuro(vergleich.privatRest)}
                    <span className="mt-0.5 block text-ink-soft">brutto</span>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-ink-soft">
          {vergleichMitTeilkapital
            ? `Die restlichen 70 % bleiben angelegt und werden bis ${eingaben.auszahlplanEnde} ausgezahlt. Privat nimmst du dir denselben Anteil raus wie aus dem Altersdepot. Die Steuer beim Depot hängt von der gesetzlichen Rente ab, aktuell ${formatEuro(eingaben.renteneinkommenMonat)} brutto im Monat.`
            : `Das ganze Kapital bleibt angelegt und wird bis ${eingaben.auszahlplanEnde} ausgezahlt. Privat nimmst du dir denselben Anteil raus wie aus dem Altersdepot. Die Steuer beim Depot hängt von der gesetzlichen Rente ab, aktuell ${formatEuro(eingaben.renteneinkommenMonat)} brutto im Monat.`}
        </p>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
          <p className="border-b border-line bg-muted px-3 py-2 text-xs leading-5 text-ink-soft">
            {`Beide Seiten zahlen bis ${eingaben.auszahlplanEnde} denselben Anteil aus.`}
          </p>
          <table className="w-full text-left text-xs">
            <thead className="bg-muted text-ink-soft">
              <tr>
                <th className="px-3 py-2 font-medium"></th>
                <th className="px-3 py-2 font-medium">Depot</th>
                <th className="px-3 py-2 font-medium">Privat</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <td className="px-3 py-2 text-ink-soft">
                  Auszahlung bis {eingaben.auszahlplanEnde}
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(vergleich.depotAuszahlungBisEnde)}
                  <span className="mt-0.5 block text-ink-soft">brutto</span>
                </td>
                <td className="px-3 py-2 tabular-nums">
                  {formatEuro(vergleich.privatAuszahlungBisEnde)}
                  <span className="mt-0.5 block text-ink-soft">brutto</span>
                </td>
              </tr>
              <tr className="border-t border-line bg-muted">
                <td className="px-3 py-2 font-medium">Staat nimmt Steuer</td>
                <td className="px-3 py-2 font-medium tabular-nums">
                  {formatEuro(vergleich.depotSteuerBisEnde)}
                  <span className="mt-0.5 block font-normal text-ink-soft">
                    auf die ganze Auszahlung
                  </span>
                </td>
                <td className="px-3 py-2 font-medium tabular-nums">
                  {formatEuro(vergleich.privatSteuerBisEnde)}
                  <span className="mt-0.5 block font-normal text-ink-soft">
                    Abgeltungsteuer
                  </span>
                </td>
              </tr>
              <tr className="border-t border-line">
                <td className="px-3 py-2 font-medium">Überbleibt</td>
                <td className="px-3 py-2 font-medium tabular-nums">
                  {formatEuro(vergleich.depotNettoBisEnde)}
                </td>
                <td className="px-3 py-2 font-medium tabular-nums">
                  {formatEuro(vergleich.privatNettoBisEnde)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 rounded-2xl border border-line bg-muted px-4 py-4">
          <p className="text-xs text-ink-soft">Unterm Strich</p>
          <p
            className={`mt-1 text-lg font-semibold leading-7 ${
              vergleich.vorteilNachSteuer >= 0 ? "text-staat" : "text-ink"
            }`}
          >
            {vergleich.vorteilNachSteuer >= 0
              ? `Ja, es lohnt sich. Nach Steuer bleiben bis ${eingaben.auszahlplanEnde} im Depot ${formatEuro(vergleich.depotNettoBisEnde)}.`
              : `Nach Steuer bleibt bis ${eingaben.auszahlplanEnde} privat mehr übrig.`}
          </p>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            {vergleichMitTeilkapital
              ? `Mit ${eingaben.auszahlungsbeginn} kommen aus den 30 % im Depot ${formatEuro(vergleich.depotNettoEinmal)} netto, privat ${formatEuro(vergleich.privatNettoEinmal)} netto. Bis ${eingaben.auszahlplanEnde} nimmt der Staat vom Depot ${formatEuro(vergleich.depotSteuerBisEnde)}, danach bleiben ${formatEuro(vergleich.depotNettoBisEnde)}. Privat nimmt der Staat ${formatEuro(vergleich.privatSteuerBisEnde)} Abgeltungsteuer, danach bleiben ${formatEuro(vergleich.privatNettoBisEnde)}. Das sind ${
                  vergleich.vorteilNachSteuer >= 0 ? "Plus" : "Minus"
                } ${formatEuro(Math.abs(vergleich.vorteilNachSteuer))} für das Depot.${
                  ergebnis.endabrechnung.erstattungBehalten > 0
                    ? ` Die ${formatEuro(ergebnis.endabrechnung.erstattungBehalten)} behaltene Steuererstattung steckt in den ${formatEuro(vergleich.depotNettoBisEnde)}.`
                    : ""
                }`
              : `Bis ${eingaben.auszahlplanEnde} nimmt der Staat vom Depot ${formatEuro(vergleich.depotSteuerBisEnde)}, danach bleiben ${formatEuro(vergleich.depotNettoBisEnde)}. Privat nimmt der Staat ${formatEuro(vergleich.privatSteuerBisEnde)} Abgeltungsteuer, danach bleiben ${formatEuro(vergleich.privatNettoBisEnde)}. Das sind ${
                  vergleich.vorteilNachSteuer >= 0 ? "Plus" : "Minus"
                } ${formatEuro(Math.abs(vergleich.vorteilNachSteuer))} für das Depot.${
                  ergebnis.endabrechnung.erstattungBehalten > 0
                    ? ` Die ${formatEuro(ergebnis.endabrechnung.erstattungBehalten)} behaltene Steuererstattung steckt in den ${formatEuro(vergleich.depotNettoBisEnde)}.`
                    : ""
                }`}
          </p>
        </div>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Auszahlung nach {eingaben.auszahlungsbeginn}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Mit {eingaben.auszahlungsbeginn} liegen{" "}
          {formatEuro(ergebnis.endabrechnung.kapital)} brutto im Topf. Davon
          hast du selbst {formatEuro(ergebnis.endabrechnung.eingezahlt)}{" "}
          eingezahlt.
          {ergebnis.wiederanlageGesamt > 0
            ? ` Dazu kommen ${formatEuro(ergebnis.wiederanlageGesamt)} wiederangelegte Steuererstattung.`
            : ""}{" "}
          Der Rest sind Zulagen und Zinsen.{" "}
          {ergebnis.auszahlung.teilkapital > 0
            ? `Davon kannst du ${formatEuro(ergebnis.auszahlung.teilkapital)} brutto einmalig entnehmen. Der Rest von ${formatEuro(ergebnis.auszahlung.restkapital)} brutto läuft über ${ergebnis.auszahlung.auszahlplanMonate} Monate.`
            : `Der Auszahlplan zahlt dieses Kapital brutto über ${ergebnis.auszahlung.auszahlplanMonate} Monate aus.`}{" "}
          Das Restkapital bleibt angelegt. Jeden Monat geht nur die Rate raus.
          Deshalb wächst der Topf weiter, und die Summe aller Auszahlungen kann
          höher sein als der Topf mit {eingaben.auszahlungsbeginn}. Die Rate
          startet mit 80 % des Kapitals geteilt durch die Restmonate und wird
          alle drei Jahre neu gesetzt.
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl bg-muted">
          <AbrechnungZeile
            label={`Topf mit ${eingaben.auszahlungsbeginn}`}
            value={`${formatEuro(ergebnis.endabrechnung.kapital)} brutto`}
          />
          <AbrechnungZeile
            label={`Zinsen während der Auszahlung bis ${eingaben.auszahlplanEnde}`}
            value={`+ ${formatEuro(ergebnis.endabrechnung.zinsenInAuszahlung)} brutto`}
          />
          <AbrechnungZeile
            label="Brutto ausgezahlt"
            value={formatEuro(ergebnis.endabrechnung.auszahlplanBruttoGesamt, true)}
          />
          <AbrechnungZeile
            label="Steuer auf diese Auszahlungen"
            value={`− ${formatEuro(ergebnis.endabrechnung.steuerAufDepotGesamt)}`}
          />
          <AbrechnungZeile
            label="Netto aus dem Auszahlplan"
            value={`${formatEuro(ergebnis.endabrechnung.auszahlplanNettoGesamt)} netto`}
            strong
          />
        </div>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Die {formatEuro(ergebnis.endabrechnung.zinsenInAuszahlung)} sind
          Zinsen auf das Restkapital. Mit {eingaben.auszahlungsbeginn} liegen{" "}
          {formatEuro(ergebnis.endabrechnung.kapital)} brutto im Vertrag.
          {ergebnis.auszahlung.teilkapital > 0
            ? ` Nach der Teilauszahlung bleiben ${formatEuro(ergebnis.auszahlung.restkapital)} brutto.`
            : ""}{" "}
          Die erste Rate ist{" "}
          {formatEuro(ergebnis.auszahlung.auszahlplanRateVoll, true)} brutto im
          Monat, nach Steuer auf das Depot etwa{" "}
          {formatEuro(ergebnis.auszahlung.nettoAuszahlplanMonat, true)} netto.
          Auf den Rest kommen weiter{" "}
          {formatPercent(Math.max(0, eingaben.rendite - eingaben.kosten))}{" "}
          Zinsen. Am Ende mit {eingaben.auszahlplanEnde} wird das Restkapital
          von {formatEuro(ergebnis.auszahlung.restAuszahlung)} brutto
          ausgezahlt.
        </p>
        <div className="mt-4">
          <p className="text-sm font-medium">
            Geldfluss von {eingaben.auszahlungsbeginn} bis{" "}
            {eingaben.auszahlplanEnde}
          </p>
          <p className="mt-1 text-sm leading-6 text-ink-soft">
            Jedes Jahr bleibt das Geld im Topf angelegt. Entnommen wird nur die
            Monatsrate. Alle drei Jahre wird die Rate aus dem dann vorhandenen
            Kapital neu gerechnet. Topf, Zinsen, Rate und Auszahlung sind hier
            brutto, vor Steuer.
          </p>
          <div className="mt-3">
            <AuszahlChart
              jahre={ergebnis.auszahlung.geldfluss}
              startAlter={eingaben.auszahlungsbeginn}
              endeAlter={eingaben.auszahlplanEnde}
            />
          </div>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[36rem] text-left text-xs">
              <thead className="bg-muted text-ink-soft">
                <tr>
                  <th className="px-3 py-2 font-medium">Alter</th>
                  <th className="px-3 py-2 font-medium">Topf Anfang brutto</th>
                  <th className="px-3 py-2 font-medium">Zinsen brutto</th>
                  <th className="px-3 py-2 font-medium">Rate / Monat brutto</th>
                  <th className="px-3 py-2 font-medium">Auszahlung brutto</th>
                  <th className="px-3 py-2 font-medium">Topf Ende brutto</th>
                </tr>
              </thead>
              <tbody>
                {ergebnis.auszahlung.geldfluss.map((jahr) => (
                  <tr key={jahr.alter} className="border-t border-line">
                    <td className="px-3 py-2 tabular-nums">{jahr.alter}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(jahr.kapitalStart)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(jahr.zinsen)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(jahr.rateMonat, true)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(jahr.auszahlungJahr + jahr.restAuszahlung)}
                    </td>
                    <td className="px-3 py-2 tabular-nums">
                      {formatEuro(jahr.kapitalEnde)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs leading-5 text-ink-soft">
            Im letzten Jahr enthält die Auszahlung die Monatsraten und das
            Restkapital von {formatEuro(ergebnis.auszahlung.restAuszahlung)}{" "}
            brutto. Danach ist der Topf leer. Die Steuer auf diese
            Bruttobeträge steht oben.
          </p>
        </div>
        <div className="mt-3 rounded-2xl bg-muted px-3 py-3">
          <p className="text-xs text-ink-soft">Steuer im Alter</p>
          <p className="mt-1 text-sm leading-6">
            Die {formatEuro(ergebnis.endabrechnung.kapital)} brutto werden nicht
            komplett auf einmal versteuert.{" "}
            {ergebnis.auszahlung.teilkapital > 0
              ? `Im ersten Jahr kommen das Teilkapital von ${formatEuro(ergebnis.auszahlung.teilkapital)} brutto und die Raten dazu. Danach zählen nur noch die Raten. Am Anfang sind das ${formatEuro(ergebnis.endabrechnung.auszahlplanBruttoJahr, true)} brutto im Jahr, später mehr, weil die Rate neu gesetzt wird.`
              : `Jedes Jahr kommen nur die Raten dazu. Am Anfang sind das ${formatEuro(ergebnis.endabrechnung.auszahlplanBruttoJahr, true)} brutto, später mehr, weil die Rate neu gesetzt wird.`}{" "}
            Zusammen mit {formatEuro(ergebnis.auszahlung.gesetzlicheRenteMonat)}{" "}
            gesetzlicher Rente brutto, nach Abzug von{" "}
            {formatEuro(ergebnis.auszahlung.kvPvRenteJahr)} Kranken- und
            Pflegeversicherung auf diese Rente, liegt das zu versteuernde
            Einkommen in den laufenden Jahren bei etwa{" "}
            {formatEuro(ergebnis.endabrechnung.zveImAlter)}.
            Der Spitzensteuersatz von 42 % beginnt bei{" "}
            {formatEuro(ergebnis.endabrechnung.spitzensteuersatzAb)}. Auf die
            laufende Depot-Auszahlung zahlst du deshalb etwa{" "}
            {formatPercent(ergebnis.endabrechnung.steuerSatzAufDepot)}, das
            sind {formatEuro(ergebnis.endabrechnung.steuerJahr)} im Jahr und{" "}
            {formatEuro(ergebnis.endabrechnung.steuerAufDepotGesamt)} über{" "}
            {ergebnis.endabrechnung.auszahlplanJahre} Jahre inklusive der
            Steuer auf ein Teilkapital.
          </p>
        </div>
        <div className="mt-3 rounded-2xl bg-muted px-3 py-3">
          <p className="text-xs text-ink-soft">Zusammenrechnung Staat</p>
          <p className="mt-1 text-sm leading-6">
            Vom Staat kommen über die Jahre{" "}
            {formatEuro(ergebnis.endabrechnung.foerderungVomStaat)}:{" "}
            {formatEuro(ergebnis.endabrechnung.zulagen)} Zulagen im Vertrag und{" "}
            {formatEuro(ergebnis.erstattungenGesamt)} Steuererstattung. Nach
            Steuer bleiben aus dem Auszahlplan etwa{" "}
            {formatEuro(ergebnis.endabrechnung.auszahlplanNettoGesamt)} netto
            {ergebnis.endabrechnung.erstattungBehalten > 0
              ? `, zusammen mit der behaltenen Erstattung ${formatEuro(ergebnis.endabrechnung.gesamtZurueck)} netto`
              : ""}
            . Selbst eingezahlt hast du {formatEuro(ergebnis.endabrechnung.eingezahlt)}.
            Dasselbe eigene Geld in einem normalen Depot läge mit{" "}
            {eingaben.auszahlungsbeginn} nach Abgeltungsteuer bei etwa{" "}
            {formatEuro(ergebnis.endabrechnung.vergleichNormalesDepot)} netto. Im
            Auszahlplan stecken zusätzlich die Zinsen bis{" "}
            {eingaben.auszahlplanEnde}.
          </p>
          <p className="mt-2 text-sm font-semibold leading-6">
            {ergebnis.endabrechnung.vorteilGegenueberDepot >= 0
              ? `Unterm Strich bleibt ein Plus von etwa ${formatEuro(ergebnis.endabrechnung.vorteilGegenueberDepot)} gegenüber dem normalen Depot.`
              : `Unterm Strich bleibt ein Minus von etwa ${formatEuro(Math.abs(ergebnis.endabrechnung.vorteilGegenueberDepot))} gegenüber dem normalen Depot.`}
          </p>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <Field label={`Teilkapital ${formatPercent(eingaben.teilkapitalQuote)}`}>
            <input
              type="range"
              min={0}
              max={0.3}
              step={0.01}
              value={eingaben.teilkapitalQuote}
              onChange={(e) =>
                patch({ teilkapitalQuote: Number(e.target.value) })
              }
            />
          </Field>
          <Field label={`Auszahlplan bis ${eingaben.auszahlplanEnde}`}>
            <input
              type="range"
              min={85}
              max={100}
              step={1}
              value={eingaben.auszahlplanEnde}
              onChange={(e) =>
                patch({ auszahlplanEnde: Number(e.target.value) })
              }
            />
          </Field>
          <Field label="Gesetzliche Rente / Monat brutto">
            <NumberField
              value={eingaben.renteneinkommenMonat}
              min={0}
              onChange={(renteneinkommenMonat) => patch({ renteneinkommenMonat })}
            />
          </Field>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <MiniStat
            label="Gesetzliche Rente"
            value={`${formatEuro(ergebnis.auszahlung.gesetzlicheRenteMonat)} / Monat brutto`}
          />
          <MiniStat
            label="Auszahlplan + Rente"
            value={`${formatEuro(ergebnis.auszahlung.zusammenAuszahlplanMonat, true)} / Monat brutto am Anfang`}
          />
          <MiniStat
            label="Zusammen netto"
            value={`${formatEuro(ergebnis.auszahlung.nettoZusammenAuszahlplanMonat, true)} / Monat netto am Anfang`}
          />
        </div>
        {ergebnis.auszahlung.teilkapital > 0 ? (
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Zusammen netto gilt für die laufenden Monate nach Einkommensteuer
            und nach Kranken- und Pflegeversicherung auf die gesetzliche Rente.
            Das Teilkapital von{" "}
            {formatEuro(ergebnis.auszahlung.teilkapital)} brutto kommt einmal
            dazu und wird im ersten Jahr versteuert: Steuer etwa{" "}
            {formatEuro(ergebnis.auszahlung.teilkapitalSteuer)}, netto etwa{" "}
            {formatEuro(ergebnis.auszahlung.teilkapitalNetto)}.
          </p>
        ) : null}
        <h3 className="mt-4 text-sm font-medium">Diese Auszahlungswege hast du</h3>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <Path
            title="Auszahlplan"
            amount={`${formatEuro(ergebnis.auszahlung.auszahlplanRateVoll, true)} / Monat brutto am Anfang`}
            netto={`${formatEuro(ergebnis.auszahlung.nettoAuszahlplanMonat, true)} / Monat netto nach Steuer auf das Depot`}
            text={`Das Restkapital bleibt angelegt. Jeden Monat geht nur die Rate raus. Die erste Rate ist 80 % des Kapitals geteilt durch ${ergebnis.auszahlung.auszahlplanMonate} Monate. Alle drei Jahre wird sie neu gesetzt. Am Ende mit ${eingaben.auszahlplanEnde} kommt das Restkapital von ${formatEuro(ergebnis.auszahlung.restAuszahlung)} brutto dazu. Was vorher übrig bleibt, ist vererbbar. Nach dem Ende gibt es keine weiteren Zahlungen. Zusammen mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenAuszahlplanMonat, true)} brutto im Monat am Anfang, nach Steuer und Kranken-/Pflegeversicherung der gesetzlichen Rente etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenAuszahlplanMonat, true)} netto im Monat.`}
          />
          <Path
            title="Leibrente"
            amount={`${formatEuro(ergebnis.auszahlung.leibrente, true)} / Monat brutto`}
            netto={`${formatEuro(ergebnis.auszahlung.nettoLeibrenteMonat, true)} / Monat netto nach Steuer auf das Depot`}
            text={`Das Kapital wird in eine lebenslange Rente umgewandelt. Du bekommst jeden Monat denselben Betrag, solange du lebst. Dafür ist das Kapital danach in der Regel nicht mehr vererbbar. Die Rate hier ist eine Illustration mit 1 % Rechnungszins. Zusammen mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenLeibrenteMonat, true)} brutto, nach Steuer und Kranken-/Pflegeversicherung der gesetzlichen Rente in den laufenden Monaten etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenLeibrenteMonat, true)} netto im Monat.`}
          />
          <Path
            title="80 / 20 Mix"
            amount={`${formatEuro(ergebnis.auszahlung.mischRenteFest, true)} + ${formatEuro(ergebnis.auszahlung.mischRenteVariabelStart, true)} / Monat brutto`}
            netto={`${formatEuro(ergebnis.auszahlung.nettoMixMonat, true)} / Monat netto nach Steuer auf das Depot`}
            text={`80 % des Kapitals werden zur festen Leibrente, die restlichen 20 % bleiben angelegt und zahlen lebenslang einen schwankenden Betrag. Zusammen ${formatEuro(ergebnis.auszahlung.mischRenteGesamt, true)} brutto aus dem Depot, mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenMixMonat, true)} brutto, nach Steuer und Kranken-/Pflegeversicherung der gesetzlichen Rente in den laufenden Monaten etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenMixMonat, true)} netto im Monat.`}
          />
          <Path
            title="Bis 30 % auf einmal"
            amount={`${formatEuro(ergebnis.auszahlung.teilkapital)} brutto`}
            netto={
              ergebnis.auszahlung.teilkapital > 0
                ? `${formatEuro(ergebnis.auszahlung.teilkapitalNetto)} netto nach Steuer`
                : undefined
            }
            text={
              ergebnis.auszahlung.teilkapital > 0
                ? `Zu Beginn der Auszahlung darfst du bis zu 30 % auf einmal entnehmen. Aktuell ${formatEuro(ergebnis.auszahlung.teilkapital)} brutto. Geförderte Beträge werden im ersten Jahr voll versteuert, zusammen mit Rente und den laufenden Raten. Steuer auf das Teilkapital etwa ${formatEuro(ergebnis.auszahlung.teilkapitalSteuer)}, netto etwa ${formatEuro(ergebnis.auszahlung.teilkapitalNetto)}. Der Rest läuft über einen der drei Wege oben.`
                : "Zu Beginn der Auszahlung darfst du bis zu 30 % auf einmal entnehmen. Dieser Betrag wird im ersten Jahr versteuert. Der Rest läuft über einen der drei Wege oben."
            }
          />
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">
            Steuer in der Auszahlungsphase
          </summary>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Geförderte Leistungen werden mit dem persönlichen Steuersatz
            versteuert, zusammen mit der gesetzlichen Rente. Von der
            gesetzlichen Rente sind aktuell etwa{" "}
            {formatPercent(ergebnis.auszahlung.besteuerungsanteilRente)}{" "}
            steuerpflichtig. Beiträge über 1.800 € im Jahr sind ungefördert:
            beim Auszahlplan zählt dann nur der Ertrag, oft zur Hälfte, bei
            der Leibrente der Ertragsanteil. Aktuell sind etwa{" "}
            {formatPercent(ergebnis.auszahlung.anteilGefoerdert)} des Kapitals
            gefördert. Auf die gesetzliche Rente gehen im Jahr etwa{" "}
            {formatEuro(ergebnis.auszahlung.kvPvRenteJahr)} an Kranken- und
            Pflegeversicherung. Diese Beiträge mindern das zu versteuernde
            Einkommen. Auf dem zertifizierten Depot selbst fallen in der
            Auszahlung keine Kranken- und Pflegebeiträge an. In den laufenden
            Jahren zahlst du auf gesetzliche Rente plus Auszahlplan etwa{" "}
            {formatEuro(
              ergebnis.auszahlung.gesetzlicheRenteMonat * 12 +
                ergebnis.auszahlung.auszahlplanRateVoll * 12 -
                ergebnis.auszahlung.kvPvRenteJahr -
                ergebnis.auszahlung.nettoZusammenAuszahlplanMonat * 12,
            )}{" "}
            Einkommensteuer. Davon entfallen etwa{" "}
            {formatEuro(ergebnis.auszahlung.steuerAuszahlungFolgejahr)}{" "}
            zusätzlich auf die Depot-Auszahlung.
            {ergebnis.auszahlung.teilkapital > 0
              ? ` Im ersten Jahr kommt die Steuer auf das Teilkapital dazu, zusammen etwa ${formatEuro(ergebnis.auszahlung.steuerAuszahlungJahr)} zusätzlich auf das Depot.`
              : ""}{" "}
            Über den ganzen Auszahlplan sind das etwa{" "}
            {formatEuro(ergebnis.endabrechnung.steuerAufDepotGesamt)}.
          </p>
        </details>
      </section>

      <footer className="pb-8 text-xs leading-5 text-ink-soft">
        Quellen: BMF-FAQ 25.11.2026, BaFin, § 32a EStG Tarif 2026, SV-Werte 2027.
        Keine Anlage-, Steuer- oder Rechtsberatung.
      </footer>
    </div>
  );
}

function PercentControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-ink-soft">{label}</span>
        <label className="flex items-center gap-1">
          <NumberField
            value={Number((value * 100).toFixed(1))}
            min={min * 100}
            max={max * 100}
            decimals={1}
            className="w-[4.6rem] px-2 py-1 text-right"
            onChange={(prozent) => onChange(clamp(prozent / 100, min, max))}
          />
          <span className="text-xs text-ink-soft">%</span>
        </label>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function NumberField({
  value,
  min,
  max,
  decimals = 0,
  className = "",
  onChange,
}: {
  value: number;
  min: number;
  max?: number;
  decimals?: number;
  className?: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(() => formatDraft(value, decimals));
  const inputRef = useRef<HTMLInputElement>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    if (document.activeElement === inputRef.current) return;
    setDraft(formatDraft(value, decimals));
  }, [value, decimals]);

  function commit(raw: string) {
    const parsed = parseDraft(raw, decimals);
    const next = clamp(
      parsed ?? value,
      min,
      max ?? Number.POSITIVE_INFINITY,
    );
    const rounded = roundTo(next, decimals);
    onChange(rounded);
    setDraft(formatDraft(rounded, decimals));
  }

  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    function leaveField(event: Event) {
      const input = inputRef.current;
      if (!input) return;
      const field = input.closest("label") ?? input;
      if (event.target instanceof Node && field.contains(event.target)) return;
      if (draftRef.current === formatDraft(value, decimals)) return;
      commitRef.current(draftRef.current);
    }

    document.addEventListener("pointerdown", leaveField, true);
    document.addEventListener("focusin", leaveField, true);
    return () => {
      document.removeEventListener("pointerdown", leaveField, true);
      document.removeEventListener("focusin", leaveField, true);
    };
  }, [value, decimals]);

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={decimals > 0 ? "decimal" : "numeric"}
      autoComplete="off"
      spellCheck={false}
      className={`input ${className}`}
      value={draft}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const raw = e.target.value;
        if (!isDraft(raw, decimals)) return;
        setDraft(raw);
        const parsed = parseDraft(raw, decimals);
        if (parsed === null) return;
        if (parsed < min || (max !== undefined && parsed > max)) return;
        onChange(roundTo(parsed, decimals));
      }}
      onBlur={(e) => commit(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}

function isDraft(raw: string, decimals: number): boolean {
  if (raw === "") return true;
  return decimals > 0 ? /^\d*[,.]?\d*$/.test(raw) : /^\d*$/.test(raw);
}

function parseDraft(raw: string, decimals: number): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "" || trimmed === ".") return null;
  const parsed = decimals > 0 ? Number(trimmed) : Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatDraft(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = decimals > 0 ? roundTo(value, decimals) : Math.round(value);
  return String(rounded).replace(".", ",");
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

function AbrechnungZeile({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line px-3 py-2.5 last:border-b-0">
      <p className="text-sm text-ink-soft">{label}</p>
      <p
        className={`shrink-0 tabular-nums ${strong ? "text-base font-semibold" : "text-sm font-semibold"}`}
      >
        {value}
      </p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted px-3 py-2.5">
      <p className="text-[11px] text-ink-soft">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function Path({
  title,
  amount,
  netto,
  text,
}: {
  title: string;
  amount: string;
  netto?: string;
  text: string;
}) {
  return (
    <article className="rounded-2xl bg-muted px-3 py-3">
      <p className="text-xs text-ink-soft">{title}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{amount}</p>
      {netto ? (
        <p className="mt-0.5 text-sm font-medium tabular-nums text-staat">
          {netto}
        </p>
      ) : null}
      <p className="mt-1 text-xs leading-5 text-ink-soft">{text}</p>
    </article>
  );
}
