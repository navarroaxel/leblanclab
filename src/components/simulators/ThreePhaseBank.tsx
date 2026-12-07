"use client";

import { useId, useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { VectorGroupDiagram } from "@/components/VectorGroupDiagram";
import { deg, fmt } from "@/lib/format";
import {
  GROUPS,
  cabs,
  carg,
  findGroup,
  lvLineCurrents,
  nominalValues,
  solveBank,
  windingLoading,
  type Load,
} from "@/lib/three-phase";

type Kind = "balanced" | "line" | "phaseNeutral";

interface Config {
  name: string;
  source: string;
  group: string;
  SnkVA: number;
  U1L: number;
  U2L: number;
  kind: Kind;
  // balanced
  SkVA: number;
  closed: [boolean, boolean, boolean];
  neutral: boolean;
  // line / phase-neutral
  pair: number;
  phase: number;
  I: number;
  cosPhi: number;
  inductive: boolean;
}

const PRESETS = {
  yd11: {
    name: "Parcial 2025-12-02 B · Yd11",
    source:
      "Trafo de 200 kVA 66/13,2 kV: carga resistiva pura de 8,75 A entre las fases u y v de BT. ¿Algún bobinado queda sobrecargado?",
    group: "Yd11",
    SnkVA: 200,
    U1L: 66000,
    U2L: 13200,
    kind: "line",
    SkVA: 100,
    closed: [true, true, true],
    neutral: false,
    pair: 0,
    phase: 0,
    I: 8.75,
    cosPhi: 1,
    inductive: true,
  },
  dy5: {
    name: "Parcial 2026-12-01 A · Dy5",
    source:
      "Trafo de 500 kVA 13,2/0,4 kV con carga equilibrada en estrella (sin neutro) de 400 kW, cos φ 0,8. Después se abre un interruptor en la salida de la fase u de BT: tocá «abierta» en la fase u.",
    group: "Dy5",
    SnkVA: 500,
    U1L: 13200,
    U2L: 400,
    kind: "balanced",
    SkVA: 500,
    closed: [true, true, true],
    neutral: false,
    pair: 0,
    phase: 0,
    I: 100,
    cosPhi: 0.8,
    inductive: true,
  },
  dy5n: {
    name: "Ejercicio resuelto 2 · Dy5",
    source:
      "Mismo trafo Dy5 de 500 kVA con una carga resistiva entre la fase w y el neutro que hace circular la corriente nominal (721,7 A).",
    group: "Dy5",
    SnkVA: 500,
    U1L: 13200,
    U2L: 400,
    kind: "phaseNeutral",
    SkVA: 500,
    closed: [true, true, true],
    neutral: true,
    pair: 0,
    phase: 2,
    I: 721.7,
    cosPhi: 1,
    inductive: true,
  },
  yd7: {
    name: "Parcial 2023-12-19 · Yd7",
    source:
      "Trafo de 100 kVA 400/6600 V, Yd7: el enunciado pide la conexión de los devanados y el diagrama fasorial. La carga (80 kVA, cos φ 0,8) es ilustrativa.",
    group: "Yd7",
    SnkVA: 100,
    U1L: 400,
    U2L: 6600,
    kind: "balanced",
    SkVA: 80,
    closed: [true, true, true],
    neutral: false,
    pair: 0,
    phase: 0,
    I: 5,
    cosPhi: 0.8,
    inductive: true,
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;
const PAIRS: Array<[number, number, string]> = [
  [0, 1, "u – v"],
  [1, 2, "v – w"],
  [2, 0, "w – u"],
];
const PH = ["u", "v", "w"];

/** Three-phase transformer with vector group and unbalanced loads (ideal model). */
export function ThreePhaseBank() {
  const [presetId, setPresetId] = useState<PresetId>("yd11");
  const [cfg, setCfg] = useState<Config>(PRESETS.yd11);
  const groupId = useId();
  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));

  const grp = findGroup(cfg.group) ?? GROUPS[0]!;
  const nom = nominalValues(grp, cfg.SnkVA * 1000, cfg.U1L, cfg.U2L);
  const star = grp.lv === "y";
  const validBase =
    cfg.SnkVA > 0 &&
    cfg.U1L > 0 &&
    cfg.U2L > 0 &&
    cfg.cosPhi > 0 &&
    cfg.cosPhi <= 1;
  const kind: Kind =
    cfg.kind === "phaseNeutral" && !star ? "balanced" : cfg.kind;

  const load: Load | null =
    kind === "balanced"
      ? cfg.SkVA > 0
        ? {
            kind,
            S: cfg.SkVA * 1000,
            cosPhi: cfg.cosPhi,
            inductive: cfg.inductive,
            closed: cfg.closed,
            neutral: cfg.neutral && star,
          }
        : null
      : kind === "line"
        ? cfg.I > 0
          ? {
              kind,
              a: PAIRS[cfg.pair]![0],
              b: PAIRS[cfg.pair]![1],
              I: cfg.I,
              cosPhi: cfg.cosPhi,
              inductive: cfg.inductive,
            }
          : null
        : cfg.I > 0
          ? {
              kind,
              phase: cfg.phase,
              I: cfg.I,
              cosPhi: cfg.cosPhi,
              inductive: cfg.inductive,
            }
          : null;
  const r =
    validBase && load
      ? solveBank(grp, nom, lvLineCurrents(grp, nom, load))
      : null;

  const lvLoad = r ? windingLoading(r.lvWinding, nom.lv.Iph) : [];
  const hvLoad = r ? windingLoading(r.hvWinding, nom.hv.Iph) : [];
  const worst = r ? Math.max(...lvLoad, ...hvLoad) : 0;

  return (
    <Card title="Transformador trifásico: grupo de conexión y cargas">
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
      <p className="mb-4 text-xs text-muted">
        <Rich text="Modelo ideal: sin corriente de vacío ni impedancia. Cada columna cumple $N_1 I_1=N_2 I_2$ y la corriente homopolar solo circula si hay un triángulo. Corrientes de carga salientes de los bornes de BT." />
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5" key={presetId}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="flex flex-col gap-1 text-sm" htmlFor={groupId}>
              <span className="text-muted">Grupo</span>
              <select
                id={groupId}
                name={groupId}
                value={cfg.group}
                onChange={(e) => set("group", e.target.value)}
                className="rounded-md border border-border bg-background px-2 py-1.5 font-mono"
              >
                {GROUPS.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <NumField
              label="$S_n$"
              unit="kVA"
              value={cfg.SnkVA}
              onChange={(v) => set("SnkVA", v)}
            />
            <NumField
              label="$U_1$ de línea"
              unit="V"
              value={cfg.U1L}
              onChange={(v) => set("U1L", v)}
            />
            <NumField
              label="$U_2$ de línea"
              unit="V"
              value={cfg.U2L}
              onChange={(v) => set("U2L", v)}
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Carga en BT</h3>
            <div className="mb-3 flex flex-wrap gap-2">
              <Pill
                active={kind === "balanced"}
                onClick={() => set("kind", "balanced")}
              >
                Trifásica en estrella
              </Pill>
              <Pill
                active={kind === "line"}
                onClick={() => set("kind", "line")}
              >
                Monofásica entre dos fases
              </Pill>
              {star && (
                <Pill
                  active={kind === "phaseNeutral"}
                  onClick={() => set("kind", "phaseNeutral")}
                >
                  Fase – neutro
                </Pill>
              )}
            </div>
            {kind === "balanced" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <NumField
                    label="$S$ total"
                    unit="kVA"
                    value={cfg.SkVA}
                    onChange={(v) => set("SkVA", v)}
                  />
                  <NumField
                    label="$\cos\varphi$"
                    value={cfg.cosPhi}
                    onChange={(v) => set("cosPhi", v)}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {PH.map((p, k) => (
                    <Pill
                      key={p}
                      active={cfg.closed[k]!}
                      onClick={() =>
                        set(
                          "closed",
                          cfg.closed.map((c, i) => (i === k ? !c : c)) as [
                            boolean,
                            boolean,
                            boolean,
                          ],
                        )
                      }
                    >
                      fase {p} {cfg.closed[k] ? "conectada" : "abierta"}
                    </Pill>
                  ))}
                  {star && (
                    <Pill
                      active={cfg.neutral}
                      onClick={() => set("neutral", !cfg.neutral)}
                    >
                      neutro {cfg.neutral ? "conectado" : "sin conectar"}
                    </Pill>
                  )}
                </div>
              </div>
            )}
            {kind === "line" && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {PAIRS.map(([, , label], i) => (
                    <Pill
                      key={label}
                      active={cfg.pair === i}
                      onClick={() => set("pair", i)}
                    >
                      {label}
                    </Pill>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumField
                    label="$I$ de la carga"
                    unit="A"
                    value={cfg.I}
                    onChange={(v) => set("I", v)}
                  />
                  <NumField
                    label="$\cos\varphi$"
                    value={cfg.cosPhi}
                    onChange={(v) => set("cosPhi", v)}
                  />
                </div>
              </div>
            )}
            {kind === "phaseNeutral" && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {PH.map((p, k) => (
                    <Pill
                      key={p}
                      active={cfg.phase === k}
                      onClick={() => set("phase", k)}
                    >
                      fase {p}
                    </Pill>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumField
                    label="$I$ de la carga"
                    unit="A"
                    value={cfg.I}
                    onChange={(v) => set("I", v)}
                  />
                  <NumField
                    label="$\cos\varphi$"
                    value={cfg.cosPhi}
                    onChange={(v) => set("cosPhi", v)}
                  />
                </div>
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <Pill
                active={cfg.inductive}
                onClick={() => set("inductive", true)}
              >
                Inductiva
              </Pill>
              <Pill
                active={!cfg.inductive}
                onClick={() => set("inductive", false)}
              >
                Capacitiva
              </Pill>
            </div>
          </div>
          {r && (
            <VectorGroupDiagram
              voltagesHV={r.voltagesHV}
              voltagesLV={r.voltagesLV}
              hour={r.hour}
            />
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label="AT · línea / fase"
              value={`${fmt(nom.hv.UL / 1000, 2)} / ${fmt(nom.hv.Uph / 1000, 2)} kV`}
              hint={`$I_L$ = ${fmt(nom.hv.IL, 2)} A · $I_{ph}$ = ${fmt(nom.hv.Iph, 2)} A`}
            />
            <Stat
              label="BT · línea / fase"
              value={`${fmt(nom.lv.UL / 1000, 3)} / ${fmt(nom.lv.Uph / 1000, 3)} kV`}
              hint={`$I_L$ = ${fmt(nom.lv.IL, 2)} A · $I_{ph}$ = ${fmt(nom.lv.Iph, 2)} A`}
            />
          </div>
          {r ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted">
                    <tr>
                      <th className="font-normal">fase</th>
                      <th className="font-normal">
                        <Rich text="$I$ línea BT" />
                      </th>
                      <th className="font-normal">
                        <Rich text="$I$ bobinado BT" />
                      </th>
                      <th className="font-normal">
                        <Rich text="$I$ bobinado AT" />
                      </th>
                      <th className="font-normal">
                        <Rich text="$I$ línea AT" />
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-mono tabular-nums">
                    {[0, 1, 2].map((k) => (
                      <tr key={k}>
                        <td>{PH[k]}</td>
                        <td>
                          {fmt(cabs(r.lvLine[k]!), 2)} A
                          <div className="text-xs text-muted">
                            {deg(carg(r.lvLine[k]!))}
                          </div>
                        </td>
                        <td>
                          {fmt(cabs(r.lvWinding[k]!), 2)} A
                          <div className="text-xs text-muted">
                            {fmt(lvLoad[k]! * 100, 0)} %
                          </div>
                        </td>
                        <td>
                          {fmt(cabs(r.hvWinding[k]!), 2)} A
                          <div className="text-xs text-muted">
                            {fmt(hvLoad[k]! * 100, 0)} %
                          </div>
                        </td>
                        <td>
                          {fmt(cabs(r.hvLine[k]!), 2)} A
                          <div className="text-xs text-muted">
                            {deg(carg(r.hvLine[k]!))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted">
                Los porcentajes son la corriente del bobinado sobre su corriente
                nominal de fase. Ángulos respecto de la tensión de la fase U de
                AT.
              </p>
              {r.zeroSequenceBlocked ? (
                <p className="text-sm text-[var(--accent-2)]">
                  Con primario en estrella sin neutro, una carga fase – neutro
                  necesita una corriente homopolar que no tiene camino en el
                  primario: el modelo ideal no se cumple (flujo homopolar,
                  desplazamiento del neutro). Probá con un primario en
                  triángulo.
                </p>
              ) : worst > 1.001 ? (
                <p className="text-sm text-[var(--accent-2)]">
                  Hay bobinados sobrecargados: el máximo es{" "}
                  {fmt(worst * 100, 0)} % de la corriente nominal de fase.
                </p>
              ) : (
                <p className="text-sm text-muted">
                  Ningún bobinado supera su corriente nominal.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: deben ser positivos y $\cos\varphi$ entre 0 y 1.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
