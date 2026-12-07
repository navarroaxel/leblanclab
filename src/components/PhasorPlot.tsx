"use client";

import type { Vec } from "@/lib/transformer";
import { r2 } from "@/lib/svg";

const W = 420;
const H = 300;
const PAD = 38;

export interface PhasorArrow {
  label: string;
  /** the vector itself; the arrow goes from `from` (default: the origin) to `from + vec` */
  vec: Vec;
  from?: Vec;
  /** where the label goes: the tip (default) or the middle of the arrow */
  labelAt?: "tip" | "mid";
  color: string;
  dash?: string;
}

const start = (a: PhasorArrow): Vec => a.from ?? [0, 0];
const tip = (a: PhasorArrow): Vec => [
  start(a)[0] + a.vec[0],
  start(a)[1] + a.vec[1],
];

/**
 * Generic phasor diagram: arrows (from the origin unless `from` is given),
 * fitted to the viewBox with the same scale on both axes (real axis to the
 * right, imaginary up).
 */
export function PhasorPlot({
  arrows,
  caption,
  ariaLabel,
}: {
  arrows: PhasorArrow[];
  caption?: string;
  ariaLabel: string;
}) {
  if (
    arrows.some((a) => [...a.vec, ...start(a)].some((v) => !Number.isFinite(v)))
  ) {
    return (
      <p className="text-sm text-muted">
        No se puede dibujar el diagrama con estos datos.
      </p>
    );
  }
  const xs = [0, ...arrows.flatMap((a) => [start(a)[0], tip(a)[0]])];
  const ys = [0, ...arrows.flatMap((a) => [start(a)[1], tip(a)[1]])];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(
    (W - 2 * PAD) / (maxX - minX || 1),
    (H - 2 * PAD) / (maxY - minY || 1),
  );
  const tx = (x: number) =>
    r2(PAD + (x - minX) * scale + (W - 2 * PAD - (maxX - minX) * scale) / 2);
  const ty = (y: number) =>
    r2(
      H - PAD - (y - minY) * scale - (H - 2 * PAD - (maxY - minY) * scale) / 2,
    );

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-md"
        role="img"
        aria-label={ariaLabel}
      >
        <line
          x1={tx(minX)}
          y1={ty(0)}
          x2={tx(maxX)}
          y2={ty(0)}
          stroke="var(--border)"
        />
        <line
          x1={tx(0)}
          y1={ty(minY)}
          x2={tx(0)}
          y2={ty(maxY)}
          stroke="var(--border)"
        />
        {arrows.map((a, i) => {
          const x1 = tx(start(a)[0]);
          const y1 = ty(start(a)[1]);
          const x2 = tx(tip(a)[0]);
          const y2 = ty(tip(a)[1]);
          const ang = Math.atan2(y2 - y1, x2 - x1);
          // chained arrows often end at the same point: label them at their midpoint
          const labelMid = a.from !== undefined || a.labelAt === "mid";
          const lx = labelMid ? (x1 + x2) / 2 : x2;
          const ly = labelMid ? (y1 + y2) / 2 : y2;
          const h1: Vec = [
            x2 - 8 * Math.cos(ang - 0.4),
            y2 - 8 * Math.sin(ang - 0.4),
          ];
          const h2: Vec = [
            x2 - 8 * Math.cos(ang + 0.4),
            y2 - 8 * Math.sin(ang + 0.4),
          ];
          return (
            <g key={`${a.label}-${i}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={a.color}
                strokeWidth="2.5"
                strokeDasharray={a.dash}
              />
              <polygon
                points={`${x2},${y2} ${r2(h1[0])},${r2(h1[1])} ${r2(h2[0])},${r2(h2[1])}`}
                fill={a.color}
              />
              <text
                x={r2(
                  lx +
                    6 * Math.cos(ang) +
                    9 * Math.sin(ang) +
                    (Math.cos(ang) < -0.3 || lx > W - 90 ? -4 : 4),
                )}
                y={r2(ly + 6 * Math.sin(ang) - 9 * Math.cos(ang) + 4)}
                fontSize="12"
                fill={a.color}
                textAnchor={
                  Math.cos(ang) < -0.3 || lx > W - 90 ? "end" : "start"
                }
              >
                {a.label}
              </text>
            </g>
          );
        })}
        <circle cx={tx(0)} cy={ty(0)} r="3" fill="var(--foreground)" />
      </svg>
      {caption && (
        <figcaption className="text-xs text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
