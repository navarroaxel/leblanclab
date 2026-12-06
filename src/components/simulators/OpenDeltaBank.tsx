"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { deg, fmt } from "@/lib/format";
import {
  closedDeltaCapacity,
  lineCurrent,
  openDeltaCapacity,
  openDeltaOperation,
  openDeltaUtilization,
} from "@/lib/open-delta";

type Mode = "size" | "capacity";

/** Open-delta (V-V) bank: size the units for a load, or find the load a bank can carry. */
export function OpenDeltaBank() {
  const [mode, setMode] = useState<Mode>("size");
  const [SkVA, setSkVA] = useState(300);
  const [U, setU] = useState(400);
  const [cosPhi, setCosPhi] = useState(1);
  const [inductive, setInductive] = useState(true);
  const [SnA, setSnA] = useState(173.2);
  const [SnB, setSnB] = useState(173.2);

  const phi =
    (inductive ? 1 : -1) * Math.acos(Math.min(Math.max(cosPhi, 0), 1));
  const validSize = SkVA > 0 && U > 0 && cosPhi > 0 && cosPhi <= 1;
  const validCap = SnA > 0 && SnB > 0 && cosPhi > 0 && cosPhi <= 1;

  const S =
    (mode === "size" ? SkVA : openDeltaCapacity(SnA, SnB) / 1000) * 1000;
  const op = openDeltaOperation(S, phi);
  const unit = mode === "size" ? S / Math.sqrt(3) : Math.min(SnA, SnB) * 1000;

  return (
    <Card title="Conexión V-V (triángulo abierto)">
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill active={mode === "size"} onClick={() => setMode("size")}>
          Dimensionar para una carga
        </Pill>
        <Pill active={mode === "capacity"} onClick={() => setMode("capacity")}>
          Carga máxima de dos unidades
        </Pill>
      </div>
      <p className="text-muted mb-4 text-sm">
        <Rich text="Dos monofásicos conectados en $\mathrm{V}$ alimentan una carga trifásica equilibrada. Cada arrollamiento lleva la corriente de línea completa: $S_u=S/\sqrt{3}$. Datos por defecto: final 2021-03-10 (300 kVA, $\cos\varphi=1$, 0,4 kV)." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {mode === "size" ? (
            <div className="grid grid-cols-3 gap-3">
              <NumField
                label="$S$ de la carga"
                unit="kVA"
                value={SkVA}
                onChange={setSkVA}
              />
              <NumField
                label="$U$ de línea"
                unit="V"
                value={U}
                onChange={setU}
              />
              <NumField
                label="$\cos\varphi$"
                value={cosPhi}
                onChange={setCosPhi}
              />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <NumField
                label="$S_{nA}$"
                unit="kVA"
                value={SnA}
                onChange={setSnA}
              />
              <NumField
                label="$S_{nB}$"
                unit="kVA"
                value={SnB}
                onChange={setSnB}
              />
              <NumField
                label="$\cos\varphi$"
                value={cosPhi}
                onChange={setCosPhi}
              />
            </div>
          )}
          <div className="flex gap-2">
            <Pill active={inductive} onClick={() => setInductive(true)}>
              Inductiva
            </Pill>
            <Pill active={!inductive} onClick={() => setInductive(false)}>
              Capacitiva
            </Pill>
          </div>
          <OpenDeltaScheme />
        </div>

        <div className="space-y-4">
          {(mode === "size" ? validSize : validCap) ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                {mode === "size" ? (
                  <>
                    <Stat
                      label="$S_n$ de cada unidad"
                      value={`${fmt(unit / 1000, 1)} kVA`}
                      hint="$S/\sqrt{3}$"
                    />
                    <Stat
                      label="$I$ de línea"
                      value={`${fmt(lineCurrent(S, U), 1)} A`}
                      hint={`a ${fmt(U, 0)} V; la lleva cada arrollamiento`}
                    />
                  </>
                ) : (
                  <Stat
                    label="Carga máxima en V-V"
                    value={`${fmt(S / 1000, 1)} kVA`}
                    hint="$\sqrt{3}\cdot\min(S_{nA},S_{nB})$"
                  />
                )}
                <Stat
                  label="Con un tercero igual (triángulo)"
                  value={`${fmt(closedDeltaCapacity(unit) / 1000, 1)} kVA`}
                  hint={`×${fmt(closedDeltaCapacity(unit) / S, 3)} de la carga en V-V`}
                />
                <Stat
                  label="Aprovechamiento de las unidades"
                  value={`${fmt(
                    (S /
                      (mode === "size" ? 2 * unit : SnA * 1000 + SnB * 1000)) *
                      100,
                    1,
                  )} %`}
                  hint={`tope ${fmt(openDeltaUtilization * 100, 1)} % con unidades iguales`}
                />
              </div>
              <table className="w-full text-sm">
                <thead className="text-muted text-left">
                  <tr>
                    <th className="font-normal">Unidad</th>
                    <th className="font-normal">ángulo</th>
                    <th className="font-normal">$\cos\varphi_u$</th>
                    <th className="font-normal">P [kW]</th>
                    <th className="font-normal">Q [kvar]</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {[
                    ["1 (φ + 30°)", op.unit1],
                    ["2 (φ − 30°)", op.unit2],
                  ].map(([name, u]) => {
                    const o = u as typeof op.unit1;
                    return (
                      <tr key={name as string}>
                        <td>{name as string}</td>
                        <td>{deg(o.angle)}</td>
                        <td>{fmt(o.cosPhi, 3)}</td>
                        <td>{fmt(o.P / 1000, 1)}</td>
                        <td>{fmt(o.Q / 1000, 1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-muted text-xs">
                <Rich text="Con la misma carga, una unidad trabaja con peor factor de potencia que la otra aunque $\cos\varphi=1$: por eso en V-V solo se aprovecha $\sqrt{3}/2\approx86{,}6\,\%$ de la potencia instalada." />
              </p>
            </>
          ) : (
            <p className="text-muted text-sm">
              Revisá los datos: deben ser positivos y $\cos\varphi$ entre 0 y 1.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Sketch of the open delta: two windings between A-B and B-C, the third side missing. */
function OpenDeltaScheme() {
  const A: [number, number] = [150, 20];
  const B: [number, number] = [50, 160];
  const C: [number, number] = [250, 160];
  return (
    <figure>
      <svg
        viewBox="0 0 300 190"
        className="w-full max-w-xs"
        role="img"
        aria-label="Esquema de la conexión V-V"
      >
        <line
          x1={A[0]}
          y1={A[1]}
          x2={B[0]}
          y2={B[1]}
          stroke="var(--accent)"
          strokeWidth="3"
        />
        <line
          x1={B[0]}
          y1={B[1]}
          x2={C[0]}
          y2={C[1]}
          stroke="var(--accent-3)"
          strokeWidth="3"
        />
        <line
          x1={C[0]}
          y1={C[1]}
          x2={A[0]}
          y2={A[1]}
          stroke="var(--muted)"
          strokeDasharray="5 4"
        />
        {[
          ["A", A, 0, -8],
          ["B", B, -12, 14],
          ["C", C, 12, 14],
        ].map(([n, p, dx, dy]) => (
          <g key={n as string}>
            <circle
              cx={(p as number[])[0]}
              cy={(p as number[])[1]}
              r="4"
              fill="var(--foreground)"
            />
            <text
              x={(p as number[])[0] + (dx as number)}
              y={(p as number[])[1] + (dy as number)}
              textAnchor="middle"
              fontSize="13"
              fill="var(--foreground)"
            >
              {n as string}
            </text>
          </g>
        ))}
        <text x="78" y="82" fontSize="12" fill="var(--accent)" textAnchor="end">
          T₁
        </text>
        <text x="222" y="82" fontSize="12" fill="var(--accent-3)">
          T₂
        </text>
        <text
          x="150"
          y="105"
          fontSize="11"
          fill="var(--muted)"
          textAnchor="middle"
        >
          sin trafo
        </text>
        <text
          x="150"
          y="119"
          fontSize="11"
          fill="var(--muted)"
          textAnchor="middle"
        >
          U_CA = −(U_AB + U_BC)
        </text>
      </svg>
      <figcaption className="text-muted text-xs">
        La tercera tensión de línea se obtiene igual, como suma de las otras
        dos.
      </figcaption>
    </figure>
  );
}
