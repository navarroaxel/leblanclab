/**
 * Circuits of the DC machines, drawn with the course notation: armature (emf
 * E, resistance ra), shunt field (rf or rd) and series field (rs). Symbolic.
 */
const W = 520;

const wire = (d: string) => (
  <path d={d} fill="none" stroke="var(--foreground)" strokeWidth="1.5" />
);
const dot = (x: number, y: number) => (
  <circle cx={x} cy={y} r="3.5" fill="var(--foreground)" />
);
const box = (
  x: number,
  y: number,
  label: string,
  color: string,
  vertical = true,
) => (
  <g>
    <rect
      x={vertical ? x - 14 : x}
      y={vertical ? y : y - 12}
      width={vertical ? 28 : 50}
      height={vertical ? 44 : 24}
      fill="var(--background)"
      stroke={color}
      strokeWidth="1.8"
    />
    <text
      x={vertical ? x : x + 25}
      y={vertical ? y + 26 : y + 4}
      textAnchor="middle"
      fontSize="12"
      fill={color}
    >
      {label}
    </text>
  </g>
);
const machine = (x: number, y: number, letter: string, color: string) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r="18"
      fill="var(--background)"
      stroke={color}
      strokeWidth="1.8"
    />
    <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fill={color}>
      {letter}
    </text>
  </g>
);
const arrowRight = (x: number, y: number, label: string, color: string) => (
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
const arrowDown = (x: number, y: number, label: string, color: string) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y + 28} stroke={color} strokeWidth="1.6" />
    <polygon
      points={`${x},${y + 28} ${x - 4},${y + 21} ${x + 4},${y + 21}`}
      fill={color}
    />
    <text x={x + 9} y={y + 17} fontSize="12" fill={color}>
      {label}
    </text>
  </g>
);

/** Shunt motor: armature and field in parallel across the supply U. */
export function ShuntMotorCircuit() {
  const TOP = 50;
  const BOTTOM = 210;
  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} 250`}
        className="w-full max-w-lg"
        role="img"
        aria-label="Circuito del motor de corriente continua con excitación derivación"
      >
        {wire(`M 60 ${TOP} H 420`)}
        {wire(`M 60 ${BOTTOM} H 420`)}
        {wire(`M 60 ${TOP} V 110`)}
        {wire(`M 60 140 V ${BOTTOM}`)}
        <circle
          cx="60"
          cy="125"
          r="16"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <text
          x="60"
          y="130"
          textAnchor="middle"
          fontSize="13"
          fill="var(--foreground)"
        >
          U
        </text>
        {/* armature branch */}
        {wire(`M 220 ${TOP} V 82`)}
        {machine(220, 100, "M", "var(--accent)")}
        {wire(`M 220 118 V 130`)}
        {box(220, 130, "rₐ", "var(--accent)")}
        {wire(`M 220 174 V ${BOTTOM}`)}
        <text x="252" y="104" fontSize="12" fill="var(--accent)">
          E
        </text>
        {/* field branch */}
        {wire(`M 360 ${TOP} V 110`)}
        {box(360, 110, "r_f", "var(--accent-3)")}
        {wire(`M 360 154 V ${BOTTOM}`)}
        {[220, 360].map((x) => (
          <g key={x}>
            {dot(x, TOP)}
            {dot(x, BOTTOM)}
          </g>
        ))}
        {arrowRight(90, TOP - 10, "I", "var(--foreground)")}
        {arrowDown(232, 58, "Iₐ", "var(--accent)")}
        {arrowDown(372, 58, "I_f", "var(--accent-3)")}
      </svg>
      <figcaption className="text-xs text-muted">
        Motor derivación: armadura (fuerza contraelectromotriz E y resistencia
        rₐ) y campo (r_f) en paralelo con la tensión U. Se cumple U = E + rₐ·Iₐ
        + ΔU_b, I_f = U/r_f e I = Iₐ + I_f.
      </figcaption>
    </figure>
  );
}

/** Compound generator, long or short shunt connection. */
export function CompoundGeneratorCircuit({ kind }: { kind: "long" | "short" }) {
  const TOP = 56;
  const BOTTOM = 214;
  const long = kind === "long";
  const shuntX = long ? 300 : 180;
  const loadX = 440;
  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} 262`}
        className="w-full max-w-lg"
        role="img"
        aria-label={`Generador compuesto en derivación ${long ? "larga" : "corta"}`}
      >
        {wire(`M 80 ${TOP} H ${loadX}`)}
        {wire(`M 80 ${BOTTOM} H ${loadX}`)}
        {/* armature */}
        {wire(`M 80 ${TOP} V 84`)}
        {machine(80, 102, "G", "var(--accent)")}
        <text x="108" y="106" fontSize="12" fill="var(--accent)">
          E
        </text>
        {wire(`M 80 120 V 132`)}
        {box(80, 132, "rₐ", "var(--accent)")}
        {wire(`M 80 176 V ${BOTTOM}`)}
        {/* series field in the top rail */}
        {long ? (
          <>
            <rect
              x="130"
              y={TOP - 12}
              width="50"
              height="24"
              fill="var(--background)"
              stroke="var(--accent-2)"
              strokeWidth="1.8"
            />
            <text
              x="155"
              y={TOP + 4}
              textAnchor="middle"
              fontSize="12"
              fill="var(--accent-2)"
            >
              rₛ
            </text>
          </>
        ) : (
          <>
            <rect
              x="250"
              y={TOP - 12}
              width="50"
              height="24"
              fill="var(--background)"
              stroke="var(--accent-2)"
              strokeWidth="1.8"
            />
            <text
              x="275"
              y={TOP + 4}
              textAnchor="middle"
              fontSize="12"
              fill="var(--accent-2)"
            >
              rₛ
            </text>
          </>
        )}
        {/* shunt field */}
        {wire(`M ${shuntX} ${TOP} V 108`)}
        {box(shuntX, 108, "r_d", "var(--accent-3)")}
        {wire(`M ${shuntX} 152 V ${BOTTOM}`)}
        {dot(shuntX, TOP)}
        {dot(shuntX, BOTTOM)}
        {/* load */}
        {wire(`M ${loadX} ${TOP} V 108`)}
        {box(loadX, 108, "Z", "var(--foreground)")}
        {wire(`M ${loadX} 152 V ${BOTTOM}`)}
        {dot(loadX, TOP)}
        {dot(loadX, BOTTOM)}
        <text x={loadX + 24} y="134" fontSize="13" fill="var(--foreground)">
          U
        </text>
        {arrowRight(92, TOP - 10, "Iₐ", "var(--accent)")}
        {arrowDown(shuntX + 12, TOP + 2, "I_fd", "var(--accent-3)")}
        {arrowRight(long ? 320 : 330, TOP - 10, "I", "var(--foreground)")}
        <text
          x="260"
          y="248"
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          {long
            ? "campo derivación en bornes de la máquina (ve U); el serie lleva Iₐ"
            : "campo derivación en bornes de la armadura (ve U + I·rₛ); el serie lleva I"}
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        {long
          ? "Derivación larga: E = U + Iₐ(rₐ + rₛ) + ΔU_b, con Iₐ = I + U/r_d."
          : "Derivación corta: E = U + I·rₛ + Iₐ·rₐ + ΔU_b, con Iₐ = I + (U + I·rₛ)/r_d."}
      </figcaption>
    </figure>
  );
}
