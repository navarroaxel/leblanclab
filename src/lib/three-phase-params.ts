/**
 * Equivalent-circuit parameters of a three-phase transformer from the no-load
 * and short-circuit tests, measured with line quantities.
 *
 * A balanced three-phase transformer is reduced to its per-phase star
 * equivalent: S/3, U_L/√3, P/3 and the line current. With that equivalent the
 * single-phase analysis (phase 1) applies. Per-unit values do not depend on
 * the winding connection:
 *   i0 = I0/In,  p0 = P0/Sn = Gp,  Bm = √(i0² − Gp²)
 *   ucc = Ucc/Un,  uRcc = Pcc/Sn,  uXcc = √(ucc² − uRcc²)
 * Absolute values are per phase of the star equivalent, Zb = U_L²/Sn. If the
 * winding is a delta, the impedance of one winding is three times larger.
 *
 * Power is measured with two wattmeters (Aron): P = W1 + W2 and
 * Q = √3·(W1 − W2) (positive = inductive), cosφ = P/√(P² + Q²).
 */
import {
  absoluteParameters,
  analyzeOpenCircuit,
  analyzeShortCircuit,
  type OpenCircuitParams,
  type ShortCircuitParams,
  type Side,
  type Transformer,
} from "./transformer";

const SQRT3 = Math.sqrt(3);

export interface ThreePhaseTransformer {
  /** total rated power [VA] */
  Sn: number;
  /** rated line voltages [V] */
  U1L: number;
  U2L: number;
  /** winding connections: delta windings carry I_L/√3 */
  hvDelta: boolean;
  lvDelta: boolean;
}

/** Per-phase star equivalent used with the single-phase formulas. */
export function starEquivalent(t: ThreePhaseTransformer): Transformer {
  return { Sn: t.Sn / 3, U1n: t.U1L / SQRT3, U2n: t.U2L / SQRT3 };
}

/** Two-wattmeter method: total power, reactive power and power factor. */
export function twoWattmeter(W1: number, W2: number) {
  const P = W1 + W2;
  const Q = SQRT3 * (W1 - W2);
  const S = Math.hypot(P, Q);
  return { P, Q, S, cosPhi: P / S, phi: Math.atan2(Q, P) };
}

export interface ThreePhaseTest {
  /** line voltage [V], line current [A] and total power [W] */
  ULine: number;
  ILine: number;
  P: number;
  side: Side;
}

export interface ThreePhaseParams {
  open: OpenCircuitParams;
  short: ShortCircuitParams;
  /** per phase, star equivalent, referred to the HV (side 1) and to the LV (side 2) [Ω] */
  hv: { re: number; xe: number; Rp: number; Xm: number };
  lv: { re: number; xe: number; Rp: number; Xm: number };
  /** impedance of a real winding of the HV side: ×3 for a delta */
  hvWindingFactor: number;
  lvWindingFactor: number;
  /** I0 at rated voltage in amperes (line current) */
  I0Line: number;
  /** Pcc at rated current [W] */
  PccRated: number;
}

export function threePhaseParameters(
  t: ThreePhaseTransformer,
  noLoad: ThreePhaseTest,
  shortCircuit: ThreePhaseTest,
): ThreePhaseParams {
  const eq = starEquivalent(t);
  const open = analyzeOpenCircuit(
    {
      U0: noLoad.ULine / SQRT3,
      I0: noLoad.ILine,
      P0: noLoad.P / 3,
      side: noLoad.side,
    },
    eq,
  );
  const short = analyzeShortCircuit(
    {
      Ucc: shortCircuit.ULine / SQRT3,
      Icc: shortCircuit.ILine,
      Pcc: shortCircuit.P / 3,
      side: shortCircuit.side,
    },
    eq,
  );
  return {
    open,
    short,
    hv: absoluteParameters(open, short, eq, 1),
    lv: absoluteParameters(open, short, eq, 2),
    hvWindingFactor: t.hvDelta ? 3 : 1,
    lvWindingFactor: t.lvDelta ? 3 : 1,
    I0Line: open.I0n,
    PccRated: short.PccN * 3,
  };
}
