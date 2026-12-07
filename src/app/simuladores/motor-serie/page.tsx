import type { Metadata } from "next";
import { SeriesMotorCard } from "@/components/simulators/SeriesMotorCard";

export const metadata: Metadata = {
  title: "Motor serie y estabilidad",
  description:
    "Características mecánicas del motor de continua serie, puntos de equilibrio con distintas cargas y estabilidad.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Motor serie y estabilidad
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Dibujá la característica par-velocidad del motor serie y la de la carga:
        donde se cortan está el punto de trabajo, y la pendiente relativa dice
        si es estable.
      </p>
      <SeriesMotorCard />
    </main>
  );
}
