# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers, designers and technical creators who build in public. They have things
worth saying (a debugging story, a project launch, three things they learned) and no
patience for the design step that stands between writing it and posting it. They are
not designers, they do not want to become designers, and they judge tools by whether
the output is good enough to put their name on.

The landing page is written for a stranger arriving cold, not for an existing user.

## Product Purpose

Compose turns rough written content into a finished, on-brand Instagram carousel in
minutes instead of an hour. Paste what you already wrote, and it decides the post
type, the slide sequence, the layout of each slide and the caption, then exports
numbered PNGs ready to post.

Success is the time from "I have something to say" to "I have a post I am willing to
publish", target under five minutes. The secondary measure is what fraction of
generated posts actually get published: generating 20 and publishing 2 means the
product did not solve the real problem.

## Positioning

Two things a neighbouring AI-image product cannot truthfully claim:

1. **The slides are drawn, not generated.** Layouts come from deterministic templates,
   and the renderer measures real glyph advances and fits the type to the frame. The
   AI decides what a slide says; code decides how it looks. Text never comes out
   warped, misspelled or baked into a picture.
2. **Everything stays editable and stays yours.** One Brand Kit (fonts, colours,
   radius, voice, handle) governs every post ever made. Change it and a carousel from
   last month restyles along with tonight's.

## Operating Context

The user is usually at a desk, often straight after finishing a piece of work, with a
few paragraphs already written somewhere. The same identity is used for months, so the
tool is opened repeatedly and briefly rather than explored. The output leaves Compose
as a zip of PNGs and a caption, pasted into Instagram by hand.

## Capabilities and Constraints

- Sign in, dashboard of posts, Brand Kit, asset library, post editor, account settings.
- Generation streams four stages: analyze, structure, plan, save. Roughly twenty seconds.
- Nine slide templates: cover, text, numbered list, code, comparison, quote, screenshot,
  project, final CTA. The AI picks per slide and the user can change it.
- Per-slide overrides (colours, text size) merge over the Brand Kit. Saved "looks" are reusable.
- Slide regeneration with an intent (rewrite, shorten, clarify, lighten, go deeper,
  change layout, another angle) plus an optional free-text instruction. Undoable.
- Export: numbered PNGs at 1080x1350 or 1080x1080, zipped in order, plus a caption and
  hashtags. Single-slide download too.
- Statuses: draft, ready, exported.
- Illustrations from an image model are opt-in per slide because they cost money and
  take seconds. Icons resolve from a bundled set for free.
- Renderer constraints are fixed: Satori/`next/og`, flexbox only, inline styles, five
  bundled font families, no drag-and-drop canvas editor.
- Out of scope for now: publishing, scheduling, analytics, teams, other platforms.

## Brand Commitments

- Name: **Compose**. No other confirmed identity constraint; the mark, palette and type
  of the product's own chrome are open.
- Voice: plain and direct. No em dashes. The interface should not explain itself unless
  the user is stuck.

## Evidence on Hand

- Real, renderable product output. The landing page can draw actual slides with the
  production renderer from sample content and any Brand Kit preset, so the strongest
  proof available is the artifact itself.
- Sample content fixtures in `src/templates/fixtures.ts`; Brand Kit presets in `src/types/brand.ts`.

Absent, and never to be fabricated: customers, user counts, testimonials, logos,
press, benchmarks, funding, ratings, uptime figures, "trusted by" claims.

## Commercial Facts

- Signup is open to anyone today.
- Free. There are no plans, no prices, no trial and no billing. Do not write pricing
  copy, plan tables, "starts at", or trial-expiry language anywhere.

## Product Principles

1. **Show the artifact, never describe it.** Proof is a real rendered slide, not a
   sentence about the renderer.
2. **Do not narrate the machinery.** How generation works is the product's problem. The
   user needs the outcome and the next action; implementation detail belongs in a
   tooltip or nowhere.
3. **One identity governs everything.** The Brand Kit is the spine, and the interface
   should make that relationship obvious without a paragraph explaining it.
4. **The work is the hero.** The user's slides carry arbitrary colours, so the chrome
   stays disciplined and lets their output be the loudest thing on screen.
5. **Nothing is destructive.** Every replacing action is undoable and says so once, at
   the moment it happens, not in advance.

## Accessibility & Inclusion

WCAG-level colour contrast is already treated as a measured requirement rather than a
guess, keyboard paths and focus rings exist throughout, and `prefers-reduced-motion` is
honoured. Keep that floor.
