"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt, pct } from "@/lib/format";
import {
  fromMaxEfficiency,
  fromTwoEfficiencies,
  maxEfficiency,
  maxEfficiencyLoad,
  voltageRegulation,
} from "@/lib/transformer";

type Mode = "maxEfficiency" | "twoEfficiencies";

/** Inverse exam problems: from efficiencies back to the loss parameters. */
export function InverseProblems() {
  const [mode, setMode] = useState<Mode>("maxEfficiency");
  return (
    <Card title="4 · Problemas inversos">
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill
          active={mode === "maxEfficiency"}
          onClick={() => setMode("maxEfficiency")}
        >
          ηmáx conocido → parámetros
        </Pill>
        <Pill
          active={mode === "twoEfficiencies"}
          onClick={() => setMode("twoEfficiencies")}
        >
          Dos rendimientos → P0 y Pcu
        </Pill>
      </div>
      {mode === "maxEfficiency" ? (
        <FromMaxEfficiency />
      ) : (
        <FromTwoEfficiencies />
      )}
    </Card>
  );
}

function FromMaxEfficiency() {
  // Defaults: Parcial 1 recup. 2025-12-23 tema B
  const [SnkVA, setSnkVA] = useState(500);
  const [etaPct, setEtaPct] = useState(97);
  const [cAtMax, setCAtMax] = useState(0.75);
  const [cosPhiAtMax, setCosPhiAtMax] = useState(1);
  const [uccPct, setUccPct] = useState(10);
  const [loadC, setLoadC] = useState(1);
  const [loadCos, setLoadCos] = useState(0.8);

  const eta = etaPct / 100;
  const inputsValid =
    eta > 0 && eta < 1 && cAtMax > 0 && cosPhiAtMax > 0 && cosPhiAtMax <= 1;
  const { P0pu, PccPu } = inputsValid
    ? fromMaxEfficiency(eta, cAtMax, cosPhiAtMax)
    : { P0pu: NaN, PccPu: NaN };
  const ucc = uccPct / 100;
  const uXcc = Math.sqrt(ucc * ucc - PccPu * PccPu);
  const regulation = voltageRegulation(
    PccPu,
    uXcc,
    loadC,
    Math.acos(Math.min(1, Math.max(0, loadCos))),
  );
  const S = SnkVA * 1000;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <p className="text-muted text-sm">
          <Rich text="En el punto de $\eta_{máx}$ las pérdidas en el cobre igualan a las del hierro ($P_{Cu} = P_{Fe}$), entonces $\eta = \dfrac{c\cos\varphi}{c\cos\varphi + 2P_0}$." />
        </p>
        <div className="grid grid-cols-3 gap-3">
          <NumField
            label="$S_n$"
            unit="kVA"
            value={SnkVA}
            onChange={setSnkVA}
          />
          <NumField
            label="$\eta_{máx}$"
            unit="%"
            value={etaPct}
            onChange={setEtaPct}
          />
          <NumField
            label="$c$ en $\eta_{máx}$"
            value={cAtMax}
            onChange={setCAtMax}
          />
          <NumField
            label="$\cos\varphi$ en $\eta_{máx}$"
            value={cosPhiAtMax}
            onChange={setCosPhiAtMax}
          />
          <NumField
            label="$u_{cc}$ (opcional)"
            unit="%"
            value={uccPct}
            onChange={setUccPct}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <NumField label="$c$ de la carga" value={loadC} onChange={setLoadC} />
          <NumField
            label="$\cos\varphi$ de la carga (ind.)"
            value={loadCos}
            onChange={setLoadCos}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3">
        <Stat
          label="$P_0 = P_{Fe}$"
          value={pct(P0pu, 3)}
          hint={`${fmt(P0pu * S, 0)} W`}
        />
        <Stat
          label="$P_{cc} = u_{Rcc}$"
          value={pct(PccPu, 3)}
          hint={`${fmt(PccPu * S, 0)} W`}
        />
        <Stat label="$u_{Xcc}$" value={pct(uXcc, 3)} hint="desde $u_{cc}$" />
        <Stat
          label="Regulación $\Delta$"
          value={pct(regulation)}
          hint={`c = ${fmt(loadC, 2)}, cos φ = ${fmt(loadCos, 2)} ind.`}
        />
        <Stat
          label="Verificación $\eta_{máx}$"
          value={pct(maxEfficiency(cosPhiAtMax, P0pu, PccPu))}
          hint={`en $c$ = ${fmt(maxEfficiencyLoad(P0pu, PccPu), 3)}`}
        />
      </div>
    </div>
  );
}

function FromTwoEfficiencies() {
  // Defaults: Final 2025-02-20
  const [SnkVA, setSnkVA] = useState(100);
  const [c1, setC1] = useState(1);
  const [cos1, setCos1] = useState(0.8);
  const [eta1, setEta1] = useState(93.02);
  const [c2, setC2] = useState(0.5);
  const [cos2, setCos2] = useState(1);
  const [eta2, setEta2] = useState(94.34);

  const valid =
    c1 !== c2 &&
    [eta1, eta2].every((e) => e > 0 && e < 100) &&
    c1 > 0 &&
    c2 > 0;
  const { P0pu, PccPu } = valid
    ? fromTwoEfficiencies(
        { c: c1, cosPhi: cos1, eta: eta1 / 100 },
        { c: c2, cosPhi: cos2, eta: eta2 / 100 },
      )
    : { P0pu: NaN, PccPu: NaN };
  const S = SnkVA * 1000;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <p className="text-muted text-sm">
          <Rich text="Con $P_{pérd} = P_2/\eta - P_2$ en cada punto se arma un sistema lineal: $P_0 + c_1^2 P_{cc} = P_{pérd,1}$ y $P_0 + c_2^2 P_{cc} = P_{pérd,2}$." />
        </p>
        <NumField label="$S_n$" unit="kVA" value={SnkVA} onChange={setSnkVA} />
        <div className="grid grid-cols-3 gap-3">
          <NumField label="$c_1$" value={c1} onChange={setC1} />
          <NumField label="$\cos\varphi_1$" value={cos1} onChange={setCos1} />
          <NumField label="$\eta_1$" unit="%" value={eta1} onChange={setEta1} />
          <NumField label="$c_2$" value={c2} onChange={setC2} />
          <NumField label="$\cos\varphi_2$" value={cos2} onChange={setCos2} />
          <NumField label="$\eta_2$" unit="%" value={eta2} onChange={setEta2} />
        </div>
      </div>
      <div className="grid grid-cols-2 content-start gap-3">
        <Stat
          label="Pérdidas en el hierro $P_0$"
          value={`${fmt((P0pu * S) / 1000, 3)} kW`}
          hint={pct(P0pu, 3)}
        />
        <Stat
          label="Pérdidas en el cobre $P_{cc}$ (a $I_n$)"
          value={`${fmt((PccPu * S) / 1000, 3)} kW`}
          hint={pct(PccPu, 3)}
        />
        <Stat
          label="$\eta_{máx}$ (cos φ = 1)"
          value={pct(maxEfficiency(1, P0pu, PccPu))}
          hint={`en $c$ = ${fmt(maxEfficiencyLoad(P0pu, PccPu), 3)}`}
        />
      </div>
    </div>
  );
}
