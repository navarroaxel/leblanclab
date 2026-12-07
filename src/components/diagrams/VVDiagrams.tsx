import { PhasorPlot } from "@/components/PhasorPlot";

/** Sketch of the open delta: two windings between A-B and B-C, the third side missing. */
export function OpenDeltaScheme() {
  const A: [number, number] = [150, 30];
  const B: [number, number] = [50, 160];
  const C: [number, number] = [250, 160];
  return (
    <figure>
      <svg
        viewBox="0 0 300 198"
        className="w-full max-w-xs"
        role="img"
        aria-label="Esquema de la conexión V-V"
      >
        <line
          x1={A[0]}
          y1={A[1]}
          x2={B[0]}
          y2={B[1]}
          stroke="var(--accent)"
          strokeWidth="3"
        />
        <line
          x1={B[0]}
          y1={B[1]}
          x2={C[0]}
          y2={C[1]}
          stroke="var(--accent-3)"
          strokeWidth="3"
        />
        <line
          x1={C[0]}
          y1={C[1]}
          x2={A[0]}
          y2={A[1]}
          stroke="var(--muted)"
          strokeDasharray="5 4"
        />
        {[
          ["A", A, 0, -8],
          ["B", B, -12, 14],
          ["C", C, 12, 14],
        ].map(([n, p, dx, dy]) => (
          <g key={n as string}>
            <circle
              cx={(p as number[])[0]}
              cy={(p as number[])[1]}
              r="4"
              fill="var(--foreground)"
            />
            <text
              x={(p as number[])[0] + (dx as number)}
              y={(p as number[])[1] + (dy as number)}
              textAnchor="middle"
              fontSize="13"
              fill="var(--foreground)"
            >
              {n as string}
            </text>
          </g>
        ))}
        <text x="78" y="82" fontSize="12" fill="var(--accent)" textAnchor="end">
          T₁
        </text>
        <text x="222" y="82" fontSize="12" fill="var(--accent-3)">
          T₂
        </text>
        <text
          x="150"
          y="128"
          fontSize="11"
          fill="var(--muted)"
          textAnchor="middle"
        >
          sin trafo
        </text>
        <text
          x="150"
          y="142"
          fontSize="11"
          fill="var(--muted)"
          textAnchor="middle"
        >
          U_CA = −(U_AB + U_BC)
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        La tercera tensión de línea se obtiene igual, como suma de las otras
        dos.
      </figcaption>
    </figure>
  );
}

/**
 * Phasors of the V-V connection: the three line voltages close an equilateral
 * triangle (the third is −(U_AB + U_BC)), and with cos φ = 1 the two units
 * work at ∓30° between their voltage and their current.
 */
export function VVPhasors() {
  const polar = (r: number, deg: number): [number, number] => [
    r * Math.cos((deg * Math.PI) / 180),
    r * Math.sin((deg * Math.PI) / 180),
  ];
  const uab = polar(1, 30);
  const ubc = polar(1, -90);
  const uca = polar(1, 150);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <PhasorPlot
        ariaLabel="Triángulo de tensiones de línea de la conexión V-V"
        arrows={[
          { label: "U_AB", vec: uab, color: "var(--accent)" },
          { label: "U_BC", vec: ubc, from: uab, color: "var(--accent-3)" },
          {
            label: "U_CA",
            vec: uca,
            from: [uab[0] + ubc[0], uab[1] + ubc[1]],
            color: "var(--accent-2)",
            dash: "5 4",
          },
        ]}
        caption="Las tensiones de línea suman cero: U_CA = −(U_AB + U_BC) cierra el triángulo equilátero aunque no haya un tercer transformador."
      />
      <PhasorPlot
        ariaLabel="Tensión y corriente de cada unidad de la conexión V-V con cos φ = 1"
        arrows={[
          { label: "U_AB", vec: uab, color: "var(--accent)" },
          {
            label: "I₁",
            vec: polar(0.8, 0),
            color: "var(--accent)",
            dash: "4 3",
          },
          { label: "U_BC", vec: ubc, color: "var(--accent-3)" },
          {
            label: "I₂",
            vec: polar(0.8, -60),
            color: "var(--accent-3)",
            dash: "4 3",
          },
        ]}
        caption="Con cos φ = 1 la corriente de la unidad 1 atrasa 30° respecto de su tensión y la de la unidad 2 adelanta 30°: cada una entrega U·I·cos 30° de potencia activa."
      />
    </div>
  );
}
