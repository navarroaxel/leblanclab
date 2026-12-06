import { describe, expect, it } from "vitest";
import {
  compoundGenerator,
  criticalResistance,
  emfAtSpeed,
  emfFromField,
  excitationFromTorque,
  fieldFromEmf,
  rpmToRadS,
  selfExcitation,
  shuntMotor,
  type CurvePoint,
} from "./dc-machine";

describe("shunt motor", () => {
  it("parcial 2025-12-02 tema A: 230 V, ra = 0.2, rf = 115, Ia = 200 A, 1200 rpm", () => {
    const m = shuntMotor({
      U: 230,
      ra: 0.2,
      rf: 115,
      speedRpm: 1200,
      armatureCurrent: 200,
      rotationalLosses: 500,
    });
    expect(m.If).toBeCloseTo(2, 10);
    expect(m.I).toBeCloseTo(202, 10);
    expect(m.E).toBeCloseTo(190, 10);
    expect(m.Pem).toBeCloseTo(38000, 6);
    expect(m.Pshaft).toBeCloseTo(37500, 6);
    expect(m.Pin).toBeCloseTo(46460, 6);
    expect(m.omega).toBeCloseTo(125.664, 3);
    expect(m.Tshaft).toBeCloseTo(298.42, 2);
    expect(m.Te).toBeCloseTo(302.39, 2); // electromagnetic ≠ useful torque
    expect(m.eta).toBeCloseTo(0.8071, 4);
  });

  it("resolved exercise 1 (50 HP): same data with line current 200 A", () => {
    const m = shuntMotor({
      U: 230,
      ra: 0.2,
      rf: 115,
      speedRpm: 1200,
      lineCurrent: 200,
      rotationalLosses: 500,
    });
    expect(m.Ia).toBeCloseTo(198, 10);
    expect(m.E).toBeCloseTo(190.4, 10);
    // the manuscript rounds KΦ to 1.52 (Te = 300.9); exact is 300.0
    expect(m.Te).toBeCloseTo(300.0, 1);
    // its direct computation gives Tm = 296 Nm
    expect(m.Tshaft).toBeCloseTo(296.0, 1);
  });

  it("parcial 2024-12-03 tema B: 10 HP, 30 A, brushes, rotational and additional losses", () => {
    const Pn = 10 * 745.7;
    const m = shuntMotor({
      U: 230,
      ra: 0.25,
      rf: 230,
      speedRpm: 1500,
      lineCurrent: 30,
      brushDrop: 2,
      rotationalLosses: 380,
      additionalLosses: 0.01 * Pn,
    });
    expect(m.If).toBeCloseTo(1, 10);
    expect(m.Ia).toBeCloseTo(29, 10);
    expect(m.E).toBeCloseTo(220.75, 10);
    expect(m.PcuA).toBeCloseTo(210.25, 10);
    expect(m.Pbrush).toBeCloseTo(58, 10);
    expect(m.Pfield).toBeCloseTo(230, 10);
    expect(m.Pem).toBeCloseTo(6401.75, 6);
    // the power balance closes: Pin = Pshaft + all the losses
    const losses = m.Pfield + m.PcuA + m.Pbrush + m.Prot + m.Padd;
    expect(m.Pin - losses).toBeCloseTo(m.Pshaft, 6);
    expect(m.Pshaft).toBeCloseTo(5947.18, 1);
    expect(m.eta).toBeCloseTo(0.8619, 3);
  });
});

describe("compound generator", () => {
  const base = { U: 250, I: 200, ra: 0.06, rs: 0.04, rd: 125, brushDrop: 2 };
  it("resolved exercise 4: long and short connection (50 kW, 250 V)", () => {
    const long = compoundGenerator("long", base);
    expect(long.Ifd).toBeCloseTo(2, 10);
    expect(long.E).toBeCloseTo(272.2, 6);
    const short = compoundGenerator("short", base);
    expect(short.Ia).toBeCloseTo(202.064, 6);
    expect(short.E).toBeCloseTo(272.124, 3);
  });
});

describe("no-load curve", () => {
  // resolved exercise 5: emf (V) vs field mmf (A·turn) at 1000 rpm
  const curve: CurvePoint[] = [
    [0, 3],
    [1500, 250],
    [3000, 300],
    [6000, 325],
  ];

  it("exercise 5: KΦ, E, mmf, shunt resistance and series turns", () => {
    const { Kphi, E } = excitationFromTorque(150, 50, 1000);
    expect(Kphi).toBeCloseTo(3, 10);
    expect(E).toBeCloseTo(314.16, 2);
    const mmf = fieldFromEmf(curve, E);
    expect(mmf).toBeCloseTo(4700, -1); // manuscript: 4700 A·turn
    const If = mmf / 1000;
    expect(400 / If).toBeCloseTo(85.1, 0); // shunt: Nf = 1000 → 85.1 Ω
    expect(Math.round(mmf / 50)).toBe(94); // series: Nf = mmf/Ia = 94 turns
  });

  it("interpolation round trip and speed scaling", () => {
    expect(emfFromField(curve, 4500)).toBeCloseTo(300 + (25 * 1500) / 3000, 10);
    expect(emfFromField(curve, fieldFromEmf(curve, 280))).toBeCloseTo(280, 10);
    expect(emfAtSpeed(300, 1000, 1500)).toBeCloseTo(450, 10);
    expect(rpmToRadS(60)).toBeCloseTo(2 * Math.PI, 10);
  });
});

describe("self-excitation (field current in amperes, Nf = 1000)", () => {
  const curve: CurvePoint[] = [
    [0, 3],
    [1.5, 250],
    [3, 300],
    [6, 325],
  ];
  it("builds up when the field resistance is below the critical value", () => {
    // R = 100 Ω meets the curve exactly at (3 A, 300 V)
    const r = selfExcitation(curve, 100);
    expect(r.excited).toBe(true);
    expect(r.If).toBeCloseTo(3, 3);
    expect(r.E).toBeCloseTo(300, 1);
  });
  it("does not self-excite above the critical resistance", () => {
    const crit = criticalResistance(curve);
    expect(crit).toBeCloseTo((250 - 3) / 1.5, 6);
    // just above critical the voltage stays low; well above, near the remanent 3 V
    const near = selfExcitation(curve, crit * 1.2);
    expect(near.excited).toBe(false);
    expect(near.E).toBeLessThan(20);
    const far = selfExcitation(curve, crit * 2);
    expect(far.excited).toBe(false);
    expect(far.E).toBeLessThan(10);
  });
  it("a smaller field resistance gives a higher voltage", () => {
    expect(selfExcitation(curve, 50).E).toBeGreaterThan(
      selfExcitation(curve, 100).E,
    );
  });
});
