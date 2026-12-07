import Link from "next/link";
import { ENTRIES, LABS, TOPICS } from "@/lib/catalog";

const SECTIONS = [
  {
    href: "/notes",
    title: "Apuntes",
    desc: "Teoría con las fórmulas deducidas, los diagramas que se piden en los exámenes y ejemplos resueltos.",
  },
  {
    href: "/simulators",
    title: "Simuladores",
    desc: "Cambiá los datos y mirá cómo responden los parámetros, las curvas y los fasoriales.",
  },
  {
    href: "/exams",
    title: "Exámenes",
    desc: "Los puntos teóricos de parciales y finales por tema, con respuesta y razonamiento.",
  },
  {
    href: "/labs",
    title: "Labs",
    desc: `Los ${LABS.length} trabajos prácticos: qué se ensaya, qué va en el informe y las preguntas de la defensa.`,
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">LeBlanc Lab</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Simuladores, apuntes y laboratorios de Máquinas Eléctricas I (UTN FRBA,
        Ingeniería en Energía Eléctrica): transformadores, ensayos y máquinas de
        corriente continua.
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SECTIONS.map((s) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="block h-full rounded-xl border border-border bg-card p-4 hover:border-accent"
            >
              <h2 className="font-semibold">{s.title} →</h2>
              <p className="mt-1 text-sm text-muted">{s.desc}</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">
        Temas principales
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {TOPICS.map((t) => {
          const notes = ENTRIES.filter(
            (e) => e.topic === t.id && e.kind === "apunte",
          ).length;
          const sims = ENTRIES.filter(
            (e) => e.topic === t.id && e.kind === "simulador",
          ).length;
          return (
            <li
              key={t.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <h3 className="font-semibold">{t.title}</h3>
              <p className="mt-1 text-sm text-muted">{t.blurb}</p>
              <p className="mt-3 flex gap-2 text-sm">
                {notes > 0 && (
                  <Link
                    href={`/notes#tema-${t.id}`}
                    className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:border-accent hover:text-accent"
                  >
                    Apuntes
                  </Link>
                )}
                {sims > 0 && (
                  <Link
                    href={`/simulators#tema-${t.id}`}
                    className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:border-accent hover:text-accent"
                  >
                    Simuladores
                  </Link>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
