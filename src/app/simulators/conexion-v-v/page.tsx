import type { Metadata } from "next";
import { OpenDeltaBank } from "@/components/simulators/OpenDeltaBank";

export const metadata: Metadata = {
  title: "Conexión V-V",
  description:
    "Potencia de cada transformador, carga máxima y aprovechamiento de una conexión en triángulo abierto con dos monofásicos.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Conexión V-V</h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Dos transformadores monofásicos para alimentar una carga trifásica
        equilibrada: qué potencia necesita cada uno, cuánta carga soporta el
        conjunto y qué pasa al agregar un tercero.
      </p>
      <OpenDeltaBank />
    </main>
  );
}
