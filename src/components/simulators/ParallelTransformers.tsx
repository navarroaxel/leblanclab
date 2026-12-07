"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { CurrentPhasors } from "@/components/CurrentPhasors";
import { deg, fmt } from "@/lib/format";
import {
  cabs,
  carg,
  loadImpedance,
  ratedCurrent,
  solveParallel,
  type ParallelUnit,
} from "@/lib/parallel";

interface UnitInput {
  SnkVA: number;
  ratio: number;
  uccPct: number;
  uRccPct: number;
}

interface Config {
  name: string;
  source: string;
  U1n: number;
  A: UnitInput;
  B: UnitInput;
  SkVA: number;
  cosPhi: number;
  inductive: boolean;
}

// With a different ratio, ZA = ZB in ohm needs another per-unit value (Zb ∝ U2n²).
const k = (24 / 25) ** 2;

const PRESETS = {
  rc2024: {
    name: "Parcial 2024-12-17 · aA = aB, XA/RA > XB/RB, R-C",
    source:
      "Mismo $|Z|$ y misma relación, pero A tiene más reactancia relativa que B. Con carga R-C. Los valores numéricos son ilustrativos: el enunciado no los da.",
    U1n: 10000,
    A: { SnkVA: 100, ratio: 25, uccPct: 5, uRccPct: 1 },
    B: { SnkVA: 100, ratio: 25, uccPct: 5, uRccPct: 3 },
    SkVA: 100,
    cosPhi: 0.8,
    inductive: false,
  },
  rl2025: {
    name: "Parcial 2025-12-23 · ZA = ZB, aA < aB, R-L",
    source:
      "Misma impedancia en ohm y $a_A<a_B$: aparece una corriente circulante aun en vacío. Con carga R-L. Valores ilustrativos: el enunciado no los da.",
    U1n: 10000,
    A: {
      SnkVA: 100,
      ratio: 24,
      uccPct: Math.round(5 * k * 1000) / 1000,
      uRccPct: Math.round(2 * k * 1000) / 1000,
    },
    B: { SnkVA: 100, ratio: 25, uccPct: 5, uRccPct: 2 },
    SkVA: 100,
    cosPhi: 0.8,
    inductive: true,
  },
  ucc: {
    name: "Distinta ucc, misma relación",
    source:
      "Dos unidades iguales salvo $u_{cc}$: la de menor $u_{cc}$ toma más corriente que la que le corresponde por potencia. Valores ilustrativos.",
    U1n: 10000,
    A: { SnkVA: 100, ratio: 25, uccPct: 4, uRccPct: 1.6 },
    B: { SnkVA: 100, ratio: 25, uccPct: 6, uRccPct: 2.4 },
    SkVA: 180,
    cosPhi: 0.8,
    inductive: true,
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;

const toUnit = (u: UnitInput): ParallelUnit => ({
  Sn: u.SnkVA * 1000,
  ratio: u.ratio,
  ucc: u.uccPct / 100,
  uRcc: u.uRccPct / 100,
});

/** Two single-phase transformers in parallel feeding a common load. */
export function ParallelTransformers() {
  const [presetId, setPresetId] = useState<PresetId>("rc2024");
  const [cfg, setCfg] = useState<Config>(PRESETS.rc2024);

  const loadPreset = (id: PresetId) => {
    setPresetId(id);
    setCfg(PRESETS[id]);
  };
  const setUnit = (which: "A" | "B", patch: Partial<UnitInput>) =>
    setCfg((c) => ({ ...c, [which]: { ...c[which], ...patch } }));

  const A = toUnit(cfg.A);
  const B = toUnit(cfg.B);
  const valid =
    [A, B].every(
      (u) =>
        u.Sn > 0 && u.ratio > 0 && u.ucc > 0 && u.uRcc >= 0 && u.uRcc <= u.ucc,
    ) &&
    cfg.U1n > 0 &&
    cfg.SkVA > 0 &&
    cfg.cosPhi > 0 &&
    cfg.cosPhi <= 1;

  const U2nA = cfg.U1n / A.ratio;
  const ZL = valid
    ? loadImpedance(cfg.SkVA * 1000, U2nA, cfg.cosPhi, cfg.inductive)
    : ([1, 0] as const);
  const r = valid ? solveParallel(A, B, cfg.U1n, cfg.U1n, ZL) : null;
  const noLoad = valid
    ? solveParallel(A, B, cfg.U1n, cfg.U1n, [1e12, 0])
    : null;

  const unitFields = (which: "A" | "B") => (
    <div className="grid grid-cols-2 gap-3">
      <NumField
        label={`$S_{n${which}}$`}
        unit="kVA"
        value={cfg[which].SnkVA}
        onChange={(v) => setUnit(which, { SnkVA: v })}
      />
      <NumField
        label={`$a_${which}=U_{1n}/U_{2n}$`}
        value={cfg[which].ratio}
        onChange={(v) => setUnit(which, { ratio: v })}
      />
      <NumField
        label={`$u_{cc\\,${which}}$`}
        unit="%"
        value={cfg[which].uccPct}
        onChange={(v) => setUnit(which, { uccPct: v })}
      />
      <NumField
        label={`$u_{Rcc\\,${which}}$`}
        unit="%"
        value={cfg[which].uRccPct}
        onChange={(v) => setUnit(which, { uRccPct: v })}
      />
    </div>
  );

  return (
    <Card title="Dos transformadores en paralelo">
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <Pill
            key={id}
            active={presetId === id}
            onClick={() => loadPreset(id)}
          >
            {PRESETS[id].name}
          </Pill>
        ))}
      </div>
      <p className="mb-4 text-sm text-muted">
        <Rich text={PRESETS[presetId].source} />
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5" key={presetId}>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Transformador A</h3>
            {unitFields("A")}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Transformador B</h3>
            {unitFields("B")}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Alimentación y carga</h3>
            <div className="grid grid-cols-3 gap-3">
              <NumField
                label="$U_1$"
                unit="V"
                value={cfg.U1n}
                onChange={(v) => setCfg((c) => ({ ...c, U1n: v }))}
              />
              <NumField
                label="$S$ carga"
                unit="kVA"
                value={cfg.SkVA}
                onChange={(v) => setCfg((c) => ({ ...c, SkVA: v }))}
              />
              <NumField
                label="$\cos\varphi$"
                value={cfg.cosPhi}
                onChange={(v) => setCfg((c) => ({ ...c, cosPhi: v }))}
              />
            </div>
            <div className="mt-3 flex gap-2">
              <Pill
                active={cfg.inductive}
                onClick={() => setCfg((c) => ({ ...c, inductive: true }))}
              >
                Inductiva (R-L)
              </Pill>
              <Pill
                active={!cfg.inductive}
                onClick={() => setCfg((c) => ({ ...c, inductive: false }))}
              >
                Capacitiva (R-C)
              </Pill>
            </div>
            <p className="mt-2 text-xs text-muted">
              <Rich text="La carga se define a la tensión nominal secundaria de A. Los $u$ son relativos a la base de cada transformador." />
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {r && noLoad ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  label="$I_A$"
                  value={`${fmt(cabs(r.IA), 1)} A`}
                  hint={`${fmt(r.loadA * 100, 1)} % de $I_{nA}$ · ${deg(carg(r.IA))} · ${fmt(r.SA / 1000, 1)} kVA`}
                />
                <Stat
                  label="$I_B$"
                  value={`${fmt(cabs(r.IB), 1)} A`}
                  hint={`${fmt(r.loadB * 100, 1)} % de $I_{nB}$ · ${deg(carg(r.IB))} · ${fmt(r.SB / 1000, 1)} kVA`}
                />
                <Stat
                  label="$I_2$ total"
                  value={`${fmt(cabs(r.I2), 1)} A`}
                  hint={`${deg(carg(r.I2))} · $U_2$ = ${fmt(r.U2, 1)} V`}
                />
                <Stat
                  label="$I_c$ en vacío"
                  value={`${fmt(cabs(noLoad.IA), 1)} A`}
                  hint={`${fmt((cabs(noLoad.IA) / ratedCurrent(A, cfg.U1n)) * 100, 1)} % de $I_{nA}$`}
                />
              </div>
              <CurrentPhasors IA={r.IA} IB={r.IB} I2={r.I2} />
              {(r.loadA > 1 || r.loadB > 1) && (
                <p className="text-sm text-[var(--accent-2)]">
                  Atención: una de las unidades supera su corriente nominal (A:{" "}
                  {fmt(r.loadA * 100, 0)} %, B: {fmt(r.loadB * 100, 0)} %). La
                  carga máxima del conjunto la fija esa unidad.
                </p>
              )}
              <p className="text-xs text-muted">
                <Rich text="Con la misma relación y la misma $u_{cc}$ en pu, las corrientes se reparten en proporción a las potencias. Con distinta relación aparece $I_c=(U_{20A}-U_{20B})/(Z_A+Z_B)$ aun sin carga." />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              <Rich text="Revisá los datos: potencias, relaciones y $u_{cc}$ deben ser positivas y $u_{Rcc}$ no puede superar a $u_{cc}$." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
