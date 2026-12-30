"use client";

import type { JahresPunkt } from "@/lib/projektion";
import { formatEuro } from "@/lib/format";

type Props = {
  punkte: JahresPunkt[];
};

export function GrowthChart({ punkte }: Props) {
  if (punkte.length < 2) {
    return (
      <p className="text-sm text-ink-soft">
        Mit dem aktuellen Alter beginnt die Auszahlung bereits. Es gibt keine
        Ansparphase mehr.
      </p>
    );
  }

  const width = 720;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 8 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxKapital = Math.max(...punkte.map((p) => p.kapital), 1);

  const x = (index: number) =>
    pad.left + (index / (punkte.length - 1)) * innerW;
  const y = (value: number) =>
    pad.top + innerH - (value / maxKapital) * innerH;

  const area = (
    key: "eingezahltKumuliert" | "wiederanlageKumuliert" | "zulagenKumuliert" | "kapital",
  ) => {
    const top = punkte
      .map((p, i) => {
        const value =
          key === "kapital"
            ? p.kapital
            : key === "zulagenKumuliert"
              ? p.eingezahltKumuliert +
                p.wiederanlageKumuliert +
                p.zulagenKumuliert
              : key === "wiederanlageKumuliert"
                ? p.eingezahltKumuliert + p.wiederanlageKumuliert
                : p.eingezahltKumuliert;
        return `${x(i)},${y(value)}`;
      })
      .join(" ");
    const last = punkte.length - 1;
    return `${x(0)},${y(0)} ${top} ${x(last)},${y(0)}`;
  };

  const last = punkte[punkte.length - 1];
  const zinseszins = Math.max(
    0,
    last.kapital -
      last.eingezahltKumuliert -
      last.wiederanlageKumuliert -
      last.zulagenKumuliert,
  );

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Kapitalentwicklung bis zum Auszahlungsbeginn"
      >
        <polygon points={area("kapital")} fill="#e8f5ee" />
        <polygon points={area("zulagenKumuliert")} fill="#d9d9d9" />
        {last.wiederanlageKumuliert > 0 ? (
          <polygon points={area("wiederanlageKumuliert")} fill="#8a8a8a" />
        ) : null}
        <polygon points={area("eingezahltKumuliert")} fill="#111111" />
        <polyline
          fill="none"
          stroke="#0f7a43"
          strokeWidth="2"
          points={punkte.map((p, i) => `${x(i)},${y(p.kapital)}`).join(" ")}
        />
        <text x={pad.left} y={height - 8} fill="#6f6f6f" fontSize="12">
          heute
        </text>
        <text
          x={width - pad.right}
          y={height - 8}
          fill="#6f6f6f"
          fontSize="12"
          textAnchor="end"
        >
          {last.alter} · {formatEuro(last.kapital)} brutto
        </text>
      </svg>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft">
        <Legend color="#111111" label={`Einzahlungen ${formatEuro(last.eingezahltKumuliert)}`} />
        {last.wiederanlageKumuliert > 0 ? (
          <Legend
            color="#8a8a8a"
            label={`Erstattung wiederangelegt ${formatEuro(last.wiederanlageKumuliert)}`}
          />
        ) : null}
        <Legend color="#d9d9d9" label={`Zulagen ${formatEuro(last.zulagenKumuliert)}`} />
        <Legend color="#e8f5ee" label={`Zinseszins ${formatEuro(zinseszins)}`} />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="inline-block h-2.5 w-2.5 rounded-sm border border-line"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}
