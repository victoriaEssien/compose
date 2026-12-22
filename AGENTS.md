# Compose: Agent Conventions

Read [`docs/spec.md`](docs/spec.md) for the product and [`tasks.md`](tasks.md) for what to build next. Check off tasks in `tasks.md` as you finish them.

The spec was rewritten for v2 on 2026-12-22. Code comments that cite "spec section N" still point at
[`docs/spec-v1.md`](docs/spec-v1.md). When you rebuild an area for v2, repoint its comments at the
matching `docs/spec.md` section in the same change.

## Commands

- Package manager: **pnpm** only. Don't add npm or yarn lockfiles.
- `pnpm dev` / `pnpm build` / `pnpm start`
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm format`
- `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:push`, `pnpm db:studio`
- shadcn components: `pnpm dlx shadcn@latest add <component>` (they land in `src/components/ui/`)

Before calling a task done: `pnpm typecheck && pnpm lint && pnpm test`.

## Architecture

The core rule: **AI decides WHAT, the renderer decides HOW.**

```text
User content → AI (src/server/ai) → PostSpec JSON → Zod validation (src/types) → Renderer (src/templates) → PNG
```

- The AI never produces pixels for anything containing important text. Image generation is only for illustrations, backgrounds, decorative elements and avatars, never for objects the user should supply (book covers, product photos).
- The AI never invents facts the user did not supply: titles, authors, numbers, quotes, opinions. Missing information is asked for in the plan or rendered as a visible placeholder that the quality checks flag (spec sections 6.3 and 7.3).
- Every AI response is validated against a Zod schema before it is stored or rendered.
- Templates are deterministic: same slide data + same Brand Kit = same image.
- The in-app preview and the exported PNG use the same template code.

## Renderer

Slides are drawn by `next/og` (`ImageResponse`, built on Satori). Templates are JSX
with inline styles, in `src/templates/`. The same element paints the in-app preview
and the exported PNG, so they cannot drift.

What Satori accepts, and what it does not:

- Flexbox only. No grid, no float, no pseudo-elements. Every element with more than
  one child needs an explicit `display: flex`.
- Inline styles only. Tailwind classes never reach the renderer.
- Raw `<img>`, never `next/image`. ESLint is turned off for that rule under
  `src/templates/`.
- Fonts have to be handed over as raw bytes, so only the families in
  `fontFamilies` (`src/types/brand.ts`) can be used. Their TTFs live in
  `public/fonts/`, which also lets the browser preview load the same files through
  `@font-face`. Adding a family means adding its TTF there.
- Syntax highlighting is pre-tokenised by Shiki on the server
  (`src/server/render/highlight.ts`), because Satori cannot await anything.
- `<text>` inside an `<svg>` throws. Labels on a diagram have to be DOM spans.

## Fitting text

Character counts do not predict whether copy fits: in Inter a lowercase `i` is
0.24em and a capital `W` is 0.99em. So the renderer measures real glyph advances
and shrinks the type until it fits, instead of the schema rejecting long copy.

- `src/templates/font-metrics.ts` is generated. Run `pnpm font-metrics` after
  changing anything in `public/fonts/`, never edit it by hand.
- `measure.ts` is pure and has no filesystem access, so it stays usable from the
  templates. Keep it that way.
- `fit.ts` describes each template's text as blocks. The roles there mirror what
  the primitives actually draw, so a change to `Heading`, `Body` or a template's
  gaps has to be matched in the blocks or the fit is measured against the wrong
  shape. `measure.render.test.tsx` checks the prediction against real renders.
- `slideTextLimits` are targets the prompts quote. The schema enforces
  `slideTextCeilings`, which is 1.6x that. Over the target costs smaller type,
  over the ceiling is rejected.
- The editor imports template names from `src/templates/names.ts`, not the
  registry, so the metrics table does not ship to the browser.

The `visual` hint resolves in two steps. `resolveIcon()` (`src/templates/icons.ts`)
maps it onto a bundled icon: free, instant and exactly on-brand. When nothing
matches, the editor can generate a transparent PNG through
`src/server/ai/illustration.ts`, stored on `slide.imageUrl`. Generation is never
automatic, because it costs money and takes seconds.

Icon shape data lives in `src/templates/icon-nodes.ts`, lifted from lucide. Never
import a lucide component into a template: Satori cannot resolve React components
and silently draws nothing.

Formats are 1080x1350 (carousel) and 1080x1080 (square). Per-slide overrides in
`designConfig` are merged over the Brand Kit by `slideTheme()`; templates read the
resolved theme, never the Brand Kit directly.

## Layout

```text
src/
  app/                  Routes (App Router)
    (auth)/             Sign-in and other public auth pages
    (app)/              Signed-in pages: dashboard, posts, brand, assets
    api/                Route handlers (auth, PNG rendering, uploads)
  components/
    ui/                 shadcn/ui primitives (generated, edit sparingly)
  lib/                  Client-safe helpers (cn, auth client)
  server/               Server-only code (import "server-only")
    ai/                 OpenAI wrapper, prompts, analyzer / structurer / planner
    db/                 Drizzle client and schema
    render/             PNG rendering and export
    storage/            Vercel Blob uploads
  templates/            Slide template registry and template components
  types/                Zod schemas and inferred types (PostSpec, BrandKit, ...)
docs/spec.md            Product spec (v2)
docs/spec-v1.md         Superseded v1 spec, kept for the "spec section N" code comments
drizzle/                Generated migrations (don't hand-edit)
```

## Rules

- TypeScript strict. No `any` without a comment explaining why.
- Zod schemas are the source of truth for shared shapes; infer types from them.
- Anything touching the DB, secrets or OpenAI lives under `src/server/` and imports `server-only`.
- Read env through `env()` from `src/lib/env.ts`, not `process.env`, in server code.
- Prefer server components and server actions; add `"use client"` only where interaction needs it.
- Build in the priority order of spec section 17: P0 first. Manual element editing (move, resize, restyle) is P1, so don't build a freeform canvas before the P0 flow works end to end.
- Don't build publishing, scheduling, analytics, teams or video unless asked.
- UI copy: plain and direct, no em dashes.

## Before pushing

Run `/ai-slop-cleaner` over the branch diff before every push, then re-run
`pnpm typecheck && pnpm lint && pnpm test`.

- Comments say why, not what. Two lines maximum. Go longer only when the
  reasoning genuinely does not fit, which is rare.
- No comment that restates the line below it, no try/catch that only rethrows,
  no defensive branch for a case that cannot happen.

## Commits

Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`). One logical change per commit.
