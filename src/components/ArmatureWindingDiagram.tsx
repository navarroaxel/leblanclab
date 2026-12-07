"use client";

import type { Winding } from "@/lib/armature-winding";

const M = 40;
const POLE_TOP = 14;
const POLE_H = 34;
const BACK_Y = 62;
const CONDUCTOR_TOP = 96;
const CONDUCTOR_BOTTOM = 214;
const BAR_Y = 262;
const BAR_H = 20;
const BRUSH_Y = 290;

/**
 * Developed view of a double-layer simplex lap winding: poles on top, the
 * slots with their top (solid) and bottom (dashed) coil sides, the back
 * connections, the front connections to the commutator bars and the brushes.
 */
export function ArmatureWindingDiagram({
  w,
  rotation,
  firstPoleNorth,
}: {
  w: Winding;
  rotation: "right" | "left";
  firstPoleNorth: boolean;
}) {
  const dx = Math.min(70, (720 - 2 * M) / w.slots);
  const width = 2 * M + w.slots * dx;
  const x = (pos: number) => M + pos * dx;
  const barW = dx * 0.78;
  const topX = (s: number) => x(s) - 5;
  const botX = (s: number) => x(s) + 5;
  const arrowUp = (cx: number, color: string, up: boolean) => {
    const y = (CONDUCTOR_TOP + CONDUCTOR_BOTTOM) / 2;
    const d = up ? -1 : 1;
    return (
      <polygon
        points={`${cx},${y + d * 9} ${cx - 4},${y - d * 3} ${cx + 4},${y - d * 3}`}
        fill={color}
      />
    );
  };

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} 330`}
        className="w-full"
        role="img"
        aria-label="Desarrollo del arrollamiento del inducido"
      >
        {/* poles */}
        {Array.from({ length: w.poles }, (_, k) => {
          const north = (k % 2 === 0) === firstPoleNorth;
          return (
            <g key={k}>
              <rect
                x={x(k * w.poleSlots) + 3}
                y={POLE_TOP}
                width={w.poleSlots * dx - 6}
                height={POLE_H}
                rx="4"
                fill={north ? "var(--accent-2)" : "var(--accent)"}
                opacity="0.22"
                stroke={north ? "var(--accent-2)" : "var(--accent)"}
              />
              <text
                x={x(k * w.poleSlots + w.poleSlots / 2)}
                y={POLE_TOP + POLE_H / 2 + 5}
                textAnchor="middle"
                fontSize="15"
                fontWeight="600"
                fill={north ? "var(--accent-2)" : "var(--accent)"}
              >
                {north ? "N" : "S"}
              </text>
            </g>
          );
        })}
        {/* motion */}
        <text
          x={width - M}
          y={POLE_TOP + POLE_H + 14}
          textAnchor="end"
          fontSize="11"
          fill="var(--muted)"
        >
          {rotation === "right"
            ? "conductores se mueven →"
            : "← conductores se mueven"}
        </text>

        {/* back connections */}
        {w.coils.map((c) => {
          const y = BACK_Y + 3 * c.index * (w.slots > 8 ? 0.6 : 1);
          const x1 = topX(c.topSlot);
          const x2 = botX(c.bottomSlot);
          return (
            <polyline
              key={`b${c.index}`}
              points={`${x1},${CONDUCTOR_TOP} ${x1},${y} ${x2},${y} ${x2},${CONDUCTOR_TOP}`}
              fill="none"
              stroke="var(--muted)"
              strokeWidth="1"
            />
          );
        })}

        {/* conductors */}
        {Array.from({ length: w.slots }, (_, s) => (
          <g key={`s${s}`}>
            <text
              x={x(s)}
              y={CONDUCTOR_TOP - 4}
              textAnchor="middle"
              fontSize="10"
              fill="var(--muted)"
            >
              {s + 1}
            </text>
            <line
              x1={topX(s)}
              y1={CONDUCTOR_TOP}
              x2={topX(s)}
              y2={CONDUCTOR_BOTTOM}
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <line
              x1={botX(s)}
              y1={CONDUCTOR_TOP}
              x2={botX(s)}
              y2={CONDUCTOR_BOTTOM}
              stroke="var(--foreground)"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
          </g>
        ))}

        {/* emf arrows: the top side is traversed upward, the bottom side downward */}
        {w.coils.map((c) => {
          if (c.emfSign === 0) return null;
          const upTop = c.emfSign === 1;
          return (
            <g key={`e${c.index}`}>
              {arrowUp(topX(c.topSlot), "var(--accent-3)", upTop)}
              {arrowUp(botX(c.bottomSlot), "var(--accent-3)", !upTop)}
            </g>
          );
        })}

        {/* front connections to the bars */}
        {w.coils.map((c) => (
          <g key={`f${c.index}`} stroke="var(--muted)" strokeWidth="1">
            <line
              x1={topX(c.topSlot)}
              y1={CONDUCTOR_BOTTOM}
              x2={x(w.barX[c.startBar]!)}
              y2={BAR_Y}
            />
            <line
              x1={botX(c.bottomSlot)}
              y1={CONDUCTOR_BOTTOM}
              x2={x(w.barX[c.endBar]!)}
              y2={BAR_Y}
            />
          </g>
        ))}

        {/* commutator bars */}
        {w.barX.map((bx, b) => (
          <g key={`bar${b}`}>
            <rect
              x={x(bx) - barW / 2}
              y={BAR_Y}
              width={barW}
              height={BAR_H}
              fill="var(--card)"
              stroke="var(--foreground)"
            />
            <text
              x={x(bx)}
              y={BAR_Y + 14}
              textAnchor="middle"
              fontSize="11"
              fill="var(--foreground)"
            >
              {b + 1}
            </text>
          </g>
        ))}

        {/* brushes */}
        {w.brushes.map((br, i) => {
          const color =
            br.polarity === "+" ? "var(--accent-2)" : "var(--accent)";
          return (
            <g key={`br${i}`}>
              <rect
                x={x(br.x) - barW / 2}
                y={BRUSH_Y}
                width={barW}
                height="16"
                fill={color}
                opacity="0.85"
              />
              <text
                x={x(br.x)}
                y={BRUSH_Y + 13}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="var(--background)"
              >
                {br.polarity}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-muted">
        Los números sobre las ranuras son los de ranura; los de las delgas, de
        delga. Línea llena: lado superior de la bobina; punteada: lado inferior.
        Las flechas muestran el sentido de la fem en cada lado de las bobinas
        activas. Las escobillas, de una delga de ancho, quedan bajo el eje de
        los polos y ponen en cortocircuito a las bobinas en conmutación.
      </figcaption>
    </figure>
  );
}
