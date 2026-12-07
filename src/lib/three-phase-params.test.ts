import { describe, expect, it } from "vitest";
import {
  starEquivalent,
  threePhaseParameters,
  twoWattmeter,
  type ThreePhaseTransformer,
} from "./three-phase-params";
import {
  absoluteParameters,
  analyzeOpenCircuit,
  analyzeShortCircuit,
  type Transformer,
} from "./transformer";

const SQRT3 = Math.sqrt(3);

describe("two-wattmeter method", () => {
  it("unity power factor: W1 = W2 = P/2, Q = 0", () => {
    const r = twoWattmeter(500, 500);
    expect(r.P).toBe(1000);
    expect(r.Q).toBeCloseTo(0, 12);
    expect(r.cosPhi).toBeCloseTo(1, 12);
  });
  it("recovers P and φ from W = U·I·cos(φ ∓ 30°)", () => {
    const U = 400;
    const I = 10;
    for (const phiDeg of [10, 36.87, 60, -45]) {
      const phi = (phiDeg * Math.PI) / 180;
      const W1 = U * I * Math.cos(phi - Math.PI / 6);
      const W2 = U * I * Math.cos(phi + Math.PI / 6);
      const r = twoWattmeter(W1, W2);
      expect(r.P).toBeCloseTo(SQRT3 * U * I * Math.cos(phi), 8);
      expect(r.phi).toBeCloseTo(phi, 10);
      expect(r.S).toBeCloseTo(SQRT3 * U * I, 8);
    }
  });
});

describe("three-phase test analysis", () => {
  // Three identical single-phase units of the 500 kVA problem of phase 1
  // (10000/1000 V, I0 = 2 A, P0 = 8013 W, cc 800 V / 50 A / 12520 W) form a
  // 1.5 MVA bank. Whatever the connection, the per-unit parameters must be
  // the ones of one unit.
  const unit: Transformer = { Sn: 500e3, U1n: 10000, U2n: 1000 };
  const oc1 = analyzeOpenCircuit({ U0: 10000, I0: 2, P0: 8013, side: 1 }, unit);
  const sc1 = analyzeShortCircuit(
    { Ucc: 800, Icc: 50, Pcc: 12520, side: 1 },
    unit,
  );

  const cases: Array<[string, ThreePhaseTransformer, number]> = [
    [
      "Y on the HV side",
      {
        Sn: 1.5e6,
        U1L: SQRT3 * 10000,
        U2L: SQRT3 * 1000,
        hvDelta: false,
        lvDelta: false,
      },
      1,
    ],
    [
      "delta on the HV side",
      {
        Sn: 1.5e6,
        U1L: 10000,
        U2L: SQRT3 * 1000,
        hvDelta: true,
        lvDelta: false,
      },
      SQRT3,
    ],
  ];

  for (const [name, t, hvCurrentFactor] of cases) {
    it(`per-unit parameters equal those of one unit (${name})`, () => {
      // line quantities on the HV side
      const ULine = t.U1L;
      const ILine = 2 * hvCurrentFactor; // I0 of a unit, as line current
      const r = threePhaseParameters(
        t,
        { ULine, ILine, P: 3 * 8013, side: 1 },
        {
          ULine: ULine * 0.08,
          ILine: 50 * hvCurrentFactor,
          P: 3 * 12520,
          side: 1,
        },
      );
      expect(r.open.Gp).toBeCloseTo(oc1.Gp, 10);
      expect(r.open.Bm).toBeCloseTo(oc1.Bm, 10);
      expect(r.short.ucc).toBeCloseTo(sc1.ucc, 10);
      expect(r.short.uRcc).toBeCloseTo(sc1.uRcc, 10);
      expect(r.short.uXcc).toBeCloseTo(sc1.uXcc, 10);
      expect(r.PccRated).toBeCloseTo(3 * sc1.PccN, 6);
    });
  }

  it("absolute values per phase of the star equivalent: Rp = U_L²/P0 and re = uRcc·U_L²/Sn", () => {
    const t = cases[0]![1];
    const r = threePhaseParameters(
      t,
      { ULine: t.U1L, ILine: 2, P: 3 * 8013, side: 1 },
      { ULine: t.U1L * 0.08, ILine: 50, P: 3 * 12520, side: 1 },
    );
    expect(r.hv.Rp).toBeCloseTo(t.U1L ** 2 / (3 * 8013), 4);
    expect(r.hv.re).toBeCloseTo((r.short.uRcc * t.U1L ** 2) / t.Sn, 8);
    // same as the single-phase unit (the star-equivalent phase is one unit)
    const abs1 = absoluteParameters(oc1, sc1, unit, 1);
    expect(r.hv.re).toBeCloseTo(abs1.re, 6);
    expect(r.hv.Rp).toBeCloseTo(abs1.Rp, 4);
    expect(r.hv.xe).toBeCloseTo(abs1.xe, 6);
    expect(r.hv.Xm).toBeCloseTo(abs1.Xm, 4);
  });

  it("a delta winding has three times the impedance of the equivalent star phase", () => {
    const t = cases[1]![1];
    const r = threePhaseParameters(
      t,
      { ULine: t.U1L, ILine: 2 * SQRT3, P: 3 * 8013, side: 1 },
      { ULine: t.U1L * 0.08, ILine: 50 * SQRT3, P: 3 * 12520, side: 1 },
    );
    expect(r.hvWindingFactor).toBe(3);
    // real winding: Z_delta = U_L²/(P0/3) = 3·U_L²/P0 = 3 × Rp of the star equivalent
    expect(3 * r.hv.Rp).toBeCloseTo((3 * t.U1L ** 2) / (3 * 8013), 4);
    expect(starEquivalent(t).U1n).toBeCloseTo(10000 / SQRT3, 8);
  });

  it("test not at rated values: no-load at 90 % of Un and short circuit at 80 % of In", () => {
    const t = cases[0]![1];
    const r = threePhaseParameters(
      t,
      { ULine: 0.9 * t.U1L, ILine: 0.9 * 2, P: 3 * 8013 * 0.81, side: 1 },
      {
        ULine: t.U1L * 0.08 * 0.8,
        ILine: 50 * 0.8,
        P: 3 * 12520 * 0.64,
        side: 1,
      },
    );
    expect(r.open.Gp).toBeCloseTo(oc1.Gp, 10);
    expect(r.short.uRcc).toBeCloseTo(sc1.uRcc, 10);
    expect(r.short.ucc).toBeCloseTo(sc1.ucc, 10);
  });
});

describe("parcial 2 recup. 2023-12-19 tema A: 100 kVA 400/6600 V (Yd7)", () => {
  // no-load 400 V / 1250 W; short circuit 314 V / 1600 W with Icc = In. The
  // statement does not say on which side the short circuit was done: taken on
  // the 6600 V side (ucc = 4.76 %, a typical value). I0 is not given, so it
  // is not used here.
  const t: ThreePhaseTransformer = {
    Sn: 100e3,
    U1L: 400,
    U2L: 6600,
    hvDelta: false,
    lvDelta: true,
  };
  const In2 = 100e3 / (SQRT3 * 6600);

  it("uRcc, ucc, uXcc and the absolute values referred to the 6600 V side", () => {
    const r = threePhaseParameters(
      t,
      { ULine: 400, ILine: 3, P: 1250, side: 1 },
      { ULine: 314, ILine: In2, P: 1600, side: 2 },
    );
    expect(r.short.uRcc).toBeCloseTo(0.016, 10);
    expect(r.short.ucc).toBeCloseTo(314 / 6600, 10);
    expect(r.short.uXcc).toBeCloseTo(
      Math.sqrt((314 / 6600) ** 2 - 0.016 ** 2),
      10,
    );
    expect(r.open.Gp).toBeCloseTo(0.0125, 10);
    // Zb = U_L²/Sn = 435.6 Ω on the 6600 V side (star equivalent)
    expect(r.lv.re).toBeCloseTo(0.016 * 435.6, 6);
    expect(r.lv.xe).toBeCloseTo(r.short.uXcc * 435.6, 6);
    // delta winding of the 6600 V side: three times the star-equivalent value
    expect(r.lvWindingFactor).toBe(3);
  });
});
