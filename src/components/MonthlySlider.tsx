"use client";

import { useCallback, useRef, useState } from "react";
import {
  SPAR_MARKEN,
  SPAR_MAX,
  SPAR_MIN,
  SPAR_MITTE,
  anteilZuMonat,
  monatZuAnteil,
  naechsteStufe,
  snapMonat,
} from "@/lib/slider";
import { formatEuro } from "@/lib/format";

type Props = {
  monat: number;
  staatMonat: number;
  onChange: (monat: number) => void;
};

export function MonthlySlider({ monat, staatMonat, onChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [zieht, setZieht] = useState(false);
  const wert = snapMonat(monat);
  const anteil = monatZuAnteil(wert);

  const setzen = useCallback(
    (next: number) => {
      const snapped = snapMonat(next);
      if (snapped === wert) return;
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(snapped === SPAR_MITTE || snapped === 30 ? 14 : 8);
      }
      onChange(snapped);
    },
    [onChange, wert],
  );

  const ausPointer = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const t = (clientX - rect.left) / rect.width;
      setzen(anteilZuMonat(t));
    },
    [setzen],
  );

  return (
    <div className="rounded-[28px] border border-line bg-white px-5 py-6 shadow-[0_10px_40px_rgba(0,0,0,0.04)] md:px-7">
      <p className="text-center text-[15px] font-medium text-ink">
        Wie viel möchtest du monatlich sparen?
      </p>
      <p
        className={`mt-4 text-center text-5xl font-semibold tracking-tight tabular-nums transition-transform duration-150 ${zieht ? "scale-[1.03]" : ""}`}
      >
        {formatEuro(wert)}
      </p>
      <p className="mt-1 text-center text-xs text-ink-soft">
        deine Einzahlung / Monat
      </p>
      <p className="mt-2 text-center text-[15px] font-medium text-staat">
        +{formatEuro(staatMonat)} vom Staat / Monat
      </p>

      <div
        ref={trackRef}
        className="relative mt-7 h-11 cursor-pointer touch-none select-none"
        onPointerDown={(event) => {
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            /* Capture ist optional, der Sprung auf den Wert bleibt. */
          }
          setZieht(true);
          ausPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (!zieht) return;
          ausPointer(event.clientX);
        }}
        onPointerUp={() => setZieht(false)}
        onPointerCancel={() => setZieht(false)}
      >
        <div className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 overflow-hidden rounded-full bg-muted">
          <div
            className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-150 ease-out"
            style={{ width: `${anteil * 100}%` }}
          />
          {SPAR_MARKEN.map((marke) => {
            const pct = monatZuAnteil(marke);
            const aktiv = marke <= wert;
            const betont = marke === SPAR_MITTE;
            return (
              <span
                key={marke}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  betont ? "h-2 w-2" : "h-1.5 w-1.5"
                } ${aktiv ? "bg-white/80" : "bg-ink/20"}`}
                style={{ left: `${pct * 100}%` }}
              />
            );
          })}
        </div>
        <button
          type="button"
          role="slider"
          aria-label="Monatliche Sparrate"
          aria-valuemin={SPAR_MIN}
          aria-valuemax={SPAR_MAX}
          aria-valuenow={wert}
          aria-valuetext={`${wert} Euro, plus ${Math.round(staatMonat)} Euro vom Staat`}
          className={`absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line bg-white shadow-[0_4px_14px_rgba(0,0,0,0.16)] outline-none transition-[left,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ink ${
            zieht ? "scale-110" : ""
          }`}
          style={{ left: `${anteil * 100}%` }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              setzen(naechsteStufe(wert, 1));
            }
            if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              setzen(naechsteStufe(wert, -1));
            }
            if (event.key === "Home") {
              event.preventDefault();
              setzen(SPAR_MIN);
            }
            if (event.key === "End") {
              event.preventDefault();
              setzen(SPAR_MAX);
            }
          }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs text-ink-soft">
        <span>10 €</span>
        <span>150 €</span>
        <span>570 €</span>
      </div>
    </div>
  );
}
