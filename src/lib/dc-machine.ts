/**
 * DC machines: shunt motor, compound generator, no-load curve and
 * self-excitation.
 *
 * Notation (course): E = KΦ·Ω induced emf, Te = KΦ·Ia electromagnetic torque,
 * Ia armature current, If field current, ra armature resistance, rf (rd) shunt
 * field resistance, rs series field resistance, ΔUb total brush voltage drop.
 *
 *   motor      U = E + Ia·ra + ΔUb
 *   generator  E = U + Ia·ra + ΔUb  (+ Ifs·rs when there is a series field)
 *
 * Powers of a motor: Pin = U·I, Pem = E·Ia (electromagnetic), shaft power
 * Pshaft = Pem − Prot − Padd. Te is the electromagnetic torque (Pem/Ω) and
 * Tshaft the useful torque (Pshaft/Ω): do not mix them up.
 */

const RPM_TO_RAD_S = (2 * Math.PI) / 60;
export const rpmToRadS = (rpm: number) => rpm * RPM_TO_RAD_S;

export interface ShuntMotorInput {
  /** terminal voltage [V] */
  U: number;
  ra: number;
  /** shunt field circuit resistance [Ω] */
  rf: number;
  /** speed [rpm] */
  speedRpm: number;
  /** give exactly one of the two currents [A] */
  lineCurrent?: number;
  armatureCurrent?: number;
  /** total brush drop [V] */
  brushDrop?: number;
  /** friction, windage and iron losses lumped together [W] */
  rotationalLosses?: number;
  /** stray load losses [W] */
  additionalLosses?: number;
}

export interface ShuntMotor {
  If: number;
  Ia: number;
  I: number;
  E: number;
  /** KΦ [V·s] */
  Kphi: number;
  omega: number;
  Pin: number;
  /** field copper loss U·If */
  Pfield: number;
  /** armature copper loss ra·Ia² */
  PcuA: number;
  Pbrush: number;
  /** electromagnetic power E·Ia */
  Pem: number;
  Prot: number;
  Padd: number;
  Pshaft: number;
  Te: number;
  Tshaft: number;
  eta: number;
}

export function shuntMotor(input: ShuntMotorInput): ShuntMotor {
  const {
    U,
    ra,
    rf,
    speedRpm,
    brushDrop = 0,
    rotationalLosses = 0,
    additionalLosses = 0,
  } = input;
  const If = U / rf;
  let Ia: number;
  let I: number;
  if (input.armatureCurrent !== undefined) {
    Ia = input.armatureCurrent;
    I = Ia + If;
  } else if (input.lineCurrent !== undefined) {
    I = input.lineCurrent;
    Ia = I - If;
  } else {
    throw new Error("give lineCurrent or armatureCurrent");
  }
  const E = U - Ia * ra - brushDrop;
  const omega = rpmToRadS(speedRpm);
  const Pem = E * Ia;
  const Pshaft = Pem - rotationalLosses - additionalLosses;
  const Pin = U * I;
  return {
    If,
    Ia,
    I,
    E,
    Kphi: E / omega,
    omega,
    Pin,
    Pfield: U * If,
    PcuA: ra * Ia * Ia,
    Pbrush: brushDrop * Ia,
    Pem,
    Prot: rotationalLosses,
    Padd: additionalLosses,
    Pshaft,
    Te: Pem / omega,
    Tshaft: Pshaft / omega,
    eta: Pshaft / Pin,
  };
}

export type Compound = "long" | "short";

export interface CompoundGeneratorInput {
  /** terminal voltage [V] */
  U: number;
  /** load current [A] */
  I: number;
  ra: number;
  rs: number;
  /** shunt field resistance [Ω] */
  rd: number;
  brushDrop?: number;
}

/**
 * Emf of a compound generator at a given terminal voltage and load.
 * Long shunt: the shunt field sees U and the series field carries Ia.
 * Short shunt: the series field carries the load current I and the shunt
 * field sees U + I·rs.
 */
export function compoundGenerator(
  kind: Compound,
  { U, I, ra, rs, rd, brushDrop = 0 }: CompoundGeneratorInput,
) {
  if (kind === "long") {
    const Ifd = U / rd;
    const Ia = I + Ifd;
    return { E: U + Ia * (ra + rs) + brushDrop, Ia, Ifd, Ifs: Ia };
  }
  const Ifd = (U + I * rs) / rd;
  const Ia = I + Ifd;
  return { E: U + I * rs + Ia * ra + brushDrop, Ia, Ifd, Ifs: I };
}

/** A point of the no-load curve: field mmf (or current) → emf at the reference speed. */
export type CurvePoint = readonly [x: number, E: number];

/**
 * Emf for a given field value by linear interpolation; beyond the last point
 * the last segment is extended, below the first point the first emf is held.
 */
export function emfFromField(curve: readonly CurvePoint[], x: number) {
  const first = curve[0];
  const last = curve[curve.length - 1];
  if (!first || !last) return NaN;
  if (x <= first[0]) return first[1];
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1]!;
    const b = curve[i]!;
    if (x <= b[0] || i === curve.length - 1) {
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
  }
  return NaN;
}

/** Inverse of `emfFromField` (the curve must be increasing). */
export function fieldFromEmf(curve: readonly CurvePoint[], E: number) {
  const first = curve[0];
  if (!first) return NaN;
  if (E <= first[1]) return first[0];
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1]!;
    const b = curve[i]!;
    if (E <= b[1] || i === curve.length - 1) {
      return a[0] + ((b[0] - a[0]) * (E - a[1])) / (b[1] - a[1]);
    }
  }
  return NaN;
}

/** At constant field, the emf is proportional to the speed. */
export const emfAtSpeed = (E0: number, n0: number, n: number) => (E0 * n) / n0;

/**
 * Separately excited point from torque and armature current:
 * KΦ = Te/Ia and E = KΦ·Ω.
 */
export function excitationFromTorque(Te: number, Ia: number, speedRpm: number) {
  const Kphi = Te / Ia;
  return { Kphi, E: Kphi * rpmToRadS(speedRpm) };
}

export interface SelfExcitation {
  /** field current at the stable operating point [A] */
  If: number;
  /** no-load voltage [V] */
  E: number;
  /** true when R is below the critical resistance: the voltage builds up */
  excited: boolean;
}

/**
 * No-load self-excitation of a shunt generator: the stable point is where the
 * field-resistance line E = R·If first meets the no-load curve (E vs If).
 * With R above the slope of the initial linear part the intersection stays at
 * the remanent voltage: the machine does not self-excite.
 */
export function selfExcitation(
  curve: readonly CurvePoint[],
  R: number,
): SelfExcitation {
  const Erem = curve[0]?.[1] ?? 0;
  const g = (x: number) => emfFromField(curve, x) - R * x;
  const last = curve[curve.length - 1];
  if (!last || g(0) <= 0) return { If: 0, E: Erem, excited: false };
  const hi = last[0] * 4;
  const step = hi / 4000;
  let x = 0;
  while (x < hi && g(x + step) > 0) x += step;
  // refine by bisection in [x, x + step]
  let a = x;
  let b = x + step;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (g(m) > 0) a = m;
    else b = m;
  }
  const If = (a + b) / 2;
  const E = emfFromField(curve, If);
  return { If, E, excited: R < criticalResistance(curve) };
}

/**
 * Critical field resistance: slope of the first segment after the remanent
 * point (the unsaturated linear part). Above it the machine does not
 * self-excite. An approximation, since the curve is discretized.
 */
export function criticalResistance(curve: readonly CurvePoint[]) {
  const a = curve[0];
  const b = curve[1];
  if (!a || !b) return NaN;
  return (b[1] - a[1]) / (b[0] - a[0]);
}

export interface ReducedVoltageInput {
  /** initial terminal voltage and the new one [V] */
  U: number;
  newU: number;
  ra: number;
  /** initial armature current [A] and speed [rpm] */
  Ia: number;
  speedRpm: number;
  brushDrop?: number;
  /** what stays constant when the voltage changes (the field current always does) */
  keep: "power" | "torque";
}

export interface ReducedVoltagePoint {
  /** false when the motor cannot deliver the power at that voltage (no real root) */
  feasible: boolean;
  Ia: number;
  E: number;
  speedRpm: number;
  /** neglecting ra: Ia' = Ia·U/U', n' = n·U'/U (power) or n' = n·U'/U (torque) */
  approx: { Ia: number; speedRpm: number };
}

/**
 * Shunt motor with the voltage changed and the field current constant (Φ
 * constant, E ∝ n). Constant power Pem = E·Ia solves
 *   ra·Ia'² − (U' − ΔUb)·Ia' + Pem = 0   (smaller root);
 * constant torque keeps Ia (T = KΦ·Ia). The speed follows E'/E.
 */
export function reducedVoltagePoint(
  i: ReducedVoltageInput,
): ReducedVoltagePoint {
  const { U, newU, ra, Ia, speedRpm, brushDrop = 0, keep } = i;
  const E = U - Ia * ra - brushDrop;
  const Pem = E * Ia;
  const V = newU - brushDrop;
  let Ia2: number;
  let feasible = true;
  if (keep === "torque") {
    Ia2 = Ia;
  } else if (ra === 0) {
    Ia2 = Pem / V;
  } else {
    const disc = V * V - 4 * ra * Pem;
    if (disc < 0) {
      feasible = false;
      Ia2 = NaN;
    } else {
      Ia2 = (V - Math.sqrt(disc)) / (2 * ra);
    }
  }
  const E2 = newU - Ia2 * ra - brushDrop;
  return {
    feasible,
    Ia: Ia2,
    E: E2,
    speedRpm: (speedRpm * E2) / E,
    approx: {
      Ia: keep === "torque" ? Ia : (Ia * U) / newU,
      speedRpm: (speedRpm * newU) / U,
    },
  };
}
