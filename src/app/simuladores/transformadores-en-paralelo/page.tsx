import type { Metadata } from "next";
import { ParallelTransformers } from "@/components/simulators/ParallelTransformers";

export const metadata: Metadata = {
  title: "Transformadores en paralelo",
  description:
    "Reparto de corriente, corriente circulante y diagrama fasorial de dos transformadores monofásicos conectados en paralelo.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Transformadores en paralelo
      </h1>
      <p className="text-muted mt-2 mb-6 max-w-2xl">
        Dos transformadores con la misma alimentación y una carga común. Cargá
        las potencias, relaciones y tensiones de cortocircuito de cada uno y
        mirá cómo se reparte la corriente y qué ángulo toma cada una.
      </p>
      <ParallelTransformers />
    </main>
  );
}
