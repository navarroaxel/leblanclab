"use client";

import { LineChart } from "@/components/LineChart";
import { WindingConnection } from "@/components/diagrams/WindingConnection";
import { simulateBank, type DeltaCase } from "@/lib/delta-bank";
import { findGroup } from "@/lib/three-phase";

const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** Connection of the star–delta bank, with the delta closed or open (voltmeter in the gap). */
export function StarDeltaBankConnection({ open }: { open: boolean }) {
  const group = findGroup("Yd1");
  if (!group) throw new Error("group Yd1 not found");
  return (
    <figure>
      <WindingConnection group={group} open={open} />
      <figcaption className="text-xs text-muted">
        {open
          ? "Banco de tres monofásicos: AT en estrella sin neutro, BT en triángulo abierto en un vértice con un voltímetro. Mide la suma de las terceras armónicas, 3E₃."
          : "Banco de tres monofásicos: AT en estrella sin neutro, BT en triángulo cerrado. La tercera armónica de la corriente circula por el triángulo."}
      </figcaption>
    </figure>
  );
}

/** Flux, magnetizing current and phase emf over a cycle, each normalized to its peak. */
export function DeltaBankWaves({ kind }: { kind: DeltaCase }) {
  const r = simulateBank(0.8, kind);
  const peak = (a: number[]) => Math.max(...a.map(Math.abs));
  const series = (name: string, y: number[], color: string, dash?: string) => {
    const m = peak(y);
    const pts: Array<[number, number]> = r.theta
      .map((t, k) => [toDeg(t), y[k]! / m] as [number, number])
      .filter((_, k) => k % 4 === 0);
    pts.push([360, pts[0]![1]]);
    return { label: name, color, dash, pts };
  };
  return (
    <figure>
      <LineChart
        xLabel="ωt [°]"
        yLabel="relativo al pico"
        xDomain={[0, 360]}
        yDomain={[-1.2, 1.2]}
        yTicks={4}
        xTicks={4}
        xFmt={(x) => String(Math.round(x))}
        yFmt={(y) => y.toFixed(1).replace(".", ",")}
        series={[
          series("flujo φ", r.flux, "var(--accent)"),
          series("corriente de magnetización i", r.current, "var(--accent-3)"),
          series("fem de fase e", r.emf, "var(--accent-2)", "5 4"),
        ]}
      />
      <figcaption className="text-xs text-muted">
        {kind === "closed"
          ? "Triángulo cerrado: el flujo y la fem son senoidales y la corriente de magnetización se deforma con picos (tiene tercera armónica, que circula por el triángulo). Modelo cúbico con κ = 0,8, cada curva normalizada a su valor pico."
          : "Triángulo abierto: la corriente es senoidal, el flujo se aplana en las crestas y la fem de fase se deforma con picos, por la tercera armónica. Modelo cúbico con κ = 0,8, cada curva normalizada a su valor pico."}
      </figcaption>
    </figure>
  );
}
