"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  const ergebnis = useMemo(() => berechne(eingaben), [eingaben]);

  function patch(partial: Partial<Eingaben>) {
    setEingaben((prev) => ({ ...prev, ...partial }));
  }

  const monatlich =
    eingaben.einkommenZeitraum === "monat"
      ? eingaben.einkommen
      : eingaben.einkommen / 12;
  const sparMonat = jahrZuMonat(eingaben.eigenbeitrag);
  const staatMonat = Math.round(
    (ergebnis.grundzulage + ergebnis.kinderzulage) / 12,
  );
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
          {formatEuro(monatlich)} im Monat · {formatEuro(monatlich * 12)} im Jahr
        </p>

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
        <p className="text-sm text-ink-soft">Vermögen mit {eingaben.auszahlungsbeginn}</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
          {formatEuro(ergebnis.kapitalMit67)}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          davon {formatEuro(zinseszins)} Zinseszins in {jahre} Jahren
        </p>
        <div className="mt-4">
          <GrowthChart punkte={ergebnis.projektion} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniStat label="Einzahlungen" value={formatEuro(ergebnis.eingezahltGesamt)} />
          <MiniStat label="Zulagen" value={formatEuro(ergebnis.zulagenGesamt)} />
          <MiniStat label="Zinseszins" value={formatEuro(zinseszins)} />
        </div>
      </section>

      <section className="mb-4">
        <MonthlySlider
          monat={sparMonat}
          staatMonat={staatMonat}
          onChange={(monat) => patch({ eigenbeitrag: monatZuJahr(monat) })}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <MiniStat label="Dein Beitrag" value={`${formatEuro(sparMonat)} / Monat`} />
          <MiniStat label="Staat" value={`+${formatEuro(staatMonat)} / Monat`} />
          <MiniStat
            label="Im Vertrag"
            value={`${formatEuro(sparMonat + staatMonat)} / Monat`}
          />
          <MiniStat
            label="Steuerersparnis / Jahr"
            value={formatEuro(ergebnis.zusaetzlicheErstattung)}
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

        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={eingaben.erstattungWiederanlegen}
            onChange={(e) =>
              patch({ erstattungWiederanlegen: e.target.checked })
            }
          />
          Steuererstattung wieder in den Vertrag legen
        </label>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Förderung und Steuer</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <MiniStat label="Grundzulage / Jahr" value={formatEuro(ergebnis.grundzulage)} />
          <MiniStat label="Kinderzulage / Jahr" value={formatEuro(ergebnis.kinderzulage)} />
          <MiniStat
            label="Steuerersparnis / Jahr"
            value={formatEuro(ergebnis.zusaetzlicheErstattung)}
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
              {formatEuro(eingaben.eigenbeitrag)} = {formatEuro(sparMonat)} im Monat.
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
              Jedes Jahr: Kapital + Einzahlung + Zulage, darauf Nettorendite{" "}
              {formatPercent(eingaben.rendite - eingaben.kosten)}. Zinseszins ist
              der Zuwachs auf Einzahlungen und Zulagen: {formatEuro(zinseszins)}.
            </li>
            <li>
              Vergleich normales Depot nach Abgeltungsteuer: etwa{" "}
              {formatEuro(ergebnis.kapitalUngefoerdert)} netto.
            </li>
          </ol>
        </details>
      </section>

      <section className="card mb-4 p-4 md:p-5">
        <h2 className="text-lg font-semibold">Auszahlung nach {eingaben.auszahlungsbeginn}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Ab hier geht es nicht mehr ums Ansparen, sondern darum, wie das
          angesparte Kapital später ausgezahlt wird. Die gesetzliche Rente ist
          dein Einkommen aus der Rentenversicherung. Sie kommt zu der
          Depot-Auszahlung dazu und erhöht damit das zu versteuernde Einkommen
          im Alter. Deshalb ändern sich Netto und Gesamteinkommen, sobald du
          den Rentenbetrag änderst.
        </p>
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
          <Field label="Gesetzliche Rente / Monat">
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
            value={`${formatEuro(ergebnis.auszahlung.gesetzlicheRenteMonat)} / Monat`}
          />
          <MiniStat
            label="Auszahlplan + Rente"
            value={`${formatEuro(ergebnis.auszahlung.zusammenAuszahlplanMonat)} brutto`}
          />
          <MiniStat
            label="Zusammen netto"
            value={`${formatEuro(ergebnis.auszahlung.nettoZusammenAuszahlplanMonat)} / Monat`}
          />
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <Path
            title="Auszahlplan"
            amount={formatEuro(ergebnis.auszahlung.auszahlplanRateVoll)}
            text={`Das Kapital wird über einen festen Zeitraum ausgezahlt, mindestens bis 85. Aktuell ${ergebnis.auszahlung.auszahlplanMonate} Monate. Die Rate kann sich alle paar Jahre ändern. Was übrig bleibt, ist vererbbar. Nach dem Ende gibt es keine weiteren Zahlungen. Zusammen mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenAuszahlplanMonat)} brutto, nach Steuer etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenAuszahlplanMonat)} im Monat.`}
          />
          <Path
            title="Leibrente"
            amount={formatEuro(ergebnis.auszahlung.leibrente)}
            text={`Das Kapital wird in eine lebenslange Rente umgewandelt. Du bekommst jeden Monat denselben Betrag, solange du lebst. Dafür ist das Kapital danach in der Regel nicht mehr vererbbar. Die Rate hier ist eine Illustration mit 1 % Rechnungszins. Zusammen mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenLeibrenteMonat)} brutto, nach Steuer etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenLeibrenteMonat)} im Monat.`}
          />
          <Path
            title="80 / 20 Mix"
            amount={`${formatEuro(ergebnis.auszahlung.mischRenteFest)} + ${formatEuro(ergebnis.auszahlung.mischRenteVariabelStart)}`}
            text={`80 % des Kapitals werden zur festen Leibrente, die restlichen 20 % bleiben angelegt und zahlen lebenslang einen schwankenden Betrag. Zusammen ${formatEuro(ergebnis.auszahlung.mischRenteGesamt)} aus dem Depot, mit der gesetzlichen Rente ${formatEuro(ergebnis.auszahlung.zusammenMixMonat)} brutto, nach Steuer etwa ${formatEuro(ergebnis.auszahlung.nettoZusammenMixMonat)} im Monat.`}
          />
          <Path
            title="Bis 30 % auf einmal"
            amount={formatEuro(ergebnis.auszahlung.teilkapital)}
            text="Zu Beginn der Auszahlung darfst du bis zu 30 % auf einmal entnehmen. Dieser Betrag wird im ersten Jahr voll versteuert. Der Rest läuft über einen der drei Wege oben."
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
            steuerpflichtig. Grobe Steuer auf gesetzliche Rente plus
            Auszahlplan im ersten Jahr:{" "}
            {formatEuro(
              (ergebnis.auszahlung.zusammenAuszahlplanMonat -
                ergebnis.auszahlung.nettoZusammenAuszahlplanMonat) *
                12,
            )}
            . Davon entfallen etwa{" "}
            {formatEuro(ergebnis.auszahlung.steuerAuszahlungJahr)} zusätzlich
            auf die Depot-Auszahlung.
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
  text,
}: {
  title: string;
  amount: string;
  text: string;
}) {
  return (
    <article className="rounded-2xl bg-muted px-3 py-3">
      <p className="text-xs text-ink-soft">{title}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{amount}</p>
      <p className="mt-1 text-xs leading-5 text-ink-soft">{text}</p>
    </article>
  );
}
