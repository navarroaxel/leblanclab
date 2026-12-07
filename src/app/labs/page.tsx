import type { Metadata } from "next";
import Link from "next/link";
import { LABS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Labs" };

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Labs</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Los cuatro trabajos prácticos de Máquinas Eléctricas I: qué se ensaya,
        cómo se conecta, qué hay que calcular en el informe y las preguntas de
        la defensa con su razonamiento. Cada uno enlaza con los apuntes y
        simuladores donde está la teoría.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {LABS.map((lab) => (
          <li key={lab.href}>
            <Link
              href={lab.href}
              className="block h-full rounded-xl border border-border bg-card p-4 hover:border-accent"
            >
              <p className="text-xs font-medium text-muted">
                Trabajo práctico {lab.number}
              </p>
              <h2 className="mt-1 font-semibold">{lab.title}</h2>
              <p className="mt-1 text-sm text-muted">{lab.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
