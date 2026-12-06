import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Apuntes" };

const NOTES = [
  {
    href: "/apuntes/transformador-monofasico/ensayos-y-circuito-equivalente",
    title: "Ensayos y circuito equivalente",
    desc: "Valores relativos, ensayo de vacío y de cortocircuito, parámetros del circuito aproximado.",
    phase: "Fase 1",
  },
  {
    href: "/apuntes/transformador-monofasico/rendimiento-y-perdidas",
    title: "Rendimiento y pérdidas",
    desc: "Rendimiento vs. carga, condición de máximo y ejemplo numérico.",
    phase: "Fase 1",
  },
  {
    href: "/apuntes/transformador-monofasico/regulacion-y-fasorial",
    title: "Regulación y diagrama fasorial",
    desc: "Regulación exacta y aproximada, ángulo de máxima regulación.",
    phase: "Fase 1",
  },
  {
    href: "/apuntes/transformador-monofasico/temperatura-e-inversos",
    title: "Temperatura y problemas inversos",
    desc: "Corrección a 75 °C y obtención de P0 y Pcc desde rendimientos.",
    phase: "Fase 1",
  },
  {
    href: "/apuntes/transformador-monofasico/calentamiento",
    title: "Calentamiento del transformador",
    desc: "θmax y τ, cómo se determinan y régimen de carga variable.",
    phase: "Fase 2",
  },
  {
    href: "/apuntes/transformador-monofasico/transformadores-en-paralelo",
    title: "Transformadores en paralelo",
    desc: "Condiciones, reparto de corriente, corriente circulante y fasoriales.",
    phase: "Fase 2",
  },
  {
    href: "/apuntes/reactor-con-entrehierro",
    title: "Reactor con entrehierro",
    desc: "Fmm, corriente magnetizante y de pérdidas, fem y circuito equivalente.",
    phase: "Fase 2",
  },
  {
    href: "/apuntes/conexion-v-v",
    title: "Conexión V-V",
    desc: "Triángulo abierto con dos monofásicos: potencia por unidad y carga máxima.",
    phase: "Fase 2",
  },
  {
    href: "/apuntes/maquinas-de-continua/motor-derivacion",
    title: "Motor de continua derivación",
    desc: "Ecuaciones, balance de potencias, par útil vs. electromagnético.",
    phase: "Fase 3",
  },
  {
    href: "/apuntes/maquinas-de-continua/generador-y-autoexcitacion",
    title: "Generador compuesto y autoexcitación",
    desc: "Derivación larga y corta, curva de vacío y causas de no autoexcitación.",
    phase: "Fase 3",
  },
  {
    href: "/apuntes/transformador-trifasico/grupos-de-conexion",
    title: "Grupos de conexión y cargas desequilibradas",
    desc: "Índice horario, valores de fase y línea, fmm por columna y bobinados sobrecargados.",
    phase: "Fase 3b",
  },
  {
    href: "/apuntes/transformador-monofasico/transitorios",
    title: "Transitorios: cortocircuito y conexión en vacío",
    desc: "Ecuación diferencial, solución, τ, ángulo de cierre y flujo remanente.",
    phase: "Fase 3b",
  },
  {
    href: "/apuntes/autotransformador",
    title: "Autotransformador reductor",
    desc: "Fem, fmm, corrientes, tensiones y potencias; ventajas y desventajas.",
    phase: "Fase 3b",
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Apuntes</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {NOTES.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              className="border-border bg-card hover:border-accent block rounded-xl border p-4"
            >
              <span className="text-muted text-xs">{n.phase}</span>
              <h2 className="font-semibold">{n.title}</h2>
              <p className="text-muted mt-1 text-sm">{n.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
