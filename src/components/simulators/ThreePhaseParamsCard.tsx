"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { TestCircuitsDiagram } from "@/components/diagrams/TestCircuits";
import { deg, fmt, pct } from "@/lib/format";
import {
  threePhaseParameters,
  twoWattmeter,
  type ThreePhaseTransformer,
} from "@/lib/three-phase-params";
import type { Side } from "@/lib/transformer";

const SQRT3 = Math.sqrt(3);

interface TestInput {
  side: Side;
  U: number;
  I: number;
  /** "total": P given; "aron": W1 and W2 given */
  mode: "total" | "aron";
  P: number;
  W1: number;
  W2: number;
}

interface Config {
  name: string;
  note: string;
  Sn: number;
  U1L: number;
  U2L: number;
  hvDelta: boolean;
  lvDelta: boolean;
  noLoad: TestInput;
  short: TestInput;
}

const In = (kVA: number, UL: number) => (kVA * 1000) / (SQRT3 * UL);

const PRESETS = {
  p2023: {
    name: "Parcial 2023-12-19 · 100 kVA 400/6600 V",
    note: "Vacío a 400 V con 1250 W y cortocircuito de 314 V con 1600 W a corriente nominal. El enunciado no da $I_0$ (3 A es ilustrativa) ni dice en qué lado se hizo el cortocircuito: se tomó el de 6600 V.",
    Sn: 100,
    U1L: 400,
    U2L: 6600,
    hvDelta: false,
    lvDelta: true,
    noLoad: { side: 1, U: 400, I: 3, mode: "total", P: 1250, W1: 700, W2: 550 },
    short: {
      side: 2,
      U: 314,
      I: In(100, 6600),
      mode: "total",
      P: 1600,
      W1: 900,
      W2: 700,
    },
  },
  own: {
    name: "Ejemplo propio · 500 kVA 13,2/0,4 kV",
    note: "Datos ilustrativos: $i_0=1{,}5\\,\\%$, $p_0=0{,}2\\,\\%$, $u_{cc}=4\\,\\%$, $u_{Rcc}=1{,}2\\,\\%$. Vacío en BT y cortocircuito en AT.",
    Sn: 500,
    U1L: 13200,
    U2L: 400,
    hvDelta: true,
    lvDelta: false,
    noLoad: {
      side: 2,
      U: 400,
      I: 0.015 * In(500, 400),
      mode: "total",
      P: 1000,
      W1: 600,
      W2: 400,
    },
    short: {
      side: 1,
      U: 528,
      I: In(500, 13200),
      mode: "total",
      P: 6000,
      W1: 3500,
      W2: 2500,
    },
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;

/** Parameters of the three-phase equivalent circuit from the line measurements of the tests. */
export function ThreePhaseParamsCard() {
  const [presetId, setPresetId] = useState<PresetId>("p2023");
  const [cfg, setCfg] = useState<Config>(PRESETS.p2023);
  const setTest = (k: "noLoad" | "short", patch: Partial<TestInput>) =>
    setCfg((c) => ({ ...c, [k]: { ...c[k], ...patch } }));

  const power = (t: TestInput) =>
    t.mode === "total" ? t.P : twoWattmeter(t.W1, t.W2).P;
  const valid =
    cfg.Sn > 0 &&
    cfg.U1L > 0 &&
    cfg.U2L > 0 &&
    [cfg.noLoad, cfg.short].every((t) => t.U > 0 && t.I > 0 && power(t) > 0);

  const t3: ThreePhaseTransformer = {
    Sn: cfg.Sn * 1000,
    U1L: cfg.U1L,
    U2L: cfg.U2L,
    hvDelta: cfg.hvDelta,
    lvDelta: cfg.lvDelta,
  };
  const r = valid
    ? threePhaseParameters(
        t3,
        {
          ULine: cfg.noLoad.U,
          ILine: cfg.noLoad.I,
          P: power(cfg.noLoad),
          side: cfg.noLoad.side,
        },
        {
          ULine: cfg.short.U,
          ILine: cfg.short.I,
          P: power(cfg.short),
          side: cfg.short.side,
        },
      )
    : null;
  const consistent =
    r !== null && Number.isFinite(r.open.Bm) && Number.isFinite(r.short.uXcc);

  const testFields = (k: "noLoad" | "short", title: string) => {
    const t = cfg[k];
    const aron = t.mode === "aron" ? twoWattmeter(t.W1, t.W2) : null;
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <Pill active={t.side === 1} onClick={() => setTest(k, { side: 1 })}>
            medido en AT
          </Pill>
          <Pill active={t.side === 2} onClick={() => setTest(k, { side: 2 })}>
            medido en BT
          </Pill>
          <Pill
            active={t.mode === "total"}
            onClick={() => setTest(k, { mode: "total" })}
          >
            potencia total
          </Pill>
          <Pill
            active={t.mode === "aron"}
            onClick={() => setTest(k, { mode: "aron" })}
          >
            dos vatímetros
          </Pill>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumField
            label="$U$ de línea"
            unit="V"
            value={t.U}
            onChange={(v) => setTest(k, { U: v })}
          />
          <NumField
            label="$I$ de línea"
            unit="A"
            value={t.I}
            onChange={(v) => setTest(k, { I: v })}
          />
          {t.mode === "total" ? (
            <NumField
              label="$P$ total"
              unit="W"
              value={t.P}
              onChange={(v) => setTest(k, { P: v })}
            />
          ) : (
            <>
              <NumField
                label="$W_1$"
                unit="W"
                value={t.W1}
                onChange={(v) => setTest(k, { W1: v })}
              />
              <NumField
                label="$W_2$"
                unit="W"
                value={t.W2}
                onChange={(v) => setTest(k, { W2: v })}
              />
            </>
          )}
        </div>
        {aron && (
          <p className="text-xs text-muted">
            <Rich
              text={`$P=W_1+W_2$ = ${fmt(aron.P, 0)} W · $\\cos\\varphi$ = ${fmt(aron.cosPhi, 3)} (${deg(aron.phi)})`}
            />
          </p>
        )}
      </div>
    );
  };

  return (
    <Card title="Parámetros del circuito equivalente trifásico">
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <Pill
            key={id}
            active={presetId === id}
            onClick={() => {
              setPresetId(id);
              setCfg(PRESETS[id]);
            }}
          >
            {PRESETS[id].name}
          </Pill>
        ))}
      </div>
      <p className="mb-4 text-sm text-muted">
        <Rich text={PRESETS[presetId].note} />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5" key={presetId}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField
              label="$S_n$ trifásica"
              unit="kVA"
              value={cfg.Sn}
              onChange={(v) => setCfg((c) => ({ ...c, Sn: v }))}
            />
            <NumField
              label="$U_{1L}$ (AT)"
              unit="V"
              value={cfg.U1L}
              onChange={(v) => setCfg((c) => ({ ...c, U1L: v }))}
            />
            <NumField
              label="$U_{2L}$ (BT)"
              unit="V"
              value={cfg.U2L}
              onChange={(v) => setCfg((c) => ({ ...c, U2L: v }))}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill
              active={!cfg.hvDelta}
              onClick={() => setCfg((c) => ({ ...c, hvDelta: false }))}
            >
              AT en estrella
            </Pill>
            <Pill
              active={cfg.hvDelta}
              onClick={() => setCfg((c) => ({ ...c, hvDelta: true }))}
            >
              AT en triángulo
            </Pill>
            <Pill
              active={!cfg.lvDelta}
              onClick={() => setCfg((c) => ({ ...c, lvDelta: false }))}
            >
              BT en estrella
            </Pill>
            <Pill
              active={cfg.lvDelta}
              onClick={() => setCfg((c) => ({ ...c, lvDelta: true }))}
            >
              BT en triángulo
            </Pill>
          </div>
          {testFields("noLoad", "Ensayo de vacío")}
          {testFields("short", "Ensayo de cortocircuito")}
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TestCircuitsDiagram kind="open" />
            <TestCircuitsDiagram kind="short" />
          </div>
          {r && consistent ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="$i_0$"
                  value={pct(r.open.I0pu, 2)}
                  hint={`$\\cos\\varphi_0$ = ${fmt(r.open.cosPhi0, 3)}`}
                />
                <Stat
                  label="$G_p=p_0$"
                  value={pct(r.open.Gp, 3)}
                  hint={`$B_m$ = ${fmt(r.open.Bm * 100, 3)} %`}
                />
                <Stat
                  label="$u_{cc}$"
                  value={pct(r.short.ucc, 2)}
                  hint={`$\\varphi_{cc}$ = ${deg(r.short.phiCC)}`}
                />
                <Stat label="$u_{Rcc}=r_e$" value={pct(r.short.uRcc, 3)} />
                <Stat label="$u_{Xcc}=x_e$" value={pct(r.short.uXcc, 3)} />
                <Stat
                  label="$P_{cc}$ a $I_n$"
                  value={`${fmt(r.PccRated, 0)} W`}
                  hint={`$I_0$ a $U_n$ = ${fmt(r.I0Line, 2)} A`}
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted">
                    <tr>
                      <th className="font-normal">
                        por fase (estrella equivalente)
                      </th>
                      <th className="font-normal">referido a AT</th>
                      <th className="font-normal">referido a BT</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono tabular-nums">
                    {(
                      [
                        ["$r_e$", r.hv.re, r.lv.re],
                        ["$x_e$", r.hv.xe, r.lv.xe],
                        ["$R_p$", r.hv.Rp, r.lv.Rp],
                        ["$X_m$", r.hv.Xm, r.lv.Xm],
                      ] as const
                    ).map(([name, a, b]) => (
                      <tr key={name}>
                        <td className="font-sans">
                          <Rich text={name} />
                        </td>
                        <td>{fmt(a, 3)} Ω</td>
                        <td>{fmt(b, 4)} Ω</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted">
                <Rich
                  text={`Los valores relativos no dependen de la conexión. En ohm son por fase de la estrella equivalente ($Z_b=U_L^2/S_n$). ${cfg.hvDelta ? "El AT es un triángulo: un bobinado real tiene tres veces esos valores. " : ""}${cfg.lvDelta ? "El BT es un triángulo: un bobinado real tiene tres veces esos valores." : ""}`}
                />
              </p>
              <EquivalentCircuit
                re={r.hv.re}
                xe={r.hv.xe}
                Rp={r.hv.Rp}
                Xm={r.hv.Xm}
              />
            </>
          ) : (
            <p className="text-sm text-muted">
              <Rich text="Revisá los datos: todos positivos, y la corriente y la potencia de cada ensayo deben ser compatibles ($P<\sqrt{3}\,U\,I$)." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Approximate equivalent circuit per phase referred to the HV side. */
function EquivalentCircuit({
  re,
  xe,
  Rp,
  Xm,
}: {
  re: number;
  xe: number;
  Rp: number;
  Xm: number;
}) {
  const box = (
    x: number,
    y: number,
    label: string,
    value: string,
    color: string,
  ) => (
    <g>
      <rect
        x={x}
        y={y - 11}
        width="50"
        height="22"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.6"
      />
      <text x={x + 25} y={y + 4} textAnchor="middle" fontSize="11" fill={color}>
        {label}
      </text>
      <text
        x={x + 25}
        y={y - 17}
        textAnchor="middle"
        fontSize="10"
        fill="var(--muted)"
      >
        {value}
      </text>
    </g>
  );
  const vbox = (
    x: number,
    y: number,
    label: string,
    value: string,
    color: string,
  ) => (
    <g>
      <rect
        x={x - 11}
        y={y}
        width="22"
        height="44"
        fill="var(--background)"
        stroke={color}
        strokeWidth="1.6"
      />
      <text x={x} y={y + 26} textAnchor="middle" fontSize="11" fill={color}>
        {label}
      </text>
      <text x={x + 16} y={y + 26} fontSize="10" fill="var(--muted)">
        {value}
      </text>
    </g>
  );
  return (
    <figure>
      <svg
        viewBox="0 0 400 190"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito equivalente aproximado referido al lado de alta tensión"
      >
        <line
          x1="20"
          y1="50"
          x2="380"
          y2="50"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <line
          x1="20"
          y1="160"
          x2="380"
          y2="160"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        {/* shunt branch at the primary terminals */}
        <line
          x1="70"
          y1="50"
          x2="70"
          y2="160"
          stroke="var(--foreground)"
          strokeWidth="1"
          opacity="0"
        />
        <line x1="70" y1="50" x2="70" y2="68" stroke="var(--foreground)" />
        <line x1="70" y1="112" x2="70" y2="160" stroke="var(--foreground)" />
        {vbox(70, 68, "Rp", `${fmt(Rp, 1)} Ω`, "var(--accent-3)")}
        <line x1="120" y1="50" x2="120" y2="68" stroke="var(--foreground)" />
        <line x1="120" y1="112" x2="120" y2="160" stroke="var(--foreground)" />
        {vbox(120, 68, "Xm", `${fmt(Xm, 1)} Ω`, "var(--accent-3)")}
        <line x1="70" y1="50" x2="120" y2="50" stroke="var(--foreground)" />
        {/* series branch */}
        {box(170, 50, "re", `${fmt(re, 3)} Ω`, "var(--accent)")}
        {box(240, 50, "xe", `${fmt(xe, 3)} Ω`, "var(--accent)")}
        <circle cx="20" cy="50" r="3" fill="var(--foreground)" />
        <circle cx="20" cy="160" r="3" fill="var(--foreground)" />
        <circle cx="380" cy="50" r="3" fill="var(--foreground)" />
        <circle cx="380" cy="160" r="3" fill="var(--foreground)" />
        <text x="14" y="104" textAnchor="end" fontSize="11" fill="var(--muted)">
          U₁
        </text>
        <text x="386" y="104" fontSize="11" fill="var(--muted)">
          U′₂
        </text>
        <text
          x="200"
          y="182"
          textAnchor="middle"
          fontSize="11"
          fill="var(--muted)"
        >
          por fase, referido a AT
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        <Rich text="Circuito aproximado: la rama de magnetización ($R_p$ en paralelo con $X_m$) en los bornes de entrada y la impedancia serie $r_e+jx_e$ referida a AT. Valores por fase de la estrella equivalente." />
      </figcaption>
    </figure>
  );
}
