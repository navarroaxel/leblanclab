/**
 * Three-phase transformer with a vector group (clock number), ideal model:
 * no magnetizing current and no leakage impedance. Used to find phase and
 * line currents on both sides, the clock angle and which winding is
 * overloaded when the load is unbalanced.
 *
 * Legs k = 0,1,2 (U, V, W), one HV and one LV winding per leg. Per-leg
 * ampere-turn balance (core-type or bank, no magnetizing current):
 *
 *   I1_k = s·n·I2_k     n = N2/N1 = U2ph/U1ph,  s = ±1 (LV winding polarity)
 *
 * Winding connections (positive winding current flows + → −, emf e_k on leg k):
 *   Y          line current = winding current
 *   D, A       V_k − V_{k+1} = e_k    line_k = I_k − I_{k−1}
 *   D, B       V_k − V_{k−1} = e_k    line_k = I_k − I_{k+1}
 * The clock number follows from the terminal voltages of each side:
 *   Y: star-equivalent V_U at 0°, 180° if the polarity is reversed
 *   D A: V_UV = e_U, so V_U (star-equivalent) at −30°;  D B: +30°
 * and  hour = (θ_HV − θ_LV)/30°  (the LV voltage lags by 30° per hour).
 *
 * Currents are phasors (`Vec`, [re, im]) with the HV star-equivalent V_U as
 * the 0° reference. Load currents are those leaving the LV terminals.
 */
import { cabs, cadd, cdiv, cmul, csub, carg } from "./parallel";
import type { Vec } from "./transformer";

const SQRT3 = Math.sqrt(3);
const D30 = Math.PI / 6;
const D120 = (2 * Math.PI) / 3;

export type Orientation = "A" | "B";

export interface Group {
  name: string;
  hv: "Y" | "D";
  lv: "y" | "d";
  hvOrientation: Orientation;
  lvOrientation: Orientation;
  /** LV polarity sign */
  polarity: 1 | -1;
}

const g = (
  name: string,
  hv: Group["hv"],
  lv: Group["lv"],
  hvOrientation: Orientation,
  lvOrientation: Orientation,
  polarity: 1 | -1,
): Group => ({ name, hv, lv, hvOrientation, lvOrientation, polarity });

/** The usual groups; the hour is computed by `clockHour` and must match the name. */
export const GROUPS: Group[] = [
  g("Yy0", "Y", "y", "A", "A", 1),
  g("Yy6", "Y", "y", "A", "A", -1),
  g("Dd0", "D", "d", "A", "A", 1),
  g("Dd6", "D", "d", "A", "A", -1),
  g("Dy11", "D", "y", "A", "A", 1),
  g("Dy5", "D", "y", "A", "A", -1),
  g("Dy1", "D", "y", "B", "A", 1),
  g("Dy7", "D", "y", "B", "A", -1),
  g("Yd1", "Y", "d", "A", "A", 1),
  g("Yd7", "Y", "d", "A", "A", -1),
  g("Yd11", "Y", "d", "A", "B", 1),
  g("Yd5", "Y", "d", "A", "B", -1),
];

export const findGroup = (name: string) => GROUPS.find((x) => x.name === name);

/** Angle of the star-equivalent V_U of a winding connection [rad]. */
function starAngle(
  conn: "Y" | "D",
  orientation: Orientation,
  polarity: 1 | -1,
) {
  const base = conn === "Y" ? 0 : orientation === "A" ? -D30 : D30;
  return base + (polarity === -1 ? Math.PI : 0);
}

/** Clock number of the group (0–11), from the phasors of both sides. */
export function clockHour(grp: Group) {
  const hv = starAngle(grp.hv, grp.hvOrientation, 1);
  const lv = starAngle(
    grp.lv === "y" ? "Y" : "D",
    grp.lvOrientation,
    grp.polarity,
  );
  const hour = Math.round((hv - lv) / D30);
  return ((hour % 12) + 12) % 12;
}

/** Star-equivalent terminal voltage phasors of a balanced side; HV V_U = 0°. */
export function terminalVoltages(UL: number, angleOfU: number): Vec[] {
  return [0, 1, 2].map((k): Vec => {
    const a = angleOfU - k * D120;
    return [(UL / SQRT3) * Math.cos(a), (UL / SQRT3) * Math.sin(a)];
  });
}

export interface Nominal {
  Sn: number;
  U1L: number;
  U2L: number;
  /** line voltage, line current, phase voltage, phase (winding) current */
  hv: { UL: number; IL: number; Uph: number; Iph: number };
  lv: { UL: number; IL: number; Uph: number; Iph: number };
  /** n = N2/N1 = U2ph/U1ph */
  n: number;
}

function sideNominal(Sn: number, UL: number, delta: boolean) {
  const IL = Sn / (SQRT3 * UL);
  return delta
    ? { UL, IL, Uph: UL, Iph: IL / SQRT3 }
    : { UL, IL, Uph: UL / SQRT3, Iph: IL };
}

export function nominalValues(
  grp: Group,
  Sn: number,
  U1L: number,
  U2L: number,
): Nominal {
  const hv = sideNominal(Sn, U1L, grp.hv === "D");
  const lv = sideNominal(Sn, U2L, grp.lv === "d");
  return { Sn, U1L, U2L, hv, lv, n: lv.Uph / hv.Uph };
}

export type Load =
  | {
      kind: "balanced";
      /** total apparent power at the LV line voltage [VA] */
      S: number;
      cosPhi: number;
      inductive: boolean;
      /** which phases are connected (an open phase = false) */
      closed: [boolean, boolean, boolean];
      /** neutral wire to the LV neutral (only for a star secondary) */
      neutral: boolean;
    }
  | {
      kind: "line";
      /** between phases a and b (0,1,2) */
      a: number;
      b: number;
      /** load current [A] */
      I: number;
      cosPhi: number;
      inductive: boolean;
    }
  | {
      kind: "phaseNeutral";
      phase: number;
      I: number;
      cosPhi: number;
      inductive: boolean;
    };

const polar = (r: number, a: number): Vec => [r * Math.cos(a), r * Math.sin(a)];
const zeroVec: Vec = [0, 0];

/** LV line currents (leaving the terminals) for a load on an ideal balanced LV voltage set. */
export function lvLineCurrents(grp: Group, nom: Nominal, load: Load): Vec[] {
  const hour = clockHour(grp);
  const V = terminalVoltages(nom.U2L, -hour * D30);
  const phi = (cos: number, ind: boolean) => (ind ? 1 : -1) * Math.acos(cos);

  if (load.kind === "balanced") {
    const Zp = polar(
      (nom.U2L * nom.U2L) / load.S,
      phi(load.cosPhi, load.inductive),
    );
    const Y: Vec[] = load.closed.map((c): Vec =>
      c ? cdiv([1, 0], Zp) : zeroVec,
    );
    if (load.neutral && grp.lv === "y") {
      return V.map((v, k) => cmul(Y[k]!, v));
    }
    const sumY = Y.reduce(cadd, zeroVec);
    if (cabs(sumY) === 0) return [zeroVec, zeroVec, zeroVec];
    const VN = cdiv(
      V.map((v, k) => cmul(Y[k]!, v)).reduce(cadd, zeroVec),
      sumY,
    );
    return V.map((v, k) => cmul(Y[k]!, csub(v, VN)));
  }

  if (load.kind === "line") {
    const Vab = csub(V[load.a]!, V[load.b]!);
    const Z = polar(nom.U2L / load.I, phi(load.cosPhi, load.inductive));
    const Ia = cdiv(Vab, Z);
    return [0, 1, 2].map((k): Vec =>
      k === load.a ? Ia : k === load.b ? [-Ia[0], -Ia[1]] : zeroVec,
    );
  }

  const Z = polar(nom.lv.Uph / load.I, phi(load.cosPhi, load.inductive));
  return [0, 1, 2].map((k) => (k === load.phase ? cdiv(V[k]!, Z) : zeroVec));
}

export interface BankResult {
  voltagesHV: Vec[];
  voltagesLV: Vec[];
  hour: number;
  lvLine: Vec[];
  lvWinding: Vec[];
  hvWinding: Vec[];
  hvLine: Vec[];
  /** the load needs a zero-sequence path that the HV star without neutral lacks */
  zeroSequenceBlocked: boolean;
}

const next = (k: number) => (k + 1) % 3;
const prev = (k: number) => (k + 2) % 3;
const sc = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s];

/** Winding currents of a delta from its line currents, no circulating current. */
function deltaWindings(line: Vec[], orientation: Orientation): Vec[] {
  return [0, 1, 2].map((k) => {
    const other = orientation === "A" ? line[next(k)]! : line[prev(k)]!;
    return sc(csub(line[k]!, other), 1 / 3);
  });
}

/** Line currents of a delta from its winding currents. */
function deltaLines(winding: Vec[], orientation: Orientation): Vec[] {
  return [0, 1, 2].map((k) => {
    const other = orientation === "A" ? winding[prev(k)]! : winding[next(k)]!;
    return csub(winding[k]!, other);
  });
}

export function solveBank(grp: Group, nom: Nominal, lvLine: Vec[]): BankResult {
  const hour = clockHour(grp);
  const lvWinding =
    grp.lv === "y" ? lvLine : deltaWindings(lvLine, grp.lvOrientation);
  const hvWinding = lvWinding.map((i) => sc(i, grp.polarity * nom.n));
  const hvLine =
    grp.hv === "Y" ? hvWinding : deltaLines(hvWinding, grp.hvOrientation);
  const zero = hvWinding.reduce(cadd, zeroVec);
  const scale = Math.max(...hvWinding.map(cabs), 1e-12);
  return {
    voltagesHV: terminalVoltages(nom.U1L, 0),
    voltagesLV: terminalVoltages(nom.U2L, -hour * D30),
    hour,
    lvLine,
    lvWinding,
    hvWinding,
    hvLine,
    zeroSequenceBlocked: grp.hv === "Y" && cabs(zero) > 1e-9 * scale,
  };
}

/** |I| over the rated winding current [pu] for each winding. */
export const windingLoading = (windings: Vec[], ratedWindingCurrent: number) =>
  windings.map((i) => cabs(i) / ratedWindingCurrent);

export { cabs, carg };
