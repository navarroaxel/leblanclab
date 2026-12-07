"use client";

/**
 * Typical curves of the exam topics, computed with the same libraries as the
 * simulators. They are examples, not exam data: the captions say so.
 */
import { LineChart } from "@/components/LineChart";
import {
  criticalResistance,
  selfExcitation,
  type CurvePoint,
} from "@/lib/dc-machine";
import {
  externalCharacteristic,
  type Excitation,
  type GeneratorModel,
} from "@/lib/external-characteristic";
import {
  loadTorque,
  operatingPoints,
  powerLawLoad,
  seriesMotorFromRatedPoint,
  seriesTorque,
} from "@/lib/series-motor";
import { simulateOvertemperature } from "@/lib/thermal";
import {
  energization,
  favorableAngle,
  shortCircuitCurve,
  unfavorableAngle,
} from "@/lib/transients";
import { efficiency, maxEfficiencyLoad } from "@/lib/transformer";

const c = (v: number, d = 1) => v.toFixed(d).replace(".", ",");
const pts = (a: Array<[number, number]>) => a;

function Figure({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption: string;
}) {
  return (
    <figure>
      {children}
      <figcaption className="text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}

/** No-load curve with the field-resistance lines: self-excitation of a shunt generator. */
export function SelfExcitationFigure() {
  const curve: CurvePoint[] = [
    [0, 3],
    [1.5, 250],
    [3, 300],
    [6, 325],
  ];
  const rcrit = criticalResistance(curve);
  const good = selfExcitation(curve, 90);
  // a line E = R·If ends where it leaves the plot (clamping its end point would bend it)
  const X_MAX = 6.6;
  const Y_MAX = 360;
  const line = (R: number): Array<[number, number]> => {
    const x = Math.min(X_MAX, Y_MAX / R);
    return [
      [0, 0],
      [x, R * x],
    ];
  };
  return (
    <Figure caption="Curva de vacío (a velocidad constante) y rectas E = R·I_f del circuito de campo. Con R menor que la crítica (la pendiente de la parte lineal) la recta corta a la curva en un punto de trabajo alto y la máquina se autoexcita. Con R mayor, la tensión se queda en el remanente. Curva del ejercicio resuelto 5, a 1000 rpm.">
      <LineChart
        xLabel="I_f [A]"
        yLabel="E [V]"
        xDomain={[0, X_MAX]}
        yDomain={[0, Y_MAX]}
        xTicks={4}
        yTicks={4}
        xFmt={(x) => c(x, 1)}
        yFmt={(y) => c(y, 0)}
        series={[
          {
            label: "curva de vacío",
            color: "var(--accent)",
            pts: curve as unknown as Array<[number, number]>,
          },
          {
            label: "R < Rcrit (se autoexcita)",
            color: "var(--accent-3)",
            pts: pts(line(90)),
          },
          {
            label: "R = Rcrit",
            color: "var(--accent-4)",
            dash: "5 4",
            pts: pts(line(rcrit)),
          },
          {
            label: "R > Rcrit (no se autoexcita)",
            color: "var(--accent-2)",
            pts: pts(line(rcrit * 1.6)),
          },
        ]}
        marks={[{ x: good.If, y: good.E, label: `${c(good.E, 0)} V` }]}
      />
    </Figure>
  );
}

/** Torque–speed curve of a series motor with three kinds of load and the stability of each point. */
export function SeriesMotorFigure() {
  const rpm = (r: number) => (r * 2 * Math.PI) / 60;
  const toRpm = (w: number) => (w * 60) / (2 * Math.PI);
  const wN = rpm(1500);
  const m = seriesMotorFromRatedPoint(230, 0.5, 50, wN);
  const Tn = seriesTorque(m, wN);
  const wMax = 2.4 * wN;
  const grid = Array.from(
    { length: 120 },
    (_, i) => 0.05 * wN + ((wMax - 0.05 * wN) * i) / 119,
  );
  const yMax = Math.ceil((3 * Tn) / 40) * 40;
  const clip = (t: number) => Math.min(t, yMax);
  // each load crosses the motor curve at a different speed, so the points do not overlap
  const loads = [
    {
      label: "par constante (estable)",
      n: 0,
      f: 0.55,
      color: "var(--accent-3)",
    },
    {
      label: "ventilador, T ∝ Ω² (estable)",
      n: 2,
      f: 1,
      color: "var(--accent-4)",
    },
    { label: "T ∝ Ω⁻³ (inestable)", n: -3, f: 0.45, color: "var(--accent-2)" },
  ];
  const marks = loads.flatMap((l) =>
    operatingPoints(m, powerLawLoad(l.n, l.f * Tn, wN), wMax).map((p) => ({
      x: toRpm(p.omega),
      y: p.torque,
      label: p.stable ? "estable" : "inestable",
    })),
  );
  return (
    <Figure caption="Característica par-velocidad del motor serie (T = kU²/(kΩ+R)², siempre decreciente) y tres mecanismos. El punto de trabajo es estable si en él la curva del motor es más inclinada hacia abajo que la de la carga. Con T ∝ Ω⁻³ la carga cae más que el motor y el punto es inestable. Máquina ilustrativa: 230 V, 0,5 Ω, 50 A a 1500 rpm.">
      <LineChart
        xLabel="velocidad [rpm]"
        yLabel="par [N·m]"
        xDomain={[0, toRpm(wMax)]}
        yDomain={[0, yMax]}
        xTicks={4}
        yTicks={4}
        xFmt={(x) => c(x, 0)}
        yFmt={(y) => c(y, 0)}
        series={[
          {
            label: "motor serie",
            color: "var(--accent)",
            pts: grid.map(
              (w) => [toRpm(w), clip(seriesTorque(m, w))] as [number, number],
            ),
          },
          ...loads.map((l) => {
            const load = powerLawLoad(l.n, l.f * Tn, wN);
            return {
              label: l.label,
              color: l.color,
              dash: "5 4",
              pts: grid.map(
                (w) =>
                  [toRpm(w), clip(loadTorque(load, w))] as [number, number],
              ),
            };
          }),
        ]}
        marks={marks}
      />
    </Figure>
  );
}

const BASE: GeneratorModel = {
  curve: [
    [0, 3],
    [1500, 250],
    [3000, 300],
    [6000, 325],
  ],
  refSpeedRpm: 1000,
  speedRpm: 1000 / 1.2,
  ra: 0.06,
  rs: 0.04,
  rf: 125,
  Nf: 1500,
  Ns: 6,
  independentIf: 2,
  seriesSign: 1,
  armatureReaction: 0.5,
  brushDrop: 2,
};

/** External characteristics U(I): independent, shunt, compound cumulative and differential. */
export function ExternalCharacteristicsFigure() {
  // exaggerated resistances, series turns and armature reaction so the curves separate
  const G: GeneratorModel = {
    ...BASE,
    ra: 0.12,
    rs: 0.06,
    Ns: 14,
    armatureReaction: 1.5,
  };
  const currents = Array.from({ length: 61 }, (_, i) => i * 5);
  const curve = (kind: Excitation, g: GeneratorModel) => {
    const out: Array<[number, number]> = [];
    for (const p of externalCharacteristic(kind, g, currents)) {
      if (p.U === null) break;
      out.push([p.I, Math.max(p.U, 0)]);
    }
    return out;
  };
  return (
    <Figure caption="Tensión en bornes en función de la corriente de carga. La independiente cae solo por rₐ y por la reacción de armadura; la derivación cae más porque al bajar U baja también la excitación; la compuesta acumulativa compensa parte de la caída con el campo serie; la diferencial cae muy rápido y su curva termina donde ya no hay punto estable. Generador de 250 V con resistencias, vueltas del serie y reacción de armadura exageradas para que las curvas se distingan.">
      <LineChart
        xLabel="I de carga [A]"
        yLabel="U en bornes [V]"
        xDomain={[0, 300]}
        yDomain={[140, 260]}
        xTicks={6}
        yTicks={4}
        xFmt={(x) => c(x, 0)}
        yFmt={(y) => c(y, 0)}
        series={[
          {
            label: "independiente",
            color: "var(--accent)",
            pts: curve("independent", { ...G, Ns: 0 }),
          },
          {
            label: "derivación",
            color: "var(--accent-3)",
            pts: curve("shunt", G),
          },
          {
            label: "compuesta acumulativa",
            color: "var(--accent-2)",
            pts: curve("compoundLong", G),
          },
          {
            label: "compuesta diferencial",
            color: "var(--accent-4)",
            dash: "5 4",
            pts: curve("compoundLong", { ...G, seriesSign: -1 }),
          },
        ]}
      />
    </Figure>
  );
}

/** Heating and cooling of a transformer: θ(t), θmax, the tangent at the origin and the 63.2 % point. */
export function HeatingFigure() {
  const thetaMax = 60;
  const tau1 = 1;
  const r = simulateOvertemperature(
    {
      P0: 1,
      Pcun: 2,
      thetaMaxFull: thetaMax,
      tauHeating: tau1,
      tauCooling: 1.5,
    },
    [
      { duration: 4, load: 1 },
      { duration: 5, load: null },
    ],
    0,
    60,
  );
  return (
    <Figure caption="Sobreelevación de temperatura a carga constante desde el ambiente: crece como θmax(1 − e^(−t/τ₁)) hasta θmax. La tangente en el origen corta a θmax en t = τ₁, y en t = τ₁ la sobreelevación vale el 63,2 % de θmax. Al desconectar, decae como θ₀·e^(−t/τ₂), con τ₂ mayor porque falta la circulación del refrigerante. Valores ilustrativos: θmax = 60 °C, τ₁ = 1 h, τ₂ = 1,5 h.">
      <LineChart
        xLabel="t [h]"
        yLabel="θ [°C]"
        xDomain={[0, 9]}
        yDomain={[0, 66]}
        xTicks={9}
        yTicks={6}
        xFmt={(x) => c(x, 0)}
        yFmt={(y) => c(y, 0)}
        series={[
          { label: "θ(t)", color: "var(--accent)", pts: r.points },
          {
            label: "θmax",
            color: "var(--accent-4)",
            dash: "5 4",
            pts: [
              [0, thetaMax],
              [9, thetaMax],
            ],
          },
          {
            label: "tangente en el origen",
            color: "var(--accent-3)",
            dash: "3 3",
            pts: [
              [0, 0],
              [tau1, thetaMax],
            ],
          },
        ]}
        marks={[
          { x: tau1, y: thetaMax * (1 - Math.exp(-1)), label: "63,2 %" },
          { x: 4, y: r.boundaries[1]!, label: "desconexión" },
        ]}
      />
    </Figure>
  );
}

/** Short-circuit current with the most favorable and the most unfavorable switching angle. */
export function ShortCircuitFigure() {
  const p = { ucc: 0.08, uRcc: 0.02504 };
  const toMs = (theta: number) => (theta / (2 * Math.PI * 50)) * 1000;
  const worst = shortCircuitCurve(p, unfavorableAngle(p), 5 * 2 * Math.PI, 500);
  const best = shortCircuitCurve(p, favorableAngle(p), 5 * 2 * Math.PI, 500);
  return (
    <Figure caption="Corriente de cortocircuito del trafo de 500 kVA (ucc = 8 %, uRcc = 2,5 %). Con α = φcc no hay componente aperiódica: la corriente arranca en régimen permanente. Con α = φcc − 90° la aperiódica parte con su valor máximo y decae con τ = xₑ/(ω·rₑ) = 9,7 ms: el primer pico llega a 24 veces la nominal.">
      <LineChart
        xLabel="t [ms]"
        yLabel="i / Iₙ"
        xDomain={[0, 100]}
        yDomain={[-30, 30]}
        xTicks={5}
        yTicks={6}
        xFmt={(x) => c(x, 0)}
        yFmt={(y) => c(y, 0)}
        series={[
          {
            label: "α = φcc − 90° (desfavorable)",
            color: "var(--accent-2)",
            pts: worst.map((s) => [toMs(s.theta), s.total] as [number, number]),
          },
          {
            label: "aperiódica (desfavorable)",
            color: "var(--accent-4)",
            dash: "4 3",
            pts: worst.map((s) => [toMs(s.theta), s.dc] as [number, number]),
          },
          {
            label: "α = φcc (favorable)",
            color: "var(--accent-3)",
            pts: best.map((s) => [toMs(s.theta), s.total] as [number, number]),
          },
        ]}
      />
    </Figure>
  );
}

/** Energization at no load: flux and magnetizing current in the most unfavorable case. */
export function InrushFigure() {
  const params = { im0Peak: 0.03, knee: 1.2, Lsat: 0.3, Rpu: 0.01 };
  const s = energization(params, 0, 0.8, 12 * 2 * Math.PI, 30);
  const toMs = (theta: number) => (theta / (2 * Math.PI * 50)) * 1000;
  const step = Math.max(1, Math.floor(s.length / 500));
  const thin = s.filter((_, k) => k % step === 0);
  const endMs = toMs(12 * 2 * Math.PI);
  const peakI = Math.max(...thin.map((p) => Math.abs(p.current)));
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Figure caption="Flujo al conectar con α = 0 y flujo remanente de 0,8 pu del mismo signo: supera el codo y llega cerca de 2,8 pu (sin saturar sería 2 + λr).">
        <LineChart
          xLabel="t [ms]"
          yLabel="λ [pu]"
          xDomain={[0, endMs]}
          yDomain={[-3, 3]}
          xTicks={4}
          yTicks={6}
          xFmt={(x) => c(x, 0)}
          yFmt={(y) => c(y, 1)}
          series={[
            {
              label: "λ(t)",
              color: "var(--accent)",
              pts: thin.map(
                (p) => [toMs(p.theta), p.lambda] as [number, number],
              ),
            },
            {
              label: "codo",
              color: "var(--accent-2)",
              dash: "5 4",
              pts: [
                [0, params.knee],
                [endMs, params.knee],
              ],
            },
          ]}
        />
      </Figure>
      <Figure caption="Corriente de magnetización: casi cero mientras el flujo está bajo el codo y pulsos grandes en un solo sentido cuando lo supera. Parámetros de saturación ilustrativos.">
        <LineChart
          xLabel="t [ms]"
          yLabel="i / Iₙ"
          xDomain={[0, endMs]}
          yDomain={[-peakI * 1.1, peakI * 1.1]}
          xTicks={4}
          yTicks={4}
          xFmt={(x) => c(x, 0)}
          yFmt={(y) => c(y, 1)}
          series={[
            {
              label: "i de magnetización",
              color: "var(--accent-3)",
              pts: thin.map(
                (p) => [toMs(p.theta), p.current] as [number, number],
              ),
            },
          ]}
        />
      </Figure>
    </div>
  );
}

/** Efficiency against load for two power factors, and the loss curves that cross at maximum efficiency. */
export function EfficiencyFigure() {
  const p0 = 8013 / 500000;
  const pcc = 12520 / 500000;
  const cm = maxEfficiencyLoad(p0, pcc);
  const xs = Array.from({ length: 150 }, (_, i) => 0.01 + (1.5 * i) / 149);
  const eta = (cos: number) =>
    xs.map((x) => [x, efficiency(x, cos, p0, pcc) * 100] as [number, number]);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Figure caption="Rendimiento del trafo de 500 kVA en función del índice de carga: máximo en c = √(P₀/Pcc) = 0,8, y menor con cos φ = 0,8 que con cos φ = 1.">
        <LineChart
          xLabel="c = I₂/I₂ₙ"
          yLabel="η [%]"
          xDomain={[0, 1.5]}
          yDomain={[80, 100]}
          xTicks={5}
          yTicks={4}
          xFmt={(x) => c(x, 1)}
          yFmt={(y) => c(y, 0)}
          series={[
            { label: "cos φ = 1", color: "var(--accent)", pts: eta(1) },
            { label: "cos φ = 0,8", color: "var(--accent-3)", pts: eta(0.8) },
          ]}
          marks={[
            { x: cm, y: efficiency(cm, 1, p0, pcc) * 100, label: "ηmáx" },
          ]}
        />
      </Figure>
      <Figure caption="Pérdidas en % de Sₙ: las del hierro P₀ son constantes y las del cobre c²·Pcc crecen con el cuadrado de la carga. Se cortan en c = 0,8, que es donde el rendimiento es máximo.">
        <LineChart
          xLabel="c = I₂/I₂ₙ"
          yLabel="pérdidas [% de Sₙ]"
          xDomain={[0, 1.5]}
          yDomain={[0, 8]}
          xTicks={5}
          yTicks={4}
          xFmt={(x) => c(x, 1)}
          yFmt={(y) => c(y, 0)}
          series={[
            {
              label: "hierro P₀",
              color: "var(--accent-2)",
              pts: [
                [0, p0 * 100],
                [1.5, p0 * 100],
              ],
            },
            {
              label: "cobre c²·Pcc",
              color: "var(--accent-3)",
              pts: xs.map((x) => [x, x * x * pcc * 100] as [number, number]),
            },
            {
              label: "totales",
              color: "var(--accent)",
              dash: "5 4",
              pts: xs.map(
                (x) => [x, (p0 + x * x * pcc) * 100] as [number, number],
              ),
            },
          ]}
          marks={[{ x: cm, y: p0 * 100, label: "P₀ = Pcu" }]}
        />
      </Figure>
    </div>
  );
}

/** Short-circuit losses against the reference temperature: Joule losses rise, additional ones fall. */
export function TemperatureLossesFigure() {
  const K = 235;
  const t0 = 25;
  const Pj0 = 33000;
  const Pad0 = 4500;
  const ts = Array.from({ length: 51 }, (_, i) => 20 + i * 2);
  const pj = (t: number) => (Pj0 * (K + t)) / (K + t0);
  const pad = (t: number) => (Pad0 * (K + t0)) / (K + t);
  const kW = (a: number) => a / 1000;
  const at75 = pj(75) + pad(75);
  return (
    <Figure caption="Pérdidas de cortocircuito de un trafo de 1500 kVA ensayado a 25 °C (Pcc = 37,5 kW, de las que 33 kW son Joule y 4,5 kW adicionales), llevadas a otra temperatura de referencia con K = 235 (cobre). Las Joule crecen con la temperatura, las adicionales (corrientes parásitas) bajan, y la suma da Pcc,75 ≈ 43,1 kW. Datos ilustrativos.">
      <LineChart
        xLabel="temperatura de referencia [°C]"
        yLabel="pérdidas [kW]"
        xDomain={[20, 120]}
        yDomain={[0, 50]}
        xTicks={5}
        yTicks={5}
        xFmt={(x) => c(x, 0)}
        yFmt={(y) => c(y, 0)}
        series={[
          {
            label: "Joule",
            color: "var(--accent-2)",
            pts: ts.map((t) => [t, kW(pj(t))] as [number, number]),
          },
          {
            label: "adicionales",
            color: "var(--accent-3)",
            pts: ts.map((t) => [t, kW(pad(t))] as [number, number]),
          },
          {
            label: "Pcc total",
            color: "var(--accent)",
            pts: ts.map((t) => [t, kW(pj(t) + pad(t))] as [number, number]),
          },
        ]}
        marks={[{ x: 75, y: kW(at75), label: "75 °C" }]}
      />
    </Figure>
  );
}
