import type { Metadata } from "next";
import { ArmatureWindingCard } from "@/components/simulators/ArmatureWindingCard";

export const metadata: Metadata = {
  title: "Arrollamiento del inducido",
  description:
    "Desarrollo de un arrollamiento imbricado simple de máquina de continua: bobinas, delgas, escobillas, polaridades y ramas en paralelo.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Arrollamiento del inducido
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        El desarrollo rectangular del inducido: las bobinas con sus lados en las
        ranuras, las delgas del colector, y dónde van las escobillas y qué
        polaridad tienen según el sentido de giro y los polos.
      </p>
      <ArmatureWindingCard />
    </main>
  );
}
