import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_THEORY, examHref } from "@/content/exam-theory";
import { TOPICS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Exámenes" };

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Exámenes</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Los puntos teóricos que se preguntaron en parciales y finales, ordenados
        por tema. Cada uno tiene la respuesta, el razonamiento para resolver
        variantes y el apunte donde está la deducción.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {TOPICS.map((t) => {
          const n = EXAM_THEORY[t.id].length;
          return (
            <li key={t.id}>
              <Link
                href={examHref(t.id)}
                className="block h-full rounded-xl border border-border bg-card p-4 hover:border-accent"
              >
                <h2 className="font-semibold">{t.title}</h2>
                <p className="mt-1 text-sm text-muted">{t.blurb}</p>
                <p className="mt-3 text-xs font-medium text-muted">
                  {n} {n === 1 ? "punto teórico" : "puntos teóricos"}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
