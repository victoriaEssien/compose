# Product

<!-- impeccable:product-schema 1 -->

## Platform

web, used on desktop and on phones

## Users

Anyone with something to post and no patience for the design step. They range from someone
with a few rough lines in their notes app to someone with a full draft and a clear picture of the
layout, and they all know exactly how they want to say it. They are not designers, they do not want to become designers, and they
judge the tool by whether the result is good enough to put their name on.

The first real account is **Booked & Slightly Busy**, a personal, community-oriented book account on
Instagram ("For people with books to read and things to do") and the seed of a future social reading
platform. Its posts are reading updates, recommendations, honest reactions, reader humour and
conversation starters, in an editorial scrapbook style. If Compose can make that account's posts feel
like a real reader's journal instead of a template, in minutes, it works.

The landing page is written for a stranger arriving cold, not for an existing user.

## Product Purpose

Compose turns the user's own words and photos into finished, on-brand posts. They pick a template,
paste their notes and drop in their photos, and Compose places each piece where it belongs, exactly
as they wrote it. Then they edit anything on the slide itself and export.

Success is the time from "I have something to post" to "I have a post I am willing to publish", target
under five minutes, with every word still the user's own. The secondary measure is what share of
started posts actually get exported.

## Positioning

Three things a neighbouring AI design product cannot truthfully claim:

1. **Your words, exactly.** Compose places the user's sentences; it never rewrites them. "The girl
   said" never becomes "said by the girl", and slang, capitals and emoji come through as typed. Code
   checks every word on a slide against the user's notes.
2. **Designed, not generated.** Slides are real templates drawn by a browser, so text is never warped,
   misspelled or baked into a picture, and there is no AI imagery. Real covers and photos only.
3. **Everything stays editable and stays yours.** Every slot can be changed on the slide, every change
   can be undone, and a brand kit (colours with roles, type, decoration) governs every post.

## Operating Context

Often on a phone, sometimes at a desk, usually soon after finishing a book or a piece of work, with a
few thoughts already written in notes. The same brand kit is used for months, so Compose is opened
repeatedly and briefly rather than explored. The output leaves Compose as numbered images, posted by hand
with a caption the user writes.

## Capabilities and Constraints

- Templates: carousels with fixed and repeating slides (one slide per book) and single posts, each with
  layout variants, built in code and styled by the brand kit. The first three come from the Booked &
  Slightly Busy worked examples.
- Content: one box for notes in any shape, with instructions allowed, plus photos.
- Placement: the AI decides which of the user's words and photos go in which slot, how many repeated
  slides to make and which line is handwritten. It never rewords, and code rejects anything not copied
  exactly. Empty slots and leftovers are shown, never filled in.
- Edit in place: type in any slot, swap and crop photos, switch layout variants, toggle decorations,
  nudge within limits, reorder, duplicate, delete, undo. No freeform canvas.
- Ask Compose (next): plain-language requests that move and restyle without rewording.
- Checks: overflow, readable size on a phone, low-resolution photos, empty slots, edge spacing,
  dimensions. No spelling correction, because the user's spelling is their voice.
- Export: numbered PNGs and a ZIP, with a feed and grid preview. Captions are the user's own.
- Formats: Instagram portrait first; square and story next.
- No AI image generation and no AI copywriting.
- Out of scope for now: direct publishing, scheduling, analytics, teams, video.

## Brand Commitments

- Name: **Compose**.
- The interface stays quiet so the user's own brand is the loudest thing on screen: a light studio,
  with ink black for primary actions, cobalt reserved for things the AI does, and Bricolage Grotesque
  headings over Inter (confirmed 2026-12-22, replacing v1's warm dark interface).
- Voice: plain, direct and friendly. No em dashes. The interface explains itself only where the user
  could get stuck.

## Evidence on Hand

- Real, renderable product output. Marketing surfaces can show actual slides drawn by the same
  templates, so the strongest proof is the artifact itself.
- The Booked & Slightly Busy brand and its real posts, once the user has approved them for use.

Absent, and never to be fabricated: customers, user counts, testimonials, logos, press, benchmarks,
funding, ratings, uptime figures, "trusted by" claims.

## Commercial Facts

- Signup is open to anyone today.
- Free. There are no plans, no prices, no trial and no billing. Do not write pricing copy, plan
  tables, "starts at", or trial-expiry language anywhere.

## Product Principles

1. **Your words, exactly.** Placed, never rewritten.
2. **Never invent.** What is missing stays visibly empty.
3. **Templates, not blank canvases.** Designed results without designing.
4. **Show the artifact, never describe it.** Proof is a real rendered slide, not a sentence about it.
5. **Do not narrate the machinery.** The user needs the outcome and the next action.
6. **One identity governs everything.** The brand kit is the spine of every post.
7. **The work is the hero.** User slides carry arbitrary colours, so the chrome stays disciplined.
8. **Nothing is destructive.** Every change, by hand or by AI, is undoable and says so once, when it
   happens.

## Accessibility & Inclusion

WCAG-level colour contrast is treated as a measured requirement rather than a guess, keyboard paths and
focus rings exist throughout, touch targets are at least 44 px, and `prefers-reduced-motion` is
honoured. Every screen works at 390 px wide. Keep that floor.
