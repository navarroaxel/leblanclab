import { ClockDial } from "@/components/diagrams/ClockDial";
import { WindingConnection } from "@/components/diagrams/WindingConnection";
import { VectorGroupDiagram } from "@/components/VectorGroupDiagram";
import { fmt } from "@/lib/format";
import {
  cabs,
  clockHour,
  findGroup,
  lvLineCurrents,
  nominalValues,
  solveBank,
  terminalVoltages,
} from "@/lib/three-phase";
import type { Vec } from "@/lib/transformer";

const D30 = Math.PI / 6;

/**
 * Figure of a vector group for the notes: connection of the windings, the
 * phasors of both sides and the clock. Everything comes from `lib/three-phase`.
 */
export function GroupFigure({ name }: { name: string }) {
  const group = findGroup(name);
  if (!group) throw new Error(`unknown vector group ${name}`);
  const hour = clockHour(group);
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold">Grupo {group.name}</h3>
      <figure>
        <WindingConnection group={group} />
        <figcaption className="text-xs text-muted">
          El punto de color marca el borne de igual polaridad de cada bobinado.
          El borne de línea es el que lleva la marca. Conexión de AT:{" "}
          {group.hv === "Y" ? "estrella" : "triángulo"}; de BT:{" "}
          {group.lv === "y" ? "estrella" : "triángulo"}
          {group.polarity === -1 ? ", con los bobinados de BT invertidos" : ""}.
        </figcaption>
      </figure>
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <VectorGroupDiagram
          voltagesHV={terminalVoltages(1, 0)}
          voltagesLV={terminalVoltages(1, -hour * D30)}
          hour={hour}
        />
        <ClockDial hour={hour} />
      </div>
    </div>
  );
}

/**
 * Connection diagram with the winding currents of the exam cases, computed
 * with `lib/three-phase` (ideal model).
 */
export type LoadedScenario = "yd11-uv" | "dy5-neutral" | "dy5-open";

export function LoadedGroupFigure({ scenario }: { scenario: LoadedScenario }) {
  const cfg = {
    "yd11-uv": {
      group: "Yd11",
      Sn: 200e3,
      U1L: 66e3,
      U2L: 13.2e3,
      load: {
        kind: "line" as const,
        a: 0,
        b: 1,
        I: 8.75,
        cosPhi: 1,
        inductive: true,
      },
      caption:
        "Yd11 de 200 kVA, 66/13,2 kV, con 8,75 A resistivos entre u y v. En el triángulo el bobinado u–v lleva 2/3 de la corriente y los otros dos 1/3 cada uno; en AT, en estrella, la línea es la corriente del bobinado.",
    },
    "dy5-neutral": {
      group: "Dy5",
      Sn: 500e3,
      U1L: 13.2e3,
      U2L: 400,
      load: {
        kind: "phaseNeutral" as const,
        phase: 2,
        I: 721.7,
        cosPhi: 1,
        inductive: true,
      },
      caption:
        "Dy5 de 500 kVA, 13,2/0,4 kV, con la corriente nominal (721,7 A) entre la fase w y el neutro. Solo un bobinado de cada lado lleva corriente: el triángulo de AT absorbe la corriente homopolar.",
    },
    "dy5-open": {
      group: "Dy5",
      Sn: 500e3,
      U1L: 13.2e3,
      U2L: 400,
      load: {
        kind: "balanced" as const,
        S: 500e3,
        cosPhi: 0.8,
        inductive: true,
        closed: [false, true, true] as [boolean, boolean, boolean],
        neutral: false,
      },
      caption:
        "Dy5 de 500 kVA con la carga equilibrada de 400 kW (cos φ 0,8) y la fase u de BT abierta: v y w quedan en serie entre sí y circulan 625 A por ellas.",
    },
  }[scenario];
  const group = findGroup(cfg.group);
  if (!group) throw new Error(`unknown vector group ${cfg.group}`);
  const nom = nominalValues(group, cfg.Sn, cfg.U1L, cfg.U2L);
  const r = solveBank(group, nom, lvLineCurrents(group, nom, cfg.load));
  const text = (i: Vec) => `${fmt(cabs(i), 2)} A`;
  return (
    <figure>
      <WindingConnection
        group={group}
        hvLabels={r.hvWinding.map(text)}
        lvLabels={r.lvWinding.map(text)}
      />
      <figcaption className="text-xs text-muted">{cfg.caption}</figcaption>
    </figure>
  );
}
