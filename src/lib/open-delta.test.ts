import { describe, expect, it } from "vitest";
import {
  closedDeltaCapacity,
  lineCurrent,
  openDeltaCapacity,
  openDeltaOperation,
  openDeltaToDeltaRatio,
  openDeltaUtilization,
  requiredUnitPower,
} from "./open-delta";

describe("open delta (V-V)", () => {
  it("final 2021-03-10: 300 kVA load, cos φ = 1, 400 V", () => {
    // 2) rating of each unit
    const Su = requiredUnitPower(300e3);
    expect(Su).toBeCloseTo(173_205.08, 1);
    // each winding carries the line current at 400 V: 433 A × 400 V = Su
    const I = lineCurrent(300e3, 400);
    expect(I).toBeCloseTo(433.01, 2);
    expect(400 * I).toBeCloseTo(Su, 6);
    // 3) a third unit closes the delta: 3·Su = √3 × the V-V load
    expect(closedDeltaCapacity(Su)).toBeCloseTo(519_615.24, 1);
    expect(closedDeltaCapacity(Su) / 300e3).toBeCloseTo(Math.sqrt(3), 10);
    // the V-V bank delivers 86.6 % of the installed power (2·Su)
    expect(300e3 / (2 * Su)).toBeCloseTo(openDeltaUtilization, 10);
  });

  it("with cos φ = 1 each unit runs at ±30° and delivers 150 kW", () => {
    const { unit1, unit2 } = openDeltaOperation(300e3, 0);
    expect(unit1.P).toBeCloseTo(150_000, 6);
    expect(unit2.P).toBeCloseTo(150_000, 6);
    expect(unit1.cosPhi).toBeCloseTo(Math.sqrt(3) / 2, 10);
    expect(unit1.Q).toBeCloseTo(-unit2.Q, 6); // one lags, the other leads
  });

  it("the two units add up to the load for any power factor", () => {
    for (const phi of [-0.6, -0.2, 0, 0.3, 0.6435, 1.0]) {
      const S = 250e3;
      const { unit1, unit2 } = openDeltaOperation(S, phi);
      expect(unit1.P + unit2.P).toBeCloseTo(S * Math.cos(phi), 6);
      expect(unit1.Q + unit2.Q).toBeCloseTo(S * Math.sin(phi), 6);
    }
  });

  it("capacity is limited by the smaller unit; V-V is 57.7 % of the delta", () => {
    expect(openDeltaCapacity(100e3, 50e3)).toBeCloseTo(Math.sqrt(3) * 50e3, 6);
    expect(openDeltaCapacity(100e3) / closedDeltaCapacity(100e3)).toBeCloseTo(
      openDeltaToDeltaRatio,
      10,
    );
  });
});
