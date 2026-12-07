import type { Metadata } from "next";
import { ThreePhaseParamsCard } from "@/components/simulators/ThreePhaseParamsCard";

export const metadata: Metadata = {
  title: "Parámetros del trafo trifásico",
  description:
    "Parámetros del circuito equivalente de un transformador trifásico a partir de los ensayos de vacío y cortocircuito con medición de línea y dos vatímetros.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Parámetros del trafo trifásico
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cargá las mediciones de línea de los dos ensayos, con potencia total o
        con las lecturas de los dos vatímetros, y obtené los parámetros en
        valores relativos y absolutos y el circuito equivalente referido a AT.
      </p>
      <ThreePhaseParamsCard />
    </main>
  );
}
