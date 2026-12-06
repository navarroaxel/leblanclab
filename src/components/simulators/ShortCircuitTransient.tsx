"use client";

import { useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { deg, fmt } from "@/lib/format";
import {
  favorableAngle,
  peakFactor,
  peakFactorIEC,
  shortCircuitAngle,
  shortCircuitCurve,
  shortCircuitPeak,
  shortCircuitTau,
  steadyShortCircuit,
  unfavorableAngle,
  type ShortCircuitParams,
} from "@/lib/transients";

const OMEGA = 2 * Math.PI * 50;
const toMs = (theta: number) => (theta / OMEGA) * 1000;
const toDeg = (rad: number) => (rad * 180) / Math.PI;
const wrap = (rad: number) => {
  const d = toDeg(rad);
  return Math.round(((((d + 180) % 360) + 360) % 360) - 180);
};

/** Sudden short circuit of a transformer: i(t), its components and the switching angle. */
export function ShortCircuitCard() {
  const [uccPct, setUcc] = useState(8);
  const [uRccPct, setURcc] = useState(2.504);
  const [alphaDeg, setAlpha] = useState(0);

  const valid = uccPct > 0 && uRccPct > 0 && uRccPct < uccPct;
  const p: ShortCircuitParams = { ucc: uccPct / 100, uRcc: uRccPct / 100 };
  const alpha = (alphaDeg * Math.PI) / 180;

  const tauMs = valid ? toMs(shortCircuitTau(p)) : NaN;
  const cycles = valid ? Math.max(5, Math.ceil((5 * tauMs) / 20)) : 5;
  const thetaMax = cycles * 2 * Math.PI;
  const samples = valid ? shortCircuitCurve(p, alpha, thetaMax, 600) : [];
  const peak = valid ? shortCircuitPeak(p, alpha) : { peak: NaN, theta: NaN };
  const yMax = valid
    ? Math.max(peak.peak, Math.SQRT2 * steadyShortCircuit(p)) * 1.1
    : 1;

  return (
    <Card title="Cortocircuito brusco del transformador">
      <p className="text-muted mb-4 text-sm">
        <Rich text="Circuito serie $r_e+jx_e$ alimentado con $\sqrt{2}\,U\sin(\omega t+\alpha)$. La corriente es la suma de una componente permanente sinusoidal y otra aperiódica que decae con $\tau=x_e/(\omega\,r_e)$. Datos por defecto: el trafo de 500 kVA de la Fase 1." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NumField
              label="$u_{cc}$"
              unit="%"
              value={uccPct}
              onChange={setUcc}
            />
            <NumField
              label="$u_{Rcc}$"
              unit="%"
              value={uRccPct}
              onChange={setURcc}
            />
          </div>
          {valid && (
            <>
              <Slider
                label="ángulo de cierre $\alpha$ (tensión en $t=0$)"
                value={alphaDeg}
                min={-180}
                max={180}
                step={1}
                onChange={setAlpha}
                display={`${alphaDeg}°`}
              />
              <div className="flex flex-wrap gap-2">
                <Pill
                  active={alphaDeg === wrap(favorableAngle(p))}
                  onClick={() => setAlpha(wrap(favorableAngle(p)))}
                >
                  <Rich text="Más favorable ($\alpha=\varphi_{cc}$)" />
                </Pill>
                <Pill
                  active={alphaDeg === wrap(unfavorableAngle(p))}
                  onClick={() => setAlpha(wrap(unfavorableAngle(p)))}
                >
                  <Rich text="Más desfavorable ($\alpha=\varphi_{cc}-90^\circ$)" />
                </Pill>
              </div>
            </>
          )}
          <p className="text-muted text-xs">
            <Rich text="Con $\alpha=\varphi_{cc}$ la corriente arranca directamente en régimen permanente, sin componente aperiódica. Con $\alpha=\varphi_{cc}\mp90^\circ$ la aperiódica parte con su valor máximo $\sqrt{2}\,I_{cc}$ y el primer pico se acerca al doble." />
          </p>
        </div>

        <div className="space-y-4">
          {valid ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="$I_{cc}$ permanente"
                  value={`${fmt(steadyShortCircuit(p), 2)} Iₙ`}
                  hint="eficaz, $1/u_{cc}$"
                />
                <Stat
                  label="$\varphi_{cc}$"
                  value={deg(shortCircuitAngle(p))}
                  hint={`$\\tau$ = ${fmt(tauMs, 2)} ms`}
                />
                <Stat
                  label="pico"
                  value={`${fmt(peak.peak, 1)} Iₙ`}
                  hint={`a los ${fmt(toMs(peak.theta), 1)} ms`}
                />
                <Stat
                  label="$\kappa$ (pico / $\sqrt{2}I_{cc}$)"
                  value={fmt(peakFactor(p, alpha), 3)}
                  hint={`IEC 60909: ${fmt(peakFactorIEC(p), 3)}`}
                />
              </div>
              <LineChart
                xLabel="t [ms]"
                yLabel="i / In"
                xDomain={[0, toMs(thetaMax)]}
                yDomain={[-yMax, yMax]}
                xFmt={(x) => fmt(x, 0)}
                yFmt={(y) => fmt(y, 0)}
                series={[
                  {
                    label: "i(t) total",
                    color: "var(--accent)",
                    pts: samples.map((s) => [toMs(s.theta), s.total]),
                  },
                  {
                    label: "componente permanente",
                    color: "var(--accent-3)",
                    dash: "5 4",
                    pts: samples.map((s) => [toMs(s.theta), s.ac]),
                  },
                  {
                    label: "componente aperiódica",
                    color: "var(--accent-2)",
                    dash: "2 3",
                    pts: samples.map((s) => [toMs(s.theta), s.dc]),
                  },
                ]}
                marks={[
                  {
                    x: toMs(peak.theta),
                    y:
                      Math.sign(
                        samples.reduce(
                          (m, s) =>
                            Math.abs(s.total) > Math.abs(m) ? s.total : m,
                          0,
                        ),
                      ) * peak.peak,
                    label: `${fmt(peak.peak, 1)}`,
                  },
                ]}
              />
            </>
          ) : (
            <p className="text-muted text-sm">
              <Rich text="Revisá los datos: $u_{Rcc}$ debe ser positiva y menor que $u_{cc}$." />
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
