import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">LeBlanc Lab</h1>
      <p className="mt-3 max-w-xl text-muted">
        Simuladores y apuntes de Máquinas Eléctricas I (UTN FRBA):
        transformadores, ensayos y máquinas de corriente continua.
      </p>
      <Link
        href="/simuladores"
        className="mt-6 inline-block rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background"
      >
        Ver simuladores
      </Link>
    </main>
  );
}
