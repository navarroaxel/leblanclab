/**
 * Transformer transients: sudden short circuit and energization at no load.
 * All quantities are per unit; time is the angle θ = ω·t [rad].
 *
 * Short circuit (series r + jx, supply √2·sin(θ+α), switching angle α):
 *   √2 sin(θ+α) = uRcc·i + uXcc·di/dθ
 *   i(θ) = √2·Icc·[ sin(θ+α−φcc) − sin(α−φcc)·e^(−θ/tanφcc) ]
 * with Icc = 1/ucc (rms, in pu of In), φcc = atan(uXcc/uRcc), and the time
 * constant τ = L/R = tanφcc/ω. No transient when α = φcc (most favorable);
 * the aperiodic term is largest when α = φcc ∓ 90° (most unfavorable).
 *
 * Energization at no load, in flux linkage λ (pu of the steady peak Û/ω):
 *   dλ/dθ = sin(θ+α) − r·i(λ)
 *   linear core:   λ = −cos(θ+α) + cosα + λr      (r = 0)
 * so the peak can reach 2 + λr when the voltage is zero at switching and the
 * remanent flux λr has the sign of the first half cycle. With the core
 * saturating, the current is the saturation curve evaluated at that flux.
 */

export interface ShortCircuitParams {
  /** short-circuit voltage [pu] */
  ucc: number;
  /** resistive part [pu] */
  uRcc: number;
}

const reactive = ({ ucc, uRcc }: ShortCircuitParams) =>
  Math.sqrt(Math.max(ucc * ucc - uRcc * uRcc, 0));

/** φcc [rad] */
export const shortCircuitAngle = (p: ShortCircuitParams) =>
  Math.atan2(reactive(p), p.uRcc);

/** Time constant in radians (ω·τ = x/r). */
export const shortCircuitTau = (p: ShortCircuitParams) => reactive(p) / p.uRcc;

/** Steady-state rms short-circuit current [pu of In]. */
export const steadyShortCircuit = (p: ShortCircuitParams) => 1 / p.ucc;

/** Switching angles: no transient / largest aperiodic component. */
export const favorableAngle = (p: ShortCircuitParams) => shortCircuitAngle(p);
export const unfavorableAngle = (p: ShortCircuitParams) =>
  shortCircuitAngle(p) - Math.PI / 2;

export interface ShortCircuitSample {
  theta: number;
  /** total current [pu of In] */
  total: number;
  /** permanent (sinusoidal) component */
  ac: number;
  /** aperiodic component */
  dc: number;
}

export function shortCircuitCurrent(
  p: ShortCircuitParams,
  alpha: number,
  theta: number,
): ShortCircuitSample {
  const phi = shortCircuitAngle(p);
  const amp = Math.SQRT2 * steadyShortCircuit(p);
  const ac = amp * Math.sin(theta + alpha - phi);
  const dc =
    -amp * Math.sin(alpha - phi) * Math.exp(-theta / shortCircuitTau(p));
  return { theta, ac, dc, total: ac + dc };
}

export function shortCircuitCurve(
  p: ShortCircuitParams,
  alpha: number,
  thetaMax: number,
  n = 400,
): ShortCircuitSample[] {
  return Array.from({ length: n + 1 }, (_, k) =>
    shortCircuitCurrent(p, alpha, (thetaMax * k) / n),
  );
}

/** Largest |i| over the first cycles [pu of In] and the angle where it happens. */
export function shortCircuitPeak(p: ShortCircuitParams, alpha: number) {
  let peak = 0;
  let at = 0;
  const end = 4 * Math.PI + 6 * shortCircuitTau(p);
  const step = 0.002;
  for (let th = 0; th <= end; th += step) {
    const v = Math.abs(shortCircuitCurrent(p, alpha, th).total);
    if (v > peak) {
      peak = v;
      at = th;
    }
  }
  return { peak, theta: at };
}

/** Peak factor κ: first peak over √2·Icc (≤ 2). */
export const peakFactor = (p: ShortCircuitParams, alpha: number) =>
  shortCircuitPeak(p, alpha).peak / (Math.SQRT2 * steadyShortCircuit(p));

/** IEC 60909 approximation κ = 1.02 + 0.98·e^(−3R/X), for comparison. */
export const peakFactorIEC = (p: ShortCircuitParams) =>
  1.02 + 0.98 * Math.exp(-(3 * p.uRcc) / reactive(p));

export interface EnergizationParams {
  /** steady no-load magnetizing current, peak [pu of In]: i = λ/Lm for |λ| ≤ knee */
  im0Peak: number;
  /** flux at which the core starts to saturate [pu of the steady peak] */
  knee: number;
  /** slope inductance beyond the knee [pu] (air-core-like) */
  Lsat: number;
  /** series resistance (winding + source) [pu of Un/In] */
  Rpu: number;
}

/** Magnetizing current [pu of In] for a flux linkage λ [pu]: linear up to the knee, then the saturation slope. */
export function magnetizingCurrent(p: EnergizationParams, lambda: number) {
  const Lm = 1 / p.im0Peak;
  const a = Math.abs(lambda);
  const i = a <= p.knee ? a / Lm : p.knee / Lm + (a - p.knee) / p.Lsat;
  return Math.sign(lambda) * i;
}

export interface EnergizationSample {
  theta: number;
  lambda: number;
  current: number;
}

/**
 * Integrates dλ/dθ = sin(θ+α) − r·i(λ) with fixed-step RK4 (r = Rpu/√2),
 * starting from the remanent flux λr.
 */
export function energization(
  p: EnergizationParams,
  alpha: number,
  lambdaR: number,
  thetaMax: number,
  stepsPerRad = 40,
): EnergizationSample[] {
  const r = p.Rpu / Math.SQRT2;
  const f = (th: number, lam: number) =>
    Math.sin(th + alpha) - r * magnetizingCurrent(p, lam);
  const steps = Math.ceil(thetaMax * stepsPerRad);
  const h = thetaMax / steps;
  const out: EnergizationSample[] = [];
  let lam = lambdaR;
  for (let k = 0; k <= steps; k++) {
    const th = k * h;
    out.push({ theta: th, lambda: lam, current: magnetizingCurrent(p, lam) });
    const k1 = f(th, lam);
    const k2 = f(th + h / 2, lam + (h / 2) * k1);
    const k3 = f(th + h / 2, lam + (h / 2) * k2);
    const k4 = f(th + h, lam + h * k3);
    lam += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return out;
}

/** Peak flux without saturation or resistance: 1 + |cosα + λr|. */
export const linearFluxPeak = (alpha: number, lambdaR: number) =>
  1 + Math.abs(Math.cos(alpha) + lambdaR);

/**
 * Closed form of the linear core with resistance (a = r/Lm per radian):
 * dλ/dθ + a·λ = sin(θ+α)  →  λ = [a·sin(θ+α) − cos(θ+α)]/(1+a²) + C·e^(−aθ).
 */
export function linearEnergizationFlux(
  a: number,
  alpha: number,
  lambdaR: number,
  theta: number,
) {
  const part = (th: number) =>
    (a * Math.sin(th + alpha) - Math.cos(th + alpha)) / (1 + a * a);
  return part(theta) + (lambdaR - part(0)) * Math.exp(-a * theta);
}
