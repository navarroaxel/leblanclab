import { describe, expect, it } from "vitest";
import {
  autoShortCircuitCurrent,
  autoShortCircuitVoltage,
  autotransformer,
} from "./autotransformer";

// The exam statement (parcial 2025-12-02 tema A, teórico 1) asks for the
// equations without numbers. These checks are the identities of the theory
// plus an independent derivation of the short-circuit voltage.
describe("step-down autotransformer", () => {
  it("380/220 V, 10 kVA (single phase): currents, emfs and powers", () => {
    const t = autotransformer({ U1: 380, U2: 220, phases: 1, S: 10e3 });
    expect(t.a).toBeCloseTo(380 / 220, 10);
    expect(t.I2).toBeCloseTo(45.4545, 4);
    expect(t.I1).toBeCloseTo(26.3158, 4);
    expect(t.Ic).toBeCloseTo(19.1388, 4);
    expect(t.Eseries).toBeCloseTo(160, 10);
    expect(t.Ecommon).toBeCloseTo(220, 10);
    expect(t.Sind).toBeCloseTo(4210.53, 2); // (380−220)·26.316
    expect(t.Scond).toBeCloseTo(5789.47, 2); // 220·26.316
  });

  it("the windings carry S·(1 − 1/a): series and common parts transform the same power", () => {
    const t = autotransformer({ U1: 13200, U2: 6600, phases: 1, S: 500e3 });
    expect(t.a).toBe(2);
    expect(t.advantage).toBeCloseTo(0.5, 10);
    // series winding: (U1 − U2)·I1; common winding: U2·Ic
    expect((13200 - 6600) * t.I1).toBeCloseTo(t.Sind, 6);
    expect(6600 * t.Ic).toBeCloseTo(t.Sind, 6);
    // induced + conductive = total
    expect(t.Sind + t.Scond).toBeCloseTo(t.S, 6);
  });

  it("mmf balance: (N1−N2)·I1 = N2·Ic with N1 = 1", () => {
    for (const U2 of [100, 220, 300]) {
      const t = autotransformer({ U1: 380, U2, phases: 1, I2: 50 });
      expect(t.seriesTurns * t.I1).toBeCloseTo(t.commonTurns * t.Ic, 10);
      // emf per turn is the same in both parts
      expect(t.Eseries / t.seriesTurns).toBeCloseTo(
        t.Ecommon / t.commonTurns,
        8,
      );
    }
  });

  it("three-phase star: S = √3·U·I and the same ratios per phase", () => {
    const t = autotransformer({ U1: 13200, U2: 6600, phases: 3, S: 5e6 });
    expect(t.I2).toBeCloseTo(5e6 / (Math.sqrt(3) * 6600), 6);
    expect(Math.sqrt(3) * 13200 * t.I1).toBeCloseTo(5e6, 4);
    expect(t.Ecommon).toBeCloseTo(6600 / Math.sqrt(3), 6); // phase emf
    expect(t.Sind).toBeCloseTo(2.5e6, 4);
  });

  it("the advantage shrinks as a grows: a → 1 transforms almost nothing by induction", () => {
    const near = autotransformer({ U1: 230, U2: 220, phases: 1, S: 1e3 });
    const far = autotransformer({ U1: 440, U2: 110, phases: 1, S: 1e3 });
    expect(near.advantage).toBeLessThan(0.05);
    expect(far.advantage).toBeCloseTo(0.75, 10);
  });

  it("ucc_auto = ucc_two·(1 − 1/a): derived from the voltage drop in the series winding", () => {
    const a = 380 / 220;
    const uccTwo = 0.04;
    // At rated current I1 the drop is uccTwo of the series winding voltage
    // (U1 − U2); relative to U1 that is ucc_auto.
    const drop = uccTwo * (380 - 220);
    expect(autoShortCircuitVoltage(uccTwo, a)).toBeCloseTo(drop / 380, 12);
    expect(autoShortCircuitVoltage(0.04, 2)).toBeCloseTo(0.02, 12);
    // lower ucc → larger short-circuit current
    expect(autoShortCircuitCurrent(0.04, 2)).toBeCloseTo(50, 10);
    expect(autoShortCircuitCurrent(0.04, 2)).toBeGreaterThan(1 / 0.04);
  });
});
