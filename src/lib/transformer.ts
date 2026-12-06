/**
 * Single-phase transformer — Máquinas Eléctricas I (UTN FRBA).
 *
 * Conventions follow the course notes (Lemozy / Wulf). Physical symbols keep
 * the course notation so the code can be read next to the notes:
 *   P0 no-load losses, Pcc short-circuit losses, ucc / uRcc / uXcc relative
 *   short-circuit voltage and its R / X components, Gp / Bm shunt branch,
 *   re / xe series impedance referred to the secondary.
 *
 *  - Approximate equivalent circuit: shunt branch (Gp, Bm) + series (re, xe).
 *  - Everything per unit (pu) with bases Sn, Un, In = Sn/Un, Zb = Un²/Sn.
 *  - Load angle φ2 is positive for inductive loads, negative for capacitive.
 *  - c = I2/I2n ≈ S2/Sn is the load index.
 *
 * Pure functions with no dependencies, so they can be tested against the
 * problems from past exams.
 */

export interface Transformer {
  /** Rated apparent power [VA] */
  Sn: number;
  /** Rated primary voltage [V] */
  U1n: number;
  /** Rated secondary voltage [V] */
  U2n: number;
}

/** Winding where a test was measured: 1 = primary, 2 = secondary. */
export type Side = 1 | 2;

export const voltageBase = (t: Transformer, side: Side) =>
  side === 1 ? t.U1n : t.U2n;
export const currentBase = (t: Transformer, side: Side) =>
  t.Sn / voltageBase(t, side);
export const impedanceBase = (t: Transformer, side: Side) =>
  voltageBase(t, side) ** 2 / t.Sn;

/** Turns ratio a = U1n / U2n. */
export const turnsRatio = (t: Transformer) => t.U1n / t.U2n;

// ───────────────────────── Tests → parameters ─────────────────────────

export interface OpenCircuitTest {
  /** Applied voltage [V] (normally the rated one) */
  U0: number;
  /** No-load current [A] */
  I0: number;
  /** No-load power [W] */
  P0: number;
  side: Side;
}

export interface OpenCircuitParams {
  /** P0 at rated voltage [W] */
  P0n: number;
  /** I0 at rated voltage [A] */
  I0n: number;
  /** P0 in pu (= Gp) */
  P0pu: number;
  /** I0 in pu (= Y0) */
  I0pu: number;
  Gp: number;
  Bm: number;
  cosPhi0: number;
  /** Iron-loss component of I0 [pu] */
  Ip: number;
  /** Magnetizing component of I0 [pu] */
  Im: number;
}

/**
 * No-load test. If U0 ≠ Un the readings are normalized assuming P ∝ U² and
 * I ∝ U (only valid away from saturation; the right way is testing at Un).
 */
export function analyzeOpenCircuit(
  test: OpenCircuitTest,
  t: Transformer,
): OpenCircuitParams {
  const Un = voltageBase(t, test.side);
  const k = Un / test.U0;
  const P0n = test.P0 * k * k;
  const I0n = test.I0 * k;
  const P0pu = P0n / t.Sn;
  const I0pu = I0n / currentBase(t, test.side);
  const Gp = P0pu;
  const Bm = Math.sqrt(I0pu * I0pu - Gp * Gp);
  const cosPhi0 = P0pu / I0pu;
  return {
    P0n,
    I0n,
    P0pu,
    I0pu,
    Gp,
    Bm,
    cosPhi0,
    Ip: I0pu * cosPhi0,
    Im: I0pu * Math.sqrt(1 - cosPhi0 * cosPhi0),
  };
}

export interface ShortCircuitTest {
  /** Applied voltage [V] */
  Ucc: number;
  /** Test current [A] (ideally the rated one) */
  Icc: number;
  /** Measured power [W] */
  Pcc: number;
  side: Side;
}

export interface ShortCircuitParams {
  /** Pcc brought to rated current [W] */
  PccN: number;
  /** Ucc brought to rated current [V] */
  UccN: number;
  ucc: number;
  uRcc: number;
  uXcc: number;
  /** Short-circuit angle [rad] */
  phiCC: number;
  cosPhiCC: number;
}

/**
 * Short-circuit test. If Icc ≠ In the readings are brought to In with
 * Pcc ∝ I² and Ucc ∝ I (constant impedance).
 */
export function analyzeShortCircuit(
  test: ShortCircuitTest,
  t: Transformer,
): ShortCircuitParams {
  const k = currentBase(t, test.side) / test.Icc;
  const PccN = test.Pcc * k * k;
  const UccN = test.Ucc * k;
  const ucc = UccN / voltageBase(t, test.side);
  const uRcc = PccN / t.Sn;
  const uXcc = Math.sqrt(ucc * ucc - uRcc * uRcc);
  const phiCC = Math.atan2(uXcc, uRcc);
  return { PccN, UccN, ucc, uRcc, uXcc, phiCC, cosPhiCC: Math.cos(phiCC) };
}

export interface AbsoluteParams {
  re: number;
  xe: number;
  Rp: number;
  Xm: number;
}

/** Equivalent-circuit parameters in ohm, referred to the given side. */
export function absoluteParameters(
  oc: OpenCircuitParams,
  sc: ShortCircuitParams,
  t: Transformer,
  side: Side,
): AbsoluteParams {
  const Zb = impedanceBase(t, side);
  return {
    re: sc.uRcc * Zb,
    xe: sc.uXcc * Zb,
    Rp: Zb / oc.Gp,
    Xm: Zb / oc.Bm,
  };
}

/** Moves a secondary-side impedance to the primary (× a²). */
export const referToPrimary = (z2: number, t: Transformer) =>
  z2 * turnsRatio(t) ** 2;

// ───────────────────────── Temperature correction ─────────────────────────

export type Conductor = "copper" | "aluminum";

/** Inferred zero-resistance temperature constant: 1/α0 (course note 07, eq. 9). */
export const CONDUCTOR_K: Record<Conductor, number> = {
  copper: 235,
  aluminum: 225,
};

/** Reference temperature for oil-immersed transformers [°C]. */
export const REFERENCE_TEMPERATURE = 75;

/**
 * Brings a resistance measured at `t` to another temperature (eq. 12 / 40):
 *   R_to = (K + to) / (K + t) · R_t
 */
export function correctResistance(
  R: number,
  t: number,
  to = REFERENCE_TEMPERATURE,
  K = CONDUCTOR_K.copper,
) {
  return (R * (K + to)) / (K + t);
}

export interface LossSplitInput {
  /** Short-circuit losses at rated current, measured at `tTest` [W] */
  PccN: number;
  /** Rated primary current [A] */
  I1n: number;
  /** Winding resistances measured at `tResistance` [Ω] */
  r1: number;
  r2: number;
  /** Turns ratio a = U1n/U2n, so that I2 = a·I1 */
  a: number;
  /** Temperature at which r1 and r2 were measured [°C] */
  tResistance: number;
  /** Temperature at which the short-circuit test was run [°C] */
  tTest: number;
  tRef?: number;
  K?: number;
}

export interface LossSplit {
  /** Joule losses at the test temperature (eq. 38) */
  PjTest: number;
  /** Additional (stray) losses at the test temperature (eq. 41) */
  PadTest: number;
  PjRef: number;
  PadRef: number;
  /** Pcc at the reference temperature (eq. 42) */
  PccRef: number;
}

/**
 * Refers short-circuit losses to the reference temperature (eq. 38–42).
 * Joule losses grow with temperature, additional (eddy) losses fall:
 *   Pcc_ref = (K+ref)/(K+t)·Pj_t + (K+t)/(K+ref)·Pad_t
 * Pad_t is a difference of close numbers: a negative value means inconsistent data.
 */
export function referLossesToTemperature(input: LossSplitInput): LossSplit {
  const {
    PccN,
    I1n,
    r1,
    r2,
    a,
    tResistance,
    tTest,
    tRef = REFERENCE_TEMPERATURE,
    K = CONDUCTOR_K.copper,
  } = input;
  const r1t = correctResistance(r1, tResistance, tTest, K);
  const r2t = correctResistance(r2, tResistance, tTest, K);
  const PjTest = r1t * I1n ** 2 + r2t * (a * I1n) ** 2;
  const PadTest = PccN - PjTest;
  const PjRef = (PjTest * (K + tRef)) / (K + tTest);
  const PadRef = (PadTest * (K + tTest)) / (K + tRef);
  return { PjTest, PadTest, PjRef, PadRef, PccRef: PjRef + PadRef };
}

/**
 * Short-circuit parameters at the reference temperature: the resistive part
 * follows Pcc_ref while the reactance does not depend on temperature.
 */
export function shortCircuitAtReference(
  sc: ShortCircuitParams,
  PccRef: number,
  Sn: number,
) {
  const uRcc = PccRef / Sn;
  return { uRcc, uXcc: sc.uXcc, ucc: Math.hypot(uRcc, sc.uXcc) };
}

// ───────────────────────── Voltage regulation ─────────────────────────

/**
 * Exact regulation (eq. 9 of note 06), all in pu at U2 = U2n:
 *   Δ = √[(re·c + cosφ)² + (xe·c + sinφ)²] − 1
 * @param phi load angle [rad], + inductive / − capacitive
 */
export function voltageRegulation(
  re: number,
  xe: number,
  c: number,
  phi: number,
) {
  return Math.hypot(re * c + Math.cos(phi), xe * c + Math.sin(phi)) - 1;
}

/** Approximate regulation (eq. 14, the slide-rule form). */
export function voltageRegulationApprox(
  re: number,
  xe: number,
  c: number,
  phi: number,
) {
  const linear = c * (re * Math.cos(phi) + xe * Math.sin(phi));
  const quadratic =
    ((c * c) / 2) * (re * Math.sin(phi) - xe * Math.cos(phi)) ** 2;
  return linear + quadratic;
}

/** Load angle that maximizes the regulation: φ2 = φcc. */
export const maxRegulationAngle = (re: number, xe: number) =>
  Math.atan2(xe, re);

/** Upper bound of the regulation for a given c: Δ ≤ c·ze (= ucc at c = 1). */
export const maxRegulation = (re: number, xe: number, c = 1) =>
  c * Math.hypot(re, xe);

// ───────────────────────── Efficiency ─────────────────────────

/** η in pu (eq. 15): c·cosφ / (c·cosφ + Pcc·c² + P0). */
export function efficiency(
  c: number,
  cosPhi: number,
  P0pu: number,
  PccPu: number,
) {
  const P2 = c * cosPhi;
  return P2 / (P2 + PccPu * c * c + P0pu);
}

/** Load index of maximum efficiency: Pcu = Pfe → c = √(P0/Pcc). */
export const maxEfficiencyLoad = (P0pu: number, PccPu: number) =>
  Math.sqrt(P0pu / PccPu);

/** Maximum efficiency for a given cosφ (eq. 20). */
export function maxEfficiency(cosPhi: number, P0pu: number, PccPu: number) {
  return efficiency(maxEfficiencyLoad(P0pu, PccPu), cosPhi, P0pu, PccPu);
}

/**
 * Typical inverse exam problem: ηmax, the c where it happens and its cosφ are
 * known. At that point Pcu = Pfe, so η = c·cosφ / (c·cosφ + 2·P0).
 */
export function fromMaxEfficiency(
  etaMax: number,
  cAtMax: number,
  cosPhi: number,
) {
  const P0pu = (cAtMax * cosPhi * (1 / etaMax - 1)) / 2;
  const PccPu = P0pu / (cAtMax * cAtMax);
  return { P0pu, PccPu };
}

export interface EfficiencyPoint {
  c: number;
  cosPhi: number;
  eta: number;
}

/**
 * Inverse problem: two efficiencies measured at different loads. Solves
 *   P0 + c1²·Pcc = Ploss1,   P0 + c2²·Pcc = Ploss2
 * with Ploss = P2/η − P2 (pu).
 */
export function fromTwoEfficiencies(p1: EfficiencyPoint, p2: EfficiencyPoint) {
  const losses = (p: EfficiencyPoint) => p.c * p.cosPhi * (1 / p.eta - 1);
  const L1 = losses(p1);
  const L2 = losses(p2);
  const PccPu = (L1 - L2) / (p1.c ** 2 - p2.c ** 2);
  const P0pu = L1 - p1.c ** 2 * PccPu;
  return { P0pu, PccPu };
}

// ───────────────────────── Phasor diagram ─────────────────────────

export type Vec = readonly [x: number, y: number];

export interface PhasorDiagram {
  /** U2 = 1∠0 (reference) */
  U2: Vec;
  I2: Vec;
  /** re·I2, in phase with I2 */
  dropR: Vec;
  /** j·xe·I2, leading I2 by 90° */
  dropX: Vec;
  /** U20 = U2 + (re + j·xe)·I2 */
  U20: Vec;
  /** Points A and B of the triangle in Fig. 4 of note 06 (O is the origin) */
  A: Vec;
  B: Vec;
}

/** Phasors in pu, real axis = U2, angle convention + inductive. */
export function phasorDiagram(
  re: number,
  xe: number,
  c: number,
  phi: number,
): PhasorDiagram {
  const I2: Vec = [c * Math.cos(phi), -c * Math.sin(phi)];
  const dropR: Vec = [re * I2[0], re * I2[1]];
  const dropX: Vec = [-xe * I2[1], xe * I2[0]];
  const U2: Vec = [1, 0];
  const A: Vec = [U2[0] + dropR[0], U2[1] + dropR[1]];
  const B: Vec = [A[0] + dropX[0], A[1] + dropX[1]];
  return { U2, I2, dropR, dropX, U20: B, A, B };
}

// ───────────────────────── Chart sampling ─────────────────────────

export function sample(
  from: number,
  to: number,
  n: number,
  f: (x: number) => number,
): Array<[number, number]> {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return [x, f(x)] as [number, number];
  });
}
