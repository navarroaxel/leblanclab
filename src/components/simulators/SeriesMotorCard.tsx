"use client";

import { useMemo, useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import {
  loadTorque,
  operatingPoints,
  powerLawLoad,
  seriesMotorFromRatedPoint,
  seriesTorque,
  simulateSpeed,
  stabilityLimitExponent,
} from "@/lib/series-motor";

const rpmToRad = (r: number) => (r * 2 * Math.PI) / 60;
const radToRpm = (w: number) => (w * 60) / (2 * Math.PI);

type LoadId = "constant" | "fan" | "power" | "falling" | "custom";
const LOADS: Record<LoadId, { label: string; n: number | null }> = {
  constant: { label: "Par constante (n = 0)", n: 0 },
  fan: { label: "Ventilador (n = 2)", n: 2 },
  power: { label: "Potencia constante (n = −1)", n: -1 },
  falling: { label: "Par decreciente (n = −3)", n: -3 },
  custom: { label: "Otro exponente", n: null },
};

/** Series DC motor and a driven load: operating points, stability and speed response. */
export function SeriesMotorCard() {
  const [U, setU] = useState(230);
  const [R, setR] = useState(0.5);
  const [IaN, setIaN] = useState(50);
  const [nN, setNN] = useState(1500);
  const [loadId, setLoadId] = useState<LoadId>("constant");
  const [customN, setCustomN] = useState(-1.5);
  const [loadPct, setLoadPct] = useState(100);
  const [loadRefRpm, setLoadRefRpm] = useState(1500);
  const [J, setJ] = useState(2);

  const valid =
    U > 0 &&
    R >= 0 &&
    IaN > 0 &&
    nN > 0 &&
    U > R * IaN &&
    J > 0 &&
    loadRefRpm > 0;
  const wN = rpmToRad(nN);
  const motor = valid ? seriesMotorFromRatedPoint(U, R, IaN, wN) : null;
  const n = LOADS[loadId].n ?? customN;
  const Tn = motor ? seriesTorque(motor, wN) : 0;
  const load = powerLawLoad(n, (loadPct / 100) * Tn, rpmToRad(loadRefRpm));

  const wMax = wN * 3;
  const points = useMemo(
    () => (motor ? operatingPoints(motor, load, wMax) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [motor?.k, motor?.U, motor?.R, load.c, load.n, wMax],
  );
  const target = points.find((p) => p.stable) ?? points[0];

  const response = useMemo(() => {
    if (!motor || !target) return null;
    const bounds: [number, number] = [wN * 0.03, wN * 4];
    const up = simulateSpeed(
      motor,
      load,
      J,
      target.omega * 1.05,
      10,
      bounds,
      400,
    );
    const down = simulateSpeed(
      motor,
      load,
      J,
      target.omega * 0.95,
      10,
      bounds,
      400,
    );
    return { up, down };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motor?.k, motor?.U, motor?.R, load.c, load.n, J, target?.omega]);

  const grid = Array.from(
    { length: 121 },
    (_, i) => wN * 0.12 + (wN * 2.4 * i) / 120,
  );
  const yMax = Tn * 3;

  return (
    <Card title="Motor serie: estabilidad con la carga">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Con campo sin saturar, $T=k\,U^2/(k\Omega+R)^2$: el par baja al subir la velocidad y en vacío el motor se embala. El punto de trabajo es estable si $dT_m/d\Omega<dT_L/d\Omega$. Máquina de 230 V, $R=0{,}5\,\Omega$ y 50 A a 1500 rpm: datos ilustrativos, el enunciado no trae números." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumField label="$U$" unit="V" value={U} onChange={setU} />
            <NumField label="$R=r_a+r_s$" unit="Ω" value={R} onChange={setR} />
            <NumField
              label="$I_a$ nominal"
              unit="A"
              value={IaN}
              onChange={setIaN}
            />
            <NumField
              label="velocidad nominal"
              unit="rpm"
              value={nN}
              onChange={setNN}
            />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">
              <Rich text="Mecanismo accionado ($T_L\propto\Omega^n$)" />
            </h3>
            <div className="mb-3 flex flex-wrap gap-2">
              {(Object.keys(LOADS) as LoadId[]).map((id) => (
                <Pill
                  key={id}
                  active={loadId === id}
                  onClick={() => setLoadId(id)}
                >
                  {LOADS[id].label}
                </Pill>
              ))}
            </div>
            {loadId === "custom" && (
              <div className="mb-3 max-w-40">
                <NumField
                  label="exponente $n$"
                  value={customN}
                  onChange={setCustomN}
                />
              </div>
            )}
            <Slider
              label="par de la carga a la velocidad de referencia (% del par nominal del motor)"
              value={loadPct}
              min={10}
              max={200}
              step={5}
              onChange={setLoadPct}
              display={`${loadPct} %`}
            />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <NumField
                label="velocidad de referencia"
                unit="rpm"
                value={loadRefRpm}
                onChange={setLoadRefRpm}
              />
              <NumField
                label="$J$ (inercia)"
                unit="kg·m²"
                value={J}
                onChange={setJ}
              />
            </div>
          </div>
          {motor && (
            <p className="text-xs text-muted">
              <Rich
                text={`Límite de un mecanismo $T_L\\propto\\Omega^n$ en 1500 rpm: estable si $n>${fmt(stabilityLimitExponent(motor, wN), 2)}$. Con $n\\ge0$ siempre es estable y con $n\\le-2$ nunca.`}
              />
            </p>
          )}
        </div>

        <div className="space-y-4">
          {motor ? (
            <>
              <LineChart
                xLabel="velocidad [rpm]"
                yLabel="par [N·m]"
                xDomain={[radToRpm(grid[0]!), radToRpm(grid[grid.length - 1]!)]}
                yDomain={[0, yMax]}
                xFmt={(x) => fmt(x, 0)}
                yFmt={(y) => fmt(y, 0)}
                series={[
                  {
                    label: "motor serie",
                    color: "var(--accent)",
                    pts: grid.map(
                      (w) =>
                        [
                          radToRpm(w),
                          Math.min(seriesTorque(motor, w), yMax),
                        ] as [number, number],
                    ),
                  },
                  {
                    label: "carga",
                    color: "var(--accent-3)",
                    pts: grid.map(
                      (w) =>
                        [radToRpm(w), Math.min(loadTorque(load, w), yMax)] as [
                          number,
                          number,
                        ],
                    ),
                  },
                ]}
                marks={points.map((p) => ({
                  x: radToRpm(p.omega),
                  y: p.torque,
                  label: p.stable ? "estable" : "inestable",
                }))}
              />
              {points.length === 0 ? (
                <p className="text-sm text-[var(--accent-2)]">
                  Las curvas no se cortan en este rango: no hay punto de
                  equilibrio (el motor se embala o se frena).
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {points.map((p, i) => (
                    <Stat
                      key={i}
                      label={p.stable ? "Punto estable" : "Punto inestable"}
                      value={`${fmt(radToRpm(p.omega), 0)} rpm`}
                      hint={`$T$ = ${fmt(p.torque, 1)} N·m · $d(T_m-T_L)/d\\Omega$ = ${fmt(p.slope, 3)}`}
                    />
                  ))}
                </div>
              )}
              {response && target && (
                <LineChart
                  xLabel="t [s]"
                  yLabel="velocidad [rpm]"
                  xDomain={[0, 10]}
                  yDomain={[0, radToRpm(wN * 4)]}
                  xFmt={(x) => fmt(x, 0)}
                  yFmt={(y) => fmt(y, 0)}
                  series={[
                    {
                      label: "+5 %",
                      color: "var(--accent)",
                      pts: response.up.map(
                        ([t, w]) => [t, radToRpm(w)] as [number, number],
                      ),
                    },
                    {
                      label: "−5 %",
                      color: "var(--accent-2)",
                      pts: response.down.map(
                        ([t, w]) => [t, radToRpm(w)] as [number, number],
                      ),
                    },
                  ]}
                />
              )}
              <p className="text-xs text-muted">
                <Rich text="Debajo: la velocidad después de una perturbación de ±5 % del punto de trabajo, con $J\,d\Omega/dt=T_m-T_L$. En un punto estable las dos curvas vuelven; en uno inestable se separan." />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              <Rich text="Revisá los datos: todos positivos y $R\,I_a$ menor que $U$." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
