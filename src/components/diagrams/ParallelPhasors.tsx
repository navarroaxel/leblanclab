import { PhasorPlot, type PhasorArrow } from "@/components/PhasorPlot";
import {
  cadd,
  cmul,
  loadImpedance,
  solveParallel,
  unitImpedance,
  type ParallelUnit,
} from "@/lib/parallel";
import type { Vec } from "@/lib/transformer";

/**
 * Phasor diagrams of two transformers in parallel for the two cases of the
 * exams, computed with the same model as the simulator but with a large
 * short-circuit voltage (15 %) so every vector is visible.
 *
 *  - sameRatio: aA = aB, |ZA| = |ZB|, xA/rA > xB/rB, R-C load (parcial 2024-12-17)
 *  - differentRatio: ZA = ZB in ohm, aA < aB, R-L load (parcial 2025-12-23)
 */
export type ParallelCase = "sameRatio" | "differentRatio";

const U1n = 10000;
const base: ParallelUnit = { Sn: 100e3, ratio: 25, ucc: 0.15, uRcc: 0.06 };

/** The exams ask for the drop triangles "sin escala": they are magnified so every vector shows. */
const MAG = 5;
const mag = (a: Vec): Vec => [a[0] * MAG, a[1] * MAG];
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const half = (a: Vec): Vec => [a[0] / 2, a[1] / 2];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];

export function ParallelPhasors({ kind }: { kind: ParallelCase }) {
  const same = kind === "sameRatio";
  // an 8 % difference in the ratio (23 vs 25) so that U20A − U20B is visible
  const k = (23 / 25) ** 2;
  const A: ParallelUnit = same
    ? { ...base, uRcc: 0.03 }
    : { ...base, ratio: 23, ucc: base.ucc * k, uRcc: base.uRcc * k };
  const B: ParallelUnit = same ? { ...base, uRcc: 0.09 } : base;
  const ZL = loadImpedance(100e3, U1n / 25, 0.8, !same);
  const r = solveParallel(A, B, U1n, U1n, ZL);
  const ZA = unitImpedance(A, U1n);
  const ZB = unitImpedance(B, U1n);

  const U2: Vec = [r.U2, 0];
  const resA = mag(cmul([ZA[0], 0], r.IA));
  const reaA = mag(cmul([0, ZA[1]], r.IA));
  const resB = mag(cmul([ZB[0], 0], r.IB));
  const reaB = mag(cmul([0, ZB[1]], r.IB));

  const voltages: PhasorArrow[] = [
    { label: "U₂", vec: U2, labelAt: "mid", color: "var(--foreground)" },
    { label: "rA·IA", vec: resA, from: U2, color: "var(--accent)" },
    { label: "jxA·IA", vec: reaA, from: add(U2, resA), color: "var(--accent)" },
    { label: "rB·IB", vec: resB, from: U2, color: "var(--accent-3)" },
    {
      label: "jxB·IB",
      vec: reaB,
      from: add(U2, resB),
      color: "var(--accent-3)",
    },
    same
      ? {
          label: "U₂₀",
          vec: add(U2, cadd(resA, reaA)),
          color: "var(--accent-2)",
          dash: "5 4",
        }
      : {
          label: "U₂₀A",
          vec: add(U2, cadd(resA, reaA)),
          color: "var(--accent)",
          dash: "5 4",
        },
    ...(same
      ? []
      : [
          {
            label: "U₂₀B",
            vec: add(U2, cadd(resB, reaB)),
            color: "var(--accent-3)",
            dash: "5 4",
          },
        ]),
  ];

  const currents: PhasorArrow[] = same
    ? [
        { label: "I₂", vec: r.I2, color: "var(--accent-2)" },
        { label: "IA", vec: r.IA, color: "var(--accent)" },
        { label: "IB", vec: r.IB, color: "var(--accent-3)" },
        {
          label: "",
          vec: r.IB,
          from: r.IA,
          color: "var(--accent-3)",
          dash: "3 3",
        },
        {
          label: "",
          vec: r.IA,
          from: r.IB,
          color: "var(--accent)",
          dash: "3 3",
        },
      ]
    : [
        { label: "I₂", vec: r.I2, color: "var(--accent-2)" },
        { label: "I₂/2", vec: half(r.I2), color: "var(--muted)", dash: "4 3" },
        { label: "IA", vec: r.IA, color: "var(--accent)" },
        { label: "IB", vec: r.IB, color: "var(--accent-3)" },
        {
          label: "Ic",
          vec: sub(r.IA, half(r.I2)),
          from: half(r.I2),
          color: "var(--accent-4)",
          dash: "3 3",
        },
        {
          label: "−Ic",
          vec: sub(r.IB, half(r.I2)),
          from: half(r.I2),
          color: "var(--accent-4)",
          dash: "3 3",
        },
      ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <PhasorPlot
        ariaLabel="Diagrama fasorial de tensiones de dos transformadores en paralelo"
        arrows={voltages}
        caption={
          same
            ? "Tensiones. Con aA = aB las dos unidades tienen la misma U₂₀ = U₁/a: desde U₂ se suma, por cada rama, la caída resistiva (en fase con su corriente) y la reactiva (adelantada 90°), y las dos poligonales llegan al mismo punto U₂₀. Triángulos de caídas ampliados ×5, sin escala."
            : "Tensiones. Con aA < aB, U₂₀A > U₂₀B: cada rama llega a su propia tensión en vacío desde la misma U₂. La diferencia U₂₀A − U₂₀B es la que impulsa la corriente circulante. Caídas ampliadas ×5, sin escala."
        }
      />
      <PhasorPlot
        ariaLabel="Diagrama fasorial de corrientes de dos transformadores en paralelo"
        arrows={currents}
        caption={
          same
            ? "Corrientes. Con |ZA| = |ZB| las dos corrientes tienen el mismo módulo, pero la unidad de mayor xA/rA (A) atrasa respecto de I₂ y la otra (B) adelanta. I₂ = IA + IB cierra el paralelogramo y es menor que la suma aritmética."
            : "Corrientes. IA = I₂/2 + Ic e IB = I₂/2 − Ic: la circulante Ic se suma en una unidad y se resta en la otra. Con carga R-L la unidad de mayor tensión en vacío (A) se carga más."
        }
      />
    </div>
  );
}
