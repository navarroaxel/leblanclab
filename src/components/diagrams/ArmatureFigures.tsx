import { ArmatureWindingDiagram } from "@/components/ArmatureWindingDiagram";
import { lapWinding } from "@/lib/armature-winding";

/** Developed lap winding of the exam of 2021 (6 slots, 2 poles), conductors moving to the right. */
export function ArmatureWindingFigure() {
  const w = lapWinding({
    slots: 6,
    poles: 2,
    rotation: "right",
    firstPoleNorth: true,
  });
  return <ArmatureWindingDiagram w={w} rotation="right" firstPoleNorth />;
}

/** Equivalent circuit: 2a parallel branches between the brushes (here 2, each with 2 active coils). */
export function ArmatureEquivalentCircuit() {
  const TOP = 60;
  const BOTTOM = 190;
  const wire = (d: string) => (
    <path d={d} fill="none" stroke="var(--foreground)" strokeWidth="1.5" />
  );
  const branch = (x: number, color: string, label: string) => (
    <g>
      {wire(`M ${x} ${TOP} V 82`)}
      <circle
        cx={x}
        cy="100"
        r="17"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y="105" textAnchor="middle" fontSize="13" fill={color}>
        ~
      </text>
      <text x={x - 24} y="104" textAnchor="end" fontSize="12" fill={color}>
        {label}
      </text>
      {wire(`M ${x} 117 V 126`)}
      <rect
        x={x - 14}
        y="126"
        width="28"
        height="38"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y="150" textAnchor="middle" fontSize="12" fill={color}>
        r
      </text>
      {wire(`M ${x} 164 V ${BOTTOM}`)}
      <circle cx={x} cy={TOP} r="3.5" fill="var(--foreground)" />
      <circle cx={x} cy={BOTTOM} r="3.5" fill="var(--foreground)" />
    </g>
  );
  return (
    <figure>
      <svg
        viewBox="0 0 440 230"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito equivalente del inducido con dos ramas en paralelo"
      >
        {wire(`M 80 ${TOP} H 330`)}
        {wire(`M 80 ${BOTTOM} H 330`)}
        {branch(130, "var(--accent)", "E_r")}
        {branch(250, "var(--accent-3)", "E_r")}
        <circle cx="330" cy={TOP} r="5" fill="var(--accent-2)" />
        <circle cx="330" cy={BOTTOM} r="5" fill="var(--accent)" />
        <text x="344" y={TOP + 4} fontSize="14" fill="var(--accent-2)">
          +
        </text>
        <text x="344" y={BOTTOM + 4} fontSize="14" fill="var(--accent)">
          −
        </text>
        <text
          x="190"
          y="218"
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
        >
          2a ramas en paralelo entre las escobillas
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        En el imbricado simple hay 2a = 2p ramas. Cada una suma la fem de sus
        bobinas activas (2e en el ejemplo, con 3 bobinas por rama) y su
        resistencia: E = E_r y rₐ = r/2a.
      </figcaption>
    </figure>
  );
}
