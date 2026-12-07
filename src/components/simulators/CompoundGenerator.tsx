"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt } from "@/lib/format";
import { compoundGenerator, type Compound } from "@/lib/dc-machine";

/** Compound generator: induced emf for long and short shunt connections. */
export function CompoundGeneratorCard() {
  const [kind, setKind] = useState<Compound>("long");
  const [U, setU] = useState(250);
  const [I, setI] = useState(200);
  const [ra, setRa] = useState(0.06);
  const [rs, setRs] = useState(0.04);
  const [rd, setRd] = useState(125);
  const [brush, setBrush] = useState(2);

  const valid = U > 0 && I >= 0 && ra >= 0 && rs >= 0 && rd > 0;
  const g = valid
    ? compoundGenerator(kind, { U, I, ra, rs, rd, brushDrop: brush })
    : null;
  const other = valid
    ? compoundGenerator(kind === "long" ? "short" : "long", {
        U,
        I,
        ra,
        rs,
        rd,
        brushDrop: brush,
      })
    : null;

  return (
    <Card title="Generador de excitación compuesta">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Dada la tensión en bornes y la carga, se obtiene la fem inducida. Datos por defecto: ejercicio resuelto 4 (50 kW, 250 V), con 2 V de caída total en escobillas." />
      </p>
      <div className="mb-4 flex gap-2">
        <Pill active={kind === "long"} onClick={() => setKind("long")}>
          Derivación larga
        </Pill>
        <Pill active={kind === "short"} onClick={() => setKind("short")}>
          Derivación corta
        </Pill>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <NumField label="$U$ en bornes" unit="V" value={U} onChange={setU} />
          <NumField label="$I$ de carga" unit="A" value={I} onChange={setI} />
          <NumField label="$r_a$" unit="Ω" value={ra} onChange={setRa} />
          <NumField label="$r_s$ serie" unit="Ω" value={rs} onChange={setRs} />
          <NumField
            label="$r_d$ derivación"
            unit="Ω"
            value={rd}
            onChange={setRd}
          />
          <NumField
            label="escobillas (total)"
            unit="V"
            value={brush}
            onChange={setBrush}
          />
        </div>
        <div className="space-y-3">
          {g && other ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Stat label="$E$ inducida" value={`${fmt(g.E, 3)} V`} />
                <Stat label="$I_a$" value={`${fmt(g.Ia, 2)} A`} />
                <Stat
                  label="$I_{fd}$ (derivación)"
                  value={`${fmt(g.Ifd, 3)} A`}
                />
                <Stat label="$I_{fs}$ (serie)" value={`${fmt(g.Ifs, 2)} A`} />
              </div>
              <p className="text-xs text-muted">
                <Rich
                  text={
                    kind === "long"
                      ? `Larga: $E=U+I_a(r_a+r_s)+\\Delta U_b$ con $I_a=I+U/r_d$. La otra conexión daría ${fmt(other.E, 3)} V.`
                      : `Corta: $E=U+I\\,r_s+I_a\\,r_a+\\Delta U_b$ con $I_a=I+(U+I\\,r_s)/r_d$. La otra conexión daría ${fmt(other.E, 3)} V.`
                  }
                />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: deben ser positivos.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
