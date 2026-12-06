import { describe, expect, it } from "vitest";
import {
  cabs,
  cadd,
  carg,
  csub,
  loadImpedance,
  solveParallel,
  unitImpedance,
  type ParallelUnit,
} from "./parallel";

// The exam statements for this topic are theory questions (phasor diagrams)
// with no numbers, so these tests check the textbook properties of each case.
const U1n = 10000;
const base: ParallelUnit = { Sn: 100e3, ratio: 25, ucc: 0.05, uRcc: 0.02 };
const load = (S = 100e3, cos = 0.8, ind = true) =>
  loadImpedance(S, U1n / 25, cos, ind);

describe("parallel transformers", () => {
  it("identical units share the load equally and have no circulating current at no load", () => {
    const r = solveParallel(base, base, U1n, U1n, load());
    expect(cabs(r.IA)).toBeCloseTo(cabs(r.IB), 9);
    expect(cabs(r.IA)).toBeCloseTo(cabs(r.I2) / 2, 9);
    const noLoad = solveParallel(base, base, U1n, U1n, [1e12, 0]);
    expect(cabs(noLoad.IA)).toBeLessThan(1e-6);
  });

  it("same ratio and same per-unit impedance: load splits in proportion to Sn", () => {
    const big = { ...base, Sn: 200e3 };
    const r = solveParallel(big, base, U1n, U1n, load(150e3));
    expect(cabs(r.IA) / cabs(r.IB)).toBeCloseTo(2, 9);
    expect(carg(r.IA)).toBeCloseTo(carg(r.IB), 9); // in phase
    expect(r.loadA).toBeCloseTo(r.loadB, 9);
  });

  it("the unit with the smaller ucc takes more than its share", () => {
    const stiff = { ...base, ucc: 0.04, uRcc: 0.016 };
    const soft = { ...base, ucc: 0.06, uRcc: 0.024 };
    const r = solveParallel(stiff, soft, U1n, U1n, load());
    expect(r.loadA).toBeGreaterThan(r.loadB);
    expect(r.loadA / r.loadB).toBeCloseTo(1.5, 9); // inverse to ucc
  });

  it("parcial 2024-12-17 tema A: same |Z|, XA/RA > XB/RB, aA = aB, R-C load", () => {
    const A = { ...base, uRcc: 0.01 }; // higher X/R
    const B = { ...base, uRcc: 0.03 };
    expect(cabs(unitImpedance(A, U1n))).toBeCloseTo(
      cabs(unitImpedance(B, U1n)),
      9,
    );
    const r = solveParallel(A, B, U1n, U1n, load(100e3, 0.8, false));
    // equal magnitudes but different phases: the sum is below the arithmetic sum
    expect(cabs(r.IA)).toBeCloseTo(cabs(r.IB), 9);
    expect(cabs(r.I2)).toBeLessThan(cabs(r.IA) + cabs(r.IB));
    // unit A (higher X/R) lags I2, unit B leads it
    expect(carg(r.IA) - carg(r.I2)).toBeLessThan(0);
    expect(carg(r.IB) - carg(r.I2)).toBeGreaterThan(0);
    expect(r.I2[0]).toBeCloseTo(r.IA[0] + r.IB[0], 9);
  });

  it("parcial 2025-12-23 tema A: ZA = ZB, aA < aB, R-L load", () => {
    // ZA = ZB in ohm: with another ratio the per-unit base changes (Zb ∝ U2n²)
    const k = (24 / 25) ** 2;
    const A = { ...base, ratio: 24, ucc: base.ucc * k, uRcc: base.uRcc * k };
    const B = { ...base, ratio: 25 };
    const ZA = unitImpedance(A, U1n);
    const ZB = unitImpedance(B, U1n);
    expect(ZA[0]).toBeCloseTo(ZB[0], 9);
    expect(ZA[1]).toBeCloseTo(ZB[1], 9);

    // no load: circulating current Ic = (U20A − U20B)/(ZA + ZB)
    const noLoad = solveParallel(A, B, U1n, U1n, [1e12, 0]);
    const expected =
      cabs(csub([U1n / 24, 0], [U1n / 25, 0])) / cabs(cadd(ZA, ZB));
    expect(cabs(noLoad.IA)).toBeCloseTo(expected, 4);
    expect(cabs(noLoad.IB)).toBeCloseTo(expected, 4);
    expect(cabs(cadd(noLoad.IA, noLoad.IB))).toBeLessThan(1e-6);

    // with load: IA = I2/2 + Ic, IB = I2/2 − Ic; A carries more with R-L
    const r = solveParallel(A, B, U1n, U1n, load());
    expect(cabs(r.IA)).toBeGreaterThan(cabs(r.IB));
    expect(r.IA[0] - r.I2[0] / 2).toBeCloseTo(r.Ic[0], 3);
    expect(r.IA[1] - r.I2[1] / 2).toBeCloseTo(r.Ic[1], 3);
  });
});
