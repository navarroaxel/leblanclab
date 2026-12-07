import type { Metadata } from "next";
import { ExternalCharacteristicsCard } from "@/components/simulators/ExternalCharacteristicsCard";

export const metadata: Metadata = {
  title: "Características externas",
  description:
    "Curvas de tensión en bornes contra corriente de carga de un generador de continua con excitación independiente, derivación y compuesta, con reacción de armadura.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Características externas
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Compará cómo cae la tensión de un generador de continua con la carga
        según cómo esté excitado, y mirá el efecto del campo serie y de la
        reacción de armadura.
      </p>
      <ExternalCharacteristicsCard />
    </main>
  );
}
