import type { Metadata } from "next";
import { DeltaBankCard } from "@/components/simulators/DeltaBankCard";

export const metadata: Metadata = {
  title: "Banco estrella – triángulo en vacío",
  description:
    "Tercera armónica de la corriente de magnetización, flujo y tensiones de un banco de monofásicos en estrella-triángulo, con el triángulo abierto y cerrado.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Banco estrella – triángulo en vacío
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Cambiá entre triángulo abierto y cerrado y mirá qué le pasa a la
        corriente de magnetización, al flujo y a la tensión de fase cuando la
        tercera armónica puede, o no, circular.
      </p>
      <DeltaBankCard />
    </main>
  );
}
