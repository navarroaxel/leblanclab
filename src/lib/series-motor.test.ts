import { describe, expect, it } from "vitest";
import {
  loadSlope,
  operatingPoints,
  powerLawLoad,
  seriesMotorFromRatedPoint,
  seriesSpeedAtTorque,
  seriesTorque,
  seriesTorqueSlope,
  simulateSpeed,
  stabilityLimitExponent,
} from "./series-motor";

// Parcial 2026-12-01 tema A, teórico 1: stability of a series motor and the
// driven mechanism, analysed with the mechanical characteristics. No numbers
// in the statement: the machine below (230 V, 0.5 Ω, 50 A at 1500 rpm) is
// illustrative. The checks are the analytic properties and a dynamic
// simulation of J·dΩ/dt = T_m − T_L.
const rpm = (r: number) => (r * 2 * Math.PI) / 60;
const m = seriesMotorFromRatedPoint(230, 0.5, 50, rpm(1500));
const Tn = seriesTorque(m, rpm(1500));

describe("series motor characteristic", () => {
  it("rated point: k, torque and the closed-form slope", () => {
    expect(m.k).toBeCloseTo((230 - 25) / (50 * rpm(1500)), 10);
    expect(Tn).toBeCloseTo(m.k * 50 * 50, 6);
    // numerical derivative agrees with dT/dΩ = −2kT/(kΩ+R)
    const w = rpm(900);
    const h = 1e-4;
    const num = (seriesTorque(m, w + h) - seriesTorque(m, w - h)) / (2 * h);
    expect(seriesTorqueSlope(m, w)).toBeCloseTo(num, 6);
    expect(seriesTorqueSlope(m, w)).toBeLessThan(0);
  });

  it("inverse and runaway: speed grows without limit as the load torque vanishes", () => {
    expect(seriesSpeedAtTorque(m, Tn)).toBeCloseTo(rpm(1500), 6);
    const w1 = seriesSpeedAtTorque(m, Tn / 10);
    const w2 = seriesSpeedAtTorque(m, Tn / 1000);
    expect(w1).toBeGreaterThan(rpm(1500));
    expect(w2).toBeGreaterThan(5 * w1);
  });
});

describe("stability of the operating point", () => {
  const wMax = rpm(6000);

  it("constant torque and fan loads: one stable point", () => {
    for (const n of [0, 2]) {
      const pts = operatingPoints(m, powerLawLoad(n, Tn, rpm(1500)), wMax);
      expect(pts).toHaveLength(1);
      expect(pts[0]!.omega).toBeCloseTo(rpm(1500), 3);
      expect(pts[0]!.stable).toBe(true);
    }
  });

  it("constant-power load (n = −1) is stable at rated speed", () => {
    const pts = operatingPoints(m, powerLawLoad(-1, Tn, rpm(1500)), wMax);
    expect(pts.some((p) => p.stable && Math.abs(p.omega - rpm(1500)) < 1)).toBe(
      true,
    );
  });

  it("n ≤ −2 loads are never stable; n ≥ 0 loads always are", () => {
    const unstable = operatingPoints(m, powerLawLoad(-3, Tn, rpm(1500)), wMax);
    expect(unstable.length).toBeGreaterThan(0);
    for (const p of unstable) expect(p.stable).toBe(false);
    for (const n of [0, 1, 3]) {
      for (const p of operatingPoints(m, powerLawLoad(n, Tn, rpm(300)), wMax)) {
        expect(p.stable).toBe(true);
      }
    }
  });

  it("the power-law limit n > −2Ω/(Ω + R/k) matches the slope criterion", () => {
    for (const rpmStar of [100, 300, 1500, 4000]) {
      const w = rpm(rpmStar);
      const limit = stabilityLimitExponent(m, w);
      expect(limit).toBeGreaterThan(-2);
      expect(limit).toBeLessThan(0);
      // just above the limit: stable at that speed; just below: unstable
      for (const [n, expected] of [
        [limit + 0.05, true],
        [limit - 0.05, false],
      ] as const) {
        const load = powerLawLoad(n, seriesTorque(m, w), w);
        const slope = seriesTorqueSlope(m, w) - loadSlope(load, w);
        expect(slope < 0).toBe(expected);
      }
    }
  });

  it("dynamic response agrees with the verdict (perturbation +5 %)", () => {
    const J = 2;
    const w0 = rpm(1500);
    const bounds: [number, number] = [rpm(50), rpm(9000)];
    // stable: returns to the operating point
    const fan = powerLawLoad(2, Tn, w0);
    const back = simulateSpeed(m, fan, J, 1.05 * w0, 20, bounds);
    expect(back[back.length - 1]![1]).toBeCloseTo(w0, 0);
    // unstable (n = −3): the perturbation grows (runaway) or collapses (stall)
    const bad = powerLawLoad(-3, Tn, w0);
    const up = simulateSpeed(m, bad, J, 1.05 * w0, 20, bounds);
    expect(up[up.length - 1]![1]).toBeGreaterThan(1.5 * w0);
    const down = simulateSpeed(m, bad, J, 0.95 * w0, 20, bounds);
    expect(down[down.length - 1]![1]).toBeLessThan(0.5 * w0);
  });
});
