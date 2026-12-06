"use client";

import { useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { PhasorDiagram } from "@/components/PhasorDiagram";
import { deg, fmt, pct, texNum } from "@/lib/format";
import {
  absoluteParameters,
  analyzeOpenCircuit,
  analyzeShortCircuit,
  currentBase,
  efficiency,
  maxEfficiency,
  maxEfficiencyLoad,
  maxRegulationAngle,
  phasorDiagram,
  sample,
  voltageRegulation,
  voltageRegulationApprox,
  type OpenCircuitTest,
  type ShortCircuitTest,
  type Side,
} from "@/lib/transformer";

interface Preset {
  name: string;
  /** Where the data comes from (shown to the user). */
  source: string;
  SnkVA: number;
  U1n: number;
  U2n: number;
  openCircuit: OpenCircuitTest;
  shortCircuit: ShortCircuitTest;
}

const PRESETS = {
  t1500: {
    name: "1500 kVA · 15000/3000 V",
    source:
      "Ensayo de cc del 1.er parcial recup. 17/12/2024 y del final 01/08/2024 (medido en BT con 460 A, que no es la nominal). El ensayo de vacío es ilustrativo.",
    SnkVA: 1500,
    U1n: 15000,
    U2n: 3000,
    openCircuit: { U0: 15000, I0: 5, P0: 7500, side: 1 },
    shortCircuit: { Ucc: 207, Icc: 460, Pcc: 31740, side: 2 },
  },
  t500: {
    name: "500 kVA · 10000/1000 V",
    source:
      "Problema suelto «0,5 MVA»: Icc(Un) = 625 A con cosφcc = 0,313, I0 = 2 A y ηmáx en c = 0,8. Los valores de ensayo se reconstruyeron a partir de esos datos.",
    SnkVA: 500,
    U1n: 10000,
    U2n: 1000,
    openCircuit: { U0: 10000, I0: 2, P0: 8013, side: 1 },
    shortCircuit: { Ucc: 800, Icc: 50, Pcc: 12520, side: 1 },
  },
} satisfies Record<string, Preset>;

type PresetId = keyof typeof PRESETS;

export function SinglePhaseTransformer() {
  const [presetId, setPresetId] = useState<PresetId>("t1500");
  const preset: Preset = PRESETS[presetId];

  const [SnkVA, setSnkVA] = useState<number>(preset.SnkVA);
  const [U1n, setU1n] = useState<number>(preset.U1n);
  const [U2n, setU2n] = useState<number>(preset.U2n);
  const [oc, setOc] = useState(preset.openCircuit);
  const [sc, setSc] = useState(preset.shortCircuit);

  const [c, setC] = useState(1);
  const [cosPhi, setCosPhi] = useState(0.8);
  const [loadType, setLoadType] = useState<"inductive" | "capacitive">(
    "inductive",
  );
  const [magnification, setMagnification] = useState(8);

  const loadPreset = (id: PresetId) => {
    const p: Preset = PRESETS[id];
    setPresetId(id);
    setSnkVA(p.SnkVA);
    setU1n(p.U1n);
    setU2n(p.U2n);
    setOc(p.openCircuit);
    setSc(p.shortCircuit);
  };

  const t = { Sn: SnkVA * 1000, U1n, U2n };
  const ocp = analyzeOpenCircuit(oc, t);
  const scp = analyzeShortCircuit(sc, t);
  const abs2 = absoluteParameters(ocp, scp, t, 2);
  const abs1 = absoluteParameters(ocp, scp, t, 1);
  const valid = Number.isFinite(scp.uXcc) && Number.isFinite(ocp.Bm);
  const scNotRated = Math.abs(sc.Icc / currentBase(t, sc.side) - 1) > 0.01;

  const re = scp.uRcc;
  const xe = scp.uXcc;
  const phi = (loadType === "capacitive" ? -1 : 1) * Math.acos(cosPhi);
  const delta = voltageRegulation(re, xe, c, phi);
  const deltaApprox = voltageRegulationApprox(re, xe, c, phi);
  const eta = efficiency(c, cosPhi, ocp.P0pu, re);
  const cAtMax = maxEfficiencyLoad(ocp.P0pu, re);
  const etaMax = maxEfficiency(cosPhi, ocp.P0pu, re);
  // U2 is assumed equal to U2n, so U20 = (1 + Δ)·U2n
  const U2kV = U2n / 1000;
  const U20kV = ((1 + delta) * U2n) / 1000;
  const phiMax = maxRegulationAngle(re, xe);

  const phasors = phasorDiagram(re * magnification, xe * magnification, c, phi);

  const etaCurve = sample(0.001, 1.5, 150, (x) =>
    efficiency(x, cosPhi, ocp.P0pu, re),
  );
  const etaUnityCurve = sample(0.001, 1.5, 150, (x) =>
    efficiency(x, 1, ocp.P0pu, re),
  );
  const ironLoss = sample(0, 1.5, 2, () => ocp.P0pu);
  const copperLoss = sample(0, 1.5, 60, (x) => re * x * x);
  const regulationCurve = sample(-Math.PI / 2, Math.PI / 2, 180, (p) =>
    voltageRegulation(re, xe, c, p),
  );
  const etaFloor = Math.min(
    0.8,
    Math.floor(Math.min(...etaCurve.slice(1).map((p) => p[1])) * 20) / 20,
  );
  const regulationPct = regulationCurve.map((p) => p[1] * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted text-sm">Datos de ejemplo:</span>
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
      <p className="text-muted text-xs">{preset.source}</p>

      {/* key remounts the uncontrolled fields when the preset changes */}
      <div key={presetId} className="grid gap-6 lg:grid-cols-2">
        <Card title="1 · Placa y ensayos">
          <div className="grid grid-cols-3 gap-3">
            <NumField
              label="$S_n$"
              unit="kVA"
              value={SnkVA}
              onChange={setSnkVA}
            />
            <NumField label="$U_{1n}$" unit="V" value={U1n} onChange={setU1n} />
            <NumField label="$U_{2n}$" unit="V" value={U2n} onChange={setU2n} />
          </div>

          <h3 className="mt-5 mb-2 text-sm font-medium">Ensayo de vacío</h3>
          <div className="grid grid-cols-3 gap-3">
            <NumField
              label="$U_0$"
              unit="V"
              value={oc.U0}
              onChange={(U0) => setOc({ ...oc, U0 })}
            />
            <NumField
              label="$I_0$"
              unit="A"
              value={oc.I0}
              onChange={(I0) => setOc({ ...oc, I0 })}
            />
            <NumField
              label="$P_0$"
              unit="W"
              value={oc.P0}
              onChange={(P0) => setOc({ ...oc, P0 })}
            />
          </div>
          <SideSelect
            side={oc.side}
            onChange={(side) => setOc({ ...oc, side })}
          />

          <h3 className="mt-5 mb-2 text-sm font-medium">
            Ensayo de cortocircuito
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <NumField
              label="$U_{cc}$"
              unit="V"
              value={sc.Ucc}
              onChange={(Ucc) => setSc({ ...sc, Ucc })}
            />
            <NumField
              label="$I_{cc}$"
              unit="A"
              value={sc.Icc}
              onChange={(Icc) => setSc({ ...sc, Icc })}
            />
            <NumField
              label="$P_{cc}$"
              unit="W"
              value={sc.Pcc}
              onChange={(Pcc) => setSc({ ...sc, Pcc })}
            />
          </div>
          <SideSelect
            side={sc.side}
            onChange={(side) => setSc({ ...sc, side })}
          />
          {scNotRated && (
            <p className="text-muted mt-2 text-xs">
              <Rich text="$I_{cc} \neq I_n$: se lleva a corriente nominal con $P_{cc}\,(I_n/I_{cc})^2$ y $U_{cc}\,(I_n/I_{cc})$." />
            </p>
          )}
        </Card>

        <Card title="Parámetros del circuito equivalente">
          {!valid && (
            <p className="border-accent-2 text-accent-2 mb-3 rounded-md border p-2 text-sm">
              <Rich text="Datos inconsistentes: $u_{cc} < u_{Rcc}$ o $Y_0 < G_p$. Revisá los ensayos." />
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="$u_{cc}$" value={pct(scp.ucc)} />
            <Stat label="$u_{Rcc} = r_e$" value={pct(scp.uRcc)} />
            <Stat label="$u_{Xcc} = x_e$" value={pct(scp.uXcc)} />
            <Stat label="$G_p = P_0$" value={pct(ocp.Gp)} hint="pu" />
            <Stat label="$B_m$" value={pct(ocp.Bm)} hint="pu" />
            <Stat
              label="$I_0$"
              value={pct(ocp.I0pu)}
              hint={`$\\cos\\varphi_0 = ${texNum(ocp.cosPhi0, 3)}$`}
            />
          </div>
          <table className="mt-4 w-full text-sm">
            <thead className="text-muted text-left text-xs">
              <tr>
                <th className="py-1 font-normal">Referido a</th>
                <th className="font-normal">
                  <Rich text="$r_e$ [Ω]" />
                </th>
                <th className="font-normal">
                  <Rich text="$x_e$ [Ω]" />
                </th>
                <th className="font-normal">
                  <Rich text="$R_p$ [Ω]" />
                </th>
                <th className="font-normal">
                  <Rich text="$X_m$ [Ω]" />
                </th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              <tr>
                <td className="py-1 font-sans">Secundario</td>
                <td>{fmt(abs2.re, 4)}</td>
                <td>{fmt(abs2.xe, 4)}</td>
                <td>{fmt(abs2.Rp, 1)}</td>
                <td>{fmt(abs2.Xm, 1)}</td>
              </tr>
              <tr>
                <td className="py-1 font-sans">Primario</td>
                <td>{fmt(abs1.re, 3)}</td>
                <td>{fmt(abs1.xe, 3)}</td>
                <td>{fmt(abs1.Rp, 0)}</td>
                <td>{fmt(abs1.Xm, 0)}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-muted mt-3 text-xs">
            <Rich
              text={`$P_{cc}$ a $I_n$ = ${fmt(scp.PccN, 0)} W · $U_{cc}$ a $I_n$ = ${fmt(scp.UccN, 1)} V · $\\varphi_{cc}$ = ${deg(scp.phiCC)}`}
            />
          </p>
        </Card>
      </div>

      <Card title="2 · Funcionamiento en carga">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <Slider
              label="Índice de carga $c = I_2/I_{2n}$"
              value={c}
              min={0.05}
              max={1.5}
              step={0.01}
              onChange={setC}
              display={fmt(c, 2)}
            />
            <Slider
              label="$\cos\varphi_2$"
              value={cosPhi}
              min={0.1}
              max={1}
              step={0.01}
              onChange={setCosPhi}
              display={fmt(cosPhi, 2)}
            />
            <div className="flex gap-2">
              <Pill
                active={loadType === "inductive"}
                onClick={() => setLoadType("inductive")}
              >
                Inductiva (R-L)
              </Pill>
              <Pill
                active={loadType === "capacitive"}
                onClick={() => setLoadType("capacitive")}
              >
                Capacitiva (R-C)
              </Pill>
            </div>
            <Slider
              label="Ampliación de caídas (solo dibujo)"
              value={magnification}
              min={1}
              max={20}
              step={1}
              onChange={setMagnification}
              display={`×${magnification}`}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat
                label="Regulación $\Delta$"
                value={pct(delta)}
                hint={`aprox. (ec. 14): ${pct(deltaApprox)}`}
              />
              <Stat
                label="$U_{20}$ (con $U_2 = U_{2n}$)"
                value={`${fmt(U20kV, 3)} kV`}
                hint={`$U_2$ = ${fmt(U2kV, 3)} kV`}
              />
              <Stat label="Rendimiento $\eta$" value={pct(eta)} />
              <Stat
                label="$P_{Cu}$"
                value={pct(re * c * c, 3)}
                hint="de $S_n$"
              />
              <Stat label="$P_{Fe}$" value={pct(ocp.P0pu, 3)} hint="de $S_n$" />
              <Stat
                label="$\eta_{máx}$ (con ese $\cos\varphi$)"
                value={pct(etaMax)}
                hint={`en $c$ = ${fmt(cAtMax, 3)}`}
              />
            </div>
          </div>
          <PhasorDiagram
            phasors={phasors}
            phi={phi}
            magnification={magnification}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="3 · Rendimiento y pérdidas vs. carga">
          <LineChart
            xLabel="c = I₂/I₂ₙ [pu]"
            yLabel="η [pu]"
            xDomain={[0, 1.5]}
            yDomain={[etaFloor, 1]}
            xFmt={(x) => fmt(x, 1)}
            yFmt={(y) => fmt(y, 2)}
            series={[
              {
                label: `η (cos φ = ${fmt(cosPhi, 2)})`,
                color: "var(--accent)",
                pts: etaCurve,
              },
              {
                label: "η (cos φ = 1)",
                color: "var(--accent-3)",
                pts: etaUnityCurve,
                dash: "5 4",
              },
            ]}
            marks={[{ x: cAtMax, y: etaMax, label: `ηmáx ${pct(etaMax, 1)}` }]}
          />
          <div className="mt-4">
            <LineChart
              xLabel="c [pu]"
              yLabel="pérdidas [% de Sn]"
              xDomain={[0, 1.5]}
              yDomain={[0, Math.max(re * 2.25, ocp.P0pu) * 1.1]}
              xFmt={(x) => fmt(x, 1)}
              yFmt={(y) => fmt(y * 100, 1)}
              series={[
                {
                  label: "Pérdidas en el cobre (Pcc·c²)",
                  color: "var(--accent-2)",
                  pts: copperLoss,
                },
                {
                  label: "Pérdidas en el hierro (P0)",
                  color: "var(--accent-4)",
                  pts: ironLoss,
                },
              ]}
              marks={[{ x: cAtMax, y: ocp.P0pu, label: "Pcu = Pfe" }]}
            />
          </div>
        </Card>

        <Card title="Regulación vs. ángulo de la carga">
          <LineChart
            xLabel="φ₂ [°]  (− capacitiva · + inductiva)"
            yLabel="Δ [%]"
            xDomain={[-90, 90]}
            yDomain={[
              Math.floor(Math.min(...regulationPct)) - 1,
              Math.ceil(Math.max(...regulationPct)) + 1,
            ]}
            xTicks={6}
            xFmt={(x) => `${Math.round(x)}`}
            yFmt={(y) => fmt(y, 0)}
            series={[
              {
                label: `Δ para c = ${fmt(c, 2)}`,
                color: "var(--accent-2)",
                pts: regulationCurve.map(([p, d]) => [
                  (p * 180) / Math.PI,
                  d * 100,
                ]),
              },
            ]}
            marks={[
              {
                x: (phiMax * 180) / Math.PI,
                y: voltageRegulation(re, xe, c, phiMax) * 100,
                label: `máx. en φcc = ${deg(phiMax, 0)}`,
              },
            ]}
          />
          <p className="text-muted mt-3 text-sm">
            <Rich text="Con $c$ fijo, el extremo de $U_2$ describe una circunferencia de centro B: la regulación es máxima cuando $U_{20}$ y $U_2$ están alineadas ($\varphi_2 = \varphi_{cc}$) y vale $c\cdot z_e$. Con carga capacitiva puede ser negativa: la tensión sube con la carga." />
          </p>
        </Card>
      </div>
    </div>
  );
}

function SideSelect({
  side,
  onChange,
}: {
  side: Side;
  onChange: (s: Side) => void;
}) {
  return (
    <div className="text-muted mt-2 flex items-center gap-2 text-xs">
      Medido en el
      {([1, 2] as const).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          aria-pressed={side === s}
          className={`rounded-full border px-2 py-0.5 ${
            side === s
              ? "border-accent bg-accent/10 text-accent"
              : "border-border hover:text-foreground"
          }`}
        >
          {s === 1 ? "primario" : "secundario"}
        </button>
      ))}
    </div>
  );
}
