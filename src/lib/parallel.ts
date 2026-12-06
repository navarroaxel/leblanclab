/**
 * Two single-phase transformers in parallel (same primary, common load).
 *
 * Notation: A and B are the units; a = U1n/U2n is the turns ratio; Z = r + jx
 * is each unit's short-circuit impedance referred to the secondary (ohm),
 * built from its own per-unit ucc and uRcc on its own base (Sn, U2n).
 *
 * Circuit: each unit is a no-load voltage U20 = U1/a behind its series Z.
 * The common secondary node follows from Millman's theorem:
 *
 *   U2 = (U20A/ZA + U20B/ZB) / (1/ZA + 1/ZB + 1/ZL)
 *   Ik = (U20k − U2)/Zk
 *
 * With different ratios (aA ≠ aB) a circulating current flows even at no load:
 *   Ic = (U20A − U20B)/(ZA + ZB)
 *
 * Phasors are complex numbers as `Vec` = [re, im]. All results are rotated so
 * that U2 is the reference (angle 0), like the single-transformer diagram.
 */
import type { Vec } from "./transformer";

export const cadd = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
export const csub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a: Vec, b: Vec): Vec => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];
export const cdiv = (a: Vec, b: Vec): Vec => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
export const cabs = (a: Vec) => Math.hypot(a[0], a[1]);
export const carg = (a: Vec) => Math.atan2(a[1], a[0]);

export interface ParallelUnit {
  /** rated apparent power [VA] */
  Sn: number;
  /** turns ratio U1n/U2n */
  ratio: number;
  /** short-circuit voltage [pu] */
  ucc: number;
  /** resistive part [pu] (= Pcc/Sn) */
  uRcc: number;
}

/** Short-circuit impedance referred to the secondary [ohm]. */
export function unitImpedance(u: ParallelUnit, U1n: number): Vec {
  const U2n = U1n / u.ratio;
  const Zb = (U2n * U2n) / u.Sn;
  const uXcc = Math.sqrt(Math.max(u.ucc * u.ucc - u.uRcc * u.uRcc, 0));
  return [u.uRcc * Zb, uXcc * Zb];
}

/** Rated secondary current [A]. */
export const ratedCurrent = (u: ParallelUnit, U1n: number) =>
  (u.Sn * u.ratio) / U1n;

/** Load impedance for `S` [VA] at voltage `U`; inductive → positive reactance. */
export function loadImpedance(
  S: number,
  U: number,
  cosPhi: number,
  inductive: boolean,
): Vec {
  const phi = Math.acos(cosPhi);
  const z = (U * U) / S;
  return [z * Math.cos(phi), (inductive ? 1 : -1) * z * Math.sin(phi)];
}

export interface ParallelResult {
  /** |U2| [V] */
  U2: number;
  /** U2 as a phasor reference (angle 0) */
  IA: Vec;
  IB: Vec;
  I2: Vec;
  /** circulating current at no load [A], referred to the same rotation */
  Ic: Vec;
  /** |I| over rated current of each unit [pu] */
  loadA: number;
  loadB: number;
  /** apparent power delivered by each unit [VA] */
  SA: number;
  SB: number;
}

export function solveParallel(
  A: ParallelUnit,
  B: ParallelUnit,
  U1: number,
  U1n: number,
  ZL: Vec,
): ParallelResult {
  const ZA = unitImpedance(A, U1n);
  const ZB = unitImpedance(B, U1n);
  const U20A: Vec = [U1 / A.ratio, 0];
  const U20B: Vec = [U1 / B.ratio, 0];

  const YA = cdiv([1, 0], ZA);
  const YB = cdiv([1, 0], ZB);
  const YL = cdiv([1, 0], ZL);
  const U2raw = cdiv(
    cadd(cmul(U20A, YA), cmul(U20B, YB)),
    cadd(cadd(YA, YB), YL),
  );
  const IAraw = cdiv(csub(U20A, U2raw), ZA);
  const IBraw = cdiv(csub(U20B, U2raw), ZB);
  const IcRaw = cdiv(csub(U20A, U20B), cadd(ZA, ZB));

  // rotate so that U2 has angle 0
  const rot: Vec = [Math.cos(-carg(U2raw)), Math.sin(-carg(U2raw))];
  const IA = cmul(IAraw, rot);
  const IB = cmul(IBraw, rot);
  const Ic = cmul(IcRaw, rot);
  const U2 = cabs(U2raw);
  return {
    U2,
    IA,
    IB,
    I2: cadd(IA, IB),
    Ic,
    loadA: cabs(IA) / ratedCurrent(A, U1n),
    loadB: cabs(IB) / ratedCurrent(B, U1n),
    SA: U2 * cabs(IA),
    SB: U2 * cabs(IB),
  };
}
