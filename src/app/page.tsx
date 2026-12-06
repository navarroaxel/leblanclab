import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">LeBlanc Lab</h1>
      <p className="text-muted mt-3 max-w-xl">
        Simuladores y apuntes de Máquinas Eléctricas I (UTN FRBA):
        transformadores, ensayos y máquinas de corriente continua.
      </p>
      <Link
        href="/simuladores"
        className="bg-foreground text-background mt-6 inline-block rounded-full px-5 py-2 text-sm font-medium"
      >
        Ver simuladores
      </Link>
    </main>
  );
}
