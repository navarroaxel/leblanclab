import { describe, expect, it } from "vitest";
import { fluxFromCurrent, harmonic, simulateBank } from "./delta-bank";

// The exam statement (parcial 2025-12-02 tema A, teórico 2) is theory
// without numbers, so these tests check the analytic Fourier results of the
// cubic saturation model and the properties of the third harmonic.
describe("star–delta bank at no load", () => {
  it("harmonic() recovers a known signal", () => {
    const n = 360;
    const s = Array.from({ length: n }, (_, k) => {
      const t = (2 * Math.PI * k) / n;
      return 2 * Math.sin(t) - 0.5 * Math.sin(3 * t) + 0.25 * Math.cos(5 * t);
    });
    expect(harmonic(s, 1).amplitude).toBeCloseTo(2, 10);
    expect(harmonic(s, 3).amplitude).toBeCloseTo(0.5, 10);
    expect(harmonic(s, 5).amplitude).toBeCloseTo(0.25, 10);
    expect(harmonic(s, 2).amplitude).toBeCloseTo(0, 10);
  });

  it("closed delta: sinusoidal flux, current with i1 = 1 + 3κ/4 and i3 = κ/4", () => {
    const kappa = 0.6;
    const r = simulateBank(kappa, "closed");
    expect(r.flux1).toBeCloseTo(1, 10);
    expect(r.flux3).toBeCloseTo(0, 10);
    expect(r.current1).toBeCloseTo(1 + (3 * kappa) / 4, 10);
    expect(r.current3).toBeCloseTo(kappa / 4, 10);
    expect(r.emf3).toBeCloseTo(0, 8); // the phase emf is sinusoidal
    expect(r.circulatingRatio).toBeCloseTo(
      kappa / 4 / (1 + (3 * kappa) / 4),
      10,
    );
    expect(r.openDeltaRatio).toBe(0);
  });

  it("open delta: sinusoidal current, flat-topped flux, third-harmonic emf", () => {
    const kappa = 0.6;
    const r = simulateBank(kappa, "open");
    expect(r.current3).toBeCloseTo(0, 10);
    expect(r.current1).toBeCloseTo(1 + (3 * kappa) / 4, 10);
    // the flux satisfies the saturation curve at every sample
    r.flux.forEach((f, k) => {
      expect(f + kappa * f ** 3).toBeCloseTo(r.current[k]!, 9);
    });
    // flat top: the peak of the flux is below the amplitude of its fundamental
    const peak = Math.max(...r.flux);
    expect(peak).toBeLessThan(r.flux1);
    expect(r.flux3).toBeGreaterThan(0);
    expect(r.emf3Ratio).toBeGreaterThan(0.1);
  });

  it("small saturation: e3/e1 ≈ 3κ/4 and the open delta reads 3·e3", () => {
    const kappa = 0.02;
    const r = simulateBank(kappa, "open");
    expect(r.emf3Ratio / ((3 * kappa) / 4)).toBeCloseTo(1, 1);
    expect(r.openDeltaRatio).toBeCloseTo(3 * r.emf3Ratio, 12);
    expect(simulateBank(0, "open").openDeltaRatio).toBeCloseTo(0, 10);
  });

  it("only odd harmonics; the third cancels in line voltages and adds in the open delta", () => {
    const r = simulateBank(0.8, "open");
    expect(harmonic(r.emf, 2).amplitude).toBeLessThan(1e-9);
    expect(harmonic(r.emf, 4).amplitude).toBeLessThan(1e-9);
    const n = r.emf.length;
    const third = n / 3;
    const at = (k: number) => r.emf[((k % n) + n) % n]!;
    // line voltage = phase emf minus the one 120° behind
    const line = r.emf.map((_, k) => at(k) - at(k - third));
    expect(harmonic(line, 3).amplitude).toBeLessThan(1e-9);
    expect(harmonic(line, 1).amplitude).toBeCloseTo(Math.sqrt(3) * r.emf1, 8);
    // sum of the three phases (what the open delta measures) = 3·e3 only
    const sum = r.emf.map((_, k) => at(k) + at(k - third) + at(k - 2 * third));
    expect(harmonic(sum, 1).amplitude).toBeLessThan(1e-9);
    expect(harmonic(sum, 3).amplitude).toBeCloseTo(3 * r.emf3, 8);
  });

  it("fluxFromCurrent is the inverse of φ + κφ³", () => {
    for (const y of [-2, -0.3, 0, 0.7, 1.9]) {
      const f = fluxFromCurrent(y, 0.9);
      expect(f + 0.9 * f ** 3).toBeCloseTo(y, 10);
    }
  });
});
