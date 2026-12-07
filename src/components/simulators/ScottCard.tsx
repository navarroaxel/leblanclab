"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { PhasorPlot } from "@/components/PhasorPlot";
import { ScottDiagram } from "@/components/diagrams/ScottDiagrams";
import { deg, fmt } from "@/lib/format";
import { cabs, carg } from "@/lib/parallel";
import type { Vec } from "@/lib/transformer";
import { OPEN, phaseImpedance, solveScott } from "@/lib/scott";

/** Scott connection: connection diagram, ratings, voltages, currents and phasors. */
export function ScottCard() {
  const [UL, setUL] = useState(13200);
  const [U2, setU2] = useState(400);
  const [S1kVA, setS1] = useState(100);
  const [S2kVA, setS2] = useState(100);
  const [cosPhi, setCos] = useState(0.8);
  const [inductive, setInductive] = useState(true);
  const [mainOn, setMainOn] = useState(true);
  const [teaserOn, setTeaserOn] = useState(true);

  const valid =
    UL > 0 && U2 > 0 && S1kVA > 0 && S2kVA > 0 && cosPhi > 0 && cosPhi <= 1;
  const r = valid
    ? solveScott(
        UL,
        U2,
        mainOn ? phaseImpedance(S1kVA * 1000, U2, cosPhi, inductive) : OPEN,
        teaserOn ? phaseImpedance(S2kVA * 1000, U2, cosPhi, inductive) : OPEN,
      )
    : null;

  const ang = (v: Vec) => deg(carg(v));

  return (
    <Card title="Conexión Scott">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Dos monofásicos transforman un sistema trifásico en uno bifásico (dos tensiones iguales a 90°). El principal tiene el primario entre B y C con toma central; el teaser va de esa toma a la fase A con $\frac{\sqrt{3}}{2}N_1$ vueltas. Datos ilustrativos: el enunciado del parcial 2026-12-01 A no trae números." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <ScottDiagram />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField
              label="$U_L$ trifásica"
              unit="V"
              value={UL}
              onChange={setUL}
            />
            <NumField
              label="$U_2$ de cada fase"
              unit="V"
              value={U2}
              onChange={setU2}
            />
            <NumField label="$\cos\varphi$" value={cosPhi} onChange={setCos} />
            <NumField
              label="$S$ fase principal"
              unit="kVA"
              value={S1kVA}
              onChange={setS1}
            />
            <NumField
              label="$S$ fase teaser"
              unit="kVA"
              value={S2kVA}
              onChange={setS2}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill active={inductive} onClick={() => setInductive(true)}>
              Inductiva
            </Pill>
            <Pill active={!inductive} onClick={() => setInductive(false)}>
              Capacitiva
            </Pill>
            <Pill active={mainOn} onClick={() => setMainOn(!mainOn)}>
              fase principal {mainOn ? "conectada" : "abierta"}
            </Pill>
            <Pill active={teaserOn} onClick={() => setTeaserOn(!teaserOn)}>
              fase teaser {teaserOn ? "conectada" : "abierta"}
            </Pill>
          </div>
        </div>

        <div className="space-y-4">
          {r ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  label="Principal (primario)"
                  value={`${fmt(UL, 0)} V`}
                  hint={`toma central: 2 × ${fmt(r.design.mainHalfVoltage, 0)} V · $a_1$ = ${fmt(r.design.a1, 2)}`}
                />
                <Stat
                  label="Teaser (primario)"
                  value={`${fmt(r.design.teaserVoltage, 0)} V`}
                  hint={`$\\frac{\\sqrt{3}}{2}U_L$ · ${fmt(r.design.teaserTurns * 100, 1)} % de $N_1$`}
                />
                <Stat
                  label="$I_M$ / $I_T$ (primario)"
                  value={`${fmt(cabs(r.IM), 2)} / ${fmt(cabs(r.IT), 2)} A`}
                  hint="$I_T=1{,}155\,I_M$ si es equilibrada"
                />
                <Stat
                  label="$S$ de cada transformador"
                  value={`${fmt(r.SM / 1000, 1)} / ${fmt(r.ST / 1000, 1)} kVA`}
                  hint="principal / teaser, en el primario"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted">
                    <tr>
                      <th className="font-normal">línea</th>
                      <th className="font-normal">
                        <Rich text="$I$" />
                      </th>
                      <th className="font-normal">ángulo</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono tabular-nums">
                    {(
                      [
                        ["A", r.IA],
                        ["B", r.IB],
                        ["C", r.IC],
                      ] as const
                    ).map(([n, I]) => (
                      <tr key={n}>
                        <td>{n}</td>
                        <td>{fmt(cabs(I), 2)} A</td>
                        <td>{ang(I)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PhasorPlot
                ariaLabel="Diagrama fasorial de la conexión Scott"
                arrows={[
                  {
                    label: "U_AM",
                    vec: [r.UAM[0] / 1000, r.UAM[1] / 1000],
                    color: "var(--accent)",
                  },
                  {
                    label: "U_BC",
                    vec: [r.UBC[0] / 1000, r.UBC[1] / 1000],
                    color: "var(--accent-3)",
                  },
                  {
                    label: "U₂ teaser",
                    vec: [(r.U2teaser[0] / U2) * 6, (r.U2teaser[1] / U2) * 6],
                    color: "var(--accent)",
                    dash: "4 3",
                  },
                  {
                    label: "U₂ principal",
                    vec: [(r.U2main[0] / U2) * 6, (r.U2main[1] / U2) * 6],
                    color: "var(--accent-3)",
                    dash: "4 3",
                  },
                ]}
                caption="Tensiones: primarias (trazo continuo, en kV) y secundarias (punteadas, a otra escala). U_AM adelanta 90° a U_BC y las dos tensiones secundarias quedan en cuadratura."
              />
              <PhasorPlot
                ariaLabel="Corrientes de línea de la conexión Scott"
                arrows={[
                  { label: "I_A", vec: r.IA, color: "var(--accent)" },
                  { label: "I_B", vec: r.IB, color: "var(--accent-3)" },
                  { label: "I_C", vec: r.IC, color: "var(--accent-2)" },
                ]}
                caption="Corrientes de línea (referencia: tensión de la fase A). Con carga bifásica equilibrada quedan iguales y a 120°; con una sola fase cargada, desequilibradas."
              />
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
