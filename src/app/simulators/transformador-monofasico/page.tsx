import type { Metadata } from "next";
import { InverseProblems } from "@/components/simulators/InverseProblems";
import { TemperatureCorrection } from "@/components/simulators/TemperatureCorrection";
import { SinglePhaseTransformer } from "@/components/simulators/SinglePhaseTransformer";

export const metadata: Metadata = {
  title: "Transformador monofásico",
  description:
    "Ensayos de vacío y cortocircuito, circuito equivalente, regulación y rendimiento del transformador monofásico.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Transformador monofásico
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cargá los datos de placa y de los ensayos: se obtienen los parámetros
        del circuito equivalente aproximado (en pu y en ohm), la regulación, el
        rendimiento y el diagrama fasorial. Convenciones del apunte de la
        cátedra.
      </p>
      <div className="space-y-6">
        <SinglePhaseTransformer />
        <InverseProblems />
        <TemperatureCorrection />
      </div>
    </main>
  );
}
