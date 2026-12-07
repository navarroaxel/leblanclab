"use client";

import { useState } from "react";
import { Card, NumField, Pill, Stat } from "@/components/ui";
import { Rich } from "@/components/Tex";
import { LineChart } from "@/components/LineChart";
import { fmt } from "@/lib/format";
import {
  inductance,
  magnetizingCurrent,
  peakMmf,
  reactorNoLoad,
  type ReactorCore,
} from "@/lib/reactor";

interface Form {
  N: number;
  f: number;
  SCm2: number;
  lFe: number;
  lgMm: number;
  muR: number;
  Bmax: number;
  lossMode: "fraction" | "watts";
  fractionPct: number;
  PFe: number;
}

// Parcial 1 recup. 2025-12-23 tema A
const EXAM: Form = {
  N: 500,
  f: 50,
  SCm2: 100,
  lFe: 1.6,
  lgMm: 2,
  muR: 5000,
  Bmax: 1.3,
  lossMode: "fraction",
  fractionPct: 10,
  PFe: 500,
};

/** Iron-core reactor with an air gap: magnetizing current, emf and equivalent circuit. */
export function ReactorGap() {
  const [form, setForm] = useState<Form>(EXAM);
  const [version, setVersion] = useState(0);
  const set = <K extends keyof Form>(k: K, v: Form[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const core: ReactorCore = {
    N: form.N,
    f: form.f,
    S: form.SCm2 / 1e4,
    lFe: form.lFe,
    lg: form.lgMm / 1000,
    muR: form.muR,
    Bmax: form.Bmax,
  };
  const valid =
    form.N > 0 &&
    form.f > 0 &&
    form.SCm2 > 0 &&
    form.lFe > 0 &&
    form.lgMm >= 0 &&
    form.muR > 0 &&
    form.Bmax > 0 &&
    (form.lossMode === "fraction" ? form.fractionPct > 0 : form.PFe > 0);

  const losses =
    form.lossMode === "fraction"
      ? { fractionOfQm: form.fractionPct / 100 }
      : { PFe: form.PFe };
  const r = valid ? reactorNoLoad(core, losses) : null;
  const mmf = valid ? peakMmf(core) : null;

  // Im as a function of the gap length, everything else fixed
  const lgMax = Math.max(5, form.lgMm * 1.5);
  const curve: Array<[number, number]> = valid
    ? Array.from({ length: 41 }, (_, i) => {
        const lg = (lgMax * i) / 40;
        return [lg, magnetizingCurrent({ ...core, lg: lg / 1000 })];
      })
    : [];

  return (
    <Card title="Reactor con núcleo de hierro y entrehierro">
      <div className="mb-4 flex flex-wrap gap-2">
        <Pill
          active={false}
          onClick={() => {
            setForm(EXAM);
            setVersion((v) => v + 1);
          }}
        >
          Datos del parcial 2025-12-23 tema A
        </Pill>
      </div>
      <p className="mb-4 text-sm text-muted">
        <Rich text="Hierro lineal ($\mu_r$ constante), sin dispersión en el entrehierro y corriente magnetizante sinusoidal, como pide el enunciado. $E = 4{,}44\,f\,N\,S\,B_{max}$ y $N\,I_{max}=H_{Fe}\,l_{Fe}+H_g\,l_g$." />
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5" key={version}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumField
              label="$N$ espiras"
              value={form.N}
              onChange={(v) => set("N", v)}
            />
            <NumField
              label="$f$"
              unit="Hz"
              value={form.f}
              onChange={(v) => set("f", v)}
            />
            <NumField
              label="$S$ del hierro"
              unit="cm²"
              value={form.SCm2}
              onChange={(v) => set("SCm2", v)}
            />
            <NumField
              label="$l_{Fe}$ longitud media"
              unit="m"
              value={form.lFe}
              onChange={(v) => set("lFe", v)}
            />
            <NumField
              label="$l_g$ entrehierro"
              unit="mm"
              value={form.lgMm}
              onChange={(v) => set("lgMm", v)}
            />
            <NumField
              label="$\mu_r$"
              value={form.muR}
              onChange={(v) => set("muR", v)}
            />
            <NumField
              label="$B_{max}$"
              unit="T"
              value={form.Bmax}
              onChange={(v) => set("Bmax", v)}
            />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">
              Pérdidas en el hierro
            </h3>
            <div className="mb-3 flex gap-2">
              <Pill
                active={form.lossMode === "fraction"}
                onClick={() => set("lossMode", "fraction")}
              >
                <Rich text="% de $Q_m$" />
              </Pill>
              <Pill
                active={form.lossMode === "watts"}
                onClick={() => set("lossMode", "watts")}
              >
                En watts
              </Pill>
            </div>
            {form.lossMode === "fraction" ? (
              <NumField
                label="$P_{Fe}/Q_m$"
                unit="%"
                value={form.fractionPct}
                onChange={(v) => set("fractionPct", v)}
              />
            ) : (
              <NumField
                label="$P_{Fe}$"
                unit="W"
                value={form.PFe}
                onChange={(v) => set("PFe", v)}
              />
            )}
          </div>
        </div>

        <div className="space-y-4">
          {r && mmf ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat
                  label="$I_m$"
                  value={`${fmt(r.Im, 3)} A`}
                  hint="eficaz, magnetizante"
                />
                <Stat
                  label="$I_p$"
                  value={`${fmt(r.Ip, 3)} A`}
                  hint="de pérdidas"
                />
                <Stat
                  label="$I_0$"
                  value={`${fmt(r.I0, 3)} A`}
                  hint={`$\\cos\\varphi_0$ = ${fmt(r.cosPhi0, 3)}`}
                />
                <Stat label="$E$" value={`${fmt(r.E, 1)} V`} hint="eficaz" />
                <Stat
                  label="$Q_m$"
                  value={`${fmt(r.Qm, 0)} var`}
                  hint={`$P_{Fe}$ = ${fmt(r.PFe, 1)} W`}
                />
                <Stat
                  label="fmm en el entrehierro"
                  value={`${fmt(mmf.gapShare * 100, 1)} %`}
                  hint={`${fmt(mmf.gap, 0)} de ${fmt(mmf.total, 0)} A·v`}
                />
                <Stat
                  label="$R_p$"
                  value={`${fmt(r.Rp, 1)} Ω`}
                  hint="$E^2/P_{Fe}$"
                />
                <Stat
                  label="$X_m$"
                  value={`${fmt(r.Xm, 1)} Ω`}
                  hint="$E/I_m$"
                />
                <Stat
                  label="$L$"
                  value={`${fmt(inductance(core) * 1000, 1)} mH`}
                  hint="desde la reluctancia"
                />
              </div>
              <LineChart
                xLabel="entrehierro lg [mm]"
                yLabel="Im [A]"
                xDomain={[0, lgMax]}
                yDomain={[0, Math.max(...curve.map((p) => p[1])) * 1.1]}
                xFmt={(x) => fmt(x, 1)}
                yFmt={(y) => fmt(y, 1)}
                series={[
                  { label: "Im(lg)", color: "var(--accent)", pts: curve },
                ]}
                marks={[
                  {
                    x: form.lgMm,
                    y: r.Im,
                    label: `${fmt(r.Im, 2)} A`,
                  },
                ]}
              />
              <p className="text-xs text-muted">
                <Rich text="Con entrehierro, casi toda la fmm se gasta en el aire: $I_m$ crece casi linealmente con $l_g$ y la inductancia depende poco de la saturación del hierro." />
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              Revisá los datos: todos los valores deben ser positivos.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
