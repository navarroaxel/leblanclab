import { Rich } from "@/components/Tex";

export interface DefenseQuestion {
  /** the question, rewritten as plain text */
  question: string;
  /** the short answer */
  answer: string;
  /** why: the reasoning that lets you answer variants of the same question */
  why: string;
}

/**
 * Questions of the oral defence of a lab practice, each with its answer and
 * the reasoning behind it. Collapsed so the visitor can try first.
 */
export function Defense({ items }: { items: DefenseQuestion[] }) {
  return (
    <ol className="space-y-2">
      {items.map((q, i) => (
        <li key={i}>
          <details className="group rounded-lg border border-border bg-card p-3">
            <summary className="cursor-pointer font-medium">
              <Rich text={q.question} />
            </summary>
            <div className="mt-2 space-y-2 text-sm">
              <p>
                <strong>Respuesta: </strong>
                <Rich text={q.answer} />
              </p>
              <p className="text-muted">
                <Rich text={q.why} />
              </p>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
