import type { Group } from "@/lib/three-phase";

/**
 * Connection diagram of a three-phase transformer (three legs, one HV and one
 * LV winding per leg), drawn from the same model as `lib/three-phase`:
 *   - each winding has a "+" end (the polarity mark, filled dot) and a "−" end;
 *   - HV: "+" at the top. LV: "+" at the top if the polarity is +1, at the
 *     bottom if it is −1 (this is what makes Dy5 differ from Dy11);
 *   - star: the "−" ends are joined; delta A: "−" of leg k joins "+" of leg
 *     k+1, delta B: "−" of leg k joins "+" of leg k−1;
 *   - line terminal k is at the "+" end of winding k.
 * `open` removes one corner of the LV delta and puts a voltmeter there.
 * `hvLabels` / `lvLabels` print a text (for example a current) beside each winding.
 */
const LEG_X = [120, 260, 400];
const HV_TOP = 46;
const HV_BOTTOM = 112;
const LV_TOP = 204;
const LV_BOTTOM = 270;

type Pt = [number, number];

interface Winding {
  x: number;
  top: number;
  bottom: number;
  plusAtTop: boolean;
}

const plusPt = (w: Winding): Pt => [w.x, w.plusAtTop ? w.top : w.bottom];
const minusPt = (w: Winding): Pt => [w.x, w.plusAtTop ? w.bottom : w.top];

export function WindingConnection({
  group,
  open = false,
  hvLabels,
  lvLabels,
}: {
  group: Group;
  open?: boolean;
  hvLabels?: string[];
  lvLabels?: string[];
}) {
  const hv: Winding[] = LEG_X.map((x) => ({
    x,
    top: HV_TOP,
    bottom: HV_BOTTOM,
    plusAtTop: true,
  }));
  const lv: Winding[] = LEG_X.map((x) => ({
    x,
    top: LV_TOP,
    bottom: LV_BOTTOM,
    plusAtTop: group.polarity === 1,
  }));

  const wires: Array<{ d: string; voltmeter?: Pt }> = [];
  const dots: Pt[] = [];
  const labels: Array<{
    x: number;
    y: number;
    text: string;
    color?: string;
    start?: boolean;
  }> = [];

  const side = (
    ws: Winding[],
    conn: "Y" | "D" | "y" | "d",
    orientation: "A" | "B",
    names: string[],
    isHv: boolean,
    openCorner: boolean,
  ) => {
    // line terminals
    ws.forEach((w, k) => {
      const [x, y] = plusPt(w);
      const out = w.plusAtTop ? -1 : 1;
      labels.push({
        x,
        y: y + out * 30,
        text: names[k]!,
        color: "var(--foreground)",
      });
      dots.push([x, y]);
    });
    if (conn === "Y" || conn === "y") {
      const m = minusPt(ws[0]!);
      const out = ws[0]!.plusAtTop ? 1 : -1; // direction away from the winding at the "−" end
      const yBar = m[1] + out * 14;
      wires.push({
        d: `M ${LEG_X[0]} ${m[1]} V ${yBar} H ${LEG_X[2]} M ${LEG_X[1]} ${yBar} V ${m[1]} M ${LEG_X[2]} ${yBar} V ${m[1]}`,
      });
      dots.push([LEG_X[1]!, yBar]);
      labels.push({
        x: LEG_X[1]!,
        y: yBar + out * 16,
        text: isHv ? "N (sin conexión)" : "n",
        color: "var(--muted)",
      });
      return;
    }
    // delta: "−" of winding k joins "+" of winding k+1 (A) or k−1 (B)
    ws.forEach((w, k) => {
      const to = ws[(k + (orientation === "A" ? 1 : 2)) % 3]!;
      const p = minusPt(w);
      const q = plusPt(to);
      const dirP = w.plusAtTop ? 1 : -1; // outward at the "−" end of w
      const dirQ = to.plusAtTop ? -1 : 1; // outward at the "+" end of to
      const lane = 14 + 8 * k;
      const yLane = p[1] + dirP * lane;
      const xs = q[0] - 16;
      const yApproach = q[1] + dirQ * 16;
      const isGap = openCorner && k === 2;
      if (!isGap) {
        wires.push({
          d: `M ${p[0]} ${p[1]} V ${yLane} H ${xs} V ${yApproach} H ${q[0]} V ${q[1]}`,
        });
      } else {
        const mid = (p[0] + xs) / 2;
        wires.push({
          d: `M ${p[0]} ${p[1]} V ${yLane} H ${mid - 18} M ${mid + 18} ${yLane} H ${xs} V ${yApproach} H ${q[0]} V ${q[1]}`,
          voltmeter: [mid, yLane],
        });
      }
      dots.push(p);
    });
  };

  side(hv, group.hv, group.hvOrientation, ["U", "V", "W"], true, false);
  side(lv, group.lv, group.lvOrientation, ["u", "v", "w"], false, open);

  hvLabels?.forEach((t, k) =>
    labels.push({
      x: LEG_X[k]! + 20,
      y: (HV_TOP + HV_BOTTOM) / 2 + 4,
      text: t,
      color: "var(--accent)",
      start: true,
    }),
  );
  lvLabels?.forEach((t, k) =>
    labels.push({
      x: LEG_X[k]! + 20,
      y: (LV_TOP + LV_BOTTOM) / 2 + 4,
      text: t,
      color: "var(--accent-3)",
      start: true,
    }),
  );

  return (
    <svg
      viewBox="0 0 520 330"
      className="w-full max-w-xl"
      role="img"
      aria-label={`Conexión de los devanados del grupo ${group.name}`}
    >
      {/* cores */}
      {LEG_X.map((x) => (
        <line
          key={`core${x}`}
          x1={x + 11}
          y1={HV_TOP - 4}
          x2={x + 11}
          y2={LV_BOTTOM + 4}
          stroke="var(--border)"
          strokeWidth="2"
        />
      ))}
      <text
        x="12"
        y={(HV_TOP + HV_BOTTOM) / 2 + 4}
        fontSize="12"
        fill="var(--accent)"
      >
        AT
      </text>
      <text
        x="12"
        y={(LV_TOP + LV_BOTTOM) / 2 + 4}
        fontSize="12"
        fill="var(--accent-3)"
      >
        BT
      </text>
      {/* windings */}
      {hv.map((w, k) => (
        <line
          key={`hv${k}`}
          x1={w.x}
          y1={w.top}
          x2={w.x}
          y2={w.bottom}
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}
      {lv.map((w, k) => (
        <line
          key={`lv${k}`}
          x1={w.x}
          y1={w.top}
          x2={w.x}
          y2={w.bottom}
          stroke="var(--accent-3)"
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}
      {/* connections */}
      {wires.map((w, i) => (
        <g key={`w${i}`}>
          <path
            d={w.d}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.5"
          />
          {w.voltmeter && (
            <g>
              <circle
                cx={w.voltmeter[0]}
                cy={w.voltmeter[1]}
                r="13"
                fill="var(--background)"
                stroke="var(--accent-2)"
                strokeWidth="1.8"
              />
              <text
                x={w.voltmeter[0]}
                y={w.voltmeter[1] + 4}
                textAnchor="middle"
                fontSize="12"
                fill="var(--accent-2)"
              >
                V
              </text>
            </g>
          )}
        </g>
      ))}
      {dots.map(([x, y], i) => (
        <circle key={`d${i}`} cx={x} cy={y} r="3.5" fill="var(--foreground)" />
      ))}
      {/* polarity marks: filled dot beside the "+" end of each winding */}
      {[...hv, ...lv].map((w, i) => {
        const [x, y] = plusPt(w);
        return (
          <circle
            key={`p${i}`}
            cx={x + 11}
            cy={y + (w.plusAtTop ? 7 : -7)}
            r="3.5"
            fill="var(--accent-4)"
          />
        );
      })}
      {labels.map((l, i) => (
        <text
          key={`l${i}`}
          paintOrder="stroke"
          stroke="var(--background)"
          strokeWidth="4"
          x={l.x}
          y={l.y}
          textAnchor={l.start ? "start" : "middle"}
          fontSize="13"
          fill={l.color ?? "var(--foreground)"}
        >
          {l.text}
        </text>
      ))}
    </svg>
  );
}
