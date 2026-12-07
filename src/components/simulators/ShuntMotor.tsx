"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt, pct } from "@/lib/format";
import { shuntMotor } from "@/lib/dc-machine";

interface Config {
  name: string;
  source: string;
  U: number;
  ra: number;
  rf: number;
  speedRpm: number;
  currentKind: "line" | "armature";
  current: number;
  brushDrop: number;
  Prot: number;
  Padd: number;
}

const PRESETS = {
  p2025: {
    name: "Parcial 2025-12-02 A · 70 HP",
    source:
      "Motor derivación a 230 V, $r_a=0{,}2\\,\\Omega$, $r_f=115\\,\\Omega$, corriente de armadura 200 A a 1200 rpm, pérdidas rotacionales 500 W; sin caída ni pérdidas en escobillas.",
    U: 230,
    ra: 0.2,
    rf: 115,
    speedRpm: 1200,
    currentKind: "armature",
    current: 200,
    brushDrop: 0,
    Prot: 500,
    Padd: 0,
  },
  p2024: {
    name: "Parcial 2024-12-03 B · 10 HP",
    source:
      "Motor derivación de 10 HP a 230 V que absorbe 30 A de línea, $r_a=0{,}25\\,\\Omega$, $r_f=230\\,\\Omega$, 1 V de caída por escobilla, rotacionales 380 W y adicionales 1 % de la potencia nominal (74,57 W). La velocidad no está dada: 1500 rpm es ilustrativa.",
    U: 230,
    ra: 0.25,
    rf: 230,
    speedRpm: 1500,
    currentKind: "line",
    current: 30,
    brushDrop: 2,
    Prot: 380,
    Padd: 74.57,
  },
  ex1: {
    name: "Ejercicio resuelto 1 · 50 HP",
    source:
      "El mismo motor de 230 V, pero con 200 A de corriente de línea: la de armadura es 198 A. Rotacionales 500 W.",
    U: 230,
    ra: 0.2,
    rf: 115,
    speedRpm: 1200,
    currentKind: "line",
    current: 200,
    brushDrop: 0,
    Prot: 500,
    Padd: 0,
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;

/** Shunt DC motor: emf, torques, power balance and efficiency. */
export function ShuntMotorCard() {
  const [presetId, setPresetId] = useState<PresetId>("p2025");
  const [cfg, setCfg] = useState<Config>(PRESETS.p2025);
  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));

  const valid =
    cfg.U > 0 &&
    cfg.ra >= 0 &&
    cfg.rf > 0 &&
    cfg.speedRpm > 0 &&
    cfg.current > 0;
  const m = valid
    ? shuntMotor({
        U: cfg.U,
        ra: cfg.ra,
        rf: cfg.rf,
        speedRpm: cfg.speedRpm,
        brushDrop: cfg.brushDrop,
        rotationalLosses: cfg.Prot,
        additionalLosses: cfg.Padd,
        ...(cfg.currentKind === "line"
          ? { lineCurrent: cfg.current }
          : { armatureCurrent: cfg.current }),
      })
    : null;
  const consistent = m !== null && m.Ia > 0 && m.E > 0 && m.Pshaft > 0;

  return (
    <Card title="Motor de excitación derivación">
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
              label="$U$"
              unit="V"
              value={cfg.U}
              onChange={(v) => set("U", v)}
            />
            <NumField
              label="$r_a$"
              unit="Ω"
              value={cfg.ra}
              onChange={(v) => set("ra", v)}
            />
            <NumField
              label="$r_f$"
              unit="Ω"
              value={cfg.rf}
              onChange={(v) => set("rf", v)}
            />
            <NumField
              label="velocidad"
              unit="rpm"
              value={cfg.speedRpm}
              onChange={(v) => set("speedRpm", v)}
            />
            <NumField
              label="caída en escobillas (total)"
              unit="V"
              value={cfg.brushDrop}
              onChange={(v) => set("brushDrop", v)}
            />
            <NumField
              label="$P_{rot}$ rotacionales"
              unit="W"
              value={cfg.Prot}
              onChange={(v) => set("Prot", v)}
            />
            <NumField
              label="$P_{ad}$ adicionales"
              unit="W"
              value={cfg.Padd}
              onChange={(v) => set("Padd", v)}
            />
          </div>
          <div>
            <div className="mb-2 flex gap-2">
              <Pill
                active={cfg.currentKind === "line"}
                onClick={() => set("currentKind", "line")}
              >
                <Rich text="Corriente de línea $I$" />
              </Pill>
              <Pill
                active={cfg.currentKind === "armature"}
                onClick={() => set("currentKind", "armature")}
              >
                <Rich text="Corriente de armadura $I_a$" />
              </Pill>
            </div>
            <div className="max-w-40">
              <NumField
                label={cfg.currentKind === "line" ? "$I$" : "$I_a$"}
                unit="A"
                value={cfg.current}
                onChange={(v) => set("current", v)}
              />
            </div>
          </div>
          <p className="text-xs text-muted">
            <Rich text="$U=E+I_a r_a+\Delta U_b$, $E=K\Phi\,\Omega$, $T_e=K\Phi\,I_a$ y $I=I_a+I_f$ con $I_f=U/r_f$. El par electromagnético $T_e=P_{em}/\Omega$ no es el par útil en el eje." />
          </p>
        </div>

        <div className="space-y-4">
          {m && consistent ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="$E$"
                  value={`${fmt(m.E, 2)} V`}
                  hint={`$K\\Phi$ = ${fmt(m.Kphi, 3)} V·s`}
                />
                <Stat
                  label="$I_a$"
                  value={`${fmt(m.Ia, 1)} A`}
                  hint={`$I$ = ${fmt(m.I, 1)} A · $I_f$ = ${fmt(m.If, 2)} A`}
                />
                <Stat label="$\eta$" value={pct(m.eta, 2)} />
                <Stat
                  label="$T_e$ electromagnético"
                  value={`${fmt(m.Te, 1)} N·m`}
                />
                <Stat
                  label="$T$ útil en el eje"
                  value={`${fmt(m.Tshaft, 1)} N·m`}
                  hint={`$\\Omega$ = ${fmt(m.omega, 2)} rad/s`}
                />
                <Stat
                  label="$P_{eje}$"
                  value={`${fmt(m.Pshaft / 1000, 2)} kW`}
                  hint={`${fmt(m.Pshaft / 745.7, 1)} HP`}
                />
              </div>
              <PowerBalance m={m} />
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: con esos valores la corriente de armadura, la
              fem o la potencia en el eje no son positivas.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function PowerBalance({ m }: { m: ReturnType<typeof shuntMotor> }) {
  const rows: Array<[string, number, string]> = [
    ["Potencia absorbida $U\\,I$", m.Pin, "var(--accent)"],
    ["− excitación $U\\,I_f$", m.Pfield, "var(--accent-2)"],
    ["− cobre de armadura $r_a I_a^2$", m.PcuA, "var(--accent-2)"],
    ["− escobillas", m.Pbrush, "var(--accent-2)"],
    ["= electromagnética $E\\,I_a$", m.Pem, "var(--accent-3)"],
    ["− rotacionales", m.Prot, "var(--accent-2)"],
    ["− adicionales", m.Padd, "var(--accent-2)"],
    ["= útil en el eje", m.Pshaft, "var(--accent-4)"],
  ];
  return (
    <ul className="space-y-1.5 text-sm">
      {rows.map(([label, value, color]) => (
        <li
          key={label}
          className="grid grid-cols-[1fr_5.5rem] items-center gap-3"
        >
          <div>
            <div className="text-xs text-muted">
              <Rich text={label} />
            </div>
            <div
              className="h-2 rounded-full"
              style={{
                width: `${Math.max((value / m.Pin) * 100, value > 0 ? 1 : 0)}%`,
                background: color,
              }}
            />
          </div>
          <span className="text-right font-mono tabular-nums">
            {fmt(value, 1)} W
          </span>
        </li>
      ))}
    </ul>
  );
}
