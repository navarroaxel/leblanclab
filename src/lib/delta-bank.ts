/**
 * Bank of three single-phase transformers, star (no neutral) on the primary
 * and delta on the secondary, running at no load: role of the third harmonic.
 *
 * Model: magnetizing current i = i0·(φ + κ·φ³) with φ in pu of the rated
 * flux amplitude (a saturating core). For φ = sinθ it contains a third
 * harmonic, which is a zero-sequence current (in phase in the three units):
 *   sin³θ = (3·sinθ − sin3θ)/4  →  i = i0·[(1 + 3κ/4)·sinθ − (κ/4)·sin3θ]
 *
 * Closed delta: the third-harmonic current circulates in the delta, so the
 * flux stays sinusoidal and the phase voltages too. Open delta (and primary
 * star without neutral): the third-harmonic current has no path, the current
 * is forced to be sinusoidal and the flux flattens (it gains a third
 * harmonic). The emf e = dφ/dθ then has a third harmonic that is in phase in
 * the three units: it cancels in the line voltages but adds up (×3) across the
 * opening of the delta.
 */

export type DeltaCase = "closed" | "open";

/** Amplitude and phase of harmonic h of a periodic sampled signal (one period). */
export function harmonic(samples: readonly number[], h: number) {
  const n = samples.length;
  let a = 0;
  let b = 0;
  samples.forEach((v, k) => {
    const t = (2 * Math.PI * h * k) / n;
    a += v * Math.cos(t);
    b += v * Math.sin(t);
  });
  a = (2 * a) / n;
  b = (2 * b) / n;
  // v ≈ b·sin(hθ) + a·cos(hθ)
  return { sin: b, cos: a, amplitude: Math.hypot(a, b) };
}

/** Real root of φ + κ·φ³ = y (monotonic for κ ≥ 0), by bisection. */
export function fluxFromCurrent(y: number, kappa: number) {
  let lo = -Math.abs(y) - 1e-12;
  let hi = Math.abs(y) + 1e-12;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (mid + kappa * mid ** 3 < y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface BankResult {
  theta: number[];
  /** flux, current and emf over one cycle (pu) */
  flux: number[];
  current: number[];
  emf: number[];
  /** harmonic amplitudes */
  flux1: number;
  flux3: number;
  current1: number;
  current3: number;
  emf1: number;
  emf3: number;
  /** e3/e1: third-harmonic phase emf over the fundamental */
  emf3Ratio: number;
  /** voltage across the open delta over the fundamental phase emf (rms ratio) */
  openDeltaRatio: number;
  /** circulating third-harmonic current over the fundamental magnetizing current */
  circulatingRatio: number;
}

export function simulateBank(
  kappa: number,
  kind: DeltaCase,
  n = 720,
): BankResult {
  const theta = Array.from({ length: n }, (_, k) => (2 * Math.PI * k) / n);
  const i1 = 1 + (3 * kappa) / 4;
  let flux: number[];
  let current: number[];
  if (kind === "closed") {
    flux = theta.map(Math.sin);
    current = flux.map((f) => f + kappa * f ** 3);
  } else {
    current = theta.map((t) => i1 * Math.sin(t));
    flux = current.map((i) => fluxFromCurrent(i, kappa));
  }
  // emf = dφ/dθ, from the harmonics of the flux (exact for the sampled signal)
  const hs = [1, 3, 5, 7, 9, 11, 13, 15];
  const coef = hs.map((h) => ({ h, ...harmonic(flux, h) }));
  const emf = theta.map((t) =>
    coef.reduce(
      (s, c) =>
        s + c.h * (c.sin * Math.cos(c.h * t) - c.cos * Math.sin(c.h * t)),
      0,
    ),
  );
  const flux1 = harmonic(flux, 1).amplitude;
  const flux3 = harmonic(flux, 3).amplitude;
  const current1 = harmonic(current, 1).amplitude;
  const current3 = harmonic(current, 3).amplitude;
  const emf1 = harmonic(emf, 1).amplitude;
  const emf3 = harmonic(emf, 3).amplitude;
  const emf3Ratio = emf3 / emf1;
  return {
    theta,
    flux,
    current,
    emf,
    flux1,
    flux3,
    current1,
    current3,
    emf1,
    emf3,
    emf3Ratio,
    openDeltaRatio: kind === "open" ? 3 * emf3Ratio : 0,
    circulatingRatio: kind === "closed" ? current3 / current1 : 0,
  };
}
