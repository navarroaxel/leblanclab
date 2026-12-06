@AGENTS.md

# LeBlanc Lab

Simulators and study notes for Máquinas Eléctricas I (UTN FRBA). Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind v4, KaTeX, Vitest.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build (must stay clean)
npm run lint         # ESLint
npm test             # vitest run — unit tests colocated as src/**/*.test.ts
npx tsc --noEmit     # type check
```

## Language rules

- **Code and comments are in English**: identifiers, types, file names under `src/`, test names, commit messages.
- **Everything the visitor reads is in Spanish**: UI text, page titles/metadata, chart labels, and the URL slugs (`/simuladores/transformador-monofasico`).
- Physical symbols keep the course notation (`re`, `xe`, `P0`, `Pcc`, `ucc`, `uRcc`, `uXcc`, `Gp`, `Bm`) and are explained in the file header comment.

## Architecture

- `src/lib/*.ts`: pure math, no React, no DOM. Every function that encodes a formula from the course notes has a test using data from a real exam (see `docs/sources/discord/examenes`).
- `src/components/simulators/*`: one client component per simulator; the page under `src/app/simuladores/<slug>/page.tsx` is a thin server shell.
- `src/components/Tex.tsx`: KaTeX. Inline math goes between `$...$` inside strings passed to `Rich`, `NumField`, `Slider` and `Stat`. Inside KaTeX, write decimal commas as `{,}` (see `texNum`).
- SVG text cannot render KaTeX: use Unicode subscripts there (`U₂`, `rₑ`).
- Colors are CSS tokens in `globals.css` (`--accent`, `--border`, …) with dark mode; do not hard-code colors.
- Inputs are uncontrolled (`NumField`); remount with `key` to reset them (e.g. when a preset changes).

## Sources

`docs/sources/` holds course material, including exams with student names and copyrighted books. Never publish it or copy it into `public/`. Re-write exam statements as text before using them on the site.
