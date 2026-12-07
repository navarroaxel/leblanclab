import { describe, expect, it } from "vitest";
import { OPEN, phaseImpedance, scottDesign, solveScott } from "./scott";
import { cabs, carg, cadd } from "./parallel";

// Parcial 2026-12-01 tema A, teórico 2: Scott connection (connection diagram,
// characteristics of the transformers, voltage and current analysis, phasor
// diagram for a balanced load). The statement has no numbers; the 13.2 kV /
// 400 V, 100 kVA per phase case is illustrative. The checks are the
// identities of the connection.
const UL = 13200;
const U2 = 400;
const S2 = 100e3; // per two-phase phase
const rad = (deg: number) => (deg * Math.PI) / 180;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

describe("Scott connection", () => {
  it("transformer characteristics", () => {
    const d = scottDesign(UL, U2);
    expect(d.a1).toBeCloseTo(33, 10);
    expect(d.mainHalfVoltage).toBeCloseTo(6600, 10);
    expect(d.teaserVoltage).toBeCloseTo(0.8660254 * 13200, 4);
    expect(d.teaserTurns).toBeCloseTo(Math.sqrt(3) / 2, 12);
  });

  it("the secondary voltages are equal and 90° apart (teaser leads)", () => {
    const Z = phaseImpedance(S2, U2, 1, true);
    const r = solveScott(UL, U2, Z, Z);
    expect(cabs(r.U2main)).toBeCloseTo(U2, 8);
    expect(cabs(r.U2teaser)).toBeCloseTo(U2, 8);
    expect(wrap(carg(r.U2teaser) - carg(r.U2main))).toBeCloseTo(rad(90), 10);
    // primary: |U_BC| = U_L and |U_AM| = 0.866·U_L
    expect(cabs(r.UBC)).toBeCloseTo(UL, 8);
    expect(cabs(r.UAM)).toBeCloseTo(0.8660254 * UL, 4);
  });

  it("balanced load: equal line currents 120° apart, and the same VA in both transformers", () => {
    const Z = phaseImpedance(S2, U2, 0.8, true);
    const r = solveScott(UL, U2, Z, Z);
    const IL = (2 * S2) / (Math.sqrt(3) * UL); // S = √3·U_L·I_L = 2·S2
    expect(cabs(r.IA)).toBeCloseTo(IL, 8);
    expect(cabs(r.IB)).toBeCloseTo(IL, 8);
    expect(cabs(r.IC)).toBeCloseTo(IL, 8);
    expect(wrap(carg(r.IB) - carg(r.IA))).toBeCloseTo(rad(-120), 8);
    expect(wrap(carg(r.IC) - carg(r.IA))).toBeCloseTo(rad(120), 8);
    const sum = cadd(cadd(r.IA, r.IB), r.IC);
    expect(cabs(sum)).toBeLessThan(1e-9);
    // I_T = 1.1547·I_M, and S_M = S_T = S/2
    expect(cabs(r.IT) / cabs(r.IM)).toBeCloseTo(2 / Math.sqrt(3), 10);
    expect(r.SM).toBeCloseTo(S2, 4);
    expect(r.ST).toBeCloseTo(S2, 4);
    expect(cabs(r.IM)).toBeCloseTo(S2 / UL, 8);
  });

  it("the three-phase side sees the load's power factor", () => {
    const Z = phaseImpedance(S2, U2, 0.8, true);
    const r = solveScott(UL, U2, Z, Z);
    const pf = r.Sline[0] / cabs(r.Sline);
    expect(pf).toBeCloseTo(0.8, 10);
    expect(r.Sline[1]).toBeGreaterThan(0); // inductive
  });

  it("power is conserved between the lines and the two-phase load", () => {
    for (const cos of [1, 0.8, 0.5]) {
      const Zm = phaseImpedance(S2, U2, cos, true);
      const Zt = phaseImpedance(0.6 * S2, U2, cos, false);
      const r = solveScott(UL, U2, Zm, Zt);
      expect(r.Sline[0]).toBeCloseTo(r.Sload[0], 4);
      expect(r.Sline[1]).toBeCloseTo(r.Sload[1], 4);
    }
  });

  it("load only on the main phase: a single-phase load between lines B and C", () => {
    const Z = phaseImpedance(S2, U2, 1, true);
    const r = solveScott(UL, U2, Z, OPEN);
    expect(cabs(r.IT)).toBe(0);
    expect(cabs(r.IA)).toBeCloseTo(0, 12);
    expect(cabs(r.IB)).toBeCloseTo(cabs(r.IM), 10);
    expect(cabs(r.IC)).toBeCloseTo(cabs(r.IM), 10);
    expect(cabs(cadd(r.IB, r.IC))).toBeLessThan(1e-9);
  });

  it("load only on the teaser phase: current in line A returns split between B and C", () => {
    const Z = phaseImpedance(S2, U2, 1, true);
    const r = solveScott(UL, U2, OPEN, Z);
    expect(cabs(r.IM)).toBe(0);
    expect(cabs(r.IA)).toBeCloseTo(cabs(r.IT), 12);
    expect(cabs(r.IB)).toBeCloseTo(cabs(r.IT) / 2, 10);
    expect(cabs(r.IC)).toBeCloseTo(cabs(r.IT) / 2, 10);
  });
});
