import { Rich } from "@/components/Tex";

/** Test circuits with two wattmeters (Aron connection). */
export function TestCircuitsDiagram({
  kind = "open",
}: {
  kind?: "open" | "short";
}) {
  const line = (y: number, label: string) => (
    <g key={label}>
      <line
        x1={20}
        y1={y}
        x2={250}
        y2={y}
        stroke="var(--foreground)"
        strokeWidth="1.5"
      />
      <text x={12} y={y + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
        {label}
      </text>
    </g>
  );
  const meter = (x: number, y: number, text: string, color: string) => (
    <g>
      <circle
        cx={x}
        cy={y}
        r="13"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.8"
      />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fill={color}>
        {text}
      </text>
    </g>
  );
  return (
    <figure>
      <svg
        viewBox="0 0 400 230"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito de ensayo con dos vatímetros"
      >
        {line(50, "R")}
        {line(110, "S")}
        {line(170, "T")}
        {/* instruments: ammeter in line R, W1 in R (voltage R–T), W2 in S (voltage S–T) */}
        {meter(60, 50, "A", "var(--accent)")}
        {meter(110, 50, "W₁", "var(--accent-2)")}
        {meter(110, 110, "W₂", "var(--accent-2)")}
        {/* voltage coils */}
        <polyline
          points="110,63 110,76 130,76 130,170"
          fill="none"
          stroke="var(--accent-2)"
          strokeDasharray="3 2"
        />
        <polyline
          points="110,123 110,136 150,136 150,170"
          fill="none"
          stroke="var(--accent-2)"
          strokeDasharray="3 2"
        />
        {/* voltmeter between R and S */}
        <polyline points="190,50 190,70" fill="none" stroke="var(--accent-3)" />
        <polyline
          points="190,110 190,92"
          fill="none"
          stroke="var(--accent-3)"
        />
        {meter(190, 81, "V", "var(--accent-3)")}
        {/* transformer block */}
        <rect
          x="250"
          y="30"
          width="110"
          height="160"
          rx="6"
          fill="var(--card)"
          stroke="var(--foreground)"
        />
        <text
          x="305"
          y="104"
          textAnchor="middle"
          fontSize="12"
          fill="var(--foreground)"
        >
          transformador
        </text>
        \1
        {kind === "open" ? (
          <>
            <circle
              cx="360"
              cy="70"
              r="4"
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth="1.5"
            />
            <circle
              cx="360"
              cy="150"
              r="4"
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            <path
              d="M 360 70 V 150"
              fill="none"
              stroke="var(--accent-2)"
              strokeWidth="3"
            />
            <circle cx="360" cy="70" r="4" fill="var(--foreground)" />
            <circle cx="360" cy="150" r="4" fill="var(--foreground)" />
          </>
        )}
        <text
          x="305"
          y="215"
          textAnchor="middle"
          fontSize="11"
          fill="var(--muted)"
        >
          {kind === "open"
            ? "otro lado: abierto (vacío)"
            : "otro lado: en cortocircuito"}
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        <Rich
          text={
            kind === "open"
              ? "Ensayo de vacío: se alimenta a tensión nominal, normalmente por BT, con el otro lado abierto. Método de los dos vatímetros: $W_1$ mide la corriente de R y la tensión R–T; $W_2$, la de S y S–T. $P_0=W_1+W_2$."
              : "Ensayo de cortocircuito: se cierra el otro lado y se alimenta por AT con tensión reducida, hasta que circula la corriente nominal. Los instrumentos son los mismos: $P_{cc}=W_1+W_2$."
          }
        />
      </figcaption>
    </figure>
  );
}
