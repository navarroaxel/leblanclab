"use client";

import type { PhasorDiagram as Phasors, Vec } from "@/lib/transformer";
import { r2 } from "@/lib/svg";

const W = 520;
const H = 300;
const PAD = 36;

interface Arrow {
  from: Vec;
  to: Vec;
  color: string;
  label: string;
  dash?: string;
}

/**
 * Phasor diagram of U2, I2 and the drops across the series impedance
 * (Fig. 4 of note 06). The drops are magnified so they are visible.
 */
export function PhasorDiagram({
  phasors,
  phi,
  magnification = 1,
  caption,
}: {
  phasors: Phasors;
  phi: number;
  magnification?: number;
  /** replaces the default caption (study notes use their own text) */
  caption?: string;
}) {
  if (
    !Number.isFinite(phi) ||
    [phasors.U2, phasors.A, phasors.B].some(
      (v) => !Number.isFinite(v[0]) || !Number.isFinite(v[1]),
    )
  ) {
    return (
      <p className="text-sm text-muted">
        No se puede dibujar el diagrama con estos datos.
      </p>
    );
  }
  const O: Vec = [0, 0];
  // I2 is drawn without scale (direction only) with a fixed length
  const iLen = 0.4;
  const iEnd: Vec = [iLen * Math.cos(phi), -iLen * Math.sin(phi)];
  const arrows: Arrow[] = [
    { from: O, to: phasors.U2, color: "var(--accent)", label: "U₂" },
    {
      from: phasors.U2,
      to: phasors.A,
      color: "var(--accent-3)",
      label: "rₑ·I₂",
    },
    {
      from: phasors.A,
      to: phasors.B,
      color: "var(--accent-4)",
      label: "j·xₑ·I₂",
    },
    { from: O, to: phasors.B, color: "var(--accent-2)", label: "U₂₀" },
    { from: O, to: iEnd, color: "var(--foreground)", label: "I₂", dash: "4 3" },
  ];

  // fit all points into the viewBox
  const points = arrows.flatMap((a) => [a.from, a.to]);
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

  // arc from the real axis to I2 (angle −φ)
  const r = 0.18;
  const arc = `M ${tx(r)} ${ty(0)} A ${r2(r * scale)} ${r2(r * scale)} 0 0 ${phi >= 0 ? 1 : 0} ${tx(r * Math.cos(phi))} ${ty(-r * Math.sin(phi))}`;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Diagrama fasorial del transformador"
      >
        {arrows.map((a) => {
          const x1 = tx(a.from[0]);
          const y1 = ty(a.from[1]);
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
          // label pushed outwards, perpendicular to the vector
          const lx = r2((x1 + x2) / 2 + 12 * Math.sin(angle));
          const ly = r2((y1 + y2) / 2 - 12 * Math.cos(angle));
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
                x={lx}
                y={ly}
                fontSize="12"
                textAnchor="middle"
                fill={a.color}
              >
                {a.label}
              </text>
            </g>
          );
        })}
        <path d={arc} fill="none" stroke="var(--muted)" />
        <text
          x={tx(0.22)}
          y={ty(phi >= 0 ? -0.05 : 0.05)}
          fontSize="12"
          fill="var(--muted)"
        >
          φ₂
        </text>
        <circle cx={tx(0)} cy={ty(0)} r="3" fill="var(--foreground)" />
      </svg>
      <figcaption className="text-xs text-muted">
        {caption ??
          `Caídas ampliadas ×${magnification}; I₂ sin escala. U₂ tomada como referencia (1∠0).`}
      </figcaption>
    </figure>
  );
}
