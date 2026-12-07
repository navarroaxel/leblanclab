import Link from "next/link";
import { entriesByTopic, type Kind } from "@/lib/catalog";

/** Index page of one kind of content, grouped by subject (see `lib/catalog`). */
export function CatalogIndex({
  kind,
  title,
  intro,
}: {
  kind: Kind;
  title: string;
  intro: string;
}) {
  const groups = entriesByTopic(kind);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted">{intro}</p>
      <div className="mt-8 space-y-10">
        {groups.map(({ topic, entries }) => (
          <section key={topic.id} aria-labelledby={`tema-${topic.id}`}>
            <h2
              id={`tema-${topic.id}`}
              className="text-lg font-semibold tracking-tight"
            >
              {topic.title}
            </h2>
            <p className="mt-1 text-sm text-muted">{topic.blurb}</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {entries.map((e) => (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    className="block h-full rounded-xl border border-border bg-card p-4 hover:border-accent"
                  >
                    <h3 className="font-semibold">{e.title}</h3>
                    <p className="mt-1 text-sm text-muted">{e.desc}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
