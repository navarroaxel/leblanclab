"use client";

import { useMemo, useState } from "react";
import { Card, NumField, Pill, Slider, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import {
  energization,
  linearFluxPeak,
  type EnergizationParams,
} from "@/lib/transients";

const OMEGA = 2 * Math.PI * 50;
const toMs = (theta: number) => (theta / OMEGA) * 1000;
const CYCLES = 12;

/** Energization of a transformer at no load: flux, magnetizing current and inrush. */
export function EnergizationCard() {
  const [alphaDeg, setAlpha] = useState(0);
  const [lambdaR, setLambdaR] = useState(0.8);
  const [i0Pct, setI0] = useState(2);
  const [knee, setKnee] = useState(1.2);
  const [Lsat, setLsat] = useState(0.3);
  const [RPct, setR] = useState(1);

  const valid = i0Pct > 0 && knee > 0 && Lsat > 0 && RPct >= 0;
  const params: EnergizationParams = {
    im0Peak: (Math.SQRT2 * i0Pct) / 100,
    knee,
    Lsat,
    Rpu: RPct / 100,
  };
  const alpha = (alphaDeg * Math.PI) / 180;

  const samples = useMemo(
    () =>
      valid
        ? energization(params, alpha, lambdaR, CYCLES * 2 * Math.PI, 30)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      valid,
      params.im0Peak,
      params.knee,
      params.Lsat,
      params.Rpu,
      alpha,
      lambdaR,
    ],
  );

  const peakFlux = samples.reduce((m, s) => Math.max(m, Math.abs(s.lambda)), 0);
  const peakI = samples.reduce((m, s) => Math.max(m, Math.abs(s.current)), 0);
  const step = Math.max(1, Math.floor(samples.length / 600));
  const thin = samples.filter((_, k) => k % step === 0);

  return (
    <Card title="Conexión en vacío: flujo y corriente de magnetización">
      <p className="mb-4 text-sm text-muted">
        <Rich text="Al conectar con tensión $\sin(\omega t+\alpha)$ y flujo remanente $\lambda_r$, el flujo es $\lambda=-\cos(\omega t+\alpha)+\cos\alpha+\lambda_r$ mientras el núcleo no sature. Si supera el codo, la corriente se dispara. Flujo en pu del valor de régimen $\hat U/\omega$." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Slider
            label="ángulo de cierre $\alpha$ (tensión en $t=0$)"
            value={alphaDeg}
            min={0}
            max={180}
            step={1}
            onChange={setAlpha}
            display={`${alphaDeg}°`}
          />
          <Slider
            label="flujo remanente $\lambda_r$"
            value={lambdaR}
            min={-0.9}
            max={0.9}
            step={0.05}
            onChange={setLambdaR}
            display={`${fmt(lambdaR, 2)} pu`}
          />
          <div className="flex flex-wrap gap-2">
            <Pill
              active={alphaDeg === 0 && lambdaR === 0.8}
              onClick={() => {
                setAlpha(0);
                setLambdaR(0.8);
              }}
            >
              <Rich text="Más desfavorable ($\alpha=0$, $\lambda_r>0$)" />
            </Pill>
            <Pill
              active={alphaDeg === 90 && lambdaR === 0}
              onClick={() => {
                setAlpha(90);
                setLambdaR(0);
              }}
            >
              <Rich text="Más favorable ($\alpha=90^\circ$, $\lambda_r=0$)" />
            </Pill>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumField
              label="$I_0$ de régimen"
              unit="%"
              value={i0Pct}
              onChange={setI0}
            />
            <NumField label="codo" unit="pu" value={knee} onChange={setKnee} />
            <NumField
              label="$L_{sat}$"
              unit="pu"
              value={Lsat}
              onChange={setLsat}
            />
            <NumField label="$R$ serie" unit="%" value={RPct} onChange={setR} />
          </div>
          <p className="text-xs text-muted">
            <Rich text="Los parámetros de saturación (codo, $L_{sat}$) y $I_0$ son ilustrativos: no hay datos de examen para este caso. $I_0$ es la corriente de vacío eficaz en régimen, en % de $I_n$." />
          </p>
        </div>

        <div className="space-y-4">
          {valid ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="flujo máximo"
                  value={`${fmt(peakFlux, 2)} pu`}
                  hint={`sin saturar: ${fmt(linearFluxPeak(alpha, lambdaR), 2)} pu`}
                />
                <Stat
                  label="corriente máxima"
                  value={`${fmt(peakI, 2)} Iₙ`}
                  hint={`${fmt(peakI / params.im0Peak, 0)}× la de régimen`}
                />
                <Stat
                  label="satura"
                  value={peakFlux > knee ? "sí" : "no"}
                  hint={`codo en ${fmt(knee, 2)} pu`}
                />
              </div>
              <LineChart
                xLabel="t [ms]"
                yLabel="λ [pu]"
                xDomain={[0, toMs(CYCLES * 2 * Math.PI)]}
                yDomain={[
                  -Math.max(peakFlux, 1.2) * 1.1,
                  Math.max(peakFlux, 1.2) * 1.1,
                ]}
                xFmt={(x) => fmt(x, 0)}
                yFmt={(y) => fmt(y, 1)}
                series={[
                  {
                    label: "λ(t)",
                    color: "var(--accent)",
                    pts: thin.map((s) => [toMs(s.theta), s.lambda]),
                  },
                  {
                    label: "codo",
                    color: "var(--accent-2)",
                    dash: "5 4",
                    pts: [
                      [0, knee],
                      [toMs(CYCLES * 2 * Math.PI), knee],
                    ],
                  },
                ]}
              />
              <LineChart
                xLabel="t [ms]"
                yLabel="i / In"
                xDomain={[0, toMs(CYCLES * 2 * Math.PI)]}
                yDomain={[-peakI * 1.1 - 0.01, peakI * 1.1 + 0.01]}
                xFmt={(x) => fmt(x, 0)}
                yFmt={(y) => fmt(y, 2)}
                series={[
                  {
                    label: "i de magnetización",
                    color: "var(--accent-3)",
                    pts: thin.map((s) => [toMs(s.theta), s.current]),
                  },
                ]}
              />
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: deben ser positivos.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
