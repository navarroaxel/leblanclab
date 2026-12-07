/**
 * Approximate equivalent circuit of a transformer, per phase and referred to
 * one side, as drawn in the course: the magnetizing branch (Gp ∥ jBm) at the
 * input terminals and the series impedance re + j·xe. Static, symbolic.
 *
 * `output` selects what is connected: a load, an open secondary (no-load test,
 * only I0 flows) or a short circuit (short-circuit test, the shunt branch is
 * neglected).
 */
export type CircuitOutput = "load" | "open" | "short";

const TOP = 70;
const BOTTOM = 172;

export function EquivalentCircuitDiagram({
  output = "load",
  notation = "admittance",
}: {
  output?: CircuitOutput;
  /** Gp, Bm (course notation) or Rp, Xm */
  notation?: "admittance" | "impedance";
}) {
  const shunt = notation === "admittance" ? ["Gₚ", "jBₘ"] : ["Rₚ", "jXₘ"];
  const seriesDim = output === "open" ? 0.45 : 1;
  const shuntDim = output === "short" ? 0.45 : 1;
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    color: string,
    dim = 1,
  ) => (
    <g opacity={dim}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + 4}
        textAnchor="middle"
        fontSize="12"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
  const arrow = (x: number, y: number, label: string, color: string) => (
    <g>
      <line x1={x} y1={y} x2={x + 30} y2={y} stroke={color} strokeWidth="1.6" />
      <polygon
        points={`${x + 30},${y} ${x + 23},${y - 4} ${x + 23},${y + 4}`}
        fill={color}
      />
      <text x={x + 15} y={y - 7} textAnchor="middle" fontSize="12" fill={color}>
        {label}
      </text>
    </g>
  );
  const wire = (d: string, dim = 1, dash?: string) => (
    <path
      d={d}
      fill="none"
      stroke="var(--foreground)"
      strokeWidth="1.5"
      opacity={dim}
      strokeDasharray={dash}
    />
  );
  const dot = (x: number, y: number, open = false) => (
    <circle
      cx={x}
      cy={y}
      r="4"
      fill={open ? "var(--background)" : "var(--foreground)"}
      stroke="var(--foreground)"
      strokeWidth="1.5"
    />
  );

  return (
    <figure>
      <svg
        viewBox="0 0 520 196"
        className="w-full max-w-lg"
        role="img"
        aria-label="Circuito equivalente aproximado del transformador"
      >
        {/* rails */}
        {wire(`M 28 ${TOP} H 100`)}
        {wire(`M 28 ${BOTTOM} H 440`)}
        {/* shunt branches */}
        {wire(`M 100 ${TOP} H 200`, shuntDim)}
        {wire(`M 130 ${TOP} V 94`, shuntDim)}
        {wire(`M 130 124 V ${BOTTOM}`, shuntDim)}
        {wire(`M 190 ${TOP} V 94`, shuntDim)}
        {wire(`M 190 124 V ${BOTTOM}`, shuntDim)}
        {box(118, 94, 24, 30, shunt[0]!, "var(--accent-3)", shuntDim)}
        {box(178, 94, 24, 30, shunt[1]!, "var(--accent-3)", shuntDim)}
        {output !== "short" && (
          <>
            {dot(130, TOP)}
            {dot(190, TOP)}
          </>
        )}
        {/* series branch */}
        {wire(`M 200 ${TOP} H 232`, seriesDim)}
        {box(232, TOP - 12, 50, 24, "rₑ", "var(--accent)", seriesDim)}
        {wire(`M 282 ${TOP} H 298`, seriesDim)}
        {box(298, TOP - 12, 50, 24, "jxₑ", "var(--accent)", seriesDim)}
        {wire(`M 348 ${TOP} H 440`, seriesDim)}
        {/* terminals */}
        {dot(28, TOP)}
        {dot(28, BOTTOM)}
        {output === "load" && (
          <>
            {wire(`M 440 ${TOP} V ${BOTTOM}`, 0)}
            {dot(440, TOP)}
            {dot(440, BOTTOM)}
          </>
        )}
        {output === "open" && (
          <>
            {dot(440, TOP, true)}
            {dot(440, BOTTOM, true)}
          </>
        )}
        {output === "short" && (
          <>
            <path
              d={`M 440 ${TOP} V ${BOTTOM}`}
              fill="none"
              stroke="var(--accent-2)"
              strokeWidth="3"
            />
            {dot(440, TOP)}
            {dot(440, BOTTOM)}
          </>
        )}
        {/* labels */}
        <text
          x="18"
          y="125"
          textAnchor="end"
          fontSize="13"
          fill="var(--foreground)"
        >
          U₁
        </text>
        <text x="452" y="125" fontSize="13" fill="var(--foreground)">
          {output === "short" ? "U′₂ = 0" : "U′₂"}
        </text>
        {arrow(40, TOP - 10, "I₁", "var(--accent)")}
        {output !== "open" && arrow(368, TOP - 10, "I′₂", "var(--accent)")}
        {output !== "short" && (
          <>
            <text x="95" y="60" fontSize="11" fill="var(--accent-3)">
              I₀
            </text>
            <text x="150" y="112" fontSize="11" fill="var(--accent-3)">
              Iₚ
            </text>
            <text x="210" y="112" fontSize="11" fill="var(--accent-3)">
              Iₘ
            </text>
          </>
        )}
      </svg>
      <figcaption className="text-xs text-muted">
        {output === "load" &&
          "Rama de magnetización en los bornes de entrada y, a continuación, la impedancia serie, todo referido al lado de entrada."}
        {output === "open" &&
          "Secundario abierto: I′₂ = 0 y solo circula I₀ = Iₚ + Iₘ por la rama de magnetización (la impedancia serie casi no cuenta)."}
        {output === "short" &&
          "Secundario en cortocircuito: U′₂ = 0 e I₁ = I′₂; con tensión reducida se desprecia la rama de magnetización."}
      </figcaption>
    </figure>
  );
}
