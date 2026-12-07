import Link from "next/link";
import { Rich } from "@/components/Tex";

export interface DefenseQuestion {
  /** the question, rewritten as plain text */
  question: string;
  /** the short answer, shown highlighted */
  answer: string;
  /**
   * The reasoning that lets you answer variants of the same question: a
   * paragraph, or an array of short steps shown as a numbered list.
   */
  why: string | string[];
  /** where it was asked, e.g. "Parcial 2 · 2025" (shown as a small tag) */
  source?: string;
  /** link to the note that derives it */
  see?: { href: string; label: string };
}

const LABEL = "text-xs font-semibold uppercase tracking-wide text-muted";

/**
 * Questions of the oral defence of a lab practice or of an exam, each with
 * its answer and the reasoning behind it. Collapsed so the visitor can try
 * first.
 */
export function Defense({ items }: { items: DefenseQuestion[] }) {
  return (
    <ol className="space-y-3">
      {items.map((q, i) => (
        <li key={i}>
          <details className="group rounded-lg border border-border bg-card">
            <summary className="flex cursor-pointer gap-3 p-4 leading-snug font-medium">
              <span className="text-muted tabular-nums">{i + 1}.</span>
              <span>
                <Rich text={q.question} />
              </span>
            </summary>
            <div className="space-y-5 overflow-x-auto border-t border-border p-4 text-[15px] leading-relaxed">
              <div className="rounded-lg border border-l-4 border-border border-l-accent bg-background p-3">
                <p className={LABEL}>Respuesta</p>
                <p className="mt-1">
                  <Rich text={q.answer} />
                </p>
              </div>
              <div>
                <p className={LABEL}>Razonamiento</p>
                {Array.isArray(q.why) ? (
                  <ol className="mt-2 ml-5 list-decimal space-y-3 marker:text-muted">
                    {q.why.map((step, k) => (
                      <li key={k} className="pl-1">
                        <Rich text={step} />
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-1 text-muted">
                    <Rich text={q.why} />
                  </p>
                )}
              </div>
              {(q.source || q.see) && (
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  {q.source && (
                    <span className="rounded-full border border-border px-2 py-0.5 text-muted">
                      {q.source}
                    </span>
                  )}
                  {q.see && (
                    <Link
                      href={q.see.href}
                      className="text-accent hover:underline"
                    >
                      {q.see.label} →
                    </Link>
                  )}
                </p>
              )}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
