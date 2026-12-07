import { describe, expect, it } from "vitest";
import {
  characteristicRegulation,
  externalCharacteristic,
  terminalVoltage,
  type GeneratorModel,
} from "./external-characteristic";
import { criticalResistance, emfFromField, selfExcitation } from "./dc-machine";

// Generator of exercise 4 (50 kW, 250 V: ra = 0.06, rs = 0.04, rd = 125 Ω)
// on the no-load curve of exercise 5 (1000 rpm). It runs saturated: with
// Nf = 1500 turns and If = 2 A the field mmf is 3000 A·turn, which gives 300 V
// at 1000 rpm and 250 V at 833.3 rpm. Series turns, armature reaction and the
// speed are illustrative choices.
const curve = [
  [0, 3],
  [1500, 250],
  [3000, 300],
  [6000, 325],
] as const;
const base: GeneratorModel = {
  curve,
  refSpeedRpm: 1000,
  speedRpm: 1000 / 1.2,
  ra: 0.06,
  rs: 0.04,
  rf: 125,
  Nf: 1500,
  Ns: 6,
  independentIf: 2,
  seriesSign: 1,
  armatureReaction: 0.5,
  brushDrop: 2,
};

describe("external characteristics", () => {
  it("independent excitation: U = E(F − kAR·I) − I·ra − ΔUb in closed form", () => {
    for (const I of [0, 100, 200]) {
      const F = 1500 * 2 - 0.5 * I;
      const expected =
        (emfFromField(curve, F) * (1000 / 1.2)) / 1000 - I * 0.06 - 2;
      expect(terminalVoltage("independent", base, I)).toBeCloseTo(expected, 10);
    }
  });

  it("shunt no load matches the self-excitation point (no armature reaction)", () => {
    const g = { ...base, armatureReaction: 0, brushDrop: 0, ra: 1e-9 };
    const U0 = terminalVoltage("shunt", g, 0)!;
    // the same problem in the If domain: E(If) at this speed against R·If, R = rf
    const ifCurve = curve.map(
      ([F, E]) => [F / g.Nf, (E * g.speedRpm) / g.refSpeedRpm] as const,
    );
    const se = selfExcitation(ifCurve, g.rf);
    expect(U0).toBeCloseTo(se.E, 1);
    expect(U0).toBeGreaterThan(240);
    expect(U0).toBeLessThan(255);
    expect(criticalResistance(ifCurve)).toBeGreaterThan(g.rf); // rf is below the critical resistance: it excites
    expect(se.excited).toBe(true);
  });

  it("at rated current: shunt < independent and cumulative compound > shunt", () => {
    const I = 200;
    const ind = terminalVoltage("independent", { ...base, Ns: 0 }, I)!;
    const sh = terminalVoltage("shunt", base, I)!;
    const cum = terminalVoltage("compoundLong", base, I)!;
    expect(sh).toBeLessThan(ind);
    expect(cum).toBeGreaterThan(sh);
  });

  it("differential compound falls much faster than the shunt machine and collapses", () => {
    const dif = { ...base, seriesSign: -1 as const };
    // at 100 A it is already far below the shunt voltage …
    expect(terminalVoltage("compoundLong", dif, 100)!).toBeLessThan(
      terminalVoltage("shunt", base, 100)! - 20,
    );
    // … and by the rated current there is no stable operating point (welding generator)
    expect(terminalVoltage("compoundLong", dif, 200)).toBeNull();
  });

  it("enough series turns over-compound the generator (U at load above the no-load voltage)", () => {
    const g = { ...base, Ns: 20, armatureReaction: 0 };
    const U0 = terminalVoltage("compoundLong", g, 0)!;
    const U200 = terminalVoltage("compoundLong", g, 200)!;
    expect(U200).toBeGreaterThan(U0);
    // and the regulation is negative
    expect(characteristicRegulation("compoundLong", g, 200)!).toBeLessThan(0);
  });

  it("armature reaction lowers the voltage", () => {
    for (const kind of [
      "independent",
      "shunt",
      "compoundLong",
      "compoundShort",
    ] as const) {
      const without = terminalVoltage(
        kind,
        { ...base, armatureReaction: 0 },
        200,
      )!;
      const withAR = terminalVoltage(
        kind,
        { ...base, armatureReaction: 1 },
        200,
      )!;
      expect(withAR).toBeLessThan(without);
    }
  });

  it("the voltage falls monotonically with the load; a high-resistance shunt machine breaks down", () => {
    const g = { ...base, ra: 0.8 };
    const currents = Array.from({ length: 81 }, (_, i) => i * 10);
    const pts = externalCharacteristic("shunt", g, currents);
    let last = Infinity;
    let collapsed = false;
    for (const p of pts) {
      if (p.U === null) {
        collapsed = true;
        continue;
      }
      expect(collapsed).toBe(false); // no valid points after the breakdown
      expect(p.U).toBeLessThan(last + 1e-6);
      last = p.U;
    }
    expect(collapsed).toBe(true);
    // the well-built generator (ra = 0.06) does not collapse up to twice the rated current
    for (const p of externalCharacteristic(
      "shunt",
      base,
      currents.filter((i) => i <= 400),
    )) {
      expect(p.U).not.toBeNull();
    }
  });

  it("long and short shunt connections give nearly the same voltage", () => {
    const long = terminalVoltage("compoundLong", base, 200)!;
    const short = terminalVoltage("compoundShort", base, 200)!;
    expect(Math.abs(long - short)).toBeLessThan(2);
  });

  it("speed scales the emf: lower speed lowers the voltage", () => {
    const slow = terminalVoltage(
      "independent",
      { ...base, speedRpm: 800 },
      100,
    )!;
    const fast = terminalVoltage("independent", base, 100)!;
    expect(slow).toBeLessThan(fast);
  });
});
