"use client";

import { r2 } from "@/lib/svg";

export interface Series {
  label: string;
  color: string;
  pts: Array<[number, number]>;
  dash?: string;
}

export interface Mark {
  x: number;
  y: number;
  label: string;
}

const W = 520;
const H = 280;
const M = { l: 48, r: 14, t: 12, b: 40 };

const ticks = (a: number, b: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Dependency-free SVG line chart. Colors come from CSS tokens. */
export function LineChart({
  series,
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  xFmt = (v) => String(+v.toFixed(2)),
  yFmt = (v) => String(+v.toFixed(2)),
  xTicks = 5,
  yTicks = 5,
  marks = [],
}: {
  series: Series[];
  xDomain: [number, number];
  yDomain: [number, number];
  xLabel: string;
  yLabel: string;
  xFmt?: (v: number) => string;
  yFmt?: (v: number) => string;
  xTicks?: number;
  yTicks?: number;
  marks?: Mark[];
}) {
  // Invalid inputs (a zero rating, a negative resistance, …) can give infinite
  // or NaN domains and points: draw nothing instead of broken SVG attributes.
  const finite = Number.isFinite;
  const domainsOk =
    [...xDomain, ...yDomain].every(finite) &&
    xDomain[1] > xDomain[0] &&
    yDomain[1] > yDomain[0];
  if (!domainsOk) {
    return (
      <p className="text-sm text-muted">
        No se puede graficar con estos datos.
      </p>
    );
  }
  const cleanSeries = series.map((s) => ({
    ...s,
    pts: s.pts.filter(([x, y]) => finite(x) && finite(y)),
  }));
  const cleanMarks = marks.filter((m) => finite(m.x) && finite(m.y));

  const sx = (x: number) =>
    r2(M.l + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (W - M.l - M.r));
  const sy = (y: number) =>
    r2(
      H -
        M.b -
        ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * (H - M.t - M.b),
    );
  const clampY = (y: number) => Math.min(yDomain[1], Math.max(yDomain[0], y));

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`${yLabel} en función de ${xLabel}`}
      >
        {ticks(yDomain[0], yDomain[1], yTicks).map((v) => (
          <g key={`y${v}`}>
            <line
              x1={M.l}
              x2={W - M.r}
              y1={sy(v)}
              y2={sy(v)}
              stroke="var(--border)"
            />
            <text
              x={M.l - 6}
              y={sy(v) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--muted)"
            >
              {yFmt(v)}
            </text>
          </g>
        ))}
        {ticks(xDomain[0], xDomain[1], xTicks).map((v) => (
          <text
            key={`x${v}`}
            x={sx(v)}
            y={H - M.b + 16}
            textAnchor="middle"
            fontSize="11"
            fill="var(--muted)"
          >
            {xFmt(v)}
          </text>
        ))}
        {yDomain[0] < 0 && yDomain[1] > 0 && (
          <line
            x1={M.l}
            x2={W - M.r}
            y1={sy(0)}
            y2={sy(0)}
            stroke="var(--muted)"
          />
        )}
        <text
          x={(M.l + W - M.r) / 2}
          y={H - 6}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          {xLabel}
        </text>
        <text
          transform={`translate(12 ${(M.t + H - M.b) / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          {yLabel}
        </text>
        {cleanSeries.map((s) => (
          <polyline
            key={s.label}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            strokeDasharray={s.dash}
            points={s.pts
              .map(
                ([x, y]) => `${sx(x).toFixed(1)},${sy(clampY(y)).toFixed(1)}`,
              )
              .join(" ")}
          />
        ))}
        {cleanMarks.map((m, i) => (
          <g key={`${m.label}-${i}`}>
            <circle
              cx={sx(m.x)}
              cy={sy(clampY(m.y))}
              r="4"
              fill="var(--foreground)"
            />
            <text
              x={sx(m.x)}
              y={sy(clampY(m.y)) - 9}
              textAnchor="middle"
              fontSize="11"
              fill="var(--foreground)"
            >
              {m.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {cleanSeries.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden>
              <line
                x1="0"
                x2="18"
                y1="3"
                y2="3"
                stroke={s.color}
                strokeWidth="2"
                strokeDasharray={s.dash}
              />
            </svg>
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
