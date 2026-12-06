import type { Metadata } from "next";
import { EnergizationCard } from "@/components/simulators/EnergizationTransient";
import { ShortCircuitCard } from "@/components/simulators/ShortCircuitTransient";

export const metadata: Metadata = {
  title: "Transitorios del transformador",
  description:
    "Cortocircuito brusco y conexión en vacío: corriente transitoria y permanente, ángulo de cierre favorable y desfavorable, flujo remanente.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Transitorios del transformador
      </h1>
      <p className="text-muted mt-2 mb-6 max-w-2xl">
        Los dos teóricos que se repiten en los parciales: la corriente de
        cortocircuito y la corriente de magnetización al conectar en vacío, con
        el ángulo de cierre en la condición más favorable y la más desfavorable.
      </p>
      <div className="space-y-6">
        <ShortCircuitCard />
        <EnergizationCard />
      </div>
    </main>
  );
}
