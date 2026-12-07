/**
 * Scott connection: two single-phase transformers turn a balanced three-phase
 * supply into a two-phase one (two equal voltages 90° apart).
 *
 * Main transformer M: primary across lines B–C (N1 turns) with a center tap
 * at the midpoint; Teaser T: primary from that tap to line A with (√3/2)·N1
 * turns; both secondaries have N2 turns and feed the two phases.
 *
 * With positive sequence and U_a = U_L/√3 ∠0 as reference:
 *   U_BC = U_b − U_c = U_L ∠−90°
 *   U_AM = U_a − (U_b + U_c)/2 = 1.5·U_a = (√3/2)·U_L ∠0°
 * so the teaser voltage leads the main one by 90°. Ideal transformers.
 *
 * Primary currents (I_M in the main winding B→C, I_T from A into the tap, which
 * splits in two halves):
 *   I_A = I_T        I_B = I_M − I_T/2        I_C = −I_M − I_T/2
 * and I_M = (N2/N1)·I_2m,  I_T = (N2/(√3/2·N1))·I_2t = I_2t/(0.866·a1).
 */
import { cabs, cadd, cdiv, cmul, csub } from "./parallel";
import type { Vec } from "./transformer";

const SQRT3 = Math.sqrt(3);
const TEASER_FRACTION = SQRT3 / 2;

const polar = (r: number, a: number): Vec => [r * Math.cos(a), r * Math.sin(a)];
const scale = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k];
const conj = (v: Vec): Vec => [v[0], -v[1]];

export interface ScottDesign {
  /** main winding: N1/N2 = U_L/U2 */
  a1: number;
  /** each half of the main primary is rated U_L/2 */
  mainHalfVoltage: number;
  /** teaser primary rated voltage (√3/2)·U_L and its turns as a fraction of N1 */
  teaserVoltage: number;
  teaserTurns: number;
  /** ratio of the teaser winding turns N_T/N2 */
  teaserRatio: number;
}

export function scottDesign(UL: number, U2: number): ScottDesign {
  return {
    a1: UL / U2,
    mainHalfVoltage: UL / 2,
    teaserVoltage: TEASER_FRACTION * UL,
    teaserTurns: TEASER_FRACTION,
    teaserRatio: (TEASER_FRACTION * UL) / U2,
  };
}

/** Load impedance of one two-phase phase for `S` [VA] at voltage U2; inductive → X > 0. */
export function phaseImpedance(
  S: number,
  U2: number,
  cosPhi: number,
  inductive: boolean,
): Vec {
  const phi = (inductive ? 1 : -1) * Math.acos(cosPhi);
  return polar((U2 * U2) / S, phi);
}

export const OPEN: Vec = [Infinity, 0];

export interface ScottResult {
  design: ScottDesign;
  /** primary voltages: main U_BC and teaser U_AM */
  UBC: Vec;
  UAM: Vec;
  /** secondary phase voltages */
  U2main: Vec;
  U2teaser: Vec;
  I2main: Vec;
  I2teaser: Vec;
  /** primary currents of each transformer */
  IM: Vec;
  IT: Vec;
  /** three-phase line currents */
  IA: Vec;
  IB: Vec;
  IC: Vec;
  /** apparent power of each transformer on its primary [VA] */
  SM: number;
  ST: number;
  /** total complex power drawn by the load and from the lines [VA] */
  Sload: Vec;
  Sline: Vec;
}

export function solveScott(
  UL: number,
  U2: number,
  Zmain: Vec,
  Zteaser: Vec,
): ScottResult {
  const design = scottDesign(UL, U2);
  const Ua = polar(UL / SQRT3, 0);
  const Ub = polar(UL / SQRT3, (-2 * Math.PI) / 3);
  const Uc = polar(UL / SQRT3, (2 * Math.PI) / 3);
  const UBC = csub(Ub, Uc);
  const UAM = csub(Ua, scale(cadd(Ub, Uc), 0.5));

  const U2main = scale(UBC, 1 / design.a1);
  const U2teaser = scale(UAM, 1 / (design.a1 * TEASER_FRACTION));
  const current = (U: Vec, Z: Vec): Vec =>
    Z[0] === Infinity ? [0, 0] : cdiv(U, Z);
  const I2main = current(U2main, Zmain);
  const I2teaser = current(U2teaser, Zteaser);

  const IM = scale(I2main, 1 / design.a1);
  const IT = scale(I2teaser, 1 / (design.a1 * TEASER_FRACTION));
  const IA = IT;
  const IB = csub(IM, scale(IT, 0.5));
  const IC = csub(scale(IM, -1), scale(IT, 0.5));

  const power = (U: Vec, I: Vec): Vec => cmul(U, conj(I));
  const Sload = cadd(power(U2main, I2main), power(U2teaser, I2teaser));
  const Sline = [Ua, Ub, Uc]
    .map((u, k) => power(u, [IA, IB, IC][k]!))
    .reduce(cadd, [0, 0] as Vec);

  return {
    design,
    UBC,
    UAM,
    U2main,
    U2teaser,
    I2main,
    I2teaser,
    IM,
    IT,
    IA,
    IB,
    IC,
    SM: cabs(UBC) * cabs(IM),
    ST: cabs(UAM) * cabs(IT),
    Sload,
    Sline,
  };
}
