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
  {
    href: "/simuladores/banco-estrella-triangulo",
    titulo: "Banco estrella – triángulo en vacío",
    desc: "Tercera armónica con el triángulo abierto y cerrado.",
    fase: "Fase 3b",
  },
  {
    href: "/simuladores/motor-serie",
    titulo: "Motor serie y estabilidad",
    desc: "Característica par-velocidad, puntos de equilibrio y estabilidad con la carga.",
    fase: "Fase 3",
  },
  {
    href: "/simuladores/arrollamiento-inducido",
    titulo: "Arrollamiento del inducido",
    desc: "Desarrollo imbricado simple: bobinas, delgas, escobillas y polaridades.",
    fase: "Fase 3",
  },
  {
    href: "/simuladores/caracteristicas-externas",
    titulo: "Características externas",
    desc: "Generador independiente, derivación y compuesto con reacción de armadura.",
    fase: "Fase 3",
  },
  {
    href: "/simuladores/conexion-scott",
    titulo: "Conexión Scott",
    desc: "Trifásico a bifásico con dos monofásicos: corrientes y fasores.",
    fase: "Fase 3b",
  },
  {
    href: "/simuladores/parametros-trifasico",
    titulo: "Parámetros del trafo trifásico",
    desc: "Ensayos con dos vatímetros: valores relativos, absolutos y circuito equivalente.",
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
              className="block rounded-xl border border-border bg-card p-4 hover:border-accent"
            >
              <span className="text-xs text-muted">{s.fase}</span>
              <h2 className="font-semibold">{s.titulo}</h2>
              <p className="mt-1 text-sm text-muted">{s.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
