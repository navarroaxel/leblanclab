import { PhasorPlot } from "@/components/PhasorPlot";
import { phaseImpedance, solveScott } from "@/lib/scott";

/** Connection diagram: main transformer (center-tapped primary) and teaser. */
export function ScottDiagram() {
  const mainX = 150;
  const secX = 100; // main secondary on the left, so the tap wire is not crossed
  const teaX = 300;
  const teaSecX = 350;
  const top = 44;
  const bottom = 204;
  const mid = (top + bottom) / 2;
  const teaLen = ((bottom - top) * Math.sqrt(3)) / 2;
  const teaEnd = mid + teaLen;
  const coil = (x: number, y1: number, y2: number, color: string) => (
    <line
      x1={x}
      y1={y1}
      x2={x}
      y2={y2}
      stroke={color}
      strokeWidth="8"
      strokeLinecap="round"
    />
  );
  const dot = (x: number, y: number) => (
    <circle cx={x} cy={y} r="4" fill="var(--foreground)" />
  );
  return (
    <figure>
      <svg
        viewBox="0 0 440 312"
        className="w-full max-w-md"
        role="img"
        aria-label="Diagrama de conexiones de la conexión Scott"
      >
        <text
          x={(secX + mainX) / 2}
          y={20}
          textAnchor="middle"
          fontSize="12"
          fill="var(--foreground)"
        >
          Principal
        </text>
        <text
          x={(teaX + teaSecX) / 2}
          y={20}
          textAnchor="middle"
          fontSize="12"
          fill="var(--foreground)"
        >
          Teaser
        </text>
        {/* main */}
        {coil(mainX, top, mid, "var(--accent)")}
        {coil(mainX, mid, bottom, "var(--accent)")}
        {coil(secX, top + 40, bottom - 40, "var(--accent-3)")}
        {dot(mainX, top)}
        {dot(mainX, mid)}
        {dot(mainX, bottom)}
        <text x={mainX + 12} y={top + 4} fontSize="12" fill="var(--muted)">
          B
        </text>
        <text x={mainX + 12} y={bottom + 4} fontSize="12" fill="var(--muted)">
          C
        </text>
        <text x={mainX + 10} y={mid - 8} fontSize="12" fill="var(--muted)">
          M
        </text>
        <text
          x={mainX + 14}
          y={(top + mid) / 2 + 4}
          fontSize="11"
          fill="var(--accent)"
        >
          N₁/2
        </text>
        <text
          x={mainX + 14}
          y={(mid + bottom) / 2 + 4}
          fontSize="11"
          fill="var(--accent)"
        >
          N₁/2
        </text>
        <text
          x={secX - 12}
          y={mid + 4}
          textAnchor="end"
          fontSize="11"
          fill="var(--accent-3)"
        >
          N₂
        </text>
        {/* tap wire to the teaser */}
        <polyline
          points={`${mainX},${mid} ${teaX},${mid}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        {/* teaser */}
        {coil(teaX, mid, teaEnd, "var(--accent)")}
        {coil(teaSecX, mid + 20, teaEnd - 20, "var(--accent-3)")}
        {dot(teaX, mid)}
        {dot(teaX, teaEnd)}
        <text
          x={teaX - 14}
          y={teaEnd + 4}
          textAnchor="end"
          fontSize="12"
          fill="var(--muted)"
        >
          A
        </text>
        <text
          x={teaX - 14}
          y={(mid + teaEnd) / 2 + 4}
          textAnchor="end"
          fontSize="11"
          fill="var(--accent)"
        >
          (√3/2)N₁
        </text>
        <text
          x={teaSecX + 14}
          y={(mid + teaEnd) / 2 + 4}
          fontSize="11"
          fill="var(--accent-3)"
        >
          N₂
        </text>
        {/* outputs */}
        <text
          x={secX}
          y={bottom + 28}
          textAnchor="middle"
          fontSize="11"
          fill="var(--accent-3)"
        >
          fase 1 (U₂)
        </text>
        <text
          x={teaSecX}
          y={teaEnd + 28}
          textAnchor="middle"
          fontSize="11"
          fill="var(--accent-3)"
        >
          fase 2 (+90°)
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        El principal toma la tensión de línea BC y tiene toma central M. El
        teaser va de M a la fase A. Los secundarios tienen las mismas vueltas;
        la fase 2 adelanta 90° a la fase 1.
      </figcaption>
    </figure>
  );
}

/**
 * Phasors of the Scott connection for a balanced two-phase load (13.2 kV,
 * 400 V, 100 kVA per phase, cos φ = 0.8), computed with `lib/scott`.
 */
export function ScottPhasors() {
  const Z = phaseImpedance(100e3, 400, 0.8, true);
  const r = solveScott(13200, 400, Z, Z);
  const kV = (v: readonly [number, number]): [number, number] => [
    v[0] / 1000,
    v[1] / 1000,
  ];
  const sec = (v: readonly [number, number]): [number, number] => [
    (v[0] / 400) * 6,
    (v[1] / 400) * 6,
  ];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <PhasorPlot
        ariaLabel="Tensiones primarias y secundarias de la conexión Scott"
        arrows={[
          { label: "U_AM", vec: kV(r.UAM), color: "var(--accent)" },
          { label: "U_BC", vec: kV(r.UBC), color: "var(--accent-3)" },
          {
            label: "U₂ teaser",
            vec: sec(r.U2teaser),
            color: "var(--accent)",
            dash: "4 3",
            labelAt: "mid",
          },
          {
            label: "U₂ principal",
            vec: sec(r.U2main),
            color: "var(--accent-3)",
            dash: "4 3",
            labelAt: "mid",
          },
        ]}
        caption="Tensiones: U_AM (teaser, 0,866 U_L) adelanta 90° a U_BC (principal, U_L). Los secundarios, punteados y a otra escala, quedan iguales y en cuadratura."
      />
      <PhasorPlot
        ariaLabel="Corrientes de línea de la conexión Scott con carga bifásica equilibrada"
        arrows={[
          { label: "I_A", vec: r.IA, color: "var(--accent)" },
          { label: "I_B", vec: r.IB, color: "var(--accent-3)" },
          { label: "I_C", vec: r.IC, color: "var(--accent-2)" },
        ]}
        caption="Con carga bifásica equilibrada las tres corrientes de línea son iguales y están a 120°: I_A = I_T, I_B = I_M − I_T/2, I_C = −I_M − I_T/2."
      />
    </div>
  );
}
