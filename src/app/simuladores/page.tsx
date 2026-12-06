import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Simuladores" };

const SIMULADORES = [
  {
    href: "/simuladores/transformador-monofasico",
    titulo: "Transformador monofásico",
    desc: "Ensayos → parámetros, regulación, rendimiento, fasorial.",
    fase: "Fase 1",
  },
  {
    href: "/simuladores/calentamiento",
    titulo: "Calentamiento",
    desc: "Sobreelevación de temperatura vs. tiempo para un régimen de carga arbitrario.",
    fase: "Fase 2",
  },
  {
    href: "/simuladores/transformadores-en-paralelo",
    titulo: "Transformadores en paralelo",
    desc: "Reparto de corriente, corriente circulante y fasorial de dos unidades.",
    fase: "Fase 2",
  },
  {
    href: "/simuladores/reactor",
    titulo: "Reactor con entrehierro",
    desc: "Corriente magnetizante, de pérdidas y fem de un núcleo con entrehierro.",
    fase: "Fase 2",
  },
  {
    href: "/simuladores/conexion-v-v",
    titulo: "Conexión V-V",
    desc: "Potencia por unidad, carga máxima y ampliación a triángulo.",
    fase: "Fase 2",
  },
  {
    href: "/simuladores/maquinas-de-continua",
    titulo: "Máquinas de corriente continua",
    desc: "Motor derivación, generador compuesto, curva de vacío y autoexcitación.",
    fase: "Fase 3",
  },
  {
    href: "/simuladores/trafo-trifasico",
    titulo: "Transformador trifásico",
    desc: "Grupos de conexión, índice horario y cargas desequilibradas.",
    fase: "Fase 3b",
  },
  {
    href: "/simuladores/transitorios",
    titulo: "Transitorios del transformador",
    desc: "Cortocircuito brusco y conexión en vacío con ángulo de cierre y flujo remanente.",
    fase: "Fase 3b",
  },
  {
    href: "/simuladores/autotransformador",
    titulo: "Autotransformador",
    desc: "Reductor: corrientes, fem, potencia inducida y conductiva.",
    fase: "Fase 3b",
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Simuladores</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {SIMULADORES.map((s) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="border-border bg-card hover:border-accent block rounded-xl border p-4"
            >
              <span className="text-muted text-xs">{s.fase}</span>
              <h2 className="font-semibold">{s.titulo}</h2>
              <p className="text-muted mt-1 text-sm">{s.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
