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
