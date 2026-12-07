import { PhasorDiagram } from "@/components/PhasorDiagram";
import { phasorDiagram } from "@/lib/transformer";

/**
 * Phasor diagram of one transformer at U2 = U2n, as asked in the exams. The
 * drops are exaggerated (re = 14 %, xe = 34 %) so that every vector can be
 * told apart; the construction is the same as with real values.
 */
export function TransformerPhasors({
  load,
}: {
  load: "inductive" | "capacitive";
}) {
  const phi = (load === "inductive" ? 1 : -1) * Math.acos(0.8);
  const phasors = phasorDiagram(0.14, 0.34, 1, phi);
  return (
    <PhasorDiagram
      phasors={phasors}
      phi={phi}
      caption={
        load === "inductive"
          ? "Carga inductiva (R-L): I₂ atrasa a U₂ el ángulo φ₂. U₂₀ = U₂ + rₑI₂ + j·xₑI₂ queda por encima de U₂ y es mayor que ella: la tensión cae al cargar. Caídas exageradas, sin escala."
          : "Carga capacitiva (R-C): I₂ adelanta a U₂. La caída j·xₑI₂ apunta hacia atrás de U₂ y U₂₀ puede quedar menor que U₂: la tensión sube al cargar. Caídas exageradas, sin escala."
      }
    />
  );
}
