# Product

<!-- impeccable:product-schema 1 -->

## Platform

web, used on desktop and on phones

## Users

Anyone with something to post and no patience for the design step. They range from someone
typing one vague line to someone pasting a full creative brief with a palette, fonts and a
slide-by-slide structure. They are not designers, they do not want to become designers, and they
judge the tool by whether the result is good enough to put their name on.

The first real account is **Booked & Slightly Busy**, a personal, community-oriented book account on
Instagram ("For people with books to read and things to do") and the seed of a future social reading
platform. Its posts are reading updates, recommendations, honest reactions, reader humour and
conversation starters, in an editorial scrapbook style. If Compose can make that account's posts feel
like a real reader's journal instead of a template, in minutes, it works.

The landing page is written for a stranger arriving cold, not for an existing user.

## Product Purpose

Compose turns a plain-language description, plus the user's own photos, covers and notes, into a
complete, cohesive, editable carousel. It reads the request, shows a plan and asks for anything
missing, designs every slide in a chosen or suggested visual direction, then lets the user adjust it
by hand or by asking in plain words, checks it, and exports it with a caption.

Success is the time from "I have something to say" to "I have a post I am willing to publish", target
under five minutes. The secondary measure is what share of generated carousels actually get exported:
generating twenty and exporting two means the product did not solve the real problem.

## Positioning

Three things a neighbouring AI-image product cannot truthfully claim:

1. **The slides are drawn, not generated.** Layouts come from deterministic code, and the renderer
   measures real glyph advances and fits the type to the frame. The AI decides what a slide says;
   code decides how it looks. Text never comes out warped, misspelled or baked into a picture.
2. **It never makes things up.** Titles, authors, numbers, quotes and opinions come from the user.
   What is missing is asked for in the plan or left as a visible placeholder, never filled with
   something plausible. Real covers only.
3. **Everything stays editable and stays yours.** Every change, by hand or by asking, can be undone,
   and a brand kit (colours with roles, type, voice, rules) governs every post made with it.

## Operating Context

Often on a phone, sometimes at a desk, usually soon after finishing a book or a piece of work, with a
few thoughts already written in notes. The same brand kit is used for months, so Compose is opened
repeatedly and briefly rather than explored. The output leaves Compose as numbered images or a PDF and
a caption, posted by hand.

## Capabilities and Constraints

- Create: one prompt box, optional uploads (images, documents, reference designs, brand assets,
  links), optional settings (format, visual direction, palette, type, slide count, density, image
  treatment), or "Let Compose decide".
- Plan: Compose's read of the request, an outline with Ready and Needs details per slide, and fields
  for anything missing. Nothing is designed until the user approves it.
- Generate: a complete carousel with consistent type, colour and spacing and varied layouts.
- Edit: slide thumbnails, reorder, duplicate, delete, add; edit text, fonts, colours, images,
  backgrounds, position and size; Ask Compose for changes scoped to one slide or all; regenerate one
  slide; every AI change undoable.
- Variations: the same content in other visual directions, and layout alternatives per slide.
- Checks: overflow, readable size on a phone, margins, alignment, image resolution, consistency,
  missing or duplicated content, spelling, dimensions. Each with a plain explanation and a fix.
- Export: PNG, JPG, PDF, ZIP; caption, hashtags and a feed and grid preview.
- Formats: Instagram portrait and square, Instagram story, LinkedIn carousel.
- Image generation is only for decoration, textures and illustrations, never for objects the user
  should supply, and never for text.
- Out of scope for now: direct publishing, scheduling, analytics, teams, video.

## Brand Commitments

- Name: **Compose**.
- The interface stays quiet so the user's own brand is the loudest thing on screen: a light studio,
  with ink black for primary actions, cobalt reserved for things the AI does, and Bricolage Grotesque
  headings over Inter (confirmed 2026-12-22, replacing v1's warm dark interface).
- Voice: plain, direct and friendly. No em dashes. The interface explains itself only where the user
  could get stuck.

## Evidence on Hand

- Real, renderable product output. Marketing surfaces can draw actual slides with the production
  renderer, so the strongest proof is the artifact itself.
- The Booked & Slightly Busy brand and its real posts, once the user has approved them for use.

Absent, and never to be fabricated: customers, user counts, testimonials, logos, press, benchmarks,
funding, ratings, uptime figures, "trusted by" claims.

## Commercial Facts

- Signup is open to anyone today.
- Free. There are no plans, no prices, no trial and no billing. Do not write pricing copy, plan
  tables, "starts at", or trial-expiry language anywhere.

## Product Principles

1. **Plan before pixels.** The user sees and approves what Compose will make before it makes it.
2. **Never invent.** Missing information is asked for or left visibly empty.
3. **Show the artifact, never describe it.** Proof is a real rendered slide, not a sentence about the
   renderer.
4. **Do not narrate the machinery.** The user needs the outcome and the next action.
5. **One identity governs everything.** The brand kit is the spine of every post.
6. **The work is the hero.** User slides carry arbitrary colours, so the chrome stays disciplined.
7. **Nothing is destructive.** Every replacing action, by hand or by AI, is undoable and says so once,
   when it happens.

## Accessibility & Inclusion

WCAG-level colour contrast is treated as a measured requirement rather than a guess, keyboard paths and
focus rings exist throughout, touch targets are at least 44 px, and `prefers-reduced-motion` is
honoured. Every screen works at 390 px wide. Keep that floor.
