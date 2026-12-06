/**
 * Thermal behaviour of a transformer (single-body heating model, IRAM 2018).
 *
 * Notation (course notes): θ = overtemperature over ambient [°C], θmax = final
 * overtemperature at a given load, τ = time constant, h = total heat transfer
 * coefficient [W/(m²·°C)], S = radiating surface [m²], P0 = no-load (iron)
 * losses, Pcun = copper losses at rated current.
 *
 *   steady state     θmax = P_loss / (h·S)
 *   heating          θ(t) = θmax − (θmax − θ0)·e^(−t/τ1)
 *   cooling (off)    θ(t) = θ0·e^(−t/τ2)
 *
 * Time units are free as long as durations and time constants share them.
 */

/** Final overtemperature when `lossW` watts are dissipated: θmax = P/(h·S). */
export function finalOvertemperatureFromLosses(
  lossW: number,
  h: number,
  surface: number,
) {
  return lossW / (h * surface);
}

/** Heating from rest: θ(t) = θmax·(1 − e^(−t/τ)). Inverts to θmax from one reading. */
export function finalOvertemperatureFromReading(
  theta: number,
  t: number,
  tau: number,
) {
  return theta / (1 - Math.exp(-t / tau));
}

/**
 * Pcun/P0 from the final overtemperatures at full load and at no load (same
 * dissipation constant h·S): θfull/θ0 = (P0 + Pcun)/P0.
 */
export function copperToIronRatio(thetaFull: number, thetaNoLoad: number) {
  return thetaFull / thetaNoLoad - 1;
}

/** Total losses at rated load from the efficiency: P = Sn·cosφ·(1/η − 1). */
export function fullLoadLosses(Sn: number, eta: number, cosPhi = 1) {
  return Sn * cosPhi * (1 / eta - 1);
}

export interface ThermalModel {
  P0: number;
  Pcun: number;
  /** Final overtemperature at rated load [°C]. */
  thetaMaxFull: number;
  tauHeating: number;
  /** Time constant with the transformer disconnected; defaults to `tauHeating`. */
  tauCooling?: number;
}

/** Final overtemperature at load index c (losses P0 + c²·Pcun). */
export function finalOvertemperature(m: ThermalModel, c: number) {
  return (m.thetaMaxFull * (m.P0 + c * c * m.Pcun)) / (m.P0 + m.Pcun);
}

/** `load` is the load index c; `null` means disconnected (no losses at all). */
export interface ThermalSegment {
  duration: number;
  load: number | null;
}

export interface ThermalResult {
  points: Array<[number, number]>;
  /** Overtemperature at the start of each segment, plus the final one. */
  boundaries: number[];
  peak: { t: number; theta: number };
  end: number;
}

/** Overtemperature after `dt` in one segment starting from `theta0`. */
export function stepOvertemperature(
  m: ThermalModel,
  theta0: number,
  seg: ThermalSegment,
  dt: number,
) {
  if (seg.load === null) {
    return theta0 * Math.exp(-dt / (m.tauCooling ?? m.tauHeating));
  }
  const thetaF = finalOvertemperature(m, seg.load);
  return thetaF - (thetaF - theta0) * Math.exp(-dt / m.tauHeating);
}

/**
 * Overtemperature curve for a sequence of load segments. Each segment is a
 * closed-form exponential, so the maximum is always at a segment boundary.
 */
export function simulateOvertemperature(
  m: ThermalModel,
  segments: ThermalSegment[],
  theta0 = 0,
  samplesPerSegment = 40,
): ThermalResult {
  const points: Array<[number, number]> = [[0, theta0]];
  const boundaries = [theta0];
  let t = 0;
  let theta = theta0;
  let peak = { t: 0, theta: theta0 };
  for (const seg of segments) {
    for (let i = 1; i <= samplesPerSegment; i++) {
      const dt = (seg.duration * i) / samplesPerSegment;
      points.push([t + dt, stepOvertemperature(m, theta, seg, dt)]);
    }
    theta = stepOvertemperature(m, theta, seg, seg.duration);
    t += seg.duration;
    boundaries.push(theta);
    if (theta > peak.theta) peak = { t, theta };
  }
  return { points, boundaries, peak, end: theta };
}
