"use client";

import type { Vec } from "@/lib/transformer";
import { r2 } from "@/lib/svg";

const SIZE = 300;
const C = SIZE / 2;
const R = 105;

/**
 * Star-equivalent voltage phasors of both sides. HV U is the 0° reference;
 * the LV set lags it by 30° per clock hour. Lengths are not to scale between
 * the two sides (only the directions matter).
 */
export function VectorGroupDiagram({
  voltagesHV,
  voltagesLV,
  hour,
}: {
  voltagesHV: Vec[];
  voltagesLV: Vec[];
  hour: number;
}) {
  if (
    [...voltagesHV, ...voltagesLV].some(
      (v) => !Number.isFinite(v[0]) || !Number.isFinite(v[1]),
    )
  ) {
    return (
      <p className="text-sm text-muted">
        No se puede dibujar el diagrama con estos datos.
      </p>
    );
  }
  const dir = (v: Vec): Vec => {
    const m = Math.hypot(v[0], v[1]) || 1;
    return [r2((v[0] / m) * R), r2((-v[1] / m) * R)];
  };
  const arrows = [
    ...voltagesHV.map((v, i) => ({
      d: dir(v),
      label: ["U", "V", "W"][i]!,
      color: "var(--accent)",
      len: 1,
    })),
    ...voltagesLV.map((v, i) => ({
      d: dir(v),
      label: ["u", "v", "w"][i]!,
      color: "var(--accent-3)",
      len: 0.72,
    })),
  ];
  // arc from U (0°) to u (clockwise = lagging)
  const lag = (hour * Math.PI) / 6;
  const r = 34;
  const arc =
    hour === 0
      ? ""
      : `M ${C + r} ${C} A ${r} ${r} 0 ${lag > Math.PI ? 1 : 0} 1 ${r2(C + r * Math.cos(lag))} ${r2(C + r * Math.sin(lag))}`;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-xs"
        role="img"
        aria-label={`Diagrama fasorial del grupo, hora ${hour}`}
      >
        <circle cx={C} cy={C} r={R + 8} fill="none" stroke="var(--border)" />
        {arrows.map((a) => {
          const x = C + a.d[0] * a.len;
          const y = C + a.d[1] * a.len;
          const ang = Math.atan2(a.d[1], a.d[0]);
          const h1: Vec = [
            x - 8 * Math.cos(ang - 0.4),
            y - 8 * Math.sin(ang - 0.4),
          ];
          const h2: Vec = [
            x - 8 * Math.cos(ang + 0.4),
            y - 8 * Math.sin(ang + 0.4),
          ];
          return (
            <g key={a.label}>
              <line
                x1={C}
                y1={C}
                x2={x}
                y2={y}
                stroke={a.color}
                strokeWidth="2.5"
              />
              <polygon
                points={`${x},${y} ${r2(h1[0])},${r2(h1[1])} ${r2(h2[0])},${r2(h2[1])}`}
                fill={a.color}
              />
              <text
                x={C + a.d[0] * (a.len + (a.len === 1 ? 0.14 : 0.16))}
                y={C + a.d[1] * (a.len + (a.len === 1 ? 0.14 : 0.16)) + 4}
                fontSize="13"
                textAnchor="middle"
                fill={a.color}
              >
                {a.label}
              </text>
            </g>
          );
        })}
        {arc && <path d={arc} fill="none" stroke="var(--muted)" />}
        <circle cx={C} cy={C} r="3" fill="var(--foreground)" />
      </svg>
      <figcaption className="text-xs text-muted">
        Alta tensión U, V, W y baja tensión u, v, w (tensiones de fase
        equivalentes). Hora {hour}: la BT atrasa {hour * 30}° respecto de la AT.
      </figcaption>
    </figure>
  );
}
