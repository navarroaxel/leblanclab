import type { Metadata } from "next";
import { ReactorGap } from "@/components/simulators/ReactorGap";

export const metadata: Metadata = {
  title: "Reactor con entrehierro",
  description:
    "Corriente magnetizante, corriente de pérdidas, fem inducida y circuito equivalente de un reactor con núcleo de hierro y entrehierro.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Reactor con entrehierro
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cargá las dimensiones del núcleo, la permeabilidad y la inducción
        máxima. Se obtienen la corriente de vacío con sus dos componentes, la
        fem inducida y los parámetros del circuito equivalente.
      </p>
      <ReactorGap />
    </main>
  );
}
