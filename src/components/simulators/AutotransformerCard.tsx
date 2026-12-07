"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { AutotransformerDiagram } from "@/components/diagrams/AutotransformerDiagram";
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
      <p className="mb-4 text-sm text-muted">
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
            <AutotransformerDiagram
              values={{ t, U1: cfg.U1, U2: cfg.U2 }}
              phases={cfg.phases}
            />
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
              <p className="text-xs text-muted">
                <Rich text="Los bobinados solo tienen que soportar la potencia inducida $S_{ind}$: a igual $S$, el autotransformador necesita menos hierro y cobre que un transformador de dos bobinados, y tiene menos pérdidas y menor $u_{cc}$ (mayor corriente de cortocircuito). A cambio no aísla la entrada de la salida." />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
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
            <div className="text-xs text-muted">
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
