"use client";

import { useMemo, useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt, pct } from "@/lib/format";
import {
  characteristicRegulation,
  externalCharacteristic,
  type Excitation,
  type GeneratorModel,
} from "@/lib/external-characteristic";

/** Curve of exercise 5 (1000 rpm): field mmf [A·turn] → emf [V]. */
const CURVE = [
  [0, 3],
  [1500, 250],
  [3000, 300],
  [6000, 325],
] as const;

const I_MAX = 300;
const CURRENTS = Array.from({ length: 61 }, (_, i) => i * 5);

/** External characteristics of a DC generator: independent, shunt and compound. */
export function ExternalCharacteristicsCard() {
  const [Ns, setNs] = useState(6);
  const [kAR, setKAR] = useState(0.5);
  const [speed, setSpeed] = useState(833);
  const [short, setShort] = useState(false);
  const [Irated, setIrated] = useState(200);

  const model: GeneratorModel = useMemo(
    () => ({
      curve: CURVE,
      refSpeedRpm: 1000,
      speedRpm: speed,
      ra: 0.06,
      rs: 0.04,
      rf: 125,
      Nf: 1500,
      Ns,
      independentIf: 2,
      seriesSign: 1,
      armatureReaction: kAR,
      brushDrop: 2,
    }),
    [Ns, kAR, speed],
  );
  const compound: Excitation = short ? "compoundShort" : "compoundLong";

  const curves = useMemo(
    () => ({
      independent: externalCharacteristic(
        "independent",
        { ...model, Ns: 0 },
        CURRENTS,
      ),
      shunt: externalCharacteristic("shunt", model, CURRENTS),
      cumulative: externalCharacteristic(compound, model, CURRENTS),
      differential: externalCharacteristic(
        compound,
        { ...model, seriesSign: -1 },
        CURRENTS,
      ),
    }),
    [model, compound],
  );

  const points = (pts: Array<{ I: number; U: number | null }>) => {
    const out: Array<[number, number]> = [];
    for (const p of pts) {
      if (p.U === null) break;
      out.push([p.I, Math.max(p.U, 0)]);
    }
    return out;
  };
  const noLoad = curves.independent[0]?.U ?? 250;
  const yMax =
    Math.max(noLoad, ...curves.cumulative.map((p) => p.U ?? 0)) * 1.12;

  const reg = (kind: Excitation, g: GeneratorModel) =>
    characteristicRegulation(kind, g, Irated);
  const rows: Array<[string, number | null]> = [
    ["Excitación independiente", reg("independent", { ...model, Ns: 0 })],
    ["Derivación", reg("shunt", model)],
    ["Compuesta acumulativa", reg(compound, model)],
    ["Compuesta diferencial", reg(compound, { ...model, seriesSign: -1 })],
  ];

  return (
    <Card title="Características externas del generador de continua">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Tensión en bornes en función de la corriente de carga con la excitación independiente, derivación y compuesta. La reacción de armadura se modela como una fmm desmagnetizante proporcional a $I_a$. Generador del ejercicio resuelto 4 sobre la curva de vacío del ejercicio 5; las vueltas del campo serie, la reacción de armadura y la velocidad son ilustrativas." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Slider
            label="vueltas del campo serie $N_s$"
            value={Ns}
            min={0}
            max={24}
            step={1}
            onChange={setNs}
            display={`${Ns}`}
          />
          <Slider
            label="reacción de armadura (A·v por A de $I_a$)"
            value={kAR}
            min={0}
            max={1.5}
            step={0.05}
            onChange={setKAR}
            display={fmt(kAR, 2)}
          />
          <Slider
            label="velocidad"
            value={speed}
            min={700}
            max={1000}
            step={1}
            onChange={setSpeed}
            display={`${speed} rpm`}
          />
          <div className="flex gap-2">
            <Pill active={!short} onClick={() => setShort(false)}>
              Compuesta larga
            </Pill>
            <Pill active={short} onClick={() => setShort(true)}>
              Compuesta corta
            </Pill>
          </div>
          <div className="max-w-40">
            <NumField
              label="$I$ nominal"
              unit="A"
              value={Irated}
              onChange={setIrated}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {rows.map(([label, r]) => (
              <Stat
                key={label}
                label={label}
                value={r === null ? "colapsa" : pct(r, 1)}
                hint={
                  r === null
                    ? "sin punto estable a $I$ nominal"
                    : "regulación $(U_0-U)/U$ a $I$ nominal"
                }
              />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <LineChart
            xLabel="I de carga [A]"
            yLabel="U en bornes [V]"
            xDomain={[0, I_MAX]}
            yDomain={[0, yMax]}
            xFmt={(x) => fmt(x, 0)}
            yFmt={(y) => fmt(y, 0)}
            series={[
              {
                label: "independiente",
                color: "var(--accent)",
                pts: points(curves.independent),
              },
              {
                label: "derivación",
                color: "var(--accent-3)",
                pts: points(curves.shunt),
              },
              {
                label: "compuesta acumulativa",
                color: "var(--accent-2)",
                pts: points(curves.cumulative),
              },
              {
                label: "compuesta diferencial",
                color: "var(--accent-4)",
                dash: "5 4",
                pts: points(curves.differential),
              },
            ]}
          />
          <p className="text-xs text-muted">
            Azul: independiente · verde: derivación · rojo: compuesta
            acumulativa · ámbar punteada: compuesta diferencial (la curva
            termina donde ya no hay punto estable).{" "}
            <Rich text="La derivación cae más que la independiente porque al bajar $U$ baja también la corriente de excitación. La acumulativa compensa la caída con el campo serie y, con suficientes vueltas, la sobrecompensa; la diferencial cae muy rápido, como en un generador de soldadura." />
          </p>
        </div>
      </div>
    </Card>
  );
}
