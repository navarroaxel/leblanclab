import { describe, expect, it } from "vitest";
import { generatedEmf, lapWinding } from "./armature-winding";

// Final 2021-03-10, pregunta 2: six slots, two coil sides per slot (double
// layer), diametral coil pitch, two poles, simplex progressive lap winding,
// brushes one bar wide. The expected values follow from the right-hand rule.
const exam = {
  slots: 6,
  poles: 2,
  rotation: "right",
  firstPoleNorth: true,
} as const;

describe("lap winding of the exam (6 slots, 2 poles)", () => {
  const w = lapWinding(exam);

  it("coil pitch is diametral: 3 slots; every coil joins bar c to bar c + 1", () => {
    expect(w.poleSlots).toBe(3);
    expect(w.coils.map((c) => c.bottomSlot)).toEqual([3, 4, 5, 0, 1, 2]);
    expect(w.coils.map((c) => [c.startBar, c.endBar])).toEqual([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
    ]);
  });

  it("coils 0 and 3 sit on the neutral axes (commutating); the others carry ±e", () => {
    expect(w.coils.map((c) => c.commutating)).toEqual([
      true,
      false,
      false,
      true,
      false,
      false,
    ]);
    expect(w.coils.map((c) => c.emfSign)).toEqual([0, 1, 1, 0, -1, -1]);
  });

  it("bar potentials rise by e per active coil and close the loop", () => {
    expect(w.potentials).toEqual([0, 0, 1, 2, 2, 1]);
    const sum = w.coils.reduce((s, c) => s + c.emfSign, 0);
    expect(sum).toBe(0);
  });

  it("brushes: one bar wide, over the shorted coils; negative at bars 0–1, positive at 3–4", () => {
    expect(w.brushes).toHaveLength(2);
    const neg = w.brushes.find((b) => b.polarity === "−")!;
    const pos = w.brushes.find((b) => b.polarity === "+")!;
    expect(neg.bars).toEqual([0, 1]);
    expect(pos.bars).toEqual([3, 4]);
    // in the developed view the brushes are under the pole centers
    expect(neg.x).toBeCloseTo(1.5, 10);
    expect(pos.x).toBeCloseTo(4.5, 10);
  });

  it("equivalent circuit: 2a = 2 parallel paths of 3 coils, 2 of them active", () => {
    expect(w.branches).toBe(2);
    expect(w.activePerBranch).toBe(2);
    expect(w.branchCoils).toEqual([
      [1, 2],
      [4, 5],
    ]);
    // each branch voltage (brush to brush) is 2·e
    expect(Math.max(...w.potentials) - Math.min(...w.potentials)).toBe(2);
  });

  it("reversing the rotation or the pole polarity swaps the brush polarities", () => {
    const left = lapWinding({ ...exam, rotation: "left" });
    expect(left.brushes.find((b) => b.polarity === "+")!.bars).toEqual([0, 1]);
    const south = lapWinding({ ...exam, firstPoleNorth: false });
    expect(south.brushes.find((b) => b.polarity === "+")!.bars).toEqual([0, 1]);
    const both = lapWinding({
      ...exam,
      rotation: "left",
      firstPoleNorth: false,
    });
    expect(both.brushes.find((b) => b.polarity === "+")!.bars).toEqual([3, 4]);
  });
});

describe("other lap windings", () => {
  it("8 slots, 4 poles: 4 brushes of alternating polarity and 4 parallel paths", () => {
    const w = lapWinding({
      slots: 8,
      poles: 4,
      rotation: "right",
      firstPoleNorth: true,
    });
    expect(w.poleSlots).toBe(2);
    expect(w.brushes).toHaveLength(4);
    expect(w.brushes.map((b) => b.polarity)).toEqual(["−", "+", "−", "+"]);
    expect(w.branches).toBe(4); // a = p = 2
    expect(w.activePerBranch).toBe(1);
    expect(w.coils.reduce((s, c) => s + c.emfSign, 0)).toBe(0);
  });

  it("rejects a slot count that is not a multiple of the poles", () => {
    expect(() =>
      lapWinding({
        slots: 7,
        poles: 2,
        rotation: "right",
        firstPoleNorth: true,
      }),
    ).toThrow();
  });
});

describe("generated emf", () => {
  it("E = p·Z·Φ·n/(60·a)", () => {
    // 6 slots × 2 sides × 1 turn = 12 conductors, p = 1, a = 1
    expect(generatedEmf(1, 12, 1, 0.02, 1500)).toBeCloseTo(6, 10);
    // 4 poles, simplex lap: a = p → E independent of p for the same Z·Φ·n
    expect(generatedEmf(2, 12, 2, 0.02, 1500)).toBeCloseTo(6, 10);
    // wave winding: a = 1, doubles with two pole pairs
    expect(generatedEmf(2, 12, 1, 0.02, 1500)).toBeCloseTo(12, 10);
  });
});
