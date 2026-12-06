import type { Metadata } from "next";
import { AutotransformerSimulator } from "@/components/simulators/AutotransformerCard";

export const metadata: Metadata = {
  title: "Autotransformador",
  description:
    "Autotransformador reductor: circuito, fem, fmm, corrientes, tensiones y potencias inducida y conductiva.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Autotransformador
      </h1>
      <p className="text-muted mt-2 mb-6 max-w-2xl">
        Un solo bobinado con una derivación: la parte serie lleva la corriente
        de entrada y la común la diferencia. Cargá las tensiones y la potencia y
        mirá cómo se reparte la potencia entre inducción y conexión directa.
      </p>
      <AutotransformerSimulator />
    </main>
  );
}
