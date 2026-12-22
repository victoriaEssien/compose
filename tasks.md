# Compose: Build Tasks

Product spec: [`docs/spec.md`](docs/spec.md) (v2). Conventions: [`AGENTS.md`](AGENTS.md). Screen designs: the "Compose, new direction" design canvas (https://claude.ai/artifact/HjMECgDpa8F9U5yhfHAkwb).

**How to use this file (for Claude):** work top to bottom unless told otherwise. When a task is complete and `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, change its `[ ]` to `[x]` in the same change. If a task turns out to need splitting, add sub-tasks under it rather than deleting it. Don't start Backlog items unless asked. Section numbers below refer to `docs/spec.md`.

---

# v2: prompt to carousel, for anyone

On 2026-12-22 Compose changed direction. v1 (below, shipped) turned a developer's paragraph into a carousel from nine technical templates. v2 turns a plain-language prompt plus the user's own photos and notes into a complete carousel, with a Plan step, visual directions, Ask Compose editing, quality checks and variations. The first real account is Booked & Slightly Busy (spec section 2.1); its "Five books later..." carousel is the end-to-end test.

Reuse v1 wherever it fits: the renderer and text fitting, the Zod-validated pipeline, the Brand Kit, uploads, export, regeneration, captions and saved looks. Repoint "spec section N" comments as each area is rebuilt (see `AGENTS.md`).

## Phase 12: direction and docs

- [x] Design canvas for the new direction: Create, Plan, Editor with Ask Compose, Variations, Review and export, Brand kit, the phone versions, and the Booked & Slightly Busy carousel
- [x] Decided: keep the Plan step (2026-12-22)
- [x] Decided: the light studio interface from the canvas (2026-12-22)
- [x] Rewrite `docs/spec.md` for v2; keep v1 as `docs/spec-v1.md`
- [x] Rewrite `PRODUCT.md` for v2
- [x] Update `AGENTS.md` and `README.md` where they described v1

## Phase 13: foundations (P0)

- [ ] Restyle the app chrome to the light studio from the canvas: warm light desk `#EFEEEA`, white panels, ink `#17161A` for primary actions, cobalt `#2B45E0` only for AI actions, amber for warnings, Bricolage Grotesque headings over Inter, the three-card mark. Replaces v1's warm dark (Phase 11)
- [ ] Renderer spike (section 15.3): draw the Booked & Slightly Busy cover from the canvas with `next/og`: rotation, overlapping layers, torn edges via `clip-path`, tape, SVG doodles, a paper texture, a handwriting face, real cover images, and emoji inside the user's own words (😭). Record in `AGENTS.md` what Satori can and cannot do. If it cannot carry the scrapbook direction, prototype headless Chromium rendering on Vercel and decide
- [ ] Fonts: add DM Sans and Caveat to `public/fonts`, extend `fontFamilies`, run `pnpm font-metrics`. Decide how further families get added and check each licence
- [ ] Zod schemas first (`src/types/`): brief, post inputs, configuration (section 5), Plan (read, outline with slide roles and statuses, missing information), slide roles and layouts, structured item fields (section 6.4)
- [ ] Replace the developer post types in `src/types/post.ts` with general carousel shapes the planner chooses (list or recap, single item, story, how-to, question and so on)
- [ ] Data model migration (section 16): post gets brief, `brandId`, format, configuration and plan; new `post_input` table; slide gets role, layout and item fields; new `edit` table for Ask Compose history
- [ ] Extend the Brand Kit (section 10): tagline, audience, pillars, colour roles and proportions, type pairing with an accent face, visual direction, decorative elements, decoration level, rules. Still one kit per user until P2
- [ ] Seed the Booked & Slightly Busy kit as the first real kit

## Phase 14: create (P0)

- [ ] Create screen per the canvas: "What are we posting?", full-brief detection, image uploads attached to the post, quick settings (format, style, slides), brand kit chip, "Let Compose decide". Desktop and 390 px
- [ ] Pillars from the brand kit as starting points on the home screen (section 14)
- [ ] Recent carousels as cover thumbnails

## Phase 15: the Plan step (P0)

- [ ] Interpreter stage (section 15.1): prompt, inputs and brand kit in, validated Plan JSON out. Mocked-model tests, including the Five books brief with no books named (five item slides marked Needs details, nothing invented) and the account's real notes under that brief (four books with covers and reactions: the plan retitles to "Four books later..." instead of inventing a fifth)
- [ ] Plan screen per the canvas: Compose's read, the missing-information banner, outline cards with Ready and Needs details, item fields, reorder, add, remove, the design settings panel. Desktop and 390 px
- [ ] Match uploaded images to slides (covers to book slides), with user reassignment
- [ ] Unfilled fields carry through as visible placeholders, never generated text (section 6.3)

## Phase 16: generation and styling (P0)

- [ ] Visual directions as layout families. Start with Scrapbook (for Booked & Slightly Busy), Editorial and Minimal. Each has cover, item and closing layouts, with at least two item variants so neighbouring slides differ
- [ ] Structure and design stages consume the approved plan; keep v1's streamed stage reporting and cancel
- [ ] One direction, one palette with roles, one type pairing across the whole carousel
- [ ] Handwritten line (section 6.4): optionally set one line of the user's own reaction in the accent face, shown and changeable in the plan, never newly written
- [ ] Accuracy guard (section 7.3): after generation, check that every title, author, number and quote in the output appears in the user's inputs. Anything that does not is regenerated or becomes a placeholder. Tests for both

## Phase 17: preview and Ask Compose (P0)

- [ ] Editor shell per the canvas: filmstrip, stage, side panel with Ask Compose and Design tabs. On a phone: stage, filmstrip row, bottom toolbar, Ask Compose as a bottom sheet
- [ ] Ask Compose (section 8.3): requests scoped to this slide or all slides, returned as a validated patch to the stored carousel, applied, reported ("7 slides changed"), with Undo and Compare. History stored in `edit`
- [ ] "Ask about this" from a selected element
- [ ] Suggested requests above the input

## Phase 18: checks and export (P0)

- [ ] Quality checks (section 12): overflow (reuse `measure.ts` and `fit.ts`), readable size on a phone, margin consistency, alignment, image resolution, type and colour consistency against the kit, missing, duplicated or placeholder content, spelling and grammar (deliberate spellings, slang and emoji in the user's words pass), dimensions. Each issue names its slide, explains itself and offers a fix where one exists
- [ ] Run checks before presenting a carousel and again at export; never block the download
- [ ] PNG export for the new layouts (adapt the v1 route)
- [ ] Platform preview: in the feed and on the profile grid
- [ ] Dogfood: the "Four books later..." carousel for Booked & Slightly Busy, end to end, in under five minutes

## Phase 19: next (P1)

- [ ] Manual editor (section 8.2): edit text in place, fonts and sizes, colours, backgrounds, replace images, upload assets, move and resize elements, spacing and alignment, per-slide layout
- [ ] Drag-and-drop slide reordering, plus duplicate, delete and add (v1 reorders with buttons)
- [ ] Single-slide regeneration for the new layouts (adapt `src/server/ai/regenerate.ts`)
- [ ] Design variations (section 9): other directions from the same content, preview, apply to all, per-slide layout alternatives
- [ ] ZIP export for the new layouts (adapt v1)
- [ ] Supporting inputs beyond images: documents and notes, reference images, links
- [ ] Formats: single-image posts (tests: the Pretty Girls comparison and the murder board from the canvas), Instagram square and story, LinkedIn carousel as a PDF

## Phase 20: later (P2)

- [ ] Several brand kits per user, a default, and a switcher on Create
- [ ] Reusable templates (adapt v1 saved looks)
- [ ] PDF and JPG export
- [ ] Caption, hashtags and suggested titles (adapt `src/server/ai/caption.ts`)
- [ ] Publishing integrations, official platform APIs only

## v2 decisions to confirm

- [x] **Interface look.** Decided 2026-12-22: the light studio from the canvas. Ink black for primary actions, cobalt only for AI actions, Bricolage Grotesque over Inter. Replaces v1's warm dark (Phase 11)
- [ ] **Renderer.** Settled by the Phase 13 spike
- [ ] **v1 templates.** Which of the nine developer templates survive as layouts inside the new directions
- [ ] **Booked & Slightly Busy handle.** Needed for previews and the brand kit

---

# v1: developer edition (shipped)

Kept as a record. Everything below was built against [`docs/spec-v1.md`](docs/spec-v1.md), and the section numbers in this part refer to that file.

## Phase 0: Setup

- [x] Next.js 15 (App Router, `src/`, Turbopack dev) + TypeScript + ESLint
- [x] Tailwind CSS v4 + shadcn/ui config (`components.json`, `cn()`, theme tokens, `Button`)
- [x] Dependencies installed: Drizzle, Neon driver, Better Auth, OpenAI SDK, Zod, Vercel Blob, lucide-react
- [x] `drizzle.config.ts`, lazy DB client (`src/server/db/client.ts`), empty schema
- [x] Typed env access (`src/lib/env.ts`) and `.env.example`
- [x] Prettier (+ Tailwind plugin), Vitest, CI workflow
- [x] Placeholder routes: `/`, `/sign-in`, `/dashboard`, `/posts/new`, `/posts/[postId]`, `/brand`, `/assets`, `/api/health`
- [x] Spec in `docs/spec.md`, this task list
- [x] `pnpm install`, `git init`, first commit, push to GitHub (personal account)
- [x] Create a Postgres database (Neon) and fill in `.env.local`
- [x] Create a Vercel Blob store and add `BLOB_READ_WRITE_TOKEN` (public access, iad1)
- [x] Add the shadcn components needed early: `pnpm dlx shadcn@latest add input textarea label select card dialog dropdown-menu tabs sonner skeleton`

## Phase 1: Data model and shared schemas

- [x] Drizzle tables for `brand`, `asset`, `post`, `slide`, `template` (spec section 25), with `jsonb` for fonts, colors, generatedContent, content, designConfig, configuration
- [x] Enums: post type (spec section 8 + `auto`), post status (`draft`, `ready`, `exported`), template kind (spec section 11), asset type
- [x] Indexes on `userId` and `(postId, order)`
- [x] Zod schemas in `src/types/`: `BrandKit`, `PostSpec` (structured post JSON, spec sections 12 and 26), `SlideSpec` as a discriminated union on `template`
- [x] Derive TS types from the Zod schemas (single source of truth)
- [x] Generate and apply the first migration (`pnpm db:generate`, `pnpm db:migrate`)
- [x] Unit tests for `PostSpec` validation (valid, missing fields, unknown template, overlong text)

## Phase 2: Authentication

- [x] Better Auth server config (`src/server/auth.ts`) with the Drizzle adapter
- [x] Better Auth tables (`user`, `session`, `account`, `verification`) in the schema; migrate. `@better-auth/cli` is deprecated and pinned to 1.4.x, so they were derived from `getAuthTables()` in the installed better-auth instead
- [x] Route handler at `src/app/api/auth/[...all]/route.ts`
- [x] Client helper (`src/lib/auth-client.ts`)
- [x] Sign-in page: email and password, with a Create account tab
- [x] Protect `(app)` routes (layout guard in `(app)/layout.tsx`) and add `currentUserId()` / `requireUserId()`
- [x] Sign-out

## Phase 3: App shell, Dashboard, Brand Kit, Assets

- [x] App navigation in `(app)/layout.tsx`: Dashboard, Create Post, Brand Kit, Assets
- [x] Dashboard (spec section 21): Create Post button, Recent Posts, Drafts, Brand Kit link. No analytics
- [x] Empty states for no posts / no brand kit
- [x] Brand Kit form (spec section 10): name, username, logo, avatar, fonts, colors, radius, card style, illustration style, code block style
- [x] Brand voice field (spec section 27)
- [x] Seed a default Brand Kit on first sign-in (Better Auth `user.create.after` hook)
- [x] Live brand preview using a sample slide. Stubbed with plain CSS until the Phase 6 renderer exists
- [x] Upload service (`src/server/storage/`) wrapping Vercel Blob: type and size limits, per-user paths
- [x] Assets page (spec section 16): upload, list, rename, delete
- [x] Asset picker component, used by the Brand Kit logo and avatar fields and reusable in the editor

## Phase 4: AI pipeline

- [x] OpenAI client wrapper in `src/server/ai/` behind a small provider interface
- [x] Structured output helper: call model with a Zod schema, validate, retry once on invalid output, surface a clean error
- [x] Content Analyzer (spec section 17): topic, audience, tone, post type, complexity, suggested slide count
- [x] Content Structurer: hook, body, supporting points, conclusion, CTA
- [x] Design Planner: slide count, template per slide, visual suggestion, text hierarchy. Must only use registered templates
- [x] Prompts live in versioned files in `src/server/ai/prompts/`, include Brand Kit + brand voice
- [x] Text length limits per template enforced in the schema (no overcrowded slides)
- [x] `generatePost(input, brand)` orchestration: analyze → structure → plan → validated `PostSpec`
- [x] Tests with mocked model responses (valid, invalid, retry)

## Phase 5: Create Post flow

- [x] Create Post page (spec section 22): content textarea, optional context, post type select (Auto default), tone select
- [x] Server action: validate input, run `generatePost`, persist `post` + `slide` rows as a draft, redirect to `/posts/[postId]`
- [x] Loading / progress state during generation
- [x] Error handling: AI failure, validation failure, empty input

## Phase 6: Renderer, templates, preview, export

- [x] Confirm renderer approach (see Decisions below) and document it in `AGENTS.md`
- [x] Template registry in `src/templates/`: id, name, Zod content schema, text limits, render function `(slide, brand, format) => JSX`
- [x] Templates (MVP needs 5 to 8): Cover, Text, Numbered List, Code, Comparison, Quote, Screenshot/Project, Final Slide (CTA)
- [x] Shared brand primitives: background, typography scale, avatar/username footer, slide counter, code block style
- [x] Font loading for the renderer (bundle TTF/OTF files for Brand Kit fonts)
- [x] Formats: carousel 1080 × 1350 and square 1080 × 1080
- [x] PNG render route: `GET /api/posts/[postId]/slides/[slideId]/png`
- [x] In-app preview using the same template code, scaled to fit
- [x] Slide carousel viewer on `/posts/[postId]` (spec section 22)
- [x] Export: download one slide, download all slides as a ZIP
- [x] Snapshot/visual tests for each template with fixture data

## Phase 7: Editor and regeneration

- [x] Edit slide text inline or in a side panel (spec section 13)
- [x] Reorder, duplicate and delete slides
- [x] Change template for a slide (re-map content fields where possible)
- [x] Change visual (asset picker or suggested icon)
- [x] Adjust font size and colors per slide (overrides stored in `designConfig`)
- [x] Edit CTA
- [x] Regenerate single slide with options (spec section 14): rewrite, shorter, clearer, funnier, more technical, change layout, another design, free-text instruction
- [x] Regeneration changes only the target slide and keeps the rest of the post intact
- [x] Autosave edits to the draft

## Phase 8: Drafts, polish, deploy

- [x] Drafts list and resume editing from the dashboard
- [x] Mark post as ready / exported (downloading marks it exported)
- [x] Track time from post created to first export (spec section 34 primary metric)
- [x] Track generated vs exported posts (spec section 34 secondary metric)
- [x] Responsive pass and accessibility pass
- [x] Deploy to Vercel, set env vars, run migrations. Migrations apply automatically through `pnpm vercel-build`
- [x] Dogfood: create 3 real carousels end to end in under 5 minutes each

## Phase 9: UI/UX review round 1

A full `/impeccable critique` of the signed-in app scored it **20/40** on
Nielsen's heuristics with cognitive load HIGH, 3 P0 issues and 2 P1 issues. The
remediation plan lives in [`review-round1.md`](review-round1.md), split into 11
rounds plus 8 decisions that need an answer before their work starts.

Note on Phase 8 above: "Responsive pass and accessibility pass" is ticked and
that work was real (every form field is labelled, there are zero raw `<img>`
tags, 12 of 14 server actions have pending state). It stopped before contrast,
focus rings, touch targets, motion and error association, and the editor still
overflows at 390px. Rounds 7 and 8 of `review-round1.md` finish it.

- [x] Round 1: stop losing user work (autosave flush, confirmations, undo)
- [x] Round 2: the front door (landing redirect, `@yourhandle` in exports, first run)
- [x] Round 3: show the work (thumbnails, filmstrip, template grid, export completion)
- [x] Round 4: the Brand Kit (real preview, starter palettes, contrast check)
- [x] Round 5: the generation wait (stage reporting, skeleton, cancel)
- [x] Round 6: states and error routes (`error.tsx`, `loading.tsx`, `not-found.tsx`)
- [x] Round 7: accessibility (contrast tokens, error association, targets, motion)
- [x] Round 8: responsive (390px editor overflow, mobile nav, `md:` step)
- [x] Round 9: performance (refresh storm, throttling, font preload; woff2 subsetting left open)
- [x] Round 10: consistency, copy and hierarchy
- [x] Round 11: editor efficiency (keyboard nav, format persistence, breadcrumb)

---

## Phase 10: visual identity and account

Round 1 fixed how the app behaves. This round fixes what it looks like, plus two
defects found by using it.

The app had no visual identity at all: default shadcn neutral tokens, zero
chroma, Geist everywhere, a text wordmark and a row of tabs. For a product whose
entire promise is "consistently good design", that undermines the pitch on the
first screen. The world it has now is paper and ink with a single indigo, and
every colour pair in `globals.css` carries its measured contrast ratio in a
comment beside it.

- [x] Dashboard covers never rendered. `next/image` sends the optimizer to fetch
      the source server to server, with no session cookie, so the cookie-authed
      PNG routes answered 401. `unoptimized` on both callers.
- [x] React key warning on every editor load. An array of rendered slide
      elements crossing the server/client boundary is serialised as a list, and
      a template returns its root element without a key.
- [x] Design tokens: warm paper ground, warm ink, one indigo for the primary
      action, active route and focus ring. Status colours for draft, ready and
      exported. A two-layer warm shadow scale.
- [x] Space Grotesk as the display face, via `next/font` rather than the Satori
      TTF. It is already one of the five Brand Kit families.
- [x] A logo mark and wordmark, used in the shell, on auth, on the landing page
      and on the error routes.
- [x] Workspace shell: a real sidebar with the primary action, the nav, a live
      Brand Kit chip and an account menu. A drawer on phones, same nav.
- [x] `PageHeader` and `SectionHeader`, so every page has the same shape.
- [x] Account settings at `/settings`: name, picture, password change, theme,
      and signing other devices out.
- [x] Logo and avatar fields show the image. They used to show 90 characters of
      Blob URL and no picture, which is the one thing the field is for.
- [x] Landing page rebuilt: a fanned deck of real slides, and the same slide
      rendered in three Brand Kit presets.

## Phase 11: full visual overhaul

Phase 10's paper-and-indigo world read as timid: the branding felt like a
suggestion, the landing page was flat, and most surfaces explained themselves in
prose nobody asked for. A first attempt at a bolder world (risograph spot inks,
an ultramarine rail, fluorescent pink) was rejected for being loud in a place
that rewards quiet. The bar was then set explicitly: Notion and Attio craft,
dark first.

- [x] Product truth captured in `PRODUCT.md`, including the commercial facts the
      marketing surface may never invent: free, no pricing, no social proof.
- [x] Tokens rebuilt warm and dark first. Warm near-black grounds, warm ink on
      the light edition, hairline borders, 8px radii. The primary action is the
      highest-contrast neutral rather than a brand colour, and amber is the one
      chromatic token, reserved for focus, the active route and links.
- [x] Inter throughout, set at 600 with negative tracking for display sizes.
      A second display family would have been decoration.
- [x] New mark: two offset sheets, monochrome, so it holds at 16px, sits on any
      ground and never competes with the user's own colours. The wordmark is
      always a link, at a real size, on every screen.
- [x] Landing page rebuilt: a dark band carrying one headline, one neutral
      action, and the real product inside it. Picking a Brand Kit re-renders all
      three slides live, because every slide on the page is a real render.
- [x] Copy cull across every surface. Constraints that still need explaining moved
      into `Hint`, a tooltip beside the control they belong to.
- [x] New post rebuilt as one composer: a single card with the writing surface,
      the optional aside and the controls on one footer rail, vertically centred
      so the page is never a form floating in a void.
- [x] The editor filmstrip is one unbroken step row that scales instead of
      wrapping, with the current slide lit rather than the others dimmed.
- [x] Dashboard is a contact sheet: the column width is fixed by the card, not by
      how many posts exist.
- [x] Paste-a-URL removed from `ImageField`. Logos and avatars come from the
      asset library only. No migration needed: `logoUrl` and `avatarUrl` still
      hold Blob URLs, they are just no longer typed by hand.
- [x] `.impeccable/` gitignored; it is design-tooling scratch.

---

## v1 decisions

- [x] **Renderer.** Decided: `next/og` (Satori), documented in `AGENTS.md`. Templates are flexbox JSX with inline styles, fonts ship as TTFs in `public/fonts/`.
- [x] **Sign-in methods** for Better Auth. Decided: email and password only. No OAuth app to register and Better Auth keeps users in our own Postgres. GitHub or magic links can be added later without a migration.
- [x] **Image generation.** Decided: `gpt-image-1-mini`, transparent PNG, for the `visual` hint only and never automatically. Bundled icons cover the common hints; generation is a per-slide action in the editor.
- [x] **Code highlighting.** Decided: Shiki, tokenised on the server and drawn as coloured spans.

## v1 backlog (superseded by the v2 plan above, do not start)

- [x] Save a generated design as a reusable template (spec section 15). Built during the UI review; see D2 in review-round1.md
- [ ] Caption, CTA and hashtag generation (spec section 20)
- [ ] Instagram publishing via official Meta APIs (spec sections 19, 31)
- [ ] Scheduling
- [ ] Personal content memory and series detection (spec section 28)
- [ ] Content ideas (spec section 29)
- [ ] GitHub integration (spec section 30)
- [ ] More formats: Stories, Reels covers, LinkedIn, X (spec section 18)
- [ ] Multi-platform adaptation (spec section 32)
