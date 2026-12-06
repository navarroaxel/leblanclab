import { describe, expect, it } from "vitest";
import {
  absoluteParameters,
  analyzeOpenCircuit,
  analyzeShortCircuit,
  correctResistance,
  referLossesToTemperature,
  shortCircuitAtReference,
  efficiency,
  fromMaxEfficiency,
  fromTwoEfficiencies,
  maxEfficiency,
  maxEfficiencyLoad,
  maxRegulationAngle,
  phasorDiagram,
  voltageRegulation,
  voltageRegulationApprox,
  type Transformer,
} from "@/lib/transformer";

// Expected values come from real exam problems (see docs/sources/discord/examenes).
describe("short-circuit test", () => {
  // Parcial 1 recup. 2024-12-17 / final 2024-08-01: 1500 kVA, 15000/3000 V,
  // test measured on the LV side at 460 A (not the rated 500 A).
  it("brings a test at I ≠ In back to rated current", () => {
    const t: Transformer = { Sn: 1.5e6, U1n: 15000, U2n: 3000 };
    const sc = analyzeShortCircuit(
      { Ucc: 207, Icc: 460, Pcc: 31740, side: 2 },
      t,
    );
    expect(sc.ucc).toBeCloseTo(0.075, 6);
    expect(sc.uRcc).toBeCloseTo(0.025, 6);
    expect(sc.uXcc).toBeCloseTo(Math.sqrt(0.075 ** 2 - 0.025 ** 2), 9);
  });
});

describe("500 kVA 10000/1000 V problem", () => {
  // Isc(Un) = 625 A, cosφcc = 0.313, I0 = 2 A, ηmax at c = 0.8.
  const t: Transformer = { Sn: 5e5, U1n: 10000, U2n: 1000 };
  const ucc = t.Sn / t.U1n / 625; // 8 %
  const uRcc = ucc * 0.313;
  const P0pu = 0.8 ** 2 * uRcc; // ηmax ⇒ Pcu = Pfe ⇒ P0 = c²·Pcc

  it("derives the shunt branch from the no-load data", () => {
    expect(ucc).toBeCloseTo(0.08, 9);
    const oc = analyzeOpenCircuit(
      { U0: 10000, I0: 2, P0: P0pu * t.Sn, side: 1 },
      t,
    );
    expect(oc.P0pu).toBeCloseTo(0.016026, 6);
    expect(oc.I0pu).toBeCloseTo(0.04, 9);
    expect(oc.Bm).toBeCloseTo(Math.sqrt(0.04 ** 2 - oc.Gp ** 2), 9);
    expect(maxEfficiencyLoad(oc.P0pu, uRcc)).toBeCloseTo(0.8, 9);
  });
});

describe("efficiency", () => {
  // Final 2025-02-20: η = 93.02 % (c = 1, cosφ = 0.8) and
  // 94.34 % (c = 0.5, cosφ = 1) on a 100 kVA unit.
  it("recovers iron and copper losses from two efficiencies", () => {
    const { P0pu, PccPu } = fromTwoEfficiencies(
      { c: 1, cosPhi: 0.8, eta: 0.9302 },
      { c: 0.5, cosPhi: 1, eta: 0.9434 },
    );
    expect(P0pu * 100).toBeCloseTo(2.0, 1); // kW
    expect(PccPu * 100).toBeCloseTo(4.0, 1); // kW
  });

  // Course note 05: Pcc = 0.015, P0 = 0.01 ⇒ ηmax at c = 81.65 %.
  it("puts the maximum at c = √(P0/Pcc)", () => {
    expect(maxEfficiencyLoad(0.01, 0.015)).toBeCloseTo(0.8165, 4);
    expect(maxEfficiency(1, 0.01, 0.015)).toBeGreaterThan(
      efficiency(1, 1, 0.01, 0.015),
    );
  });
});

describe("voltage regulation", () => {
  // Parcial 1 recup. 2025-12-23 tema B: 500 kVA 3300/500 V,
  // ηmax = 97 % at c = 3/4 with cosφ = 1 and ucc = 10 %; Δ at cosφ = 0.8 ind.
  it("computes it from ηmax and ucc", () => {
    const { P0pu, PccPu } = fromMaxEfficiency(0.97, 0.75, 1);
    expect(PccPu / P0pu).toBeCloseTo(1 / 0.75 ** 2, 9);
    expect(maxEfficiency(1, P0pu, PccPu)).toBeCloseTo(0.97, 9);

    const ucc = 0.1;
    const xe = Math.sqrt(ucc ** 2 - PccPu ** 2);
    const phi = Math.acos(0.8);
    const exact = voltageRegulation(PccPu, xe, 1, phi);
    // the two-term series of eq. 14 must agree with the exact value
    expect(voltageRegulationApprox(PccPu, xe, 1, phi)).toBeCloseTo(exact, 3);
    expect(exact).toBeGreaterThan(0);
    expect(exact).toBeLessThanOrEqual(ucc); // Δ ≤ ucc
  });

  it("is maximum at φ = φcc and negative for capacitive loads", () => {
    const re = 0.01;
    const xe = 0.05;
    const phi = maxRegulationAngle(re, xe);
    expect((phi * 180) / Math.PI).toBeCloseTo(78.69, 2);
    expect(voltageRegulation(re, xe, 1, phi)).toBeCloseTo(
      Math.hypot(re, xe),
      3,
    );
    expect(voltageRegulation(re, xe, 1, -Math.PI / 4)).toBeLessThan(0);
  });
});

describe("absolute parameters and phasor diagram", () => {
  it("refers to the secondary and closes the phasor triangle", () => {
    const t: Transformer = { Sn: 1.5e6, U1n: 15000, U2n: 3000 };
    const sc = analyzeShortCircuit(
      { Ucc: 225, Icc: 500, Pcc: 37500, side: 2 },
      t,
    );
    const oc = analyzeOpenCircuit({ U0: 3000, I0: 5, P0: 9000, side: 2 }, t);
    const abs = absoluteParameters(oc, sc, t, 2);
    expect(abs.re).toBeCloseTo(0.025 * (3000 ** 2 / 1.5e6), 9);

    const phi = Math.acos(0.8);
    const ph = phasorDiagram(sc.uRcc, sc.uXcc, 1, phi);
    expect(Math.hypot(...ph.U20)).toBeCloseTo(
      1 + voltageRegulation(sc.uRcc, sc.uXcc, 1, phi),
      12,
    );
  });
});

// Course note 07, eqs. 12 and 38–42.
describe("temperature correction", () => {
  it("refers a resistance to 75 °C with K = 235", () => {
    expect(correctResistance(100, 20)).toBeCloseTo((100 * 310) / 255, 9);
    // aluminum uses K = 225
    expect(correctResistance(100, 20, 75, 225)).toBeCloseTo(
      (100 * 300) / 245,
      9,
    );
    // going back to the same temperature is the identity
    expect(correctResistance(42, 30, 30)).toBeCloseTo(42, 12);
  });

  it("raises Joule losses and lowers additional losses with temperature", () => {
    // 1500 kVA 15000/3000 V: I1n = 100 A, a = 5. Joule = 16.5 kW + 16.5 kW.
    const split = referLossesToTemperature({
      PccN: 37500,
      I1n: 100,
      r1: 1.65,
      r2: 0.066,
      a: 5,
      tResistance: 25,
      tTest: 25,
    });
    expect(split.PjTest).toBeCloseTo(33000, 6);
    expect(split.PadTest).toBeCloseTo(4500, 6);
    expect(split.PjRef).toBeCloseTo((33000 * 310) / 260, 6);
    expect(split.PadRef).toBeCloseTo((4500 * 260) / 310, 6);
    expect(split.PccRef).toBeCloseTo(43120.35, 1);
    expect(split.PjRef).toBeGreaterThan(split.PjTest);
    expect(split.PadRef).toBeLessThan(split.PadTest);
  });

  it("first refers resistances measured at another temperature to the test one", () => {
    const base = {
      PccN: 37500,
      I1n: 100,
      r1: 1.65,
      r2: 0.066,
      a: 5,
      tTest: 25,
    };
    const same = referLossesToTemperature({ ...base, tResistance: 25 });
    // resistances measured hotter than the test imply smaller Joule losses at 25 °C
    const hot = referLossesToTemperature({ ...base, tResistance: 45 });
    expect(hot.PjTest).toBeCloseTo(same.PjTest * (260 / 280), 6);
  });

  it("keeps uXcc and increases uRcc at the reference temperature", () => {
    const t: Transformer = { Sn: 1.5e6, U1n: 15000, U2n: 3000 };
    const sc = analyzeShortCircuit(
      { Ucc: 1125, Icc: 100, Pcc: 37500, side: 1 },
      t,
    );
    const ref = shortCircuitAtReference(sc, 43120.35, t.Sn);
    expect(ref.uXcc).toBe(sc.uXcc);
    expect(ref.uRcc).toBeGreaterThan(sc.uRcc);
    expect(ref.ucc).toBeCloseTo(Math.hypot(ref.uRcc, sc.uXcc), 12);
  });
});

// Parcial 2 recup. 2023-12-19 tema A: three-phase 100 kVA 400/6600 V (Yd7).
// Efficiency only needs total powers, so the single-phase model applies:
// no-load 400 V / 1250 W, short-circuit 314 V / 1600 W at Icc = In.
describe("efficiency of a three-phase transformer from total losses", () => {
  const Sn = 100e3;
  const p0 = 1250 / Sn;
  const pcc = 1600 / Sn;

  it("rated current, cos φ = 0.8 inductive", () => {
    expect(efficiency(1, 0.8, p0, pcc)).toBeCloseTo(80000 / 82850, 10);
  });
  it("half load, cos φ = 1", () => {
    expect(efficiency(0.5, 1, p0, pcc)).toBeCloseTo(50000 / 51650, 10);
  });
  it("maximum efficiency: apparent power and η at cos φ = 1", () => {
    const c = maxEfficiencyLoad(p0, pcc);
    expect(c * 100).toBeCloseTo(88.388, 3); // kVA
    expect(maxEfficiency(1, p0, pcc)).toBeCloseTo(0.97245, 4);
  });
  it("ucc from the short-circuit voltage on the 6600 V side", () => {
    expect(314 / 6600).toBeCloseTo(0.04758, 5);
  });
});
