"use client";

import type { Vec } from "@/lib/transformer";
import { r2 } from "@/lib/svg";

const W = 520;
const H = 300;
const PAD = 40;

interface Arrow {
  to: Vec;
  color: string;
  label: string;
  dash?: string;
  from?: Vec;
}

/**
 * Current phasors of two transformers in parallel, with U2 as reference.
 * I2 = IA + IB closes the parallelogram (dashed). U2 is drawn without scale.
 */
export function CurrentPhasors({ IA, IB, I2 }: { IA: Vec; IB: Vec; I2: Vec }) {
  if (
    [IA, IB, I2].some((v) => !Number.isFinite(v[0]) || !Number.isFinite(v[1]))
  ) {
    return (
      <p className="text-sm text-muted">
        No se puede dibujar el diagrama con estos datos.
      </p>
    );
  }
  const O: Vec = [0, 0];
  const maxLen = Math.max(...[IA, IB, I2].map((v) => Math.hypot(v[0], v[1])));
  const arrows: Arrow[] = [
    { to: [maxLen * 1.1, 0], color: "var(--muted)", label: "U₂", dash: "4 3" },
    { to: IA, color: "var(--accent)", label: "I_A" },
    { to: IB, color: "var(--accent-3)", label: "I_B" },
    { to: I2, color: "var(--accent-2)", label: "I₂ = I_A + I_B" },
  ];
  const guides: Array<[Vec, Vec]> = [
    [IA, I2],
    [IB, I2],
  ];

  const points = [O, ...arrows.map((a) => a.to)];
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(
    (W - 2 * PAD) / (maxX - minX || 1),
    (H - 2 * PAD) / (maxY - minY || 1),
  );
  const tx = (x: number) => r2(PAD + (x - minX) * scale);
  const ty = (y: number) => r2(H - PAD - (y - minY) * scale);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Diagrama fasorial de las corrientes de dos transformadores en paralelo"
      >
        {guides.map(([a, b], i) => (
          <line
            key={i}
            x1={tx(a[0])}
            y1={ty(a[1])}
            x2={tx(b[0])}
            y2={ty(b[1])}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
        ))}
        {arrows.map((a) => {
          const x1 = tx(O[0]);
          const y1 = ty(O[1]);
          const x2 = tx(a.to[0]);
          const y2 = ty(a.to[1]);
          const angle = Math.atan2(y2 - y1, x2 - x1);
          const head = 8;
          const h1: Vec = [
            x2 - head * Math.cos(angle - 0.4),
            y2 - head * Math.sin(angle - 0.4),
          ];
          const h2: Vec = [
            x2 - head * Math.cos(angle + 0.4),
            y2 - head * Math.sin(angle + 0.4),
          ];
          return (
            <g key={a.label}>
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
                x={x2 + 6}
                y={y2 + (y2 < y1 ? -6 : 14)}
                fontSize="12"
                fill={a.color}
              >
                {a.label}
              </text>
            </g>
          );
        })}
        <circle cx={tx(0)} cy={ty(0)} r="3" fill="var(--foreground)" />
      </svg>
      <figcaption className="text-xs text-muted">
        U₂ tomada como referencia; corrientes a escala entre sí.
      </figcaption>
    </figure>
  );
}
