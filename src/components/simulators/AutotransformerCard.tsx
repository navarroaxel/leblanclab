"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt, pct } from "@/lib/format";
import {
  autoShortCircuitCurrent,
  autoShortCircuitVoltage,
  autotransformer,
  type AutoTransformer,
} from "@/lib/autotransformer";

interface Config {
  name: string;
  source: string;
  U1: number;
  U2: number;
  phases: 1 | 3;
  SkVA: number;
  cosPhi: number;
  uccTwoPct: number;
}

const PRESETS = {
  small: {
    name: "380 → 220 V · 10 kVA",
    source:
      "Autotransformador monofásico reductor. Datos ilustrativos: el enunciado del parcial 2025-12-02 A pide las ecuaciones sin números.",
    U1: 380,
    U2: 220,
    phases: 1,
    SkVA: 10,
    cosPhi: 0.8,
    uccTwoPct: 4,
  },
  half: {
    name: "13,2 → 6,6 kV · a = 2",
    source:
      "Relación 2: la mitad de la potencia pasa por inducción y la otra mitad por conexión directa. Datos ilustrativos.",
    U1: 13200,
    U2: 6600,
    phases: 1,
    SkVA: 500,
    cosPhi: 1,
    uccTwoPct: 4,
  },
  three: {
    name: "Trifásico 13,2 → 6,6 kV · 5 MVA",
    source:
      "Autotransformador trifásico en estrella: las mismas relaciones por fase, con $S=\\sqrt{3}\\,U\\,I$ y valores de línea. Datos ilustrativos.",
    U1: 13200,
    U2: 6600,
    phases: 3,
    SkVA: 5000,
    cosPhi: 0.9,
    uccTwoPct: 6,
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;

/** Step-down autotransformer: circuit, emfs, mmf, currents, voltages and powers. */
export function AutotransformerSimulator() {
  const [presetId, setPresetId] = useState<PresetId>("small");
  const [cfg, setCfg] = useState<Config>(PRESETS.small);
  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));

  const valid =
    cfg.U1 > 0 &&
    cfg.U2 > 0 &&
    cfg.U1 > cfg.U2 &&
    cfg.SkVA > 0 &&
    cfg.cosPhi > 0 &&
    cfg.cosPhi <= 1 &&
    cfg.uccTwoPct > 0;
  const t = valid
    ? autotransformer({
        U1: cfg.U1,
        U2: cfg.U2,
        phases: cfg.phases,
        S: cfg.SkVA * 1000,
        cosPhi: cfg.cosPhi,
      })
    : null;
  const uccA = t ? autoShortCircuitVoltage(cfg.uccTwoPct / 100, t.a) : NaN;

  return (
    <Card title="Autotransformador reductor">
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
      <p className="text-muted mb-4 text-sm">
        <Rich text={PRESETS[presetId].source} />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4" key={presetId}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField
              label="$U_1$ (entrada)"
              unit="V"
              value={cfg.U1}
              onChange={(v) => set("U1", v)}
            />
            <NumField
              label="$U_2$ (salida)"
              unit="V"
              value={cfg.U2}
              onChange={(v) => set("U2", v)}
            />
            <NumField
              label="$S$"
              unit="kVA"
              value={cfg.SkVA}
              onChange={(v) => set("SkVA", v)}
            />
            <NumField
              label="$\cos\varphi$"
              value={cfg.cosPhi}
              onChange={(v) => set("cosPhi", v)}
            />
            <NumField
              label="$u_{cc}$ con dos bobinados"
              unit="%"
              value={cfg.uccTwoPct}
              onChange={(v) => set("uccTwoPct", v)}
            />
          </div>
          <div className="flex gap-2">
            <Pill active={cfg.phases === 1} onClick={() => set("phases", 1)}>
              Monofásico
            </Pill>
            <Pill active={cfg.phases === 3} onClick={() => set("phases", 3)}>
              Trifásico en estrella
            </Pill>
          </div>
          {t && (
            <AutoDiagram t={t} phases={cfg.phases} U1={cfg.U1} U2={cfg.U2} />
          )}
        </div>

        <div className="space-y-4">
          {t ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="$a=N_1/N_2$"
                  value={fmt(t.a, 3)}
                  hint="relación de espiras"
                />
                <Stat
                  label="$I_1$ / $I_2$"
                  value={`${fmt(t.I1, 2)} / ${fmt(t.I2, 2)} A`}
                  hint="$I_1=I_2/a$"
                />
                <Stat
                  label="$I_c$ (parte común)"
                  value={`${fmt(t.Ic, 2)} A`}
                  hint="$I_2-I_1$"
                />
                <Stat
                  label="fem serie / común"
                  value={`${fmt(t.Eseries, 1)} / ${fmt(t.Ecommon, 1)} V`}
                  hint="por fase"
                />
                <Stat
                  label="espiras serie / común"
                  value={`${fmt(t.seriesTurns * 100, 1)} / ${fmt(t.commonTurns * 100, 1)} %`}
                  hint="de $N_1$"
                />
                <Stat
                  label="$P$"
                  value={`${fmt(t.P / 1000, 2)} kW`}
                  hint={`$S$ = ${fmt(t.S / 1000, 2)} kVA`}
                />
              </div>
              <PowerSplit t={t} />
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  label="$u_{cc}$ como autotransformador"
                  value={pct(uccA, 2)}
                  hint={`$u_{cc}\\,(1-1/a)$ · $I_{cc}$ = ${fmt(autoShortCircuitCurrent(cfg.uccTwoPct / 100, t.a), 1)} $I_n$`}
                />
                <Stat
                  label="ventaja $(1-1/a)$"
                  value={pct(t.advantage, 1)}
                  hint="de la potencia pasa por inducción"
                />
              </div>
              <p className="text-muted text-xs">
                <Rich text="Los bobinados solo tienen que soportar la potencia inducida $S_{ind}$: a igual $S$, el autotransformador necesita menos hierro y cobre que un transformador de dos bobinados, y tiene menos pérdidas y menor $u_{cc}$ (mayor corriente de cortocircuito). A cambio no aísla la entrada de la salida." />
              </p>
            </>
          ) : (
            <p className="text-muted text-sm">
              <Rich text="Revisá los datos: es un reductor, así que $U_1>U_2>0$." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function PowerSplit({ t }: { t: AutoTransformer }) {
  const rows: Array<[string, number, string]> = [
    ["Potencia total $S=U_1 I_1=U_2 I_2$", t.S, "var(--accent)"],
    ["por inducción $S_{ind}=(U_1-U_2)\\,I_1$", t.Sind, "var(--accent-2)"],
    ["por conexión directa $S_{cond}=U_2\\,I_1$", t.Scond, "var(--accent-3)"],
  ];
  return (
    <ul className="space-y-1.5 text-sm">
      {rows.map(([label, value, color]) => (
        <li
          key={label}
          className="grid grid-cols-[1fr_6.5rem] items-center gap-3"
        >
          <div>
            <div className="text-muted text-xs">
              <Rich text={label} />
            </div>
            <div
              className="h-2 rounded-full"
              style={{
                width: `${Math.max((value / t.S) * 100, 1)}%`,
                background: color,
              }}
            />
          </div>
          <span className="text-right font-mono tabular-nums">
            {fmt(value / 1000, 2)} kVA
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Circuit of the step-down autotransformer with its variables. */
function AutoDiagram({
  t,
  phases,
  U1,
  U2,
}: {
  t: AutoTransformer;
  phases: 1 | 3;
  U1: number;
  U2: number;
}) {
  const top = 34;
  const bottom = 262;
  const xc = 210;
  const tap =
    top + (bottom - top) * Math.min(0.85, Math.max(0.15, t.seriesTurns));
  const left = 60;
  const right = 360;
  const u = (v: number) =>
    v >= 1000 ? `${fmt(v / 1000, 2)} kV` : `${fmt(v, 0)} V`;
  return (
    <figure>
      <svg
        viewBox="0 0 420 300"
        className="w-full max-w-md"
        role="img"
        aria-label="Circuito del autotransformador reductor"
      >
        {/* winding: series part and common part */}
        <line
          x1={xc}
          y1={top}
          x2={xc}
          y2={tap}
          stroke="var(--accent-2)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1={xc}
          y1={tap}
          x2={xc}
          y2={bottom}
          stroke="var(--accent-3)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* source */}
        <polyline
          points={`${xc},${top} ${left},${top} ${left},${bottom} ${xc},${bottom}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <circle
          cx={left}
          cy={(top + bottom) / 2}
          r="16"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <text
          x={left}
          y={(top + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="middle"
          fill="var(--foreground)"
        >
          ~
        </text>
        {/* load */}
        <polyline
          points={`${xc},${tap} ${right},${tap} ${right},${bottom} ${xc},${bottom}`}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <rect
          x={right - 12}
          y={(tap + bottom) / 2 - 18}
          width="24"
          height="36"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        {/* terminals */}
        {[
          ["1", xc, top],
          ["2", xc, tap],
          ["0", xc, bottom],
        ].map(([n, x, y]) => (
          <g key={n as string}>
            <circle
              cx={x as number}
              cy={y as number}
              r="4"
              fill="var(--foreground)"
            />
            <text
              x={(x as number) - 14}
              y={(y as number) + 4}
              fontSize="12"
              textAnchor="end"
              fill="var(--muted)"
            >
              {n as string}
            </text>
          </g>
        ))}
        {/* labels */}
        <text
          x={xc + 16}
          y={(top + tap) / 2 + 4}
          fontSize="12"
          fill="var(--accent-2)"
        >
          N₁−N₂ (serie)
        </text>
        <text
          x={xc + 16}
          y={(tap + bottom) / 2 + 4}
          fontSize="12"
          fill="var(--accent-3)"
        >
          N₂ (común)
        </text>
        <text
          x={left - 12}
          y={(top + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="end"
          fill="var(--foreground)"
        >
          U₁ = {u(U1)}
        </text>
        <text
          x={right + 16}
          y={(tap + bottom) / 2 + 4}
          fontSize="12"
          textAnchor="start"
          fill="var(--foreground)"
        >
          U₂ = {u(U2)}
        </text>
        <text
          x={(left + xc) / 2}
          y={top - 8}
          fontSize="12"
          textAnchor="middle"
          fill="var(--accent)"
        >
          I₁ = {fmt(t.I1, 1)} A →
        </text>
        <text
          x={(xc + right) / 2}
          y={tap - 8}
          fontSize="12"
          textAnchor="middle"
          fill="var(--accent)"
        >
          I₂ = {fmt(t.I2, 1)} A →
        </text>
        <text
          x={xc - 12}
          y={(tap + bottom) / 2 + 22}
          fontSize="12"
          textAnchor="end"
          fill="var(--accent-3)"
        >
          I_c = I₂ − I₁
        </text>
        <text
          x={xc - 12}
          y={(tap + bottom) / 2 + 36}
          fontSize="12"
          textAnchor="end"
          fill="var(--accent-3)"
        >
          = {fmt(t.Ic, 1)} A ↑
        </text>
      </svg>
      <figcaption className="text-muted text-xs">
        {phases === 1 ? "Una fase" : "Una fase del banco en estrella"}; la parte
        serie lleva I₁ y la común lleva I₂ − I₁.
      </figcaption>
    </figure>
  );
}
