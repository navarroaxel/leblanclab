import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LeBlanc Lab",
    template: "%s · LeBlanc Lab",
  },
  description:
    "Simuladores y apuntes de Máquinas Eléctricas I (UTN FRBA): transformadores, ensayos, máquinas de corriente continua.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="border-border border-b">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
            <Link href="/" className="font-semibold">
              LeBlanc Lab
            </Link>
            <Link href="/apuntes" className="text-muted hover:text-foreground">
              Apuntes
            </Link>
            <Link
              href="/simuladores"
              className="text-muted hover:text-foreground"
            >
              Simuladores
            </Link>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
