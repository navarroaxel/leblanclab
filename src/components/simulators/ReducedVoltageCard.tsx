"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { fmt } from "@/lib/format";
import { reducedVoltagePoint } from "@/lib/dc-machine";

const PRESETS = {
  good: {
    name: "ra pequeña (ra·Ia ≈ 2 % de U)",
    note: "Datos ilustrativos: motor con poca caída en la armadura.",
    U: 230,
    ra: 0.1,
    Ia: 50,
    rpm: 1500,
  },
  p2025: {
    name: "Motor del parcial 2025-12-02 A (ra·Ia = 17 % de U)",
    note: "Los datos del motor de 70 HP: con tanta caída en la armadura, reducir la tensión a la mitad con la misma potencia es imposible.",
    U: 230,
    ra: 0.2,
    Ia: 200,
    rpm: 1200,
  },
} as const;
type PresetId = keyof typeof PRESETS;

/** Shunt motor with the terminal voltage reduced and the field current constant. */
export function ReducedVoltageCard() {
  const [presetId, setPresetId] = useState<PresetId>("good");
  const [p, setP] = useState<{
    U: number;
    ra: number;
    Ia: number;
    rpm: number;
  }>(PRESETS.good);
  const [newU, setNewU] = useState(115);
  const [keep, setKeep] = useState<"power" | "torque">("power");

  const valid =
    p.U > 0 &&
    newU > 0 &&
    p.ra >= 0 &&
    p.Ia > 0 &&
    p.rpm > 0 &&
    p.U > p.ra * p.Ia;
  const r = valid
    ? reducedVoltagePoint({
        U: p.U,
        newU,
        ra: p.ra,
        Ia: p.Ia,
        speedRpm: p.rpm,
        keep,
      })
    : null;

  return (
    <Card title="Motor derivación con tensión reducida">
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <Pill
            key={id}
            active={presetId === id}
            onClick={() => {
              setPresetId(id);
              setP(PRESETS[id]);
              setNewU(PRESETS[id].U / 2);
            }}
          >
            {PRESETS[id].name}
          </Pill>
        ))}
      </div>
      <p className="mb-4 text-sm text-muted">
        <Rich
          text={`${PRESETS[presetId].note} Se reduce la tensión en bornes de la armadura con la corriente de excitación constante ($\\Phi$ constante, $E\\propto n$) y se mantiene la potencia o el par.`}
        />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4" key={presetId}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField
              label="$U$ inicial"
              unit="V"
              value={p.U}
              onChange={(v) => setP((s) => ({ ...s, U: v }))}
            />
            <NumField
              label="$r_a$"
              unit="Ω"
              value={p.ra}
              onChange={(v) => setP((s) => ({ ...s, ra: v }))}
            />
            <NumField
              label="$I_a$ inicial"
              unit="A"
              value={p.Ia}
              onChange={(v) => setP((s) => ({ ...s, Ia: v }))}
            />
            <NumField
              label="velocidad inicial"
              unit="rpm"
              value={p.rpm}
              onChange={(v) => setP((s) => ({ ...s, rpm: v }))}
            />
            <NumField
              label="$U$ nueva"
              unit="V"
              value={newU}
              onChange={setNewU}
            />
          </div>
          <div className="flex gap-2">
            <Pill active={keep === "power"} onClick={() => setKeep("power")}>
              Potencia constante
            </Pill>
            <Pill active={keep === "torque"} onClick={() => setKeep("torque")}>
              Par constante
            </Pill>
          </div>
        </div>
        <div className="space-y-3">
          {r ? (
            r.feasible ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Stat
                    label="$I_a$ nueva"
                    value={`${fmt(r.Ia, 1)} A`}
                    hint={`aprox. sin $r_a$: ${fmt(r.approx.Ia, 1)} A`}
                  />
                  <Stat
                    label="velocidad nueva"
                    value={`${fmt(r.speedRpm, 0)} rpm`}
                    hint={`aprox. $n\\,U'/U$: ${fmt(r.approx.speedRpm, 0)} rpm`}
                  />
                  <Stat label="$E$ nueva" value={`${fmt(r.E, 1)} V`} />
                  <Stat
                    label="$I_a$ nueva / inicial"
                    value={fmt(r.Ia / p.Ia, 3)}
                    hint={
                      keep === "power"
                        ? "≈ $U/U'$ si $r_a$ es chica"
                        : "el par no cambia"
                    }
                  />
                </div>
                <p className="text-xs text-muted">
                  <Rich
                    text={
                      keep === "power"
                        ? "A potencia constante: al bajar la tensión la corriente de armadura sube (casi en la misma proporción) y la velocidad baja con $E$. Si la tensión se reduce a la mitad, $I_a$ se duplica y la velocidad se reduce a casi la mitad."
                        : "A par constante: $T=K\\Phi I_a$ con $\\Phi$ constante mantiene $I_a$, y la velocidad baja con la fem, $E'=U'-I_ar_a$. Es el control de velocidad por tensión de armadura."
                    }
                  />
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--accent-2)]">
                <Rich text="No hay solución real: con esa $r_a$ el motor no puede entregar esa potencia a la tensión reducida (el discriminante $U'^2-4\,r_a\,P_{em}$ es negativo). La armadura se quedaría sin potencia mucho antes." />
              </p>
            )
          ) : (
            <p className="text-sm text-muted">
              <Rich text="Revisá los datos: todos positivos y $r_a\,I_a<U$." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
