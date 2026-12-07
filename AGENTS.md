<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# LeBlanc Lab

Simulators and study notes for Máquinas Eléctricas I (UTN FRBA). Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind v4, KaTeX, Vitest.

## Commands

```bash
npm run dev            # dev server
npm run build          # production build (must stay clean)
npm run lint           # ESLint
npm run typecheck      # next typegen + tsc --noEmit (typegen creates the route types a clean checkout lacks)
npm run format         # prettier --write . (also sorts Tailwind classes)
npm run format:check   # prettier --check .
npm test               # vitest run — unit tests colocated as src/**/*.test.ts
npm run check          # format:check + lint + typecheck + test, same as CI
```

## CI

`.github/workflows/ci.yml` runs on every push to `main` and on pull requests: one job with `format:check`, `lint`, `typecheck` and `test`, and another with `build`. Run `npm run check` before pushing.

Prettier uses `prettier-plugin-tailwindcss` with `tailwindStylesheet` pointing to `src/app/globals.css`, so the custom theme classes (`bg-card`, `text-muted`, `border-border`, …) are ordered like the built-in ones.

## Language rules

- **Code and comments are in English**: identifiers, types, file names under `src/`, test names, commit messages.
- **Everything the visitor reads is in Spanish**: UI text, page titles/metadata and chart labels. The top-level route segments are in English by the author's choice: `/notes` (folder `src/app/notes`), `/simulators` (folder `src/app/simulators`), `/labs` (folder `src/app/labs`) and `/exams` (folder `src/app/exams`). Everything below them keeps Spanish slugs (`/simulators/transformador-monofasico`, `/notes/conexion-scott`, `/labs/maquinas-de-continua`), and the labels shown in the menu and the titles stay «Apuntes», «Simuladores», «Labs» and «Exámenes».
- Physical symbols keep the course notation (`re`, `xe`, `P0`, `Pcc`, `ucc`, `uRcc`, `uXcc`, `Gp`, `Bm`) and are explained in the file header comment.

## Architecture

- `src/lib/*.ts`: pure math, no React, no DOM. Every function that encodes a formula from the course notes has a test using data from a real exam (see `docs/sources/discord/examenes`).
- `src/components/simulators/*`: one client component per simulator; the page under `src/app/simulators/<slug>/page.tsx` is a thin server shell.
- `src/components/diagrams/*`: figures for the study notes. Circuits and schemes are static SVG; curves and phasors are computed with `src/lib/*` (the same code as the simulators) and are examples, never exam data, so their captions say so. A server page cannot pass function props (`xFmt`, `yFmt`) to a client component: define the formatters inside a client wrapper such as `CurveFigures.tsx` and pass only serializable props from the page.
- `src/content/exam-theory/<topic>.ts`: the theory points asked in exams (`DefenseQuestion[]`, one file per topic of `lib/catalog`), shown by `/exams/<topic>`. Questions are re-written as text, never copied from the exam, and never carry names or file numbers of students.
- `src/components/Tex.tsx`: KaTeX. Inline math goes between `$...$` inside strings passed to `Rich` and in the `label` of `NumField` and `Slider` and the `label` and `hint` of `Stat`; `NumField` `unit` and `Slider` `display` are plain text. Inside KaTeX, write decimal commas as `{,}` (see `texNum`).
- SVG text cannot render KaTeX: use Unicode subscripts there (`U₂`, `rₑ`).
- Colors are CSS tokens in `globals.css` (`--accent`, `--border`, …) with dark mode; do not hard-code colors.
- Math inside JSX: only `Rich`/`Tex` render `$...$`. Plain JSX text, `<th>`, `<Pill>` children and `<figcaption>` do not, so wrap them in `<Rich text="..." />`. `Stat` renders math in `label` and `hint` but not in `value`.
- SVG coordinates that come from `sin`, `cos`, `exp` or `hypot` go through `r2()` (`src/lib/svg.ts`): Node and the browser differ in the last digit and React reports a hydration mismatch.
- Inputs are uncontrolled (`NumField`); remount with `key` to reset them (e.g. when a preset changes).

## Sources

`docs/sources/` holds course material, including exams with student names and copyrighted books. Never publish it or copy it into `public/`. Re-write exam statements as text before using them on the site.

<!-- BEGIN:nextjs-agent-rules -->
