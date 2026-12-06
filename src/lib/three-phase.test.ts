import { describe, expect, it } from "vitest";
import {
  GROUPS,
  cabs,
  clockHour,
  findGroup,
  lvLineCurrents,
  nominalValues,
  solveBank,
  windingLoading,
} from "./three-phase";
import { cadd } from "./parallel";
import type { Vec } from "./transformer";

const group = (name: string) => {
  const grp = findGroup(name);
  if (!grp) throw new Error(`unknown group ${name}`);
  return grp;
};
const mags = (v: Vec[]) => v.map(cabs);
const sumMag = (v: Vec[]) => cabs(v.reduce(cadd, [0, 0] as Vec));

describe("vector groups", () => {
  it("the clock number computed from the connections matches the group name", () => {
    for (const grp of GROUPS) {
      const hour = Number(grp.name.replace(/\D/g, ""));
      expect(clockHour(grp)).toBe(hour);
    }
  });
});

describe("nominal values", () => {
  it("parcial 2025-12-02 tema B: Yd11 200 kVA 66/13.2 kV", () => {
    const n = nominalValues(group("Yd11"), 200e3, 66e3, 13.2e3);
    expect(n.hv.IL).toBeCloseTo(1.7495, 4); // AT line = phase (star)
    expect(n.hv.Iph).toBeCloseTo(1.7495, 4);
    expect(n.hv.Uph).toBeCloseTo(38105.1, 1);
    expect(n.lv.IL).toBeCloseTo(8.7477, 3);
    expect(n.lv.Iph).toBeCloseTo(5.0504, 3); // BT phase = line/√3 (delta)
    expect(n.lv.Uph).toBeCloseTo(13200, 6);
  });
});

describe("unbalanced loads (resolved exercises)", () => {
  it("Yd11: 8.75 A resistive between u and v → winding currents 2.91 / 5.82 / 2.91 A", () => {
    const grp = group("Yd11");
    const nom = nominalValues(grp, 200e3, 66e3, 13.2e3);
    const line = lvLineCurrents(grp, nom, {
      kind: "line",
      a: 0,
      b: 1,
      I: 8.75,
      cosPhi: 1,
      inductive: true,
    });
    const r = solveBank(grp, nom, line);
    const lv = mags(r.lvWinding);
    expect(lv[0]).toBeCloseTo(2.9167, 3);
    expect(lv[1]).toBeCloseTo(5.8333, 3);
    expect(lv[2]).toBeCloseTo(2.9167, 3);
    // HV (star): 1.01 / 2.02 / 1.01 A, the manuscript values
    const hv = mags(r.hvWinding);
    expect(hv[0]).toBeCloseTo(1.0105, 3);
    expect(hv[1]).toBeCloseTo(2.021, 3);
    expect(hv[2]).toBeCloseTo(1.0105, 3);
    expect(sumMag(r.hvLine)).toBeLessThan(1e-9);
    // the u–v winding is the overloaded one: 5.83/5.05 = 2/√3 = 115 %
    const load = windingLoading(r.lvWinding, nom.lv.Iph);
    expect(load[1]).toBeCloseTo(2 / Math.sqrt(3), 3);
    expect(Math.max(...windingLoading(r.hvWinding, nom.hv.Iph))).toBeCloseTo(
      2 / Math.sqrt(3),
      2,
    );
    // line currents recovered from the LV windings
    expect(r.zeroSequenceBlocked).toBe(false);
  });

  it("Dy5: nominal resistive load phase w – neutral → HV lines Iu = 12.62, Iv = 0, Iw = −Iu", () => {
    const grp = group("Dy5");
    const nom = nominalValues(grp, 500e3, 13.2e3, 400);
    expect(nom.lv.IL).toBeCloseTo(721.69, 2);
    expect(1 / nom.n).toBeCloseTo(57.158, 2); // a_f of the manuscript
    const line = lvLineCurrents(grp, nom, {
      kind: "phaseNeutral",
      phase: 2,
      I: nom.lv.IL,
      cosPhi: 1,
      inductive: true,
    });
    const r = solveBank(grp, nom, line);
    const I = mags(r.hvLine);
    expect(I[0]).toBeCloseTo(12.626, 2);
    expect(I[1]).toBeCloseTo(0, 9);
    expect(I[2]).toBeCloseTo(12.626, 2);
    // Iw = −Iu
    expect(r.hvLine[2]![0]).toBeCloseTo(-r.hvLine[0]![0], 9);
    expect(r.hvLine[2]![1]).toBeCloseTo(-r.hvLine[0]![1], 9);
    expect(r.zeroSequenceBlocked).toBe(false); // the delta absorbs the zero sequence
  });

  it("parcial 2026-12-01 tema A: Dy5 500 kVA, 400 kW cos φ 0.8, then phase u opened", () => {
    const grp = group("Dy5");
    const nom = nominalValues(grp, 500e3, 13.2e3, 400);
    const balanced = {
      kind: "balanced" as const,
      S: 400e3 / 0.8,
      cosPhi: 0.8,
      inductive: true,
      neutral: false,
    };
    const full = solveBank(
      grp,
      nom,
      lvLineCurrents(grp, nom, { ...balanced, closed: [true, true, true] }),
    );
    for (const i of mags(full.lvLine)) expect(i).toBeCloseTo(721.69, 2);
    for (const i of mags(full.hvWinding)) expect(i).toBeCloseTo(12.626, 2);
    for (const i of mags(full.hvLine)) expect(i).toBeCloseTo(21.869, 2);

    // phase u opened: v and w are in series across 400 V; Zph = 400²/500k = 0.32 Ω → 400/(2·0.32) = 625 A
    const open = solveBank(
      grp,
      nom,
      lvLineCurrents(grp, nom, { ...balanced, closed: [false, true, true] }),
    );
    const lv = mags(open.lvLine);
    expect(lv[0]).toBeCloseTo(0, 9);
    expect(lv[1]).toBeCloseTo(625, 6);
    expect(lv[2]).toBeCloseTo(625, 6);
    // HV windings n·625 = 10.93 A in v and w; lines 10.93 / 10.93 / 21.87 A
    const hv = mags(open.hvWinding);
    expect(hv[0]).toBeCloseTo(0, 9);
    expect(hv[1]).toBeCloseTo(10.9345, 3);
    const hl = mags(open.hvLine);
    expect(hl[0]).toBeCloseTo(10.9345, 3);
    expect(hl[1]).toBeCloseTo(10.9345, 3);
    expect(hl[2]).toBeCloseTo(21.869, 2);
    expect(sumMag(open.hvLine)).toBeLessThan(1e-9);
  });

  it("a star primary without neutral cannot feed a phase–neutral load (zero sequence)", () => {
    const load = {
      kind: "phaseNeutral" as const,
      phase: 0,
      I: 100,
      cosPhi: 1,
      inductive: true,
    };
    const yy = group("Yy0");
    const nYy = nominalValues(yy, 500e3, 13.2e3, 400);
    expect(
      solveBank(yy, nYy, lvLineCurrents(yy, nYy, load)).zeroSequenceBlocked,
    ).toBe(true);
    const dy = group("Dy11");
    const nDy = nominalValues(dy, 500e3, 13.2e3, 400);
    expect(
      solveBank(dy, nDy, lvLineCurrents(dy, nDy, load)).zeroSequenceBlocked,
    ).toBe(false);
  });

  it("balanced load in any group: HV line currents are balanced and power is conserved", () => {
    for (const grp of GROUPS) {
      const nom = nominalValues(grp, 100e3, 6600, 400);
      const line = lvLineCurrents(grp, nom, {
        kind: "balanced",
        S: 80e3,
        cosPhi: 1,
        inductive: true,
        closed: [true, true, true],
        neutral: false,
      });
      const r = solveBank(grp, nom, line);
      const hl = mags(r.hvLine);
      expect(hl[0]).toBeCloseTo(hl[1]!, 6);
      expect(hl[1]).toBeCloseTo(hl[2]!, 6);
      // S = √3·U·I on both sides
      expect(Math.sqrt(3) * 6600 * hl[0]!).toBeCloseTo(80e3, 3);
    }
  });
});
