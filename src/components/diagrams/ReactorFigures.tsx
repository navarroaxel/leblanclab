import { PhasorPlot } from "@/components/PhasorPlot";

/** Iron-core reactor with an air gap: core, coil, flux, mean length and gap. Symbolic. */
export function ReactorCoreSketch() {
  const L = 130;
  const R = 370;
  const T = 40;
  const B = 220;
  const wall = 50;
  const gapY = (T + B) / 2;
  // the winding sits in the window: between the two yokes
  const TURNS = 6;
  const TURN_PITCH = 12;
  const TURN_Y0 = T + wall + 8;
  return (
    <figure>
      <svg
        viewBox="0 0 520 262"
        className="w-full max-w-lg"
        role="img"
        aria-label="Núcleo de hierro con entrehierro y bobina"
      >
        {/* core: outer rectangle minus window, with the gap cut in the right leg */}
        <path
          d={`M ${L} ${T} H ${R} V ${B} H ${L} Z M ${L + wall} ${T + wall} V ${B - wall} H ${R - wall} V ${T + wall} Z`}
          fill="var(--card)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
          fillRule="evenodd"
        />
        <rect
          x={R - wall - 1}
          y={gapY - 8}
          width={wall + 2}
          height="16"
          fill="var(--background)"
        />
        <line
          x1={R - wall}
          y1={gapY - 8}
          x2={R}
          y2={gapY - 8}
          stroke="var(--accent-2)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <line
          x1={R - wall}
          y1={gapY + 8}
          x2={R}
          y2={gapY + 8}
          stroke="var(--accent-2)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        {/* coil on the left leg: turns drawn across the leg face, inside its width and
            inside the height of the window (never over the yokes) */}
        {Array.from({ length: TURNS }, (_, i) => {
          const y = TURN_Y0 + i * TURN_PITCH;
          return (
            <line
              key={i}
              x1={L}
              y1={y + 4}
              x2={L + wall}
              y2={y - 4}
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinecap="butt"
            />
          );
        })}
        <text
          x={L - 28}
          y={(T + B) / 2 + 4}
          textAnchor="end"
          fontSize="13"
          fill="var(--accent)"
        >
          N espiras
        </text>
        {/* flux loop */}
        <path
          d={`M ${L + wall / 2} ${T + wall / 2} H ${R - wall / 2} V ${B - wall / 2} H ${L + wall / 2} Z`}
          fill="none"
          stroke="var(--accent-3)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <polygon
          points={`${(L + R) / 2 + 8},${T + wall / 2} ${(L + R) / 2 - 2},${T + wall / 2 - 5} ${(L + R) / 2 - 2},${T + wall / 2 + 5}`}
          fill="var(--accent-3)"
        />
        <text
          x={(L + R) / 2}
          y={(T + B) / 2 + 4}
          textAnchor="middle"
          fontSize="14"
          fill="var(--accent-3)"
        >
          Φ
        </text>
        {/* labels */}
        <text
          x={(L + R) / 2}
          y={B + 22}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          l_Fe: longitud media del hierro (μᵣ)
        </text>
        <text x={R + 10} y={gapY + 4} fontSize="12" fill="var(--accent-2)">
          l_g
        </text>
        <text x={R + 10} y={gapY + 20} fontSize="11" fill="var(--muted)">
          entrehierro
        </text>
        <text
          x={R - wall / 2}
          y={T - 8}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          sección S
        </text>
        {/* terminals: leads from the first and the last turn */}
        <path
          d={`M ${L} ${TURN_Y0 + 4} H 60 V ${TURN_Y0 + 14}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <path
          d={`M ${L} ${TURN_Y0 + (TURNS - 1) * TURN_PITCH + 4} H 60 V ${TURN_Y0 + (TURNS - 1) * TURN_PITCH - 6}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <text
          x="30"
          y="128"
          textAnchor="end"
          fontSize="13"
          fill="var(--foreground)"
        >
          U
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        Reactor con núcleo de hierro y entrehierro: el flujo Φ recorre el hierro
        (l_Fe, μᵣ) y el aire (l_g). N·I_máx = H_Fe·l_Fe + H_g·l_g.
      </figcaption>
    </figure>
  );
}

/** Equivalent circuit of the iron-core reactor: winding resistance and the Rp ∥ Xm branch. */
export function ReactorCircuit() {
  const TOP = 60;
  const BOTTOM = 190;
  const wire = (d: string) => (
    <path d={d} fill="none" stroke="var(--foreground)" strokeWidth="1.5" />
  );
  const vbox = (x: number, y: number, label: string, color: string) => (
    <g>
      <rect
        x={x - 14}
        y={y}
        width="28"
        height="42"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y={y + 25} textAnchor="middle" fontSize="12" fill={color}>
        {label}
      </text>
    </g>
  );
  return (
    <figure>
      <svg
        viewBox="0 0 480 232"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito equivalente del reactor con núcleo"
      >
        {wire(`M 40 ${TOP} H 110`)}
        <rect
          x="110"
          y={TOP - 12}
          width="50"
          height="24"
          fill="var(--background)"
          stroke="var(--accent)"
          strokeWidth="1.8"
        />
        <text
          x="135"
          y={TOP + 4}
          textAnchor="middle"
          fontSize="12"
          fill="var(--accent)"
        >
          r
        </text>
        {wire(`M 160 ${TOP} H 400`)}
        {wire(`M 40 ${BOTTOM} H 400`)}
        {wire(`M 250 ${TOP} V 100`)}
        {vbox(250, 100, "Rₚ", "var(--accent-3)")}
        {wire(`M 250 142 V ${BOTTOM}`)}
        {wire(`M 330 ${TOP} V 100`)}
        {vbox(330, 100, "Xₘ", "var(--accent-3)")}
        {wire(`M 330 142 V ${BOTTOM}`)}
        {[250, 330].map((x) => (
          <circle key={x} cx={x} cy={TOP} r="3.5" fill="var(--foreground)" />
        ))}
        {[40].map((x) => (
          <g key={x}>
            <circle cx={x} cy={TOP} r="4" fill="var(--foreground)" />
            <circle cx={x} cy={BOTTOM} r="4" fill="var(--foreground)" />
          </g>
        ))}
        <text
          x="30"
          y="130"
          textAnchor="end"
          fontSize="13"
          fill="var(--foreground)"
        >
          U
        </text>
        <text x="412" y="130" fontSize="13" fill="var(--foreground)">
          E
        </text>
        <text x="60" y={TOP - 10} fontSize="12" fill="var(--foreground)">
          I₀ →
        </text>
        <text x="262" y="92" fontSize="12" fill="var(--accent-3)">
          Iₚ
        </text>
        <text x="342" y="92" fontSize="12" fill="var(--accent-3)">
          Iₘ
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        Circuito equivalente del reactor: la resistencia del bobinado r en
        serie, y las pérdidas en el hierro (Rₚ) en paralelo con la reactancia
        magnetizante (Xₘ), a la fem E.
      </figcaption>
    </figure>
  );
}

/** Phasor diagram of the reactor at no load: E, Φ, Im (lagging 90°), Ip (in phase) and I0. */
export function ReactorPhasors() {
  return (
    <PhasorPlot
      ariaLabel="Diagrama fasorial del reactor con núcleo"
      arrows={[
        { label: "E ≈ U", vec: [4, 0], color: "var(--foreground)" },
        { label: "Φ", vec: [0, -3.8], color: "var(--accent-3)", dash: "5 4" },
        { label: "Iₘ", vec: [0, -3], color: "var(--accent)" },
        { label: "Iₚ", vec: [0.9, 0], color: "var(--accent-2)" },
        { label: "I₀", vec: [0.9, -3], color: "var(--accent-4)" },
      ]}
      caption="Iₘ atrasa 90° respecto de E y está en fase con el flujo Φ; Iₚ está en fase con E; I₀ = Iₘ + Iₚ. Iₚ exagerada para que se distinga."
    />
  );
}
