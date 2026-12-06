/**
 * Step-down autotransformer (ideal): a single winding of N1 turns between
 * terminal 1 and the common terminal 0, tapped at N2 turns (terminal 2).
 * The source U1 is applied between 1 and 0, the load U2 is taken between 2
 * and 0. Notation: a = U1/U2 = N1/N2 > 1.
 *
 *   emf per turn   e = E1/N1 = E2/N2          series part  Es = U1 − U2
 *   mmf balance    (N1−N2)·I1 − N2·Ic = 0 with Ic = I2 − I1   →   N1·I1 = N2·I2
 *   currents       I1 = I2/a        Ic = I2 − I1 = I2·(1 − 1/a)
 *   powers         S = U1·I1 = U2·I2
 *                  induced (own, "typical") S_ind = (U1−U2)·I1 = U2·Ic = S·(1 − 1/a)
 *                  conductive                S_cond = U2·I1 = S/a
 * The windings only have to carry S_ind: for the same S the active parts are
 * smaller than a two-winding transformer by the factor (1 − 1/a). Three-phase
 * star autotransformers follow the same relations per phase, with
 * S = √3·U·I using line values.
 */

export interface AutoTransformerInput {
  /** input (high) and output (low) line voltages [V], U1 > U2 */
  U1: number;
  U2: number;
  phases: 1 | 3;
  /** give one of: output apparent power [VA] or output current [A] */
  S?: number;
  I2?: number;
  cosPhi?: number;
}

export interface AutoTransformer {
  a: number;
  /** fractions of the total turns */
  seriesTurns: number;
  commonTurns: number;
  I1: number;
  I2: number;
  /** current in the common part */
  Ic: number;
  /** emf of the series and the common parts (per phase) [V] */
  Eseries: number;
  Ecommon: number;
  S: number;
  P: number;
  /** power transformed by induction = rating of the windings */
  Sind: number;
  /** power transferred by direct connection */
  Scond: number;
  /** S_ind / S = 1 − 1/a */
  advantage: number;
}

const phaseFactor = (phases: 1 | 3) => (phases === 3 ? Math.sqrt(3) : 1);

export function autotransformer(input: AutoTransformerInput): AutoTransformer {
  const { U1, U2, phases, cosPhi = 1 } = input;
  const k = phaseFactor(phases);
  const a = U1 / U2;
  let I2: number;
  if (input.I2 !== undefined) I2 = input.I2;
  else if (input.S !== undefined) I2 = input.S / (k * U2);
  else throw new Error("give S or I2");
  const I1 = I2 / a;
  const Ic = I2 - I1;
  const S = k * U2 * I2;
  const phaseV = (v: number) => (phases === 3 ? v / Math.sqrt(3) : v);
  return {
    a,
    seriesTurns: 1 - 1 / a,
    commonTurns: 1 / a,
    I1,
    I2,
    Ic,
    Eseries: phaseV(U1 - U2),
    Ecommon: phaseV(U2),
    S,
    P: S * cosPhi,
    Sind: S * (1 - 1 / a),
    Scond: S / a,
    advantage: 1 - 1 / a,
  };
}

/**
 * Short-circuit voltage of the autotransformer in pu of its own rating when
 * the same windings, connected as a two-winding transformer, have `uccTwo`
 * (pu on the windings' rating S_ind): ucc_auto = ucc_two·(1 − 1/a).
 */
export const autoShortCircuitVoltage = (uccTwo: number, a: number) =>
  uccTwo * (1 - 1 / a);

/** Steady short-circuit current in multiples of the rated current. */
export const autoShortCircuitCurrent = (uccTwo: number, a: number) =>
  1 / autoShortCircuitVoltage(uccTwo, a);
