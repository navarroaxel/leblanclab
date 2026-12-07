import type { Metadata } from "next";
import { ThermalSimulator } from "@/components/simulators/ThermalSimulator";

export const metadata: Metadata = {
  title: "Calentamiento del transformador",
  description:
    "Sobreelevación de temperatura en función del tiempo para un régimen de carga arbitrario: constantes de tiempo, pérdidas y desconexiones.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        Calentamiento del transformador
      </h1>
      <p className="mt-2 mb-6 max-w-2xl text-muted">
        Armá un régimen de trabajo (plena carga, sobrecarga, desconexión) y mirá
        cómo evoluciona la sobreelevación de temperatura. Modelo de un solo
        cuerpo con constantes de tiempo de calentamiento y enfriamiento.
      </p>
      <ThermalSimulator />
    </main>
  );
}
