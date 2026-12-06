import { describe, expect, it } from "vitest";
import {
  energization,
  favorableAngle,
  linearEnergizationFlux,
  linearFluxPeak,
  magnetizingCurrent,
  peakFactor,
  peakFactorIEC,
  shortCircuitAngle,
  shortCircuitCurrent,
  shortCircuitPeak,
  shortCircuitTau,
  steadyShortCircuit,
  unfavorableAngle,
  type EnergizationParams,
  type ShortCircuitParams,
} from "./transients";

// The exam statements for these transients are theory questions (equivalent
// circuit, differential equation, solution, most favorable/unfavorable case)
// with no numbers. The 500 kVA data (ucc 8 %, uRcc 2.504 %) come from the
// problem used in phase 1; the checks are the analytic properties and an
// independent numerical integration of the differential equation.
const sc: ShortCircuitParams = { ucc: 0.08, uRcc: 0.02504 };

describe("short-circuit transient", () => {
  it("steady current, φcc and time constant", () => {
    expect(steadyShortCircuit(sc)).toBeCloseTo(12.5, 10);
    expect((shortCircuitAngle(sc) * 180) / Math.PI).toBeCloseTo(71.76, 2);
    // τ = x/(ω r) = 0.07598/(2π·50·0.02504) = 9.66 ms
    expect((shortCircuitTau(sc) / (2 * Math.PI * 50)) * 1000).toBeCloseTo(
      9.66,
      2,
    );
  });

  it("the solution satisfies the differential equation (RK4 reference)", () => {
    const x = Math.sqrt(sc.ucc ** 2 - sc.uRcc ** 2);
    for (const alpha of [0, 0.7, 1.9, -1.2]) {
      // integrate √2·sin(θ+α) = uRcc·i + uXcc·di/dθ from i(0) = 0
      const f = (th: number, i: number) =>
        (Math.SQRT2 * Math.sin(th + alpha) - sc.uRcc * i) / x;
      let i = 0;
      const h = 0.001;
      for (let th = 0; th < 8; th += h) {
        const k1 = f(th, i);
        const k2 = f(th + h / 2, i + (h / 2) * k1);
        const k3 = f(th + h / 2, i + (h / 2) * k2);
        const k4 = f(th + h, i + h * k3);
        i += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      expect(shortCircuitCurrent(sc, alpha, 8.0).total).toBeCloseTo(i, 4);
    }
  });

  it("most favorable switching angle: no transient, peak = √2·Icc", () => {
    const a = favorableAngle(sc);
    expect(shortCircuitCurrent(sc, a, 0).total).toBeCloseTo(0, 10);
    expect(shortCircuitCurrent(sc, a, 1).dc).toBeCloseTo(0, 10);
    expect(shortCircuitPeak(sc, a).peak).toBeCloseTo(Math.SQRT2 * 12.5, 3);
    expect(peakFactor(sc, a)).toBeCloseTo(1, 3);
  });

  it("most unfavorable angle: first peak of 24.1·In, κ = 1.36", () => {
    const a = unfavorableAngle(sc);
    expect(shortCircuitCurrent(sc, a, 0).total).toBeCloseTo(0, 10); // i(0) = 0
    const { peak, theta } = shortCircuitPeak(sc, a);
    expect(peak).toBeCloseTo(24.08, 1);
    expect(theta).toBeCloseTo(3.02, 1); // about half a cycle (9.6 ms)
    const k = peakFactor(sc, a);
    expect(k).toBeCloseTo(1.362, 2);
    // close to (and below) the IEC 60909 value 1.02 + 0.98·e^(−3R/X)
    expect(peakFactorIEC(sc)).toBeGreaterThan(k);
    expect(peakFactorIEC(sc) - k).toBeLessThan(0.03);
  });

  it("α = φcc − 90° maximizes the aperiodic component and is within 2 % of the largest peak", () => {
    const worst = unfavorableAngle(sc);
    const amp = Math.SQRT2 * steadyShortCircuit(sc);
    // initial aperiodic component: |dc(0)| = √2·Icc·|sin(α−φcc)| is largest at ∓90°
    expect(Math.abs(shortCircuitCurrent(sc, worst, 0).dc)).toBeCloseTo(amp, 8);
    let globalMax = 0;
    for (let a = -Math.PI; a < Math.PI; a += 0.05) {
      globalMax = Math.max(globalMax, shortCircuitPeak(sc, a).peak);
      expect(Math.abs(shortCircuitCurrent(sc, a, 0).dc)).toBeLessThanOrEqual(
        amp + 1e-9,
      );
    }
    // the true maximum peak is at a slightly different angle (24.4 vs 24.1 pu)
    const atWorst = shortCircuitPeak(sc, worst).peak;
    expect(atWorst).toBeLessThanOrEqual(globalMax);
    expect((globalMax - atWorst) / globalMax).toBeLessThan(0.02);
  });

  it("the aperiodic part decays and the permanent part remains", () => {
    const a = unfavorableAngle(sc);
    const late = shortCircuitCurrent(sc, a, 30 * shortCircuitTau(sc));
    expect(Math.abs(late.dc)).toBeLessThan(1e-6);
    expect(late.total).toBeCloseTo(late.ac, 6);
  });
});

describe("energization at no load", () => {
  const core: EnergizationParams = {
    im0Peak: 0.03,
    knee: 1.2,
    Lsat: 0.3,
    Rpu: 0.01,
  };
  const linear: EnergizationParams = { ...core, knee: 1e9 };

  it("linear core without resistance: λ = −cos(θ+α) + cosα + λr, peak 2 + λr", () => {
    const noR: EnergizationParams = { ...linear, Rpu: 0 };
    const alpha = 0;
    const lambdaR = 0.8;
    const s = energization(noR, alpha, lambdaR, 2 * Math.PI);
    const mid = s[Math.round(s.length / 2)]!;
    expect(mid.lambda).toBeCloseTo(
      -Math.cos(mid.theta + alpha) + Math.cos(alpha) + lambdaR,
      6,
    );
    const peak = Math.max(...s.map((p) => p.lambda));
    expect(peak).toBeCloseTo(2.8, 3);
    expect(linearFluxPeak(alpha, lambdaR)).toBeCloseTo(2.8, 10);
  });

  it("linear core with resistance matches the closed form", () => {
    const Lm = 1 / linear.im0Peak;
    const a = linear.Rpu / Math.SQRT2 / Lm;
    const s = energization(linear, 0.4, -0.3, 6 * Math.PI);
    for (const k of [10, 200, 600, s.length - 1]) {
      const p = s[k]!;
      expect(p.lambda).toBeCloseTo(
        linearEnergizationFlux(a, 0.4, -0.3, p.theta),
        5,
      );
    }
  });

  it("most favorable case (voltage peak, no remanence): no inrush", () => {
    const s = energization(core, Math.PI / 2, 0, 6 * Math.PI);
    const peakFlux = Math.max(...s.map((p) => Math.abs(p.lambda)));
    expect(peakFlux).toBeLessThan(1.01); // stays at the steady amplitude
    const peakI = Math.max(...s.map((p) => Math.abs(p.current)));
    expect(peakI).toBeLessThan((0.0301 * 1.2) / 1.2 + 1e-3); // ≈ steady im0 peak
  });

  it("most unfavorable case (zero crossing, remanence of the same sign): saturation and a large inrush", () => {
    const s = energization(core, 0, 0.8, 10 * Math.PI);
    const peakFlux = Math.max(...s.map((p) => p.lambda));
    expect(peakFlux).toBeGreaterThan(core.knee); // saturates
    const peakI = Math.max(...s.map((p) => p.current));
    // far above the 0.03 steady peak and of the order of the rated current
    expect(peakI).toBeGreaterThan(1);
    expect(peakI / core.im0Peak).toBeGreaterThan(30);
  });

  it("remanence of the opposite sign reduces the inrush", () => {
    const same = energization(core, 0, 0.8, 10 * Math.PI);
    const opposite = energization(core, 0, -0.8, 10 * Math.PI);
    const pk = (s: typeof same) =>
      Math.max(...s.map((p) => Math.abs(p.current)));
    expect(pk(opposite)).toBeLessThan(pk(same));
  });

  it("the inrush decays with the resistance", () => {
    const s = energization(core, 0, 0.8, 120 * Math.PI, 20);
    const firstPeak = Math.max(...s.slice(0, 80).map((p) => p.current));
    const lastPeak = Math.max(...s.slice(-200).map((p) => Math.abs(p.current)));
    expect(lastPeak).toBeLessThan(firstPeak / 2);
  });

  it("magnetizing curve: linear then slope Lsat", () => {
    expect(magnetizingCurrent(core, 1)).toBeCloseTo(0.03, 10);
    expect(magnetizingCurrent(core, -1)).toBeCloseTo(-0.03, 10);
    expect(magnetizingCurrent(core, 1.2 + 0.3)).toBeCloseTo(0.036 + 1, 10);
  });
});
