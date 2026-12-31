# Compose: Build Tasks

Product spec: [`docs/spec.md`](docs/spec.md) (v2). Conventions: [`AGENTS.md`](AGENTS.md). Screen designs: the "Compose, new direction" design canvas (https://claude.ai/artifact/HjMECgDpa8F9U5yhfHAkwb).

**How to use this file (for Claude):** work top to bottom unless told otherwise. When a task is complete and `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, change its `[ ]` to `[x]` in the same change. If a task turns out to need splitting, add sub-tasks under it rather than deleting it. Don't start Backlog items unless asked. Section numbers below refer to `docs/spec.md`.

---

# v2: your words, placed in templates

On 2026-12-22 Compose changed direction. v1 (below, shipped) turned a developer's paragraph into a carousel from nine technical templates and wrote the copy itself. v2: pick a template, add your notes and photos, and Compose places your words in it exactly as written (spec section 1.1). Then you edit on the slide and export. Templates are HTML and CSS drawn by a real browser, the same in the editor and in the export. The first real account is Booked & Slightly Busy; its three worked examples (spec section 2.1) are the acceptance tests.

Keep from v1: the app shell, sign-in, database, uploads, brand kit storage, the Zod-validated AI pipeline and ZIP export. Replace: Satori rendering and the text-fit prediction, the nine developer templates, AI copywriting and image generation. Keep v1 working until each replacement lands. Repoint "spec section N" comments as each area is rebuilt (see `AGENTS.md`).

## Phase 12: direction and docs

- [x] Design canvas for the new direction, including the Booked & Slightly Busy carousel and the two single posts
- [x] Decided: the light studio interface from the canvas (2026-12-22)
- [x] Decided: template first. Pick a template, add content, Compose places it word for word; no separate Plan screen (2026-12-22)
- [x] Decided: no AI rewording and no AI images (2026-12-22)
- [x] Rewrite `docs/spec.md` for v2; keep v1 as `docs/spec-v1.md`
- [x] Rewrite `PRODUCT.md`; update `AGENTS.md` and `README.md`
- [ ] Update the design canvas to the template-first flow: a template picker, the content box, the placement note on the filled slides. Remove the prompt-first Create and Plan screens and the automatic "Four books" retitle

## Phase 13: rendering foundation (P0)

- [x] Render proof: the Booked & Slightly Busy cover and all four book slides as React components (`src/slides/`), exported to PNG by headless Chrome (the proof script is now `pnpm slides`), matching the canvas. Fonts, emoji, torn edges, rotation and layering, paper grain and the real covers all render; re-renders are byte-identical; outside requests are blocked. Found and fixed: the Fontsource emoji font never paints in Chrome, and GPU rasterising made about 1 render in 4 differ. Outcome in `AGENTS.md`
- [x] Render service: done without a separate server. Chrome runs inside the Vercel export function (`@sparticuz/chromium`), saves the PNG or ZIP to Blob, and `/api/render-check` passed on production (2026-12-22). Move Chrome to its own server (Railway) only if cold starts are too slow, the function size limit is hit, or slides draw differently from local
  - [x] Screenshot baselines come from Vercel's Linux environment (`/api/screenshots`), not Windows: fonts are bundled, but glyph smoothing differs by OS
- [x] Slide fonts: Playfair Display, DM Sans and Caveat (Latin and Latin Extended, variable) and Noto Color Emoji (the COLRv1 build from Google Fonts) in `public/fonts/slides/`, with `fonts.css` and the OFL licences. Served by Compose to both the editor and export
- [x] App fonts: self-host Bricolage Grotesque and Inter for the interface. Check the licences
  - [x] Both are self-hosted by `next/font` at build time (done with the restyle). Also fixed: the font variables were on `<body>`, so v1 never actually rendered in Inter
  - [x] Confirm both licences and record them (2026-12-23): Inter, Bricolage Grotesque and Geist Mono are all SIL Open Font License 1.1, read from the name tables of the files the build serves. The licences with each copyright line are in `public/fonts/app/`
- [x] Restyle the app chrome to the light studio from the canvas: warm light desk `#EFEEEA`, white panels, ink `#17161A` for primary actions, cobalt `#2B45E0` only for AI actions, amber for warnings, Bricolage Grotesque headings over Inter, the three-card mark. Replaces v1's warm dark (Phase 11)
  - [x] Check the signed-in pages (editor, Brand Kit, Assets, Settings) with a real account and data (2026-12-31: checked in use with the real account). The restyle was checked on a temporary route with made-up data, because the dev database may be production's
  - [x] Check the 44px touch sizing on a real phone (2026-12-31: used on an iPhone)
- [x] Landing page for v2: the light studio, "Your words, placed. Never rewritten.", real template output from the made-up sample posts in a made-up brand (`pnpm landing-images`), the notes beside the slide they became, the three templates and three steps
- [x] Sign-in: Google only, in a split layout with the work on the desk beside it. Email and password, the reset page, the password settings and Resend are gone; existing password accounts link to Google by email address
- [x] Google OAuth client: created, with the redirect URIs for localhost and production, and `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` set locally and on Vercel

## Phase 14: templates (P0)

- [x] Template contract (spec section 4.1): id, version, format, fixed and repeating slide kinds, a Zod slot schema (text and image slots with limits), variants, decorations that can be turned off, allowed nudges, and the brand kit tokens it reads. `src/slides/contract.ts`, with `post.ts` (new posts, validation, the render context), `registry.ts` and `render.tsx`
- [x] Brand kit tokens (spec section 8): colour roles, type pairing with accent face, decoration level. Extend the brand table and seed the Booked & Slightly Busy kit (its colours are the "Plum and cream" preset, chosen on the Brand page)
  - [x] `brand.theme` holds the slide theme (Zod-checked: name, tagline, nine colour roles, the three faces); until it is set, slides wear the made-up sample theme under the brand's name. Presets are named by colour, not by account
  - [x] "Slide style" on the Brand page: name, tagline, a preset, then each colour, with a live preview of real slides and a warning when a text colour is hard to read. The v1 Brand Kit form is gone (nobody is on v1); the app bar and the dashboard's first-run prompt follow the slide style
  - [x] Instagram handle (2026-12-24): on the Brand page; drawn after the account name at the top of every slide (it shares the "Account name" switch) and shown in the export preview in place of the name
  - [x] Decoration level (2026-12-24): Full, Light (no doodles) or Minimal (no doodles, tape, grain or extra notes and drawings; what holds the text and the account name stay). It sets what new posts start with, and the previews follow it; a saved post keeps its own switches, and an added slide copies the one before it
  - [x] Type pairings (2026-12-24): Classic (Playfair Display, DM Sans, Caveat), Editorial (Fraunces, Work Sans, Caveat) and Modern (Plus Jakarta Sans, Inter, Playpen Sans), chosen on the Brand page. Each new face is scaled to the width of the Classic face it replaces, every slot was measured with each set and lowered where a set holds less, and the screenshot tests draw every set
- [x] Book recap carousel: cover, book slide with three variants that alternate automatically, closing
- [x] Side by side single post (the Pretty Girls comparison): each picture can be shown flat, as a thick book or as a thin one
- [x] Pin board single post (the murder board)
- [x] Template gallery page with the three worked examples as fixtures, and screenshot tests drawn by the Vercel export function
  - [x] `pnpm slides`: renders the samples and the local fixtures (the three worked examples, gitignored in `fixtures/bsb/`), checks every slide and writes a contact sheet
  - [x] Gallery page in the app: Templates in the menu shows every slide of each template's made-up examples in your slide style, carousels as rows that scroll sideways and single posts in a grid, each with "Use this template". The real worked examples stay local: they are unposted and the repository is public
  - [x] Screenshot tests (2026-12-24): all 28 slides of the made-up samples, drawn on each Vercel deployment and checked by CI against the committed baselines. A change fails the check and attaches before and after pictures. Drawing on Vercel is repeatable: separate draws gave identical pictures
- [x] Text fitting in the browser: type shrinks within each slot's limits, then reports overflow
- [x] Tune each slot's `chars` capacity (used by placement) against real renders once placement runs
  - [x] `pnpm slot-capacity` measures what every text slot holds in real renders: the longest text at full size that changes nothing else, and the longest that still works (fits its box and the slide, readable on a phone, covers nothing, leaves the rest fitting)
  - [x] Apply the numbers (2026-12-24), the tightest result across each template's layouts, rounded down. Book reaction 240/420 to 300/330, because the "cover on the right" layout holds about 330. Lowered where the layout holds less (recommendation and reading update titles, progress, asides, review title, pin board quote, stamp 12 to 10, caption 80 to 60, joke punchline). Raised where it holds much more (recommendation why, reading update thoughts, review text, side-by-side captions, joke setup and caption, conversation choices and prompt). Short labels such as author lines keep their numbers: there the room comes from the slide's slack, not the design

## Phase 15: editor (P0)

- [ ] Data model (spec section 13): post with brand, template id and version, and the notes as entered; slide with kind, variant, slot values, decoration switches and nudges; post_input; edit history
  - [x] Migration 0003, additive: `post.template_id`, `template_version`, `document` (the slides as data, validated on every save), `photos`, `placement` (the placement note), `brand.theme`; `post.type` is now v1 only. The notes stay in `original_content`
  - [ ] Edit history table. Deferred: undo and redo live in the browser for the session
- [x] Template picker with real previews in the user's brand kit (`/posts/new`), then notes and photos on `/posts/new?template=…`. Photos are resized in the browser to 2160px and uploaded one at a time
- [x] Editor shell per the canvas at `/posts/[postId]/edit`: filmstrip, stage with the selection drawn over the slide, side panel (Content, Design, From your notes). On a phone: stage, filmstrip row, then the panel (no bottom toolbar yet)
- [x] Each slide in the editor is its own document (a same-origin iframe), as in export, so the app's styles never reach it. `SlideFrame` fits the text and reports what it measured
- [x] Emoji in Safari: Safari cannot draw the COLRv1 emoji build Chrome uses
  - [x] Each emoji font source is marked `tech(color-COLRv1)`, so Safari skips it and draws the device's own emoji in the editor; Chrome and the export keep Noto (2026-12-23)
  - [x] Check 😭 in the editor on an iPhone, and an export from it: both work (2026-12-24, checked by the user)
- [x] Edit in place: type into text slots; swap photos (this post's, earlier uploads, or a new one) and set the focal point; switch variant; turn decorations on and off; nudge within limits. Edits are pure functions in `src/slides/edit.ts`
- [x] Slides: drag to reorder, duplicate, delete, add a repeated slide, within the template's limits
- [x] Undo and redo for everything (typing in one field undoes as one step); autosave a moment after each change, saved before leaving
- [x] Reopening the editor (Back, or Back to editing from export) loads the latest save, even from a cached page (2026-12-23)
- [x] Delete a post from the dashboard or the editor, behind a confirm; its photos stay in Assets (2026-12-23)
- [x] Copy cut on every signed-in screen: no helper sentences, only short errors and warnings (2026-12-23)
- [x] Browser check of create, edit and export with a real account, once migration 0003 has run: desktop and a phone (2026-12-31: done in use, export and emoji checked on an iPhone)
- [x] Dogfood: make "Four books later..." by hand, with no AI, and post it (2026-12-23)

## Phase 16: AI placement (P0)

- [x] Model head-to-head: Claude (Opus 5.6, then Sonnet 5.6) against OpenAI on the three worked examples, scored on word-for-word placement, valid output, speed and cost per post, with token usage logged per call. Add an Anthropic provider beside `src/server/ai/openai.ts` and pick the default
  - [x] Anthropic provider (`src/server/ai/anthropic.ts`), the default when `ANTHROPIC_API_KEY` is set; `PLACEMENT_PROVIDER` overrides. Usage is logged per call for both providers
  - [x] Run the head-to-head. Done 2026-12-23 with `pnpm compare-placement` (B&SB notes from the gitignored `fixtures/bsb/notes/`). All three models placed every word exactly and matched all four covers to their books. Opus 5.6: one call, about 8s and $0.05 for the four-book post, the same result on three runs, and the only one that split the asides as published. Sonnet 5.6: one call, about 10s and $0.03, split them once in three. GPT-5.1: three calls and about 21s every time, because its first answer broke the schema and the retry invented a cover title, which the check caught
- [x] Provider interface accepts images, so covers can be matched to their books
- [x] Placement stage (spec section 6.1): template, notes and photos in; placement JSON out. `src/placement/` (prompt, schema, `assemble`) and `src/server/ai/place.ts`, which retries once with the problems listed and keeps the cleaner result
- [x] Word-for-word check in code (spec section 6.2): every placed quote is found in the notes character for character, with only whitespace and line breaks allowed to differ; failures are retried and never shown. Tests: "The girl said" never becomes "said by the girl"; lolll, LOVED IT and 😭 survive; the four-book notes place correctly; the five-versus-four title is flagged, not changed
- [x] Instructions in the notes ("[thin book]", "red string murder board background?") steer the placement and never reach a slide
- [x] Placement note beside the filled slides: instructions read, leftovers, empty slots and mismatches, each linked to its slide
  - [x] "From your notes" in the editor: mismatches, what was not placed (word for word, with Copy), instructions and what was done, unused photos, the notes themselves. Empty slots are checks
  - [x] Link each item to its slide (2026-12-23): instructions and mismatches carry the slide the model names, mapped to the post's order; a leftover goes with the slide holding the text just before it in the notes. Each link finds its slide by a piece of its content, so it survives moving and removing slides, and shows nothing rather than a wrong slide. Notes stored before this still read
- [ ] Dogfood: the three worked examples from pasted notes, each in under five minutes

## Phase 17: checks and export (P0)

- [x] Quality checks on the rendered slide (spec section 10): overflow, text too small on a phone, low-resolution photos, empty slots, leftovers, mismatches, nudged elements too close to the edge, dimensions. Never blocks export. Dimensions need no check: every slide is drawn at its template's size
  - [x] Overflow, small type, low-resolution photos and empty required slots, measured in the browser (`src/slides/checks.ts`), in the editor header and on the export page. Leftovers and mismatches are in the editor's notes tab
  - [x] Moved elements near the edge or over another slot (2026-12-23), compared with where the template put them, so a template's own layout is never flagged. Text that runs off the slide now counts as not fitting, and type size is read from the text itself (the review's verdict was always called small)
- [x] PNG and ZIP export, numbered in order
  - [x] `/api/slides/[postId]` draws v2 posts with headless Chrome, photos inlined after an ownership check: a numbered ZIP, or `?slide=n` for one PNG, saved to Blob and downloaded from there. Chrome is the installed one locally and `@sparticuz/chromium` on Vercel
  - [x] Export a real post on production: works (2026-12-22, a pin board with its photo slots empty)
  - [x] Export a post with photos on production: works (2026-12-23, "Four books later..." with its four covers)
- [x] Preview in the feed and on the profile grid (`/posts/[postId]/export`), the grid with your other posts' covers
- [x] Retire what v2 replaced: Satori rendering, `measure.ts` and `fit.ts`, the nine developer templates, illustration generation, the v1 editor, its routes and AI pipeline (2026-12-23). The v1 tables and columns stay; dropping them is a migration to decide on separately

## Phase 18: next (P1)

- [ ] Photo cover (asked 2026-12-31): a cover whose background is your own photo, such as a book stack or a shelf, with the title on a card and your @handle under it. Layouts: card in the middle, card at the bottom, or the words straight on the photo over a dark wash
- [ ] Cover wall (asked 2026-12-31): a slide of book covers only, no titles. Up to 12 a slide (4 across, 3 down), bigger when there are fewer (4 as 2 by 2, 6 as 3 by 2, 9 as 3 by 3); more covers carry on to another slide
- [ ] Two books a slide (asked 2026-12-31): a cover, title, author and your words for each of two books
- [x] Build your own (2026-12-31): a template with no set order. Pick your slides beside your notes (notebook or card cover, notebook book or book card, closing question), then place your notes into exactly those slides or fill them in by hand. In the editor, Add slide opens a picker with an example of each kind, Change slide switches the kind with its words and photos carried over, and any slide can be moved, copied or removed. Photo cover, two books a slide and cover wall join the picker as they are built
- [ ] Ask Compose (spec section 7.3): requests that move and restyle without rewording, as validated changes to slide data, with Undo and Compare. Rewording only on explicit request, shown beside the original and applied only when accepted
- [x] More templates for the account's pillars: Recommendations (carousel), Reading update, Review (with stars), Reader humour (chat or sticky note), Conversation starter (question or this-or-that) (2026-12-23)
- [x] Reuse photos on the new post screen: "Your photos" picks earlier uploads, several at once in order, instead of uploading the same cover again (2026-12-23)
  - [x] Delete a photo from either picker or Assets: the file leaves Vercel Blob and every post that used it, so no post points at a missing file and fails to export. The confirm says how many posts use it; the editor will not delete a photo on the open post's slides
- [ ] Square and story formats
- [x] Brand kit editing for the new tokens: colours, fonts, decoration level and Instagram handle on the Brand page (2026-12-24)
- [ ] Save a filled-in post as a starting point

## Phase 19: later (P2)

- [ ] Several brand kits per user, a default and a switcher
- [ ] JPG and PDF export
- [ ] Suggest a template from pasted notes
- [ ] Optional captions and hashtags
- [ ] Publishing integrations, official platform APIs only

## v2 decisions

- [x] **Interface look.** Decided 2026-12-22: the light studio from the canvas. Ink black for primary actions, cobalt only for AI actions, Bricolage Grotesque over Inter. Replaces v1's warm dark (Phase 11)
- [x] **Flow.** Decided 2026-12-22: template first, the user's words placed word for word, edited on the slide
- [x] **Renderer.** Decided 2026-12-22: the browser. HTML and CSS slide components, exported by headless Chrome, confirmed by the Phase 13 render proof
- [x] **Render service host.** Decided 2026-12-22: inside the Vercel function, no separate host. Railway is the fallback (see Phase 13)
- [x] **AI model.** Decided 2026-12-23: Claude Opus 5.6 (already the default), by the Phase 16 head-to-head. Sonnet 5.6 if cost ever matters; OpenAI stays as a fallback provider only
- [x] **Typographic quotes.** Decided 2026-12-22: templates may show straight quotes and apostrophes as curly ones. Display only; the stored text and the word-for-word check use what was typed
- [x] **Booked & Slightly Busy handle.** No longer needed up front: it is a field on the Brand page (2026-12-24)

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
