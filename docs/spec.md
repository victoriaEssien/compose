# Compose: Product Spec (v2)

> Build plan: [`tasks.md`](../tasks.md). Conventions: [`AGENTS.md`](../AGENTS.md). Product truths for
> design work: [`PRODUCT.md`](../PRODUCT.md). Screen designs for review: the "Compose, new direction"
> design canvas (https://claude.ai/artifact/HjMECgDpa8F9U5yhfHAkwb). The v1 developer-edition spec is
> kept in [`spec-v1.md`](spec-v1.md).

## 1. Product overview

Compose turns your own words and photos into finished, on-brand social posts. You pick a template,
add your content, and Compose puts each piece where it belongs, exactly as you wrote it. Then you
change anything on the slides and export.

**Primary goal:** go from "I have something to post" to a post you're proud of, in minutes, still in
your own voice.

### 1.1 The rule that defines it

**Compose places your words. It never rewrites them.**

It may decide which slot a sentence goes in, where a long passage breaks across lines or slides, and
which of your lines gets the handwritten treatment. It never paraphrases, reorders words, fixes
spelling, changes capitals or punctuation, drops emoji or adds a word you didn't write. "The girl
said" stays "The girl said", never "said by the girl". "lolll", "LOVED IT" and 😭 come through as
typed. The one display exception: a template may show straight quotes and apostrophes as curly ones.
What is stored, and checked, stays exactly as typed.

Text on a slide that isn't yours comes from the template or your brand kit (slide numbers, your
account name, your tagline), never from the AI. Rewording happens only when you explicitly ask for
it, appears as a suggestion beside your original, and applies only when you accept it (section 7.3).

### 1.2 What changed from v1

v1 (shipped September 2026) was built for developers: paste a paragraph, the AI wrote the copy and
picked from nine technical templates, and Satori drew the PNGs. v2 is for anyone with something to
post: templates designed for real accounts, the user's own words placed verbatim, editing on the
slide itself, and a real browser drawing every slide.

Kept from v1: the app shell, sign-in, the database, uploads, brand kit storage, the Zod-validated AI
pipeline and ZIP export. Replaced: Satori rendering and the text-fit prediction built for it, the
nine developer templates, AI copywriting and AI image generation.

## 2. Who it's for

People who know what they want to say, and how they want to say it, but don't want to design it. They
are not designers and don't want to become designers. They judge Compose by two things: whether the
post is good enough to put their name on, and whether it still sounds like them.

### 2.1 First account: Booked & Slightly Busy

The first real account Compose serves, and the test of whether it works, is **Booked & Slightly
Busy**: a personal, community-oriented book account on Instagram, and the seed of a future social
reading platform.

- **Positioning:** "For people with books to read and things to do." A book account that feels less
  like a publication and more like finding your people in a corner of the internet.
- **Who it's for:** people who love reading but aren't prolific readers, people rebuilding a reading
  habit, ebook and paper readers alike, people who want recommendations from real readers rather than
  formal reviews.
- **Content pillars:** reading updates, recommendations, personal reviews and reactions, reader humour,
  community conversations.
- **Identity:** deep plum `#4A274F`, warm cream `#F7EDE3`, forest green `#2F4A3F`, soft lilac
  `#D9C7E6`, burnt orange `#E78A2F`. Cream is the base, plum and green carry the design, lilac and
  orange are used sparingly. Playfair Display headlines, DM Sans body, Caveat for handwriting.
  Editorial scrapbook meets a modern reading journal: paper textures, torn edges, tape, hand-drawn
  underlines, arrows, stars and doodles, without clutter.
- **Hard rules:** the reader's words exactly as written; never invent titles, authors, reviews or
  opinions; real covers only; readability before decoration.

Its three worked examples, all in the design canvas, are the acceptance tests for v2:

1. **"Four books later..."**, a carousel: a cover, one slide per book (the real cover, title, author
   and the reader's reaction, word for word) and a closing slide asking what people are reading.
   The notes are full of slang, capitals and emoji, and the original title said five books while the
   notes have four (section 6.3).
2. **Pretty Girls, two ways**, a single post: the same real cover on a very fat book and a very thin
   one, captioned "Pretty Girls" and "Pretty Girls if Claire had half of Pippa Fitz-Amobi's brains".
3. **The pin board**, a single post: "But who's taking the picture?", a GAGGED stamp and "The ones
   that get it, get it" on a cork board with red string.

## 3. User journey

1. **Pick a template:** a carousel (like the book recap) or a single post (like the side by side),
   shown as real previews in your brand kit.
2. **Add your content:** paste or type your notes in whatever shape they're in, and drop in your
   photos.
3. **Compose places it:** what goes in which slot, how many repeated slides you need (four books, four
   book slides), which photo belongs with which item, and which of your lines gets the handwritten
   treatment, all under the rule in section 1.1.
4. **Check and edit on the slides:** a short note lists anything Compose read as an instruction,
   anything it couldn't place and any slot still empty. Edit text in place, swap photos, switch
   layouts, reorder.
5. **Export:** numbered PNGs or a ZIP, with a preview of how the post looks in the feed.

Step 3 is a shortcut, not a requirement: a template can be filled entirely by hand (section 6.4).

## 4. Templates

### 4.1 What a template is

- A layout built in code (HTML and CSS) with named **slots**: text slots (title, byline, body,
  handwritten line) and image slots (cover, photo).
- A carousel template has **fixed slides** (cover, closing) and a **repeating slide** (one per book),
  so it fits however many items you bring.
- **Build your own** is the free template: no set order. You pick each slide from kinds made to go
  together (covers, books in either style, a closing question), add, move and remove any of them,
  and change a slide's kind with its words and photos carried over. Notes are placed into exactly
  the slides you picked. Every slide is still a designed one; this is not a blank canvas.
- Each slide kind has **layout variants** (the book slide has three: cover left, cover right, cover
  centred). Neighbouring slides alternate automatically; the user can switch any slide.
- **Styling comes from the brand kit:** colours by role, the type pairing with its accent face, and
  the decoration level. The same template works for another account with another kit.
- **Decorations** (tape, torn paper, stars, doodles, paper grain) are part of the template, drawn in
  code, and each can be turned off.
- Each template declares its **format** (portrait 1080 × 1350 first) and its **slot limits**: how much
  text a slot holds before the type shrinks, and the point past which it overflows.

### 4.2 The first templates

From the design canvas, for Booked & Slightly Busy:

- **Book recap** carousel: cover, book slide (three variants), closing.
- **Side by side** single post: two images, a caption under each.
- **Pin board** single post: a quote card, a stamp and a caption strip on cork with red string.

Then one for each of the account's other pillars:

- **Recommendations** carousel: an index-card cover, one card per book (cover, title, author, who
  it's for, why), and the book recap's closing.
- **Reading update** single post: the cover, a label (currently reading, just finished, up next,
  did not finish), progress with a bar when it holds a number, and thoughts so far.
- **Review** single post: the cover over a torn band, the user's stars (chosen, never guessed) and
  the review in full, with a handwritten verdict.
- **Reader humour** single post: a setup and a punchline, as two chat bubbles or with the punchline
  on a sticky note.
- **Conversation starter** single post: a question in a speech bubble, or this-or-that with two
  choices and an optional photo each.

### 4.3 How templates are made

Templates are written in code in this repository. Each has made-up example content, committed and
shown on the Templates page in the person's slide style; the account's real posts, kept out of the
public repository; and screenshot tests, so a change to a template can't silently break posts made
with it. A slide
records the template version it was made with; a newer version is offered, never forced. There is no
in-app template builder. Later, a user can save a filled-in post as their own starting point.

## 5. Content input

- **One text box** for notes in any shape: a list, a messy draft, a paragraph per item, a brief with
  instructions mixed in.
- **Photos:** covers, product shots, anything the template's image slots take. Compose resizes them
  before use.
- **Instructions are allowed in the same box.** "(i.e side by side)", "[thin book]" or "red string
  murder board background?" steer the placement and the template choice. Instructions never appear on
  a slide, and the placement note (section 6.3) shows what was read as one.

## 6. Placement

### 6.1 What the AI does

Given the template (its slots, limits and repeat rules), the brand kit, the user's notes and photos,
the AI returns a **placement**: for every slot, which of the user's text or which photo goes there;
how many repeated slides to make; which photo goes with which item; which line, if any, is set in
handwriting; and what it read as instructions. It returns structured data validated with Zod, never
pixels and never new copy.

### 6.2 Word for word, enforced in code

- The placement quotes the user's text exactly. Code checks that every placed piece appears in the
  user's notes character for character; only whitespace and line breaks may differ. A piece that fails
  is rejected and the placement retried. It is never shown.
- Text may be split only at sentence or line boundaries and spread across slots. Nothing inside a
  sentence changes.
- A slot nothing fits stays empty and is flagged. It is never written for the user.

### 6.3 Mismatches and the placement note

When the content doesn't match the template or itself, Compose follows the content and says so. The
original "Five books later..." title over four books gets four book slides and a note: "Your title
says five books. Your notes have four." Changing "Five" to "Four" is the user's edit, because the
title is the user's words.

After placement the slides appear filled in, beside a short note listing what was read as
instructions, anything not placed, empty slots and mismatches, each linked to its slide.

### 6.4 Without AI

Every slot can be filled by hand and every repeated slide added by hand. The template, the editor and
the export work the same with or without placement.

## 7. Editor

### 7.1 Slides

- All slides in a filmstrip.
- Reorder by drag and drop.
- Duplicate, delete, and add a repeated slide.

### 7.2 Editing in place

- Click any text slot and type. What the user types is theirs; Compose never changes it afterwards.
- Swap a photo, set its crop and focal point.
- Switch a slide's layout variant.
- Turn decorations on or off.
- Nudge position, rotation and size within limits the template sets.
- Text that outgrows its slot shrinks within the template's limits, then is flagged as overflowing.
- Undo and redo for everything, and autosave.

There is no freeform canvas. Templates keep every post designed and on-brand; nudges and variants
cover the adjustments people actually make.

### 7.3 Ask Compose

Plain-language requests that move and restyle without rewording:

- "Put the Pippa line on the cover."
- "Swap slides 3 and 4."
- "Use the centred layout for every book."
- "More plum."

Each comes back as a validated change to the slide data, says what changed, and has **Undo** and
**Compare**. A request to reword ("make this shorter") produces a suggestion shown beside the
original, applied only if the user accepts it, and checked against the same rule for anything the
user didn't write.

### 7.4 On a phone

The editor works at 390 px wide: the slide on a stage, a filmstrip row under it, and a bottom toolbar.
Ask Compose opens as a bottom sheet with the slide still visible above it.

## 8. Brand kit

A brand kit holds:

- Name, handle, tagline and logo.
- Colours with roles: base, main and sparing accents, and how much of each.
- A type pairing: headlines, body and an optional accent face (such as handwriting).
- Decoration level and which decorations it uses.
- Audience and content pillars.
- Rules Compose always follows.
- Reusable images (logo, stickers, textures).

One kit per user to start; several kits with a default later.

## 9. Asset library

Uploads (photos, covers, logos, stickers) live in one library and can be reused across posts and kits.
Photos added while making a post are added to it, and a new post or a slot can pick from it.

Deleting a photo deletes the file from storage and takes it off every post that used it, whose
slots show as empty. The confirm says how many posts use it.

## 10. Quality checks

Checks run on the rendered slide in the browser, so they measure the real thing:

- Text overflowing its slot or the slide.
- Text too small to read on a phone.
- Low-resolution photos.
- Empty slots, unplaced content and mismatches (section 6.3).
- Elements nudged too close to the edge or into each other.
- Incorrect slide dimensions.

There is no spelling or grammar correction: the user's spelling is part of their voice. Each issue
names its slide, explains itself in plain words and offers a fix where one exists. Export is never
blocked.

## 11. Export

- Numbered PNGs and a ZIP of all slides, at the template's exact dimensions.
- A preview of the post in the feed and on the profile grid.
- Later: JPG and PDF.

Captions are the user's own. Generated captions or hashtags are a later option, only if wanted.
Direct publishing, if ever, uses official platform APIs only.

## 12. Architecture

### 12.1 Pipeline

```text
Template + notes + photos + brand kit
        ↓
Place (AI) ── which of your words and photos go in which slot (validated JSON, exact quotes)
        ↓
Verify (code) ── every placed piece is in your notes, character for character
        ↓
Render (browser) ── the template with your content and brand kit
        ↓
Check (browser) ── overflow, size, empty slots
        ↓
Edit ── in place, or Ask Compose (validated changes to the slide data)
        ↓
Export (headless Chrome) ── PNG, ZIP
```

### 12.2 Rendering

- **One renderer: the browser.** Templates are HTML and CSS components. The editor shows the real
  slide; export is a headless Chrome screenshot of the same component at full size. What you edit is
  what you post.
- Fonts and an emoji font are bundled and served by Compose, so the editor and the export match on
  every device. Slides never fall back to fonts installed on the machine. Emoji use Noto Color Emoji
  (SIL Open Font License), in the colour format each browser can draw: Chrome draws COLRv1, Safari
  draws SVG.
- Rendering for export runs as its own small service (Chrome on a server), not inside the web app's
  serverless functions.
- **No image generation anywhere.** Everything on a slide is the user's words, the user's photos, or
  drawn by the template.

### 12.3 AI

- The AI's only jobs are placement (section 6) and Ask Compose (section 7.3). It never writes copy or
  draws.
- The model is Claude Opus 5.6, chosen by a head-to-head on the three worked examples (Claude against
  OpenAI, scored on word-for-word placement, valid output, speed and cost per post). Rerun it with
  `pnpm compare-placement` before changing models.
- Every response is validated with Zod and then checked in code (section 6.2) before it reaches a
  slide.

## 13. Data model

- **Templates** live in code (id, version, slide kinds, slot schema, variants), not in the database.
- **post:** brand, template id and version, format, and the notes exactly as entered. The notes are
  the source the word-for-word check runs against.
- **post_input:** photos attached to a post.
- **slide:** post, position, slide kind, variant, slot values (text, photo and crop), decoration
  switches and nudges.
- **edit:** history for undo and for Ask Compose.
- **brand:** the kit from section 8. One per user to start.

## 14. Priorities

| Priority      | Features                                                                                                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0, essential | Browser rendering and the export service, the template system and the first three templates, the content box and photos, AI placement with the word-for-word check, editing in place, reorder, undo, quality checks, PNG and ZIP export |
| P1, next      | Ask Compose, more templates for the account's pillars, square and story formats, brand kit editing, saving a post as a starting point                                                                                                   |
| P2, later     | Several brand kits, JPG and PDF export, suggesting a template from pasted notes, optional captions and hashtags, publishing                                                                                                             |

Out of scope: a freeform canvas, AI image generation, AI copywriting, scheduling, analytics, teams,
video.

## 15. Product principles

1. **Your words, exactly.** Placed, never rewritten.
2. **Never invent.** What isn't supplied stays visibly empty.
3. **Templates, not blank canvases.** Designed results without designing.
4. **What you edit is what you post.** One renderer for the editor and the export.
5. **AI is a shortcut, not a requirement.** Everything works by hand.
6. **No AI images.**
7. **One brand kit governs every slide.**
8. **Every change can be undone.**

## 16. Success criteria

Booked & Slightly Busy posts all three worked examples made in Compose, with nothing fixed outside
it, each in under five minutes from pasting the notes, and every word on every slide matches the
notes character for character.

After that, as in v1: time from notes to first export, and the share of started posts that get
exported.

## 17. Open questions

- **Render service host.** Where Chrome runs, and how fast a cold start is.
- **Fonts.** Added a whole set at a time (headlines, text, notes) from Fontsource's builds of
  Google Fonts, all SIL Open Font License, and measured for slot capacities before they are
  offered. Classic, Editorial and Modern so far.
- **Booked & Slightly Busy handle.** Entered on the Brand page; until then, previews show the
  account name and slides show the name alone.
