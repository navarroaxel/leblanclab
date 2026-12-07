"use client";

import { useMemo, useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { ArmatureWindingDiagram } from "@/components/ArmatureWindingDiagram";
import { fmt } from "@/lib/format";
import { generatedEmf, lapWinding } from "@/lib/armature-winding";

const CONFIGS = [
  { id: "6-2", slots: 6, poles: 2, label: "6 ranuras, 2 polos (final 2021)" },
  { id: "8-4", slots: 8, poles: 4, label: "8 ranuras, 4 polos" },
  { id: "12-4", slots: 12, poles: 4, label: "12 ranuras, 4 polos" },
] as const;

/** Developed lap winding of a DC armature: coils, bars, brushes, polarities and branches. */
export function ArmatureWindingCard() {
  const [cfgId, setCfgId] = useState<(typeof CONFIGS)[number]["id"]>("6-2");
  const [rotation, setRotation] = useState<"right" | "left">("right");
  const [firstNorth, setFirstNorth] = useState(true);
  const [phi, setPhi] = useState(0.02);
  const [rpm, setRpm] = useState(1500);

  const cfg = CONFIGS.find((c) => c.id === cfgId)!;
  const w = useMemo(
    () =>
      lapWinding({
        slots: cfg.slots,
        poles: cfg.poles,
        rotation,
        firstPoleNorth: firstNorth,
      }),
    [cfg.slots, cfg.poles, rotation, firstNorth],
  );
  const p = cfg.poles / 2;
  const conductors = cfg.slots * 2;
  const valid = phi > 0 && rpm > 0;
  const E = valid ? generatedEmf(p, conductors, p, phi, rpm) : NaN;

  return (
    <Card title="Arrollamiento del inducido: imbricado simple">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Arrollamiento imbricado simple progresivo de doble capa, con paso de bobina diametral ($y=Z/2p$ ranuras) y una delga por bobina. La fem de cada lado sale de la regla de la mano derecha y de ahí se deducen las escobillas y su polaridad." />
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {CONFIGS.map((c) => (
          <Pill
            key={c.id}
            active={cfgId === c.id}
            onClick={() => setCfgId(c.id)}
          >
            {c.label}
          </Pill>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill
          active={rotation === "right"}
          onClick={() => setRotation("right")}
        >
          Los conductores se mueven a la derecha
        </Pill>
        <Pill active={rotation === "left"} onClick={() => setRotation("left")}>
          a la izquierda
        </Pill>
        <Pill active={firstNorth} onClick={() => setFirstNorth(true)}>
          Primer polo N
        </Pill>
        <Pill active={!firstNorth} onClick={() => setFirstNorth(false)}>
          Primer polo S
        </Pill>
      </div>
      <ArmatureWindingDiagram
        w={w}
        rotation={rotation}
        firstPoleNorth={firstNorth}
      />
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label="ramas en paralelo $2a$"
              value={`${w.branches}`}
              hint={`$a=p=${p}$ (imbricado simple)`}
            />
            <Stat
              label="bobinas por rama"
              value={`${w.poleSlots}`}
              hint={`${w.activePerBranch} activas + 1 en conmutación`}
            />
            <Stat
              label="escobillas"
              value={w.brushes.map((b) => b.polarity).join(" ")}
              hint={`delgas ${w.brushes.map((b) => `${b.bars[0] + 1}–${b.bars[1] + 1}`).join(", ")}`}
            />
            <Stat
              label="$E$ generada"
              value={`${fmt(E, 2)} V`}
              hint="$p\,Z\,\Phi\,n/(60\,a)$"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumField
              label="flujo por polo $\Phi$"
              unit="Wb"
              value={phi}
              onChange={setPhi}
            />
            <NumField
              label="velocidad"
              unit="rpm"
              value={rpm}
              onChange={setRpm}
            />
          </div>
          <p className="text-xs text-muted">
            <Rich
              text={`Con $Z=${conductors}$ conductores, $p=${p}$ y $a=${p}$. Cada rama aporta ${w.activePerBranch} bobina${w.activePerBranch === 1 ? "" : "s"} activa${w.activePerBranch === 1 ? "" : "s"} en serie: la tensión entre escobillas es ${w.activePerBranch} veces la fem de una bobina.`}
            />
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="font-normal">Bobina</th>
                <th className="font-normal">Ranuras (sup. – inf.)</th>
                <th className="font-normal">Delgas</th>
                <th className="font-normal">Polos</th>
                <th className="font-normal">fem</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {w.coils.map((c) => (
                <tr key={c.index}>
                  <td>{c.index + 1}</td>
                  <td>
                    {c.topSlot + 1} – {c.bottomSlot + 1}
                  </td>
                  <td>
                    {c.startBar + 1} → {c.endBar + 1}
                  </td>
                  <td>
                    {c.topPole === "neutral" ? "neutro" : c.topPole}/
                    {c.bottomPole === "neutral" ? "neutro" : c.bottomPole}
                  </td>
                  <td>
                    {c.commutating
                      ? "0 (cortocirc.)"
                      : c.emfSign > 0
                        ? "+e"
                        : "−e"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
