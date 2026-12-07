/**
 * Series DC motor and stability of the operating point (unsaturated field).
 *
 * With Φ ∝ Ia the emf and torque are E = k·Ia·Ω and T = k·Ia², and the
 * armature equation U = E + R·Ia (R = ra + rs) gives, in closed form,
 *
 *   Ia(Ω) = U/(k·Ω + R)       T(Ω) = k·U²/(k·Ω + R)²
 *   dT/dΩ = −2·k·T/(k·Ω + R)  (always negative)
 *
 * and at no load (T → 0) the speed grows without limit (runaway).
 *
 * Stability: the machine plus the driven load obey J·dΩ/dt = T_m(Ω) − T_L(Ω).
 * An intersection is stable if a small speed increase makes T_m − T_L
 * negative: dT_m/dΩ < dT_L/dΩ. For a power-law load T_L = c·Ωⁿ at the
 * operating point this reads  n > −2Ω/(Ω + R/k)  (so n ≥ 0 is always stable
 * and n ≤ −2 never is).
 */

export interface SeriesMotor {
  U: number;
  /** total resistance ra + rs [Ω] */
  R: number;
  /** E = k·Ia·Ω [V·s/A] */
  k: number;
}

/** k from a rated point: k = (U − R·Ia)/(Ia·Ω). */
export function seriesMotorFromRatedPoint(
  U: number,
  R: number,
  IaRated: number,
  omegaRated: number,
): SeriesMotor {
  return { U, R, k: (U - R * IaRated) / (IaRated * omegaRated) };
}

export const seriesCurrent = (m: SeriesMotor, omega: number) =>
  m.U / (m.k * omega + m.R);

export const seriesTorque = (m: SeriesMotor, omega: number) =>
  m.k * seriesCurrent(m, omega) ** 2;

export const seriesTorqueSlope = (m: SeriesMotor, omega: number) =>
  (-2 * m.k * seriesTorque(m, omega)) / (m.k * omega + m.R);

/** Speed at which the motor delivers torque T (the inverse of `seriesTorque`). */
export function seriesSpeedAtTorque(m: SeriesMotor, T: number) {
  const Ia = Math.sqrt(T / m.k);
  return (m.U - m.R * Ia) / (m.k * Ia);
}

/** Load torque T_L = T0 + c·Ωⁿ. */
export interface Load {
  T0: number;
  c: number;
  n: number;
}
export const loadTorque = (l: Load, omega: number) => l.T0 + l.c * omega ** l.n;
export const loadSlope = (l: Load, omega: number) =>
  l.c * l.n * omega ** (l.n - 1);

/** Pure power-law load with the given torque at the reference speed. */
export const powerLawLoad = (
  n: number,
  torqueAtRef: number,
  omegaRef: number,
): Load => ({
  T0: 0,
  c: torqueAtRef / omegaRef ** n,
  n,
});

export interface OperatingPoint {
  omega: number;
  torque: number;
  /** d(T_m − T_L)/dΩ at the point: negative = stable */
  slope: number;
  stable: boolean;
}

/** Intersections of the motor and load curves for 0 < Ω ≤ omegaMax. */
export function operatingPoints(
  m: SeriesMotor,
  l: Load,
  omegaMax: number,
  samples = 4000,
): OperatingPoint[] {
  const f = (w: number) => seriesTorque(m, w) - loadTorque(l, w);
  const out: OperatingPoint[] = [];
  let prevW = omegaMax / samples;
  let prevF = f(prevW);
  for (let i = 2; i <= samples; i++) {
    const w = (omegaMax * i) / samples;
    const v = f(w);
    if (prevF === 0 || prevF * v < 0) {
      let a = prevW;
      let b = w;
      for (let it = 0; it < 80; it++) {
        const mid = (a + b) / 2;
        if (f(a) * f(mid) <= 0) b = mid;
        else a = mid;
      }
      const omega = (a + b) / 2;
      const slope = seriesTorqueSlope(m, omega) - loadSlope(l, omega);
      out.push({
        omega,
        torque: seriesTorque(m, omega),
        slope,
        stable: slope < 0,
      });
    }
    prevW = w;
    prevF = v;
  }
  return out;
}

/** Smallest exponent n for which a power-law load is stable at speed Ω: −2Ω/(Ω + R/k). */
export const stabilityLimitExponent = (m: SeriesMotor, omega: number) =>
  (-2 * omega) / (omega + m.R / m.k);

/**
 * Speed response J·dΩ/dt = T_m − T_L (RK4), clamped to [wMin, wMax] so that a
 * runaway or a stall stays finite.
 */
export function simulateSpeed(
  m: SeriesMotor,
  l: Load,
  J: number,
  omega0: number,
  tMax: number,
  bounds: [number, number],
  steps = 800,
): Array<[number, number]> {
  const f = (w: number) => (seriesTorque(m, w) - loadTorque(l, w)) / J;
  const clamp = (w: number) => Math.min(bounds[1], Math.max(bounds[0], w));
  const h = tMax / steps;
  const out: Array<[number, number]> = [[0, omega0]];
  let w = omega0;
  for (let i = 1; i <= steps; i++) {
    const k1 = f(w);
    const k2 = f(clamp(w + (h / 2) * k1));
    const k3 = f(clamp(w + (h / 2) * k2));
    const k4 = f(clamp(w + h * k3));
    w = clamp(w + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
    out.push([i * h, w]);
  }
  return out;
}
