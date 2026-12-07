# LeBlanc Lab

Simuladores interactivos y apuntes de estudio de **Máquinas Eléctricas I** (UTN FRBA, Ingeniería en Energía Eléctrica).

## Contenido

- **Apuntes** (`/notes`): teoría con derivaciones, figuras y fórmulas, agrupada por tema (reactor, transformador monofásico, transformadores en paralelo, trifásicos, conexiones especiales, calentamiento y transitorios, máquinas de continua).
- **Simuladores** (`/simulators`): calculadoras y gráficos interactivos que usan las mismas fórmulas que los apuntes.
- **Labs** (`/labs`): los cuatro trabajos prácticos con su plan de ensayos, fórmulas y preguntas de defensa.
- **Exámenes** (`/exams`): los puntos teóricos que se toman en parciales y finales, con respuesta y razonamiento paso a paso.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript estricto, Tailwind v4, KaTeX y Vitest.

## Desarrollo

Requiere Node 26 (el mismo que usa la CI).

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:3000
npm run check    # format:check + lint + typecheck + tests, igual que la CI
npm run build    # build de producción
```

Otros scripts: `npm run format`, `npm run lint`, `npm run typecheck`, `npm test`.

## Estructura

- `src/app`: rutas (`notes`, `simulators`, `labs`, `exams`), cada página es una cáscara fina de servidor.
- `src/lib`: matemática pura (sin React ni DOM), con tests basados en datos de exámenes reales.
- `src/components`: simuladores, diagramas SVG, y componentes de apuntes y defensa.
- `src/content`: contenido de los puntos teóricos de exámenes.

Las convenciones del proyecto (idioma, estructura, KaTeX, SVG) están en [AGENTS.md](AGENTS.md), que también leen los asistentes de código; `CLAUDE.md` solo lo importa.

## Fuentes

El material de cátedra usado como fuente (`docs/`) no se publica en el repositorio.
