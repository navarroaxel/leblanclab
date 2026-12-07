import type { Metadata } from "next";
import { CatalogIndex } from "@/components/CatalogIndex";

export const metadata: Metadata = { title: "Simuladores" };

export default function Page() {
  return (
    <CatalogIndex
      kind="simulador"
      title="Simuladores"
      intro="Cargá los datos de un problema y mirá los resultados, los gráficos y los diagramas. Cada tema tiene su apunte con la teoría."
    />
  );
}
