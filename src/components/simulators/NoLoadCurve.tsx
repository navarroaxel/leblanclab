"use client";

import { useState } from "react";
import { Card, NumField, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import {
  criticalResistance,
  emfAtSpeed,
  excitationFromTorque,
  fieldFromEmf,
  selfExcitation,
  type CurvePoint,
} from "@/lib/dc-machine";

/** No-load curve of the resolved exercise 5: emf [V] vs field mmf [A·turn] at 1000 rpm. */
const CURVE_N0 = 1000;
const MMF_CURVE: CurvePoint[] = [
  [0, 3],
  [1500, 250],
  [3000, 300],
  [6000, 325],
];

/** No-load curve: self-excitation of a shunt generator and field sizing of a motor. */
export function NoLoadCurveCard() {
  const [Nf, setNf] = useState(1000);
  const [R, setR] = useState(90);
  const [speed, setSpeed] = useState(1000);

  // curve in field current (A) at the chosen speed
  const curve: Array<[number, number]> = MMF_CURVE.map(([mmf, E]) => [
    mmf / Nf,
    emfAtSpeed(E, CURVE_N0, speed),
  ]);
  const crit = criticalResistance(curve);
  const op = selfExcitation(curve, R);
  const xMax = curve[curve.length - 1]![0] * 1.1;
  const yMax = curve[curve.length - 1]![1] * 1.1;

  return (
    <Card title="Curva de vacío y autoexcitación">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Curva de vacío del ejercicio resuelto 5 (1000 rpm). El generador derivación se autoexcita en el punto donde la recta $E=R\,I_f$ corta la curva; si $R$ supera la resistencia crítica, la tensión se queda en el valor remanente." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Slider
            label="$R$ del circuito de campo"
            value={R}
            min={20}
            max={260}
            step={1}
            onChange={setR}
            display={`${fmt(R, 0)} Ω`}
          />
          <Slider
            label="velocidad"
            value={speed}
            min={500}
            max={1500}
            step={50}
            onChange={setSpeed}
            display={`${fmt(speed, 0)} rpm`}
          />
          <div className="max-w-40">
            <NumField label="$N_f$ espiras" value={Nf} onChange={setNf} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label="$R_{crit}$"
              value={`${fmt(crit, 1)} Ω`}
              hint="pendiente de la parte lineal"
            />
            <Stat
              label={op.excited ? "Se autoexcita" : "No se autoexcita"}
              value={`${fmt(op.E, 1)} V`}
              hint={`$I_f$ = ${fmt(op.If, 2)} A`}
            />
          </div>
        </div>
        <LineChart
          xLabel="If [A]"
          yLabel="E [V]"
          xDomain={[0, xMax]}
          yDomain={[0, yMax]}
          xFmt={(x) => fmt(x, 1)}
          yFmt={(y) => fmt(y, 0)}
          series={[
            { label: "E(If) en vacío", color: "var(--accent)", pts: curve },
            {
              label: "E = R·If",
              color: "var(--accent-2)",
              dash: "5 4",
              pts: [
                [0, 0],
                // the line ends where it leaves the plot: clamping its end point would bend it
                [Math.min(xMax, yMax / R), Math.min(R * xMax, yMax)],
              ],
            },
          ]}
          marks={[{ x: op.If, y: op.E, label: `${fmt(op.E, 0)} V` }]}
        />
      </div>
      <FieldSizing />
    </Card>
  );
}

/** Field sizing of a motor from the torque, the current and the curve (exercise 5). */
function FieldSizing() {
  const [U, setU] = useState(400);
  const [Te, setTe] = useState(150);
  const [Ia, setIa] = useState(50);
  const [n, setN] = useState(1000);
  const [Nf, setNf] = useState(1000);

  const valid = U > 0 && Te > 0 && Ia > 0 && n > 0 && Nf > 0;
  const { Kphi, E } = valid
    ? excitationFromTorque(Te, Ia, n)
    : { Kphi: NaN, E: NaN };
  // the curve is at 1000 rpm: bring the emf back to that speed
  const mmf = valid ? fieldFromEmf(MMF_CURVE, emfAtSpeed(E, n, CURVE_N0)) : NaN;
  const If = mmf / Nf;

  return (
    <div className="mt-6 border-t border-border pt-4">
      <h3 className="mb-1 text-sm font-semibold">
        ¿Qué excitación necesita un motor?
      </h3>
      <p className="mb-3 text-sm text-muted">
        <Rich text="Con el par electromagnético y la corriente de armadura se obtiene $K\Phi=T_e/I_a$, luego $E=K\Phi\,\Omega$, y de la curva la fmm que da esa fem. Derivación: $R=U/I_f$. Serie: $N_s=\text{fmm}/I_a$." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumField label="$U$" unit="V" value={U} onChange={setU} />
          <NumField label="$T_e$" unit="N·m" value={Te} onChange={setTe} />
          <NumField label="$I_a$" unit="A" value={Ia} onChange={setIa} />
          <NumField label="velocidad" unit="rpm" value={n} onChange={setN} />
          <NumField label="$N_f$ (derivación)" value={Nf} onChange={setNf} />
        </div>
        {valid && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="$K\Phi$" value={`${fmt(Kphi, 3)} V·s`} />
            <Stat label="$E$" value={`${fmt(E, 2)} V`} />
            <Stat label="fmm necesaria" value={`${fmt(mmf, 0)} A·v`} />
            <Stat label="$I_f$ derivación" value={`${fmt(If, 2)} A`} />
            <Stat label="$R$ de campo" value={`${fmt(U / If, 1)} Ω`} />
            <Stat
              label="espiras serie"
              value={`${fmt(mmf / Ia, 0)}`}
              hint="$\text{fmm}/I_a$"
            />
          </div>
        )}
      </div>
    </div>
  );
}
