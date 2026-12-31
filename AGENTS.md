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

Rendering happens in a browser (spec section 12.2). Templates are HTML and CSS components, the
editor shows them directly, and export screenshots them in headless Chrome inside the export
function itself. The v1 renderer (Satori) and its templates are gone.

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
- `/templates` shows every slide of each template's made-up examples (`templateExamples` in
  `src/slides/samples.ts`) in the signed-in person's slide style. A new template needs an entry
  there; a test checks every template has one.
- `/brand` edits `brand.theme` (the slide style: name, tagline, handle, nine colours, decoration
  level). Presets and the contrast check live in `src/slides/theme.ts`; a hard-to-read text colour
  warns and never blocks. The schema gives every newer field a default, and `loadSlideTheme`
  parses with it, so a kit saved before a field existed still loads. The decoration level is a
  starting point (`withDecorationLevel`): new posts and previews get it, saved posts keep their
  own switches. The v1 Brand Kit columns on the same row are still seeded for new users; nothing reads them.
- v2 posts live in the same `post` table: `document` holds the slides, `photos` the uploads,
  `placement` the note. Posts from v1 (no `template_id`) are left out of the dashboard and cannot
  be opened; `/posts/<id>` redirects to the editor. The v1 `slide` table and v1 columns stay in the
  schema with their types in `src/types/`, so no migration drops data. Nothing writes them.

### v2: slides in the browser

A template is code and a post is data (spec section 4.1). `src/slides/contract.ts` defines both:
a `Template` is slide kinds with named slots, variants, options and decorations; `PostData` is the
template id and version plus, per slide, its kind, variant and the user's slot values exactly as
typed. Templates live in `src/slides/<template>/` as React components with inline styles, reading
brand tokens from a `SlideTheme`, never hard-coded colours or faces (a template's own materials,
such as the pin board's cork and red string, are the exception). `registry.ts` lists every version
a post can be on: a change that would move or restyle existing posts is a new version beside the
old one.

A template with `free` set (Build your own, `src/slides/own/`) has no sequence: its slides are any
of its kinds in any order, picked in the new post form (`slide-list.tsx`) and in the editor
(`KindPicker`). Its kinds are the other carousels' kinds, so bumping one of those templates bumps
this one too. Placement and new posts see it through `withKinds`, as a fixed template with exactly
the picked slides. Each kind it offers needs a sample slide in `kindSamples` for the picker.

`pnpm slides` renders every sample post (`src/slides/samples.ts`, made up, safe to commit) and every
post data JSON under `fixtures/` to `out/slides/`, with a contact sheet at `out/slides/index.html`.
It uses the Chrome installed on the machine (`playwright-core`, no bundled browser, harness in
`src/slides/chrome.ts`), renders each slide twice, and fails unless every font and image loaded,
every emoji painted in colour, nothing was fetched from outside, and the PNGs came out identical.
Text that does not fit and empty required slots are printed as flags. `pnpm slides pin` renders
only posts whose name contains "pin"; `--once` skips the second render.

`pnpm compare-placement` places the B&SB notes in `fixtures/bsb/notes/` with each model, through the
same `placeNotes` the app uses, and compares the result slot by slot with the published fixture. It
makes paid API calls, so ask before running it; `pnpm compare-placement four opus` narrows it to one
example and one model. The report goes to `out/placement/report.md`.

`pnpm slot-capacity` measures what each text slot holds, in sample slides through local Chrome
(free). For every slot it finds the longest text at full size that changes nothing else on the
slide, and the longest that still works: fits its box and the slide, readable on a phone, covering
no other slot. Rerun it after changing a template's layout, and set the slot's `chars` from it.
Text grows in whole words, so a slot that holds a word or two, like the pin board's stamp, needs a
direct check with real words.

Screenshot tests: every slide of every committed sample (`src/slides/shots.ts`) is drawn on Vercel by
the export's Chrome at `/api/screenshots`, and its SHA-256 is compared with
`src/slides/screenshots.json`. CI runs `pnpm screenshots <deployment-url>` once Vercel reports a
deployment live (`.github/workflows/screenshots.yml`); a changed slide fails it and attaches before
and after pictures. If the change is intended, run `pnpm screenshots <preview-url> --update` and
commit the baselines. Never take baselines from Windows: glyph smoothing differs by OS. The route
is public because it draws only the made-up samples, and the CDN keeps each answer for the life of
a deployment.

- Every slide is its own HTML document (`SlideDocument`), so the app's CSS never reaches it. The
  editor shows it the same way: `SlideFrame` (`src/components/slides/slide-frame.tsx`) writes the
  same shell into a same-origin iframe, renders the slide into it with its own React root, fits the
  text and reports what it measured (overflow, empty, small type, soft photos, slot boxes).
  `src/slides/checks.ts` turns those reports into the checks.
- Fonts come only from `public/fonts/slides/fonts.css`. Build every `font-family` with `fontStack()`,
  so missing glyphs fall back to the bundled emoji font, never to fonts on the machine. Faux bold and
  italic are off (`font-synthesis: none`): add the real face instead.
- A brand kit picks one whole font set (`fontSets` in `src/slides/theme.ts`): headlines, text and
  notes. To add a set, take the Fontsource 5 variable builds (Latin and Latin Extended; italic too
  for the headline face), add their blocks to `fonts.css` and their licences as `OFL-<name>.txt`,
  then run `pnpm slot-capacity --fonts <id>` and lower any slot's `chars` the set cannot hold. The
  screenshot tests draw the samples in every set.
- Launch Chrome with `--disable-gpu` and `--force-color-profile=srgb`. With the GPU on, about 1
  render in 4 resampled a scaled photo differently; software rasterising is deterministic and
  matches a server without a GPU. The sRGB flag keeps a display's colour profile out of the PNG.
- Export blocks every request outside Compose's own files, so a slide cannot depend on Google Fonts
  or any other URL.
- "Loaded" is not "painted". The Fontsource build of Noto Color Emoji is SVG-in-OpenType, which
  Chrome lays out but never draws, while `document.fonts` still reports it as loaded. The bundled
  emoji are the COLRv1 build Google Fonts serves to Chrome. Each source is marked
  `tech(color-COLRv1)`, so Safari, which cannot draw COLRv1, skips it and uses the device's emoji.
  The proof checks the exported pixels where each emoji sits; a mostly white or brown emoji (👀)
  can trip it in a sample, while drawing fine.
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

## Layout

```text
src/
  app/                  Routes (App Router)
    (auth)/             Sign-in (Google only)
    (app)/              Signed-in pages: dashboard, posts (new, edit, export), brand, assets
    api/                Route handlers (auth, health)
  components/
    ui/                 shadcn/ui primitives (generated, edit sparingly)
  lib/                  Client-safe helpers (cn, auth client)
  server/               Server-only code (import "server-only")
    ai/                 Providers (Anthropic, OpenAI) and placement
    db/                 Drizzle client and schema
    storage/            Vercel Blob uploads
  placement/            Placement prompt, schema, word-for-word check, assembly (pure)
  pages/api/            Export and render check (Pages API routes, see Renderer)
  slides/               Template contract, templates, edits, checks, Chrome export harness
  types/                Shared schemas: assets, photos, post statuses, and v1 row types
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
