"use client";

import { useRef, useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import {
  finalOvertemperature,
  finalOvertemperatureFromLosses,
  finalOvertemperatureFromReading,
  fullLoadLosses,
  simulateOvertemperature,
  type ThermalModel,
} from "@/lib/thermal";

/** How the final overtemperature at rated load is obtained. */
type Source = "efficiency" | "losses" | "reading";

interface Segment {
  id: number;
  /** hours */
  duration: number;
  /** load index c [pu]; null = disconnected */
  load: number | null;
}

interface Config {
  name: string;
  source: string;
  mode: Source;
  SnkVA: number;
  eta: number; // %
  cosPhi: number;
  feToCu: number; // PFe / Pcun
  P0: number;
  Pcun: number;
  h: number;
  surface: number;
  reading: number;
  readingHours: number;
  tau1: number;
  tau2: number | null; // null → same as tau1
  ambient: number;
  profile: Array<Pick<Segment, "duration" | "load">>;
}

const PRESETS = {
  final0722: {
    name: "Final 2024-07-22 · 200 kVA",
    source:
      "Rendimiento 97 % a plena carga con $P_{Fe}=P_{Cun}/2$, $h=50\\,W/(m^2\\,°C)$, $S=2\\,m^2$, $\\tau_1=1\\,h$, $\\tau_2=1{,}2\\,h$, ambiente 25 °C. 3 h a plena carga, 1 h desconectado, 1 h a plena carga y desconexión.",
    mode: "efficiency",
    SnkVA: 200,
    eta: 97,
    cosPhi: 1,
    feToCu: 0.5,
    P0: 2061.86,
    Pcun: 4123.71,
    h: 50,
    surface: 2,
    reading: 39,
    readingHours: 2,
    tau1: 1,
    tau2: 1.2,
    ambient: 25,
    profile: [
      { duration: 3, load: 1 },
      { duration: 1, load: null },
      { duration: 1, load: 1 },
    ],
  },
  parcial1217: {
    name: "Parcial 2024-12-17 · τ = 60 min",
    source:
      "$\\tau=60\\,min$ y $39\\,°C$ de sobreelevación tras 2 h a plena carga; $P_0=64{,}74\\,W$, $P_{Cun}=114{,}1\\,W$. 1 h a plena carga, ½ h desconectado, ½ h con 50 % de sobrecarga. El enunciado no da otra constante: se supone $\\tau_2=\\tau_1$. El ambiente no está dado: 25 °C es ilustrativo.",
    mode: "reading",
    SnkVA: 200,
    eta: 97,
    cosPhi: 1,
    feToCu: 0.5,
    P0: 64.74,
    Pcun: 114.1,
    h: 50,
    surface: 2,
    reading: 39,
    readingHours: 2,
    tau1: 1,
    tau2: null,
    ambient: 25,
    profile: [
      { duration: 1, load: 1 },
      { duration: 0.5, load: null },
      { duration: 0.5, load: 1.5 },
    ],
  },
} satisfies Record<string, Config>;

type PresetId = keyof typeof PRESETS;

/** Heating and cooling of the transformer under a load profile (IRAM 2018). */
export function ThermalSimulator() {
  const [presetId, setPresetId] = useState<PresetId>("final0722");
  const nextId = useRef(100);
  const withIds = (p: Config["profile"]): Segment[] =>
    p.map((s) => ({ ...s, id: nextId.current++ }));

  const [cfg, setCfg] = useState<Config>(PRESETS.final0722);
  const [segments, setSegments] = useState<Segment[]>(() =>
    PRESETS.final0722.profile.map((s, i) => ({ ...s, id: i })),
  );
  const [version, setVersion] = useState(0);

  const set = <K extends keyof Config>(k: K, v: Config[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));

  const loadPreset = (id: PresetId) => {
    setPresetId(id);
    setCfg(PRESETS[id]);
    setSegments(withIds(PRESETS[id].profile));
    setVersion((v) => v + 1);
  };

  const updateSegment = (id: number, patch: Partial<Segment>) =>
    setSegments((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  // --- model -------------------------------------------------------------
  let P0 = cfg.P0;
  let Pcun = cfg.Pcun;
  let thetaMaxFull = NaN;
  if (cfg.mode === "efficiency") {
    const P = fullLoadLosses(cfg.SnkVA * 1000, cfg.eta / 100, cfg.cosPhi);
    Pcun = P / (1 + cfg.feToCu);
    P0 = P - Pcun;
    thetaMaxFull = finalOvertemperatureFromLosses(P, cfg.h, cfg.surface);
  } else if (cfg.mode === "losses") {
    thetaMaxFull = finalOvertemperatureFromLosses(
      P0 + Pcun,
      cfg.h,
      cfg.surface,
    );
  } else {
    thetaMaxFull = finalOvertemperatureFromReading(
      cfg.reading,
      cfg.readingHours,
      cfg.tau1,
    );
  }

  const tau2 = cfg.tau2 ?? cfg.tau1;
  const valid =
    Number.isFinite(thetaMaxFull) &&
    thetaMaxFull > 0 &&
    cfg.tau1 > 0 &&
    tau2 > 0 &&
    P0 >= 0 &&
    Pcun >= 0 &&
    P0 + Pcun > 0 &&
    segments.length > 0 &&
    segments.every((s) => s.duration > 0 && (s.load === null || s.load >= 0));

  const model: ThermalModel = {
    P0,
    Pcun,
    thetaMaxFull,
    tauHeating: cfg.tau1,
    tauCooling: tau2,
  };
  const result = valid ? simulateOvertemperature(model, segments) : null;
  const total = segments.reduce((a, s) => a + (s.duration || 0), 0);

  const levels = result
    ? [
        result.peak.theta,
        ...segments.map((s) =>
          s.load === null ? 0 : finalOvertemperature(model, s.load),
        ),
      ]
    : [1];
  const yMax = Math.max(...levels, 1) * 1.1;

  return (
    <Card title="Calentamiento del transformador">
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
        <div className="space-y-5" key={`${presetId}-${version}`}>
          <div>
            <h3 className="mb-2 text-sm font-semibold">
              Sobreelevación a plena carga
            </h3>
            <div className="mb-3 flex flex-wrap gap-2">
              <Pill
                active={cfg.mode === "efficiency"}
                onClick={() => set("mode", "efficiency")}
              >
                Desde el rendimiento
              </Pill>
              <Pill
                active={cfg.mode === "losses"}
                onClick={() => set("mode", "losses")}
              >
                Desde las pérdidas
              </Pill>
              <Pill
                active={cfg.mode === "reading"}
                onClick={() => set("mode", "reading")}
              >
                Desde una lectura
              </Pill>
            </div>
            {cfg.mode === "efficiency" && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <NumField
                  label="$S_n$"
                  unit="kVA"
                  value={cfg.SnkVA}
                  onChange={(v) => set("SnkVA", v)}
                />
                <NumField
                  label="$\eta$ a plena carga"
                  unit="%"
                  value={cfg.eta}
                  onChange={(v) => set("eta", v)}
                />
                <NumField
                  label="$\cos\varphi$"
                  value={cfg.cosPhi}
                  onChange={(v) => set("cosPhi", v)}
                />
                <NumField
                  label="$P_{Fe}/P_{Cun}$"
                  value={cfg.feToCu}
                  onChange={(v) => set("feToCu", v)}
                />
                <NumField
                  label="$h$"
                  unit="W/m²°C"
                  value={cfg.h}
                  onChange={(v) => set("h", v)}
                />
                <NumField
                  label="$S$ radiante"
                  unit="m²"
                  value={cfg.surface}
                  onChange={(v) => set("surface", v)}
                />
              </div>
            )}
            {cfg.mode === "losses" && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <NumField
                  label="$P_0$"
                  unit="W"
                  value={cfg.P0}
                  onChange={(v) => set("P0", v)}
                />
                <NumField
                  label="$P_{Cun}$"
                  unit="W"
                  value={cfg.Pcun}
                  onChange={(v) => set("Pcun", v)}
                />
                <NumField
                  label="$h$"
                  unit="W/m²°C"
                  value={cfg.h}
                  onChange={(v) => set("h", v)}
                />
                <NumField
                  label="$S$ radiante"
                  unit="m²"
                  value={cfg.surface}
                  onChange={(v) => set("surface", v)}
                />
              </div>
            )}
            {cfg.mode === "reading" && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <NumField
                  label="$P_0$"
                  unit="W"
                  value={cfg.P0}
                  onChange={(v) => set("P0", v)}
                />
                <NumField
                  label="$P_{Cun}$"
                  unit="W"
                  value={cfg.Pcun}
                  onChange={(v) => set("Pcun", v)}
                />
                <NumField
                  label="$\theta$ medida"
                  unit="°C"
                  value={cfg.reading}
                  onChange={(v) => set("reading", v)}
                />
                <NumField
                  label="tras"
                  unit="h"
                  value={cfg.readingHours}
                  onChange={(v) => set("readingHours", v)}
                />
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Constantes de tiempo</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <NumField
                label="$\tau_1$ calentamiento"
                unit="h"
                value={cfg.tau1}
                onChange={(v) => set("tau1", v)}
              />
              <NumField
                label="$\tau_2$ enfriamiento"
                unit="h"
                value={tau2}
                onChange={(v) => set("tau2", v)}
              />
              <NumField
                label="ambiente"
                unit="°C"
                value={cfg.ambient}
                onChange={(v) => set("ambient", v)}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              Si el enunciado da una sola constante, usá el mismo valor en
              ambas.
            </p>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Régimen de trabajo</h3>
            <ul className="space-y-2">
              {segments.map((s, i) => (
                <li key={s.id} className="flex flex-wrap items-end gap-2">
                  <span className="w-5 pb-2 text-sm text-muted">{i + 1}</span>
                  <div className="w-24">
                    <NumField
                      label="duración"
                      unit="h"
                      value={s.duration}
                      onChange={(v) => updateSegment(s.id, { duration: v })}
                    />
                  </div>
                  <div className="flex gap-1 pb-1">
                    <Pill
                      active={s.load !== null}
                      onClick={() => updateSegment(s.id, { load: s.load ?? 1 })}
                    >
                      En servicio
                    </Pill>
                    <Pill
                      active={s.load === null}
                      onClick={() => updateSegment(s.id, { load: null })}
                    >
                      Desconectado
                    </Pill>
                  </div>
                  {s.load !== null && (
                    <div className="w-24">
                      <NumField
                        label="carga $c$"
                        unit="%"
                        value={Math.round(s.load * 1000) / 10}
                        onChange={(v) => updateSegment(s.id, { load: v / 100 })}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    aria-label={`Quitar tramo ${i + 1}`}
                    onClick={() =>
                      setSegments((all) => all.filter((x) => x.id !== s.id))
                    }
                    className="mb-1 rounded-md border border-border px-2 py-1 text-sm text-muted hover:text-foreground"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                setSegments((all) => [
                  ...all,
                  { id: nextId.current++, duration: 1, load: 1 },
                ])
              }
              className="mt-3 rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-foreground"
            >
              + Agregar tramo
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {result ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  label="$\theta_{max}$ a plena carga"
                  value={`${fmt(thetaMaxFull, 2)} °C`}
                  hint={`$P_0$ = ${fmt(P0, 1)} W · $P_{Cun}$ = ${fmt(Pcun, 1)} W`}
                />
                <Stat
                  label="$\theta$ máxima del régimen"
                  value={`${fmt(result.peak.theta, 2)} °C`}
                  hint={`a las ${fmt(result.peak.t, 2)} h`}
                />
                <Stat
                  label="Temperatura máxima"
                  value={`${fmt(cfg.ambient + result.peak.theta, 1)} °C`}
                  hint={`ambiente ${fmt(cfg.ambient, 0)} °C`}
                />
                <Stat
                  label="$\theta$ al final"
                  value={`${fmt(result.end, 2)} °C`}
                  hint={`a las ${fmt(total, 2)} h`}
                />
              </div>
              <LineChart
                xLabel="t [h]"
                yLabel="θ sobreelevación [°C]"
                xDomain={[0, total]}
                yDomain={[0, yMax]}
                xFmt={(x) => fmt(x, 1)}
                yFmt={(y) => fmt(y, 0)}
                series={[
                  {
                    label: "θ(t)",
                    color: "var(--accent)",
                    pts: result.points,
                  },
                  {
                    label: "θmax a plena carga",
                    color: "var(--accent-2)",
                    dash: "5 4",
                    pts: [
                      [0, thetaMaxFull],
                      [total, thetaMaxFull],
                    ],
                  },
                ]}
                marks={[
                  {
                    x: result.peak.t,
                    y: result.peak.theta,
                    label: `${fmt(result.peak.theta, 1)} °C`,
                  },
                ]}
              />
              <table className="w-full text-sm">
                <thead className="text-left text-muted">
                  <tr>
                    <th className="font-normal">Tramo</th>
                    <th className="font-normal">
                      <Rich text="$\theta$ inicial" />
                    </th>
                    <th className="font-normal">
                      <Rich text="$\theta_{max}$ del tramo" />
                    </th>
                    <th className="font-normal">
                      <Rich text="$\theta$ final" />
                    </th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {segments.map((s, i) => (
                    <tr key={s.id}>
                      <td>
                        {i + 1}
                        {s.load === null ? " · apagado" : ""}
                      </td>
                      <td>{fmt(result.boundaries[i] ?? NaN, 2)}</td>
                      <td>
                        {s.load === null
                          ? "0"
                          : fmt(finalOvertemperature(model, s.load), 2)}
                      </td>
                      <td>{fmt(result.boundaries[i + 1] ?? NaN, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: las constantes de tiempo y las duraciones deben
              ser positivas y la sobreelevación a plena carga mayor que cero.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
