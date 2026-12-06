/**
 * Iron-core reactor with an air gap (note 01 of Lemozy, slides 00a/00b).
 *
 * Notation: N turns, f frequency, S cross section of the iron (S_Fe),
 * lFe mean length of the iron path, lg air-gap length, μr relative
 * permeability of the iron, Bmax peak flux density, E rms induced emf,
 * Im magnetizing current, Ip loss current, I0 = √(Im² + Ip²), Rp and Xm the
 * parallel branch of the equivalent circuit (Gp = 1/Rp, Bm = 1/Xm).
 *
 * Model: linear iron (constant μr, no saturation), no fringing at the gap,
 * sinusoidal magnetizing current (the exam says to neglect its distortion).
 *
 *   Ampère        N·Imax = Hfe·lFe + Hg·lg = Bmax·(lFe/(μ0·μr) + lg/μ0)
 *   rms current   Im = Imax/√2
 *   emf           E = 4.44·f·N·S·Bmax
 */

export const MU0 = 4e-7 * Math.PI;

export interface ReactorCore {
  N: number;
  f: number;
  /** iron cross section [m²] */
  S: number;
  /** mean iron path length [m] */
  lFe: number;
  /** air-gap length [m] */
  lg: number;
  muR: number;
  /** peak flux density [T] */
  Bmax: number;
}

/** Peak magnetomotive force split between iron and gap [A·turn]. */
export function peakMmf(c: ReactorCore) {
  const iron = (c.Bmax / (MU0 * c.muR)) * c.lFe;
  const gap = (c.Bmax / MU0) * c.lg;
  return { iron, gap, total: iron + gap, gapShare: gap / (iron + gap) };
}

/** rms magnetizing current, sinusoidal approximation. */
export function magnetizingCurrent(c: ReactorCore) {
  return peakMmf(c).total / c.N / Math.SQRT2;
}

/** rms induced emf with the course constant 4.44 = 4·kf. */
export function inducedEmf(c: ReactorCore) {
  return 4.44 * c.f * c.N * c.S * c.Bmax;
}

/** Total reluctance [A·turn/Wb] and the resulting inductance [H] (linear iron). */
export function reluctance(c: ReactorCore) {
  return c.lFe / (MU0 * c.muR * c.S) + c.lg / (MU0 * c.S);
}
export const inductance = (c: ReactorCore) => (c.N * c.N) / reluctance(c);

export interface ReactorNoLoad {
  E: number;
  Im: number;
  Ip: number;
  I0: number;
  /** magnetizing reactive power Qm = E·Im [var] */
  Qm: number;
  PFe: number;
  Rp: number;
  Xm: number;
  cosPhi0: number;
}

/**
 * No-load operating point. Iron losses come either as watts or as a fraction
 * of Qm (the exam gives PFe = 10 % of Qm).
 */
export function reactorNoLoad(
  c: ReactorCore,
  losses: { PFe: number } | { fractionOfQm: number },
): ReactorNoLoad {
  const E = inducedEmf(c);
  const Im = magnetizingCurrent(c);
  const Qm = E * Im;
  const PFe = "PFe" in losses ? losses.PFe : losses.fractionOfQm * Qm;
  const Ip = PFe / E;
  const I0 = Math.hypot(Im, Ip);
  return {
    E,
    Im,
    Ip,
    I0,
    Qm,
    PFe,
    Rp: (E * E) / PFe,
    Xm: E / Im,
    cosPhi0: Ip / I0,
  };
}
