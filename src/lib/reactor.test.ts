import { describe, expect, it } from "vitest";
import {
  inducedEmf,
  inductance,
  magnetizingCurrent,
  peakMmf,
  reactorNoLoad,
  type ReactorCore,
} from "./reactor";

// Parcial 1 recup. 2025-12-23 tema A: 500 turns, 50 Hz, lFe = 1.6 m,
// S = 100 cm², lg = 2 mm, μr = 5000, Bmax = 1.3 T, PFe = 10 % of Qm.
const core: ReactorCore = {
  N: 500,
  f: 50,
  S: 0.01,
  lFe: 1.6,
  lg: 0.002,
  muR: 5000,
  Bmax: 1.3,
};

describe("reactor with air gap", () => {
  it("splits the mmf between iron and gap (the gap dominates)", () => {
    const m = peakMmf(core);
    expect(m.iron).toBeCloseTo(331.04, 2);
    expect(m.gap).toBeCloseTo(2069.01, 2);
    expect(m.total).toBeCloseTo(2400.06, 2);
    // independent check: share = lg / (lg + lFe/μr)
    expect(m.gapShare).toBeCloseTo(0.002 / (0.002 + 1.6 / 5000), 10);
  });

  it("computes Im, Ip, I0 and the emf of the exam", () => {
    expect(magnetizingCurrent(core)).toBeCloseTo(3.3942, 4);
    expect(inducedEmf(core)).toBeCloseTo(1443.0, 6);
    const r = reactorNoLoad(core, { fractionOfQm: 0.1 });
    expect(r.Ip).toBeCloseTo(0.33942, 5); // PFe = 0.1·E·Im → Ip = 0.1·Im
    expect(r.I0).toBeCloseTo(3.4111, 4);
    expect(r.Qm).toBeCloseTo(4897.8, 1);
    expect(r.PFe).toBeCloseTo(489.78, 2);
    expect(r.Rp).toBeCloseTo(4251.4, 1);
    expect(r.Xm).toBeCloseTo(425.14, 2);
  });

  it("accepts the losses in watts and gives the same result", () => {
    const a = reactorNoLoad(core, { fractionOfQm: 0.1 });
    const b = reactorNoLoad(core, { PFe: a.PFe });
    expect(b.I0).toBeCloseTo(a.I0, 10);
  });

  it("Xm = E/Im agrees with ω·L from the reluctance (4.44 vs 2π/√2)", () => {
    const wL = 2 * Math.PI * core.f * inductance(core);
    const Xm = reactorNoLoad(core, { fractionOfQm: 0.1 }).Xm;
    expect(Math.abs(wL / Xm - 1)).toBeLessThan(2e-3);
  });

  it("a longer gap needs more current for the same flux", () => {
    const longer = { ...core, lg: 0.004 };
    expect(magnetizingCurrent(longer)).toBeGreaterThan(
      magnetizingCurrent(core),
    );
    expect(inductance(longer)).toBeLessThan(inductance(core));
  });
});
