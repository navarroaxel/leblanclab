import type { Metadata } from "next";
import { ThreePhaseBank } from "@/components/simulators/ThreePhaseBank";

export const metadata: Metadata = {
  title: "Transformador trifásico",
  description:
    "Grupo de conexión, índice horario, tensiones y corrientes de fase y de línea, y bobinados sobrecargados con cargas desequilibradas.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Transformador trifásico
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Elegí el grupo de conexión y una carga equilibrada, entre dos fases o
        entre fase y neutro. Se obtienen el índice horario, las corrientes de
        fase y de línea en AT y BT, y cuáles bobinados quedan sobrecargados.
      </p>
      <ThreePhaseBank />
    </main>
  );
}
