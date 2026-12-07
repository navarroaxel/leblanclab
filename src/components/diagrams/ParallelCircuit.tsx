/**
 * Equivalent circuit of two transformers in parallel, referred to the
 * secondary: each unit is its no-load voltage U20 = U1/a in series with its
 * short-circuit impedance Z; both branches feed the common load. Static.
 */
const TOP = 44;
const BOTTOM = 222;

export function ParallelCircuitDiagram() {
  const wire = (d: string) => (
    <path d={d} fill="none" stroke="var(--foreground)" strokeWidth="1.5" />
  );
  const arrowDown = (x: number, y: number, label: string, color: string) => (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + 26} stroke={color} strokeWidth="1.6" />
      <polygon
        points={`${x},${y + 26} ${x - 4},${y + 19} ${x + 4},${y + 19}`}
        fill={color}
      />
      <text x={x + 9} y={y + 15} fontSize="12" fill={color}>
        {label}
      </text>
    </g>
  );
  const source = (x: number, y: number, label: string, color: string) => (
    <g>
      <circle
        cx={x}
        cy={y}
        r="17"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="13" fill={color}>
        ~
      </text>
      <text x={x - 24} y={y + 4} textAnchor="end" fontSize="12" fill={color}>
        {label}
      </text>
    </g>
  );
  const box = (x: number, y: number, label: string, color: string) => (
    <g>
      <rect
        x={x - 14}
        y={y}
        width="28"
        height="40"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y={y + 24} textAnchor="middle" fontSize="12" fill={color}>
        {label}
      </text>
    </g>
  );
  const A = 110;
  const B = 250;
  const L = 400;
  return (
    <figure>
      <svg
        viewBox="0 0 500 262"
        className="w-full max-w-lg"
        role="img"
        aria-label="Circuito equivalente de dos transformadores en paralelo"
      >
        {wire(`M ${A} ${TOP} H ${L}`)}
        {wire(`M ${A} ${BOTTOM} H ${L}`)}
        {/* branch A */}
        {wire(`M ${A} ${TOP} V 70`)}
        {source(A, 87, "U₂₀A", "var(--accent)")}
        {wire(`M ${A} 104 V 126`)}
        {box(A, 126, "ZA", "var(--accent)")}
        {wire(`M ${A} 166 V ${BOTTOM}`)}
        {arrowDown(A + 12, TOP + 2, "IA", "var(--accent)")}
        {/* branch B */}
        {wire(`M ${B} ${TOP} V 70`)}
        {source(B, 87, "U₂₀B", "var(--accent-3)")}
        {wire(`M ${B} 104 V 126`)}
        {box(B, 126, "ZB", "var(--accent-3)")}
        {wire(`M ${B} 166 V ${BOTTOM}`)}
        {arrowDown(B + 12, TOP + 2, "IB", "var(--accent-3)")}
        {/* load */}
        {wire(`M ${L} ${TOP} V 110`)}
        {box(L, 110, "Zc", "var(--accent-2)")}
        {wire(`M ${L} 150 V ${BOTTOM}`)}
        {/* currents and voltages */}
        <text x={L + 12} y={TOP + 34} fontSize="12" fill="var(--accent-2)">
          I₂ = IA + IB
        </text>
        <text x={L + 24} y="136" fontSize="13" fill="var(--foreground)">
          U₂
        </text>
        {[A, B, L].map((x) => (
          <g key={x}>
            <circle cx={x} cy={TOP} r="3.5" fill="var(--foreground)" />
            <circle cx={x} cy={BOTTOM} r="3.5" fill="var(--foreground)" />
          </g>
        ))}
        <text
          x="250"
          y="252"
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          cada unidad: U₂₀ = U₁/a en serie con su Z; la carga ve U₂
        </text>
      </svg>
    </figure>
  );
}
