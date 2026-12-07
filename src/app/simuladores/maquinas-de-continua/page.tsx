import type { Metadata } from "next";
import { CompoundGeneratorCard } from "@/components/simulators/CompoundGenerator";
import { NoLoadCurveCard } from "@/components/simulators/NoLoadCurve";
import { ReducedVoltageCard } from "@/components/simulators/ReducedVoltageCard";
import { ShuntMotorCard } from "@/components/simulators/ShuntMotor";

export const metadata: Metadata = {
  title: "Máquinas de corriente continua",
  description:
    "Motor derivación, generador compuesto, curva de vacío y autoexcitación: balance de potencias, par y rendimiento.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Máquinas de corriente continua
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Los problemas de los parciales: fem, par electromagnético y útil,
        balance de potencias y rendimiento del motor derivación; fem del
        generador compuesto; y la curva de vacío para la autoexcitación y el
        dimensionado de la excitación.
      </p>
      <div className="space-y-6">
        <ShuntMotorCard />
        <ReducedVoltageCard />
        <CompoundGeneratorCard />
        <NoLoadCurveCard />
      </div>
    </main>
  );
}
