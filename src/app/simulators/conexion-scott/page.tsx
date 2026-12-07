import type { Metadata } from "next";
import { ScottCard } from "@/components/simulators/ScottCard";

export const metadata: Metadata = {
  title: "Conexión Scott",
  description:
    "Transformación trifásica a bifásica con dos monofásicos: características, tensiones, corrientes y diagrama fasorial.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Conexión Scott</h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Dos transformadores monofásicos pasan de un sistema trifásico a uno
        bifásico. Cargá las dos fases y mirá las corrientes de línea, la
        potencia de cada transformador y los fasores.
      </p>
      <ScottCard />
    </main>
  );
}
