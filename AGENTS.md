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

The core rule: **the user writes the words, the AI places them, the template draws them.**

```text
Template + notes + photos → AI placement (src/server/ai) → placement JSON → Zod + word-for-word check → template (HTML/CSS) → browser → PNG
```

- The AI never writes copy. For each slot it returns an exact quote from the user's notes or one of
  their photos. Code checks every quote against the stored notes character for character (only
  whitespace and line breaks may differ) and rejects anything else (spec section 6.2). Rewording
  happens only when the user explicitly asks, as a suggestion they accept (spec section 7.3).
- The AI never invents facts the user did not supply: titles, authors, numbers, quotes, opinions.
  Anything missing is a visibly empty slot that the quality checks flag (spec sections 6.2 and 6.3).
- No image generation, for anything. A slide is the user's words, the user's photos and what the
  template draws.
- Every AI response is validated against a Zod schema before it is stored or rendered.
- Templates are deterministic: same slot values, brand kit and template version, same image.
- The editor and the exported PNG use the same template component in a real browser.

## Renderer

v2 moves rendering into the browser (spec section 12.2). Templates become HTML and CSS components,
the editor shows them directly, and export screenshots them in headless Chrome inside the export
function itself. Until a v2 template replaces it, the v1 notes further down describe the code still running;
Phase 17 retires it.

### v2: the flow

- `/posts/new` picks a template; `/posts/new?template=<id>` takes the notes and photos. Photos are
  resized in the browser (`src/lib/resize-image.ts`) and uploaded one per server action, because a
  server action body is capped at 4 MB here and 4.5 MB on Vercel.
- Placement (spec section 6): `src/server/ai/place.ts` asks the model where each piece goes, and
  `src/placement/assemble.ts` builds the post in code. Every text is located in the notes
  (`verbatim.ts`), and the notes' own characters are stored, never the model's copy. Anything not
  found word for word is dropped and counted, never shown. Claude is used when
  `ANTHROPIC_API_KEY` is set (`PLACEMENT_PROVIDER` overrides), with server-side refusal fallbacks on.
- `/posts/[postId]/edit` is the editor. Every change is a pure function in `src/slides/edit.ts` that
  keeps the post valid for its template, so the editor never has to check. Undo is in the browser;
  saving validates the whole post again on the server (`saveSlideDocument`).
- `/posts/[postId]/export` shows the checks, a feed and grid preview, and downloads through
  `/api/slides/[postId]` (`src/server/export-slides.ts`). Photos are inlined only after
  `isOwnPhoto` confirms they are the user's own uploads.
- Export is a Pages Router API route (`src/pages/api/`) because App Router route handlers may not
  import `react-dom/server`, which `slideHtml` needs. The route saves the PNG or ZIP to Blob (one
  per post) and returns its URL, because a Vercel response body is capped at 4.5 MB.
- On Vercel (`VERCEL` is set) Chrome is `@sparticuz/chromium` with WebGL off; locally it is the
  installed Chrome. `next.config.ts` traces its `bin/` through the real `.pnpm` path, because the
  package finds its binary beside its own real path. Both packages are pinned: `@sparticuz/chromium`
  158 is the newest and trails the Chromium 161 that `playwright-core` 1.66 targets. If a launch
  breaks after bumping either, check that gap first.
- `server-only` is bundled (`transpilePackages`): left as a runtime require, a Pages API route
  loads the real package, which throws. Bundled, Next swaps in its empty module.
- `/api/render-check` (signed in) draws the first sample slide and returns the PNG, with the
  browser version, timings and any problems in `X-Render-*` headers. Use it to check a deploy.
- `/brand` edits `brand.theme` (the slide style: name, tagline, nine colours). Presets and the
  contrast check live in `src/slides/theme.ts`; a hard-to-read text colour warns and never
  blocks. The v1 Brand Kit fields have no form any more.
- v2 posts live in the same `post` table: `document` holds the slides, `photos` the uploads,
  `placement` the note. `post.type` is set only on v1 posts, and v1 links to a v2 post redirect to
  its editor.

### v2: slides in the browser

A template is code and a post is data (spec section 4.1). `src/slides/contract.ts` defines both:
a `Template` is slide kinds with named slots, variants, options and decorations; `PostData` is the
template id and version plus, per slide, its kind, variant and the user's slot values exactly as
typed. Templates live in `src/slides/<template>/` as React components with inline styles, reading
brand tokens from a `SlideTheme`, never hard-coded colours or faces (a template's own materials,
such as the pin board's cork and red string, are the exception). `registry.ts` lists every version
a post can be on: a change that would move or restyle existing posts is a new version beside the
old one.

`pnpm slides` renders every sample post (`src/slides/samples.ts`, made up, safe to commit) and every
post data JSON under `fixtures/` to `out/slides/`, with a contact sheet at `out/slides/index.html`.
It uses the Chrome installed on the machine (`playwright-core`, no bundled browser, harness in
`src/slides/chrome.ts`), renders each slide twice, and fails unless every font and image loaded,
every emoji painted in colour, nothing was fetched from outside, and the PNGs came out identical.
Text that does not fit and empty required slots are printed as flags. `pnpm slides pin` renders
only posts whose name contains "pin"; `--once` skips the second render.

- Every slide is its own HTML document (`SlideDocument`), so the app's CSS never reaches it. The
  editor shows it the same way: `SlideFrame` (`src/components/slides/slide-frame.tsx`) writes the
  same shell into a same-origin iframe, renders the slide into it with its own React root, fits the
  text and reports what it measured (overflow, empty, small type, soft photos, slot boxes).
  `src/slides/checks.ts` turns those reports into the checks.
- Fonts come only from `public/fonts/slides/fonts.css`. Build every `font-family` with `fontStack()`,
  so missing glyphs fall back to the bundled emoji font, never to fonts on the machine. Faux bold and
  italic are off (`font-synthesis: none`): add the real face instead.
- Launch Chrome with `--disable-gpu` and `--force-color-profile=srgb`. With the GPU on, about 1
  render in 4 resampled a scaled photo differently; software rasterising is deterministic and
  matches a server without a GPU. The sRGB flag keeps a display's colour profile out of the PNG.
- Export blocks every request outside Compose's own files, so a slide cannot depend on Google Fonts
  or any other URL.
- "Loaded" is not "painted". The Fontsource build of Noto Color Emoji is SVG-in-OpenType, which
  Chrome lays out but never draws, while `document.fonts` still reports it as loaded. The bundled
  emoji are the COLRv1 build Google Fonts serves to Chrome; Safari cannot draw COLRv1 and will need
  the SVG build when the editor lands. The proof checks the exported pixels where each emoji sits.
- User text goes through `curlyQuotes()` for display only; slot values stay exactly as typed.
  `unbroken()` keeps hyphenated words on one line ("Fitz-Amobi"), also display only.
- Draw slots with `SlotText`, `SlotParagraphs` and `SlotImage`: an empty required slot then shows
  its label as a dashed placeholder (`data-empty`) and an empty optional one disappears. Apply a
  slot's nudge (`ctx.nudge`) on the element that should move with it.
- Text fitting: give a block `fitProps(base, min)` and a height limit (`height`, `maxHeight` or a
  flex share with `minHeight: 0`), and size everything inside it in `em` with `em(px, base)`, so the
  whole block shrinks together. The slide's script shrinks the type until the content fits, then
  marks the block `data-overflow`. It compares the height the content needs with the height the box
  allows, not `scrollHeight`: with tight line spacing Chrome counts the glyphs' full height as
  overflow. Don't nest fitted blocks.
- Code that runs in the page (`fitSlide`, the harness's checks) has no named inner functions, or is
  a string: `tsx` injects a `__name` helper the page does not have.
- Paper grain (an SVG `feTurbulence` filter over the whole slide) costs about 0.5 s and 1 MB per
  PNG. Fine for export; revisit if a six-slide export feels slow.
- The repo is public, so neither book covers (`fixtures/**/covers/`) nor Booked & Slightly Busy's
  unposted content (`fixtures/bsb/`) is committed. Scripts read such fixtures at runtime, never by
  `import`: CI and `next build` typecheck every file on a clean checkout.
- `scripts/tsconfig.json` switches JSX to the automatic runtime for `tsx`; the app's `preserve`
  setting would leave JSX untransformed.

### v1: Satori (being replaced)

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

### v1: fitting text (being replaced)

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
matches, the v1 editor can generate a transparent PNG through
`src/server/ai/illustration.ts`, stored on `slide.imageUrl`. v2 drops image
generation, so don't extend it.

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
    (auth)/             Sign-in (Google only)
    (app)/              Signed-in pages: dashboard, posts (new, edit, export), brand, assets
    api/                Route handlers (auth, PNG rendering, uploads)
  components/
    ui/                 shadcn/ui primitives (generated, edit sparingly)
  lib/                  Client-safe helpers (cn, auth client)
  server/               Server-only code (import "server-only")
    ai/                 Providers (Anthropic, OpenAI), placement, and the v1 pipeline
    db/                 Drizzle client and schema
    render/             PNG rendering and export
    storage/            Vercel Blob uploads
  placement/            Placement prompt, schema, word-for-word check, assembly (pure)
  slides/               v2: template contract, templates, edits, checks, Chrome export harness
  templates/            v1 slide templates (Satori), until Phase 17 retires them
  types/                Zod schemas and inferred types (PostSpec, BrandKit, ...)
docs/spec.md            Product spec (v2)
docs/spec-v1.md         Superseded v1 spec, kept for the "spec section N" code comments
drizzle/                Generated migrations (don't hand-edit)
```

## Rules

- TypeScript strict. No `any` without a comment explaining why.
- Zod schemas are the source of truth for shared shapes; infer types from them.
- Anything touching the DB, secrets or an AI provider lives under `src/server/` and imports `server-only`.
- Read env through `env()` from `src/lib/env.ts`, not `process.env`, in server code.
- Prefer server components and server actions; add `"use client"` only where interaction needs it.
- Build in the order of `tasks.md`: rendering, then templates, then the editor by hand, then AI placement. Spec section 14 sets the priorities.
- Editing happens in place, within what each template allows. Don't build a freeform canvas.
- Don't build AI copywriting, image generation, publishing, scheduling, analytics, teams or video unless asked.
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
