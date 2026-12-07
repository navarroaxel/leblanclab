import { fmt } from "@/lib/format";
import type { AutoTransformer } from "@/lib/autotransformer";

/** Circuit of the step-down autotransformer with its variables. */
export function AutotransformerDiagram({
  values,
  phases = 1,
}: {
  /** with values the diagram prints the numbers; without them it is symbolic (for the notes) */
  values?: { t: AutoTransformer; U1: number; U2: number };
  phases?: 1 | 3;
}) {
  const top = 34;
  const bottom = 262;
  const xc = 240;
  const tap =
    top +
    (bottom - top) *
      Math.min(0.85, Math.max(0.15, values?.t.seriesTurns ?? 0.4));
  const left = 110;
  const right = 350;
  const u = (v: number) =>
    v >= 1000 ? `${fmt(v / 1000, 2)} kV` : `${fmt(v, 0)} V`;
  return (
    <figure>
      <svg
        viewBox="0 0 470 300"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito del autotransformador reductor"
      >
        {/* winding: series part and common part */}
        <line
          x1={xc}
          y1={top}
          x2={xc}
          y2={tap}
          stroke="var(--accent-2)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1={xc}
          y1={tap}
          x2={xc}
          y2={bottom}
          stroke="var(--accent-3)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* source */}
        <polyline
          points={`${xc},${top} ${left},${top} ${left},${bottom} ${xc},${bottom}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <circle
          cx={left}
          cy={(top + bottom) / 2}
          r="16"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <text
          x={left}
          y={(top + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="middle"
          fill="var(--foreground)"
        >
          ~
        </text>
        {/* load */}
        <polyline
          points={`${xc},${tap} ${right},${tap} ${right},${bottom} ${xc},${bottom}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <rect
          x={right - 12}
          y={(tap + bottom) / 2 - 18}
          width="24"
          height="36"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        {/* terminals */}
        {[
          ["1", xc, top],
          ["2", xc, tap],
          ["0", xc, bottom],
        ].map(([n, x, y]) => (
          <g key={n as string}>
            <circle
              cx={x as number}
              cy={y as number}
              r="4"
              fill="var(--foreground)"
            />
            <text
              x={(x as number) - 14}
              y={(y as number) + 4}
              fontSize="12"
              textAnchor="end"
              fill="var(--muted)"
            >
              {n as string}
            </text>
          </g>
        ))}
        {/* labels */}
        <text
          x={xc + 16}
          y={(top + tap) / 2 + 4}
          fontSize="12"
          fill="var(--accent-2)"
        >
          N₁−N₂ (serie)
        </text>
        <text
          x={xc + 16}
          y={(tap + bottom) / 2 + 4}
          fontSize="12"
          fill="var(--accent-3)"
        >
          N₂ (común)
        </text>
        <text
          x={left - 24}
          y={(top + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="end"
          fill="var(--foreground)"
        >
          {values ? `U₁ = ${u(values.U1)}` : "U₁"}
        </text>
        <text
          x={right + 16}
          y={(tap + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="start"
          fill="var(--foreground)"
        >
          {values ? `U₂ = ${u(values.U2)}` : "U₂"}
        </text>
        <text
          x={(left + xc) / 2}
          y={top - 8}
          fontSize="12"
          textAnchor="middle"
          fill="var(--accent)"
        >
          {values ? `I₁ = ${fmt(values.t.I1, 1)} A →` : "I₁ →"}
        </text>
        <text
          x={(xc + right) / 2}
          y={tap - 8}
          fontSize="12"
          textAnchor="middle"
          fill="var(--accent)"
        >
          {values ? `I₂ = ${fmt(values.t.I2, 1)} A →` : "I₂ →"}
        </text>
        <text
          x={xc - 12}
          y={(tap + bottom) / 2 + 22}
          fontSize="12"
          textAnchor="end"
          fill="var(--accent-3)"
        >
          I_c = I₂ − I₁
        </text>
        {values && (
          <text
            x={xc - 12}
            y={(tap + bottom) / 2 + 36}
            fontSize="12"
            textAnchor="end"
            fill="var(--accent-3)"
          >
            = {fmt(values.t.Ic, 1)} A ↑
          </text>
        )}
      </svg>
      <figcaption className="text-xs text-muted">
        {phases === 1 ? "Una fase" : "Una fase del banco en estrella"}; la parte
        serie lleva I₁ y la común lleva I₂ − I₁.
      </figcaption>
    </figure>
  );
}
