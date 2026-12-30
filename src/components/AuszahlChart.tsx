"use client";

import type { AuszahlJahr } from "@/lib/projektion";
import { formatEuro } from "@/lib/format";

type Props = {
  jahre: AuszahlJahr[];
  startAlter: number;
  endeAlter: number;
};

export function AuszahlChart({ jahre, startAlter, endeAlter }: Props) {
  if (jahre.length < 2) {
    return (
      <p className="text-sm text-ink-soft">
        Für den Geldfluss braucht es mindestens zwei Auszahlungsjahre.
      </p>
    );
  }

  const width = 720;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 8 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxKapital = Math.max(...jahre.map((jahr) => jahr.kapitalStart), 1);

  const x = (index: number) =>
    pad.left + (index / (jahre.length - 1)) * innerW;
  const yKapital = (value: number) =>
    pad.top + innerH - (value / maxKapital) * innerH;

  const kapitalLinie = jahre
    .map((jahr, index) => `${x(index)},${yKapital(jahr.kapitalStart)}`)
    .join(" ");
  const flaeche = `${x(0)},${yKapital(0)} ${kapitalLinie} ${x(jahre.length - 1)},${yKapital(0)}`;
  const last = jahre[jahre.length - 1];

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Geldfluss im Auszahlplan von ${startAlter} bis ${endeAlter}`}
      >
        <polygon points={flaeche} fill="#e8f5ee" />
        <polyline
          fill="none"
          stroke="#0f7a43"
          strokeWidth="2"
          points={kapitalLinie}
        />
        <text x={pad.left} y={height - 8} fill="#6f6f6f" fontSize="12">
          {startAlter}
        </text>
        <text
          x={width - pad.right}
          y={height - 8}
          fill="#6f6f6f"
          fontSize="12"
          textAnchor="end"
        >
          {endeAlter} · Rest {formatEuro(last.restAuszahlung)} brutto
        </text>
      </svg>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft">
        <Legend
          color="#0f7a43"
          label={`Kapital im Topf brutto, Start ${formatEuro(jahre[0].kapitalStart)}`}
        />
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
