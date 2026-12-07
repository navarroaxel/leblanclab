import type { ReactNode } from "react";
import Link from "next/link";
import { Rich, Tex } from "@/components/Tex";

/** Page shell shared by every study note. */
export function NotePage({
  title,
  intro,
  back = { href: "/notes", label: "Apuntes" },
  children,
}: {
  title: string;
  intro: string;
  /** where the "back" link at the top goes (study notes by default) */
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href={back.href}
        className="text-sm text-muted hover:text-foreground"
      >
        ← {back.label}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">{intro}</p>
      <div className="mt-6 space-y-8">{children}</div>
    </main>
  );
}

export function NoteSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Paragraph with inline math between `$...$`. */
export function P({ children }: { children: string }) {
  return (
    <p>
      <Rich text={children} />
    </p>
  );
}

/** Centered block equation, optionally numbered. */
export function Eq({ tex, n }: { tex: string; n?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <Tex tex={tex} block />
      </div>
      {n && <span className="text-sm text-muted">({n})</span>}
    </div>
  );
}

/** Highlighted remark (exam tips, pitfalls). */
export function Callout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <aside className="rounded-lg border border-l-4 border-border border-l-accent bg-card p-3 text-sm">
      <strong>{title}</strong>
      <div className="mt-1 space-y-2">{children}</div>
    </aside>
  );
}

/** Link to the simulator panel that exercises the topic. */
export function TryIt({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="mr-2 mb-2 inline-block rounded-lg border border-border bg-card px-3 py-2 text-sm hover:border-accent"
    >
      {children} →
    </Link>
  );
}
