/**
 * Clock dial of a vector group: the HV line voltage is the long hand fixed at
 * 12, the LV one is the short hand at hour H (it lags 30° per hour).
 */
export function ClockDial({ hour }: { hour: number }) {
  const C = 110;
  const R = 90;
  const at = (hourPos: number, radius: number): [number, number] => {
    const a = (hourPos * Math.PI) / 6;
    return [C + radius * Math.sin(a), C - radius * Math.cos(a)];
  };
  const [hx, hy] = at(0, 58);
  const [lx, ly] = at(hour, 42);
  return (
    <figure>
      <svg
        viewBox="0 0 220 220"
        className="w-full max-w-[14rem]"
        role="img"
        aria-label={`Reloj del grupo: hora ${hour}`}
      >
        <circle
          cx={C}
          cy={C}
          r={R}
          fill="none"
          stroke="var(--border)"
          strokeWidth="2"
        />
        {Array.from({ length: 12 }, (_, i) => {
          const h = i === 0 ? 12 : i;
          const [tx, ty] = at(i, R - 14);
          const [x1, y1] = at(i, R);
          const [x2, y2] = at(i, R - 6);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--muted)" />
              <text
                x={tx}
                y={ty + 4}
                textAnchor="middle"
                fontSize="12"
                fill={
                  h === (hour === 0 ? 12 : hour)
                    ? "var(--accent-3)"
                    : "var(--muted)"
                }
              >
                {h}
              </text>
            </g>
          );
        })}
        <line
          x1={C}
          y1={C}
          x2={hx}
          y2={hy}
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1={C}
          y1={C}
          x2={lx}
          y2={ly}
          stroke="var(--accent-3)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx={C} cy={C} r="5" fill="var(--foreground)" />
      </svg>
      <figcaption className="text-xs text-muted">
        Aguja larga: tensión de línea de AT, siempre en las 12. Aguja corta: la
        de BT, en la hora {hour === 0 ? 12 : hour}.
      </figcaption>
    </figure>
  );
}
