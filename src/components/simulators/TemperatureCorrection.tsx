"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt, pct } from "@/lib/format";
import {
  analyzeShortCircuit,
  CONDUCTOR_K,
  correctResistance,
  referLossesToTemperature,
  shortCircuitAtReference,
  type Conductor,
} from "@/lib/transformer";

type Mode = "resistance" | "losses";

/** Correction of resistances and short-circuit losses to the reference temperature. */
export function TemperatureCorrection() {
  const [mode, setMode] = useState<Mode>("resistance");
  const [conductor, setConductor] = useState<Conductor>("copper");
  const [tRef, setTRef] = useState(75);
  const K = CONDUCTOR_K[conductor];

  return (
    <Card title="5 · Corrección a temperatura de referencia">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Pill
          active={mode === "resistance"}
          onClick={() => setMode("resistance")}
        >
          <Rich text="Resistencia $R_t$ → $R_{75}$" />
        </Pill>
        <Pill active={mode === "losses"} onClick={() => setMode("losses")}>
          <Rich text="Pérdidas $P_{cc}$ → $P_{cc\,75}$" />
        </Pill>
        <span className="text-muted ml-auto text-sm">Arrollamientos de</span>
        <Pill
          active={conductor === "copper"}
          onClick={() => setConductor("copper")}
        >
          cobre (235)
        </Pill>
        <Pill
          active={conductor === "aluminum"}
          onClick={() => setConductor("aluminum")}
        >
          aluminio (225)
        </Pill>
      </div>
      {mode === "resistance" ? (
        <ResistanceCorrection K={K} tRef={tRef} onTRef={setTRef} />
      ) : (
        <LossesCorrection K={K} tRef={tRef} onTRef={setTRef} />
      )}
    </Card>
  );
}

interface Props {
  K: number;
  tRef: number;
  onTRef: (t: number) => void;
}

function ResistanceCorrection({ K, tRef, onTRef }: Props) {
  const [R, setR] = useState(1.65);
  const [t, setT] = useState(25);
  const Rref = correctResistance(R, t, tRef, K);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <p className="text-muted text-sm">
          <Rich text="La resistencia de un conductor crece linealmente con la temperatura: $R_t = R_0(1+\alpha_0 t)$ con $\alpha_0 \approx 1/K$. Dividiendo las expresiones a $75\,°C$ y a $t$ queda $R_{75} = \dfrac{K + 75}{K + t}\,R_t$." />
        </p>
        <div className="grid grid-cols-3 gap-3">
          <NumField label="$R_t$ medida" unit="Ω" value={R} onChange={setR} />
          <NumField
            label="$t$ de medición"
            unit="°C"
            value={t}
            onChange={setT}
          />
          <NumField
            label="$t$ de referencia"
            unit="°C"
            value={tRef}
            onChange={onTRef}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 content-start gap-3">
        <Stat
          label={`$R_{${fmtRef(tRef)}}$`}
          value={`${fmt(Rref, 4)} Ω`}
          hint={`$K$ = ${K}`}
        />
        <Stat
          label="Variación"
          value={pct(Rref / R - 1)}
          hint={`factor ${fmt((K + tRef) / (K + t), 4)}`}
        />
      </div>
    </div>
  );
}

function LossesCorrection({ K, tRef, onTRef }: Props) {
  // Illustrative data: 1500 kVA, 15000/3000 V, test at rated current
  const [SnkVA, setSnkVA] = useState(1500);
  const [U1n, setU1n] = useState(15000);
  const [U2n, setU2n] = useState(3000);
  const [Ucc, setUcc] = useState(1125);
  const [Pcc, setPcc] = useState(37500);
  const [r1, setR1] = useState(1.65);
  const [r2, setR2] = useState(0.066);
  const [tTest, setTTest] = useState(25);
  const [tRes, setTRes] = useState(25);

  const t = { Sn: SnkVA * 1000, U1n, U2n };
  const I1n = t.Sn / U1n;
  // test at rated current, measured on the primary
  const sc = analyzeShortCircuit({ Ucc, Icc: I1n, Pcc, side: 1 }, t);
  const split = referLossesToTemperature({
    PccN: sc.PccN,
    I1n,
    r1,
    r2,
    a: U1n / U2n,
    tResistance: tRes,
    tTest,
    tRef,
    K,
  });
  const ref = shortCircuitAtReference(sc, split.PccRef, t.Sn);
  const inconsistent = split.PadTest < 0 || !Number.isFinite(sc.uXcc);

  return (
    <div className="space-y-6">
      <p className="text-muted text-sm">
        <Rich text="Las pérdidas de cortocircuito son Joule más adicionales. Las Joule se calculan con las resistencias ($P_j = r_1 I_1^2 + r_2 I_2^2$) y las adicionales por diferencia ($P_{ad} = P_{cc} - P_j$). Al subir la temperatura las Joule aumentan y las adicionales disminuyen: $P_{cc\,ref} = \dfrac{K+t_{ref}}{K+t}P_j + \dfrac{K+t}{K+t_{ref}}P_{ad}$. Datos ilustrativos; el ensayo se supone a corriente nominal y medido en el primario." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <NumField
              label="$S_n$"
              unit="kVA"
              value={SnkVA}
              onChange={setSnkVA}
            />
            <NumField label="$U_{1n}$" unit="V" value={U1n} onChange={setU1n} />
            <NumField label="$U_{2n}$" unit="V" value={U2n} onChange={setU2n} />
            <NumField
              label="$U_{cc}$ (a $I_n$)"
              unit="V"
              value={Ucc}
              onChange={setUcc}
            />
            <NumField
              label="$P_{cc}$ medida"
              unit="W"
              value={Pcc}
              onChange={setPcc}
            />
            <NumField
              label="$t$ del ensayo de cc"
              unit="°C"
              value={tTest}
              onChange={setTTest}
            />
            <NumField
              label="$r_1$ (primario)"
              unit="Ω"
              value={r1}
              onChange={setR1}
            />
            <NumField
              label="$r_2$ (secundario)"
              unit="Ω"
              value={r2}
              onChange={setR2}
            />
            <NumField
              label="$t$ de las resistencias"
              unit="°C"
              value={tRes}
              onChange={setTRes}
            />
          </div>
          <NumField
            label="$t$ de referencia"
            unit="°C"
            value={tRef}
            onChange={onTRef}
          />
        </div>
        <div className="space-y-3">
          {inconsistent && (
            <p className="border-accent-2 text-accent-2 rounded-md border p-2 text-sm">
              <Rich text="Datos inconsistentes: $P_j > P_{cc}$ (las pérdidas adicionales no pueden ser negativas) o $u_{cc} < u_{Rcc}$." />
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat
              label="$P_j$ a $t$"
              value={`${fmt(split.PjTest, 0)} W`}
              hint={`$I_1$ = ${fmt(I1n, 1)} A`}
            />
            <Stat
              label="$P_{ad}$ a $t$"
              value={`${fmt(split.PadTest, 0)} W`}
              hint={pct(split.PadTest / sc.PccN, 1)}
            />
            <Stat label="$P_{cc}$ a $t$" value={`${fmt(sc.PccN, 0)} W`} />
            <Stat
              label={`$P_j$ a ${fmtRef(tRef)} °C`}
              value={`${fmt(split.PjRef, 0)} W`}
            />
            <Stat
              label={`$P_{ad}$ a ${fmtRef(tRef)} °C`}
              value={`${fmt(split.PadRef, 0)} W`}
            />
            <Stat
              label={`$P_{cc}$ a ${fmtRef(tRef)} °C`}
              value={`${fmt(split.PccRef, 0)} W`}
              hint={`+${fmt((split.PccRef / sc.PccN - 1) * 100, 2)} %`}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label="$u_{Rcc}$ (ref.)"
              value={pct(ref.uRcc, 3)}
              hint={`a $t$: ${pct(sc.uRcc, 3)}`}
            />
            <Stat label="$u_{Xcc}$" value={pct(ref.uXcc, 3)} hint="no cambia" />
            <Stat
              label="$u_{cc}$ (ref.)"
              value={pct(ref.ucc, 3)}
              hint={`a $t$: ${pct(sc.ucc, 3)}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reference temperature as plain text inside a label (integers without decimals). */
const fmtRef = (t: number) => (Number.isInteger(t) ? String(t) : fmt(t, 1));
