/**
 * External characteristic U(I) of a DC generator: independent, shunt and
 * compound (long or short, cumulative or differential), with armature
 * reaction as a demagnetizing mmf proportional to the armature current.
 *
 * Effective excitation (A·turn) and emf from the no-load curve scaled with
 * speed:
 *   F = Nf·If + s·Ns·Is − kAR·Ia          E = E_curve(F)·n/n0
 *   s = +1 cumulative (the series field helps), −1 differential
 * Voltage equations:
 *   independent   If fixed, Ia = I,        U = E − Ia·ra − ΔUb
 *   shunt         If = U/rf, Ia = I + If,  U = E − Ia·ra − ΔUb
 *   comp. long    If = U/rf, Ia = I + If, Is = Ia,  U = E − Ia(ra+rs) − ΔUb
 *   comp. short   If = (U+I·rs)/rf, Ia = I + If, Is = I,  U = E − Ia·ra − I·rs − ΔUb
 * The self-excited cases are solved for U, taking the largest root: it
 * disappears at the breakdown current, where the characteristic folds back.
 */
import { emfFromField, type CurvePoint } from "./dc-machine";

export type Excitation =
  "independent" | "shunt" | "compoundLong" | "compoundShort";

export interface GeneratorModel {
  /** no-load curve: field mmf [A·turn] → emf [V] at `refSpeedRpm` */
  curve: readonly CurvePoint[];
  refSpeedRpm: number;
  speedRpm: number;
  ra: number;
  rs: number;
  /** shunt field circuit resistance [Ω] */
  rf: number;
  Nf: number;
  Ns: number;
  /** field current of the independent excitation [A] */
  independentIf: number;
  /** +1 cumulative, −1 differential */
  seriesSign: 1 | -1;
  /** demagnetizing mmf per ampere of armature current [A·turn/A] */
  armatureReaction: number;
  brushDrop: number;
}

const emf = (g: GeneratorModel, F: number) =>
  (emfFromField(g.curve, F) * g.speedRpm) / g.refSpeedRpm;

/** residual g(U) = U_computed(U) − U for the self-excited machines */
function residual(kind: Excitation, g: GeneratorModel, I: number, U: number) {
  const k = g.armatureReaction;
  if (kind === "shunt") {
    const If = U / g.rf;
    const Ia = I + If;
    return emf(g, g.Nf * If - k * Ia) - Ia * g.ra - g.brushDrop - U;
  }
  if (kind === "compoundLong") {
    const If = U / g.rf;
    const Ia = I + If;
    const F = g.Nf * If + g.seriesSign * g.Ns * Ia - k * Ia;
    return emf(g, F) - Ia * (g.ra + g.rs) - g.brushDrop - U;
  }
  // short shunt
  const If = (U + I * g.rs) / g.rf;
  const Ia = I + If;
  const F = g.Nf * If + g.seriesSign * g.Ns * I - k * Ia;
  return emf(g, F) - Ia * g.ra - I * g.rs - g.brushDrop - U;
}

/** Terminal voltage at load current I, or null when there is no stable operating point. */
export function terminalVoltage(
  kind: Excitation,
  g: GeneratorModel,
  I: number,
): number | null {
  if (kind === "independent") {
    const F = g.Nf * g.independentIf - g.armatureReaction * I;
    return emf(g, F) - I * g.ra - g.brushDrop;
  }
  // search ceiling: above the largest emf the curve gives at this speed
  const lastPoint = g.curve[g.curve.length - 1];
  const top = ((lastPoint?.[1] ?? 400) * g.speedRpm * 1.5) / g.refSpeedRpm;
  const step = 0.25;
  let hi = top;
  let gHi = residual(kind, g, I, hi);
  for (let U = top - step; U >= 0; U -= step) {
    const v = residual(kind, g, I, U);
    if (gHi < 0 && v >= 0) {
      let a = U;
      let b = hi;
      for (let it = 0; it < 60; it++) {
        const mid = (a + b) / 2;
        if (residual(kind, g, I, mid) >= 0) a = mid;
        else b = mid;
      }
      return (a + b) / 2;
    }
    hi = U;
    gHi = v;
  }
  return null;
}

export interface CharacteristicPoint {
  I: number;
  U: number | null;
}

/** U(I) for a list of load currents; `U` is null after the breakdown. */
export function externalCharacteristic(
  kind: Excitation,
  g: GeneratorModel,
  currents: readonly number[],
): CharacteristicPoint[] {
  return currents.map((I) => ({ I, U: terminalVoltage(kind, g, I) }));
}

/** Voltage regulation (U0 − U)/U at the rated current. */
export function characteristicRegulation(
  kind: Excitation,
  g: GeneratorModel,
  Irated: number,
) {
  const U0 = terminalVoltage(kind, g, 0);
  const U = terminalVoltage(kind, g, Irated);
  if (U0 === null || U === null) return null;
  return (U0 - U) / U;
}
