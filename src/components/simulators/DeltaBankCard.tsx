"use client";

import { useMemo, useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt, pct } from "@/lib/format";
import { simulateBank, type DeltaCase } from "@/lib/delta-bank";

const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** Star–delta bank of single-phase transformers at no load: open and closed delta. */
export function DeltaBankCard() {
  const [kind, setKind] = useState<DeltaCase>("open");
  const [kappa, setKappa] = useState(0.6);
  const [U2f, setU2f] = useState(230);

  const r = useMemo(() => simulateBank(kappa, kind), [kappa, kind]);
  const ref = useMemo(() => simulateBank(kappa, "closed"), [kappa]);
  const step = 4;
  const pts = (ys: number[]): Array<[number, number]> =>
    ys
      .map((y, k) => [toDeg(r.theta[k]!), y] as [number, number])
      .filter((_, k) => k % step === 0);
  const closeLoop = (p: Array<[number, number]>): Array<[number, number]> => [
    ...p,
    [360, p[0]![1]],
  ];
  const yMax = (ys: number[]) => Math.max(...ys.map(Math.abs), 1e-6) * 1.1;

  return (
    <Card title="Banco estrella – triángulo en vacío">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Tres monofásicos con primario en estrella sin neutro. La corriente de magnetización de un núcleo que satura tiene tercera armónica, que está en fase en las tres unidades (homopolar). Sin neutro, solo el triángulo secundario le puede dar camino." />
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill active={kind === "closed"} onClick={() => setKind("closed")}>
          Triángulo cerrado
        </Pill>
        <Pill active={kind === "open"} onClick={() => setKind("open")}>
          Triángulo abierto
        </Pill>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Slider
            label="saturación $\kappa$ ($i=i_0(\varphi+\kappa\varphi^3)$)"
            value={kappa}
            min={0}
            max={1.5}
            step={0.05}
            onChange={setKappa}
            display={fmt(kappa, 2)}
          />
          <div className="max-w-40">
            <NumField
              label="$U_{2f}$ fundamental de fase"
              unit="V"
              value={U2f}
              onChange={setU2f}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label="3ª armónica de la corriente"
              value={pct(r.current3 / r.current1, 1)}
              hint={
                kind === "closed"
                  ? "circula por el triángulo"
                  : "no tiene camino: corriente senoidal"
              }
            />
            <Stat
              label="3ª armónica del flujo"
              value={pct(r.flux3 / r.flux1, 1)}
              hint={kind === "closed" ? "flujo senoidal" : "flujo aplanado"}
            />
            <Stat
              label="3ª armónica de la tensión de fase"
              value={pct(r.emf3Ratio, 1)}
              hint="se cancela en las tensiones de línea"
            />
            <Stat
              label={
                kind === "open"
                  ? "Tensión en la apertura del triángulo"
                  : "Tensión en el triángulo"
              }
              value={`${fmt(r.openDeltaRatio * U2f, 1)} V`}
              hint={
                kind === "open"
                  ? "$3\\,E_3$: suma de las 3ª armónicas"
                  : "cerrado: el voltímetro marca cero"
              }
            />
          </div>
          <p className="text-xs text-muted">
            <Rich
              text={
                kind === "closed"
                  ? "Triángulo cerrado: la 3ª armónica de las fem genera una corriente circulante de frecuencia triple que aporta la parte de 3ª armónica de la magnetización. El flujo y las tensiones quedan senoidales; el triángulo trabaja como un arrollamiento terciario."
                  : "Triángulo abierto: la corriente es obligada a ser senoidal, el flujo se aplana y aparece 3ª armónica de fem en cada fase. En las tensiones de línea se anula, pero en la apertura del triángulo las tres se suman: es la tensión que mide un voltímetro ahí."
              }
            />
          </p>
        </div>

        <div className="space-y-3">
          <LineChart
            xLabel="ωt [°]"
            yLabel="flujo φ [pu]"
            xDomain={[0, 360]}
            yDomain={[-yMax(r.flux), yMax(r.flux)]}
            xFmt={(x) => fmt(x, 0)}
            yFmt={(y) => fmt(y, 1)}
            xTicks={4}
            series={[
              {
                label: "flujo",
                color: "var(--accent)",
                pts: closeLoop(pts(r.flux)),
              },
              ...(kind === "open"
                ? [
                    {
                      label: "senoide de referencia",
                      color: "var(--muted)",
                      dash: "4 3",
                      pts: closeLoop(pts(ref.flux)),
                    },
                  ]
                : []),
            ]}
          />
          <LineChart
            xLabel="ωt [°]"
            yLabel="corriente i [pu de i₀]"
            xDomain={[0, 360]}
            yDomain={[-yMax(r.current), yMax(r.current)]}
            xFmt={(x) => fmt(x, 0)}
            yFmt={(y) => fmt(y, 1)}
            xTicks={4}
            series={[
              {
                label: "corriente de magnetización",
                color: "var(--accent-3)",
                pts: closeLoop(pts(r.current)),
              },
            ]}
          />
          <LineChart
            xLabel="ωt [°]"
            yLabel="tensión de fase e [pu]"
            xDomain={[0, 360]}
            yDomain={[-yMax(r.emf), yMax(r.emf)]}
            xFmt={(x) => fmt(x, 0)}
            yFmt={(y) => fmt(y, 1)}
            xTicks={4}
            series={[
              {
                label: "fem de fase",
                color: "var(--accent-2)",
                pts: closeLoop(pts(r.emf)),
              },
            ]}
          />
        </div>
      </div>
    </Card>
  );
}
