import { describe, expect, it } from "vitest";
import {
  copperToIronRatio,
  finalOvertemperature,
  finalOvertemperatureFromLosses,
  finalOvertemperatureFromReading,
  fullLoadLosses,
  simulateOvertemperature,
  type ThermalModel,
} from "./thermal";

describe("thermal model", () => {
  it("recovers Pcun/P0 from the full-load and no-load overtemperatures (resolved final)", () => {
    // 10 kVA, ambient 20 °C: 88 °C at full load, 38 °C at no load.
    const ratio = copperToIronRatio(88 - 20, 38 - 20);
    expect(ratio).toBeCloseTo(25 / 9, 10);
    // Option b of that exam: P0 = 180 W, Pcun = 500 W.
    expect(500 / 180).toBeCloseTo(ratio, 10);
  });

  it("final 2024-07-22: 200 kVA, losses from efficiency, peak after 3 h", () => {
    const Sn = 200_000;
    const P = fullLoadLosses(Sn, 0.97);
    expect(P).toBeCloseTo(6185.567, 3);
    // PFe = Pcun/2  →  P0 = P/3, Pcun = 2P/3
    const P0 = P / 3;
    const Pcun = (2 * P) / 3;
    expect(P0).toBeCloseTo(2061.86, 2);
    expect(Pcun).toBeCloseTo(4123.71, 2);

    const thetaMax = finalOvertemperatureFromLosses(P, 50, 2);
    expect(thetaMax).toBeCloseTo(61.8557, 4);

    const model: ThermalModel = {
      P0,
      Pcun,
      thetaMaxFull: thetaMax,
      tauHeating: 1,
      tauCooling: 1.2,
    };
    const r = simulateOvertemperature(model, [
      { duration: 3, load: 1 },
      { duration: 1, load: null },
      { duration: 1, load: 1 },
    ]);
    // Hand calculation
    const after3h = thetaMax * (1 - Math.exp(-3)); // 58.776
    const afterOff = after3h * Math.exp(-1 / 1.2); // 25.544
    const afterSecond = thetaMax - (thetaMax - afterOff) * Math.exp(-1);
    expect(r.boundaries[1]).toBeCloseTo(58.776, 3);
    expect(r.boundaries[2]).toBeCloseTo(25.544, 3);
    expect(r.end).toBeCloseTo(afterSecond, 10);
    expect(r.end).toBeCloseTo(48.497, 3);
    // The maximum is at the end of the first 3 h: 25 + 58.78 = 83.78 °C absolute.
    expect(r.peak.t).toBe(3);
    expect(25 + r.peak.theta).toBeCloseTo(83.776, 3);
  });

  it("parcial 2024-12-17: τ = 60 min, 39 °C after 2 h; overload sequence", () => {
    const thetaMax = finalOvertemperatureFromReading(39, 2, 1);
    expect(thetaMax).toBeCloseTo(45.104, 3);

    const P0 = 64.74;
    const Pcun = 114.1;
    const model: ThermalModel = {
      P0,
      Pcun,
      thetaMaxFull: thetaMax,
      tauHeating: 1,
    };
    // 150 % load: losses P0 + 2.25·Pcun
    expect(finalOvertemperature(model, 1.5)).toBeCloseTo(81.075, 3);

    const r = simulateOvertemperature(model, [
      { duration: 1, load: 1 },
      { duration: 0.5, load: null },
      { duration: 0.5, load: 1.5 },
    ]);
    expect(r.boundaries[1]).toBeCloseTo(28.511, 3);
    // cooling constant not given → assumed equal to the heating one
    expect(r.boundaries[2]).toBeCloseTo(17.293, 3);
    expect(r.end).toBeCloseTo(42.389, 3);
    expect(r.peak.theta).toBeCloseTo(42.389, 3);
  });

  it("no load keeps the iron losses: final overtemperature is θmax·P0/(P0+Pcun)", () => {
    const m: ThermalModel = {
      P0: 180,
      Pcun: 500,
      thetaMaxFull: 68,
      tauHeating: 1,
    };
    expect(finalOvertemperature(m, 0)).toBeCloseTo(68 * (180 / 680), 10);
  });
});
