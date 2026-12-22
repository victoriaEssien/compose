# Compose: Product Spec (v2)

> Build plan: [`tasks.md`](../tasks.md). Conventions: [`AGENTS.md`](../AGENTS.md). Product truths for
> design work: [`PRODUCT.md`](../PRODUCT.md). Screen designs for review: the "Compose, new direction"
> design canvas (https://claude.ai/artifact/HjMECgDpa8F9U5yhfHAkwb). The v1 developer-edition spec is
> kept in [`spec-v1.md`](spec-v1.md).

## 1. Product overview

Compose is an AI-powered social media design tool that turns natural-language prompts into complete,
visually cohesive, editable social media carousels.

Users describe what they want to create, provide relevant content or assets, and receive a finished
carousel without needing graphic design experience.

**Primary goal:** make going from a content idea to a publishable post as effortless as possible.

### 1.1 What changed from v1

v1 (shipped September 2026) was built for developers: paste rough text, the AI picks from nine
technical templates (code, comparison, numbered list and so on), export PNGs. v2 is for anyone with
something to post: describe the carousel in plain words, bring your own photos and notes, choose a
visual direction or let Compose choose, approve a plan, then edit by hand or in conversation.

What carries over: the architecture (the AI decides what a slide says, deterministic code decides how
it looks), measured text fitting, the Brand Kit as the spine of every post, PNG and ZIP export, caption
generation, saved looks, and the asset library. What goes: the developer-only post types and the
assumption that the input is a paragraph of prose.

## 2. Who it's for

People who have something to share and no patience for, or interest in, the design step. They range
from someone typing one vague line to someone pasting a full creative brief with a palette, fonts and
slide-by-slide structure. They are not designers and do not want to become designers. They judge the
tool by whether the result is good enough to post under their own name.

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
  orange are used sparingly. Playfair Display headlines, DM Sans body, handwritten accents. Editorial
  scrapbook meets a modern reading journal: paper textures, torn edges, tape, hand-drawn underlines,
  arrows, stars and doodles, without clutter.
- **Hard rules:** never invent book titles, authors, reviews or opinions; real covers only; readability
  before decoration.

The worked example used throughout the design canvas is its "Five books later..." brief together
with the account's real reading notes: a cover, one slide per book (real cover, title, author, a short
personal reaction, an optional note such as "unexpected favourite"), and a closing slide asking
readers what they've been reading lately. The brief on its own names no books, which makes it a good
test of section 7.3. The notes test the other side: four books, each with the user's cover and a
reaction full of slang, capitals and emoji that has to come through exactly as written. Four books
under a brief that says five also tests section 6.3, so the carousel becomes "Four books later...".

Not everything the account posts is a carousel. Its drafts also include single images: the same book
shown fat and thin as a joke about one of its characters, and a reader in-joke on a red-string murder
board. Compose makes these as one-slide posts with the same brand kit (section 5.1).

If Compose can make this account's posts feel like a real reader's journal instead of a template, in
minutes, it works.

## 3. User journey

1. **Describe:** the user writes what they want, from one line to a full brief.
2. **Provide context:** optionally uploads images, documents, reference designs or links.
3. **Configure:** optionally picks a format and visual direction, or lets Compose decide.
4. **Plan:** reviews how Compose read the request and the slide-by-slide outline, and fills in anything
   missing. Nothing is designed until the user approves the plan.
5. **Generate:** Compose designs the complete carousel.
6. **Review:** the user previews the slides.
7. **Edit:** manual or AI-assisted adjustments.
8. **Export:** download the finished carousel, with a caption ready.

The Plan step was confirmed on 2026-12-22. It is where content accuracy (7.3) becomes visible to the
user, and it is cheaper to fix a plan than to regenerate a designed carousel.

## 4. Input experience

### 4.1 Prompt input

- A large text area where users describe the content they want to create.
- Natural-language instructions, no structured prompt required.
- Short, vague prompts and detailed creative briefs are both first-class. When Compose detects a full
  brief it says so and follows it closely; with a short prompt it proposes the structure itself.
- The AI interprets intent and decides the content structure.

### 4.2 Supporting inputs

All optional:

- **Image uploads:** photographs, book covers, screenshots, illustrations.
- **Text uploads:** documents, notes, quotes and other written content.
- **Reference images:** examples of designs or visual styles the user likes.
- **Brand assets:** logos and reusable graphics.
- **Links:** URLs to relevant content or references.

Uploaded images are matched to the slides they belong to during the Plan step (for example, five covers
to five book slides). The user can reassign them.

## 5. Design configuration

### 5.1 Format

- Instagram portrait (1080 × 1350).
- Instagram square (1080 × 1080).
- Instagram story (1080 × 1920).
- LinkedIn carousel (exported as a multi-page PDF).
- A single image in any of these sizes, for one-slide posts.
- Other social formats later.

### 5.2 Visual direction

Selectable styles: Editorial, Minimalist, Scrapbook, Modern, Playful, Corporate, Vintage,
Magazine-inspired, Typography-focused.

Users can also describe a custom direction in their own words ("editorial scrapbook meets a modern
reading journal").

### 5.3 Additional settings

- **Colour palette:** from the brand kit, AI suggestions, or custom colours.
- **Typography:** suggested pairings or a custom selection.
- **Slide count:** automatic or set by the user.
- **Visual density:** minimal, balanced or information-rich.
- **Image treatment:** framed, full-bleed, collage or layered.

### 5.4 Letting Compose decide

Every setting can be skipped. A single "Let Compose decide" switch hides them all; Compose then takes
format, direction, colour and type from the brief and the selected brand kit. Everything stays
changeable after generation.

## 6. The Plan step

Between configuration and generation, Compose shows its plan and waits for the user to approve it.

### 6.1 Compose's read

A short summary of how the request was understood: the main message, the audience, the shape of the
carousel (beginning, middle, end), and the rules it will keep, taken from the brief and the brand kit
("Real covers only. No invented titles, authors or opinions.").

### 6.2 Outline

One card per slide, in order, each with its role (cover, item, closing and so on), the text it will
use, the inputs it needs, and a status: **Ready** or **Needs details**. The user can edit text, reorder,
add and remove slides here.

### 6.3 Missing information

When the request implies content the user hasn't supplied, Compose asks for it instead of inventing it.
The "Five books later..." brief asks for a slide per book but names none, so the plan shows a banner
("I need the five books from you") and per-slide fields for each.

The same applies when the inputs don't match the request. Booked & Slightly Busy's brief says five
books but its notes have four, so the plan retitles the carousel "Four books later...", changes the
closing to match, and says so ("Your brief says five books. Your notes have four."). It never pads
the list with an invented fifth. The user can add one or keep four.

The user may continue without filling everything in. Unfilled fields are designed as visible
placeholders (for example "Book title", "Add the real one" in an empty cover frame), flagged by the
quality checks (section 12), and never replaced by generated content.

### 6.4 Repeated items

List-shaped carousels (books, recipes, places, products, tools) get structured fields per item:
image, title, byline, the user's reaction, and an optional note. Note suggestions come from the brief
("unexpected favourite", "still thinking about this one", "a little mixed") and the user can write
their own. Filling in a form is faster and safer than describing five books in a prompt.

Where the brief asks for handwritten accents, Compose may set one line of the user's own reaction in
the accent face (for example its last line, "Pippa Fitz-Amobi you have my heart!"). The plan shows
which line, and the user can pick another or none. Compose never writes a new line for the purpose.

### 6.5 Design summary

The configuration from section 5 sits beside the outline, so format, direction, colour, type, density
and image treatment can be changed before anything is drawn. The primary action names what will
happen: "Design 6 slides".

## 7. Carousel generation

Compose generates a complete carousel, not a collection of unrelated images.

### 7.1 Content structuring

The AI:

- Interprets the prompt.
- Identifies the primary message and intended audience.
- Determines the number of slides.
- Breaks content into logical sections with a beginning, middle and end.
- Generates or organises the text for each slide.
- Makes the content flow naturally from slide to slide.

### 7.2 Design generation

The AI:

- Establishes one visual identity across the carousel.
- Picks a layout per slide from the chosen direction's layouts.
- Applies consistent typography, spacing and colour.
- Incorporates the uploaded assets.
- Uses visual elements and illustrations where appropriate.
- Varies layouts between slides without losing consistency (book two's cover sits right where book
  one's sits left).
- Maintains readability and visual hierarchy.

### 7.3 Content accuracy

- Never invent facts, book details, statistics, quotes or opinions the user did not supply.
- Preserve important information from uploaded materials.
- Identify missing information and ask for it (section 6.3).
- Generated text never contradicts the user's instructions.
- Reactions and opinions are the user's words. Compose shortens or rephrases them only when asked and
  never adds a claim the user did not make.
- Never generate or substitute an image that stands in for a real object the user should supply, such
  as a book cover or a product photo.
- Keep the user's spelling, slang, capitals and emoji ("lolll", "LOVED IT", 😭). The spelling check
  treats them as deliberate and never corrects them unasked.

## 8. Editor and workspace

After generation the user enters a workspace to review and change the carousel.

### 8.1 Slide navigation

- All slides as thumbnails.
- Select individual slides.
- Reorder by drag and drop.
- Duplicate, delete and add slides.

### 8.2 Manual editing

Users can:

- Edit text directly.
- Change fonts and font sizes.
- Change text and background colours.
- Replace images and upload additional assets.
- Resize and reposition elements.
- Change backgrounds.
- Adjust spacing and alignment.
- Change an individual slide's layout.

### 8.3 AI-assisted editing (Ask Compose)

A conversational panel for changes in plain language:

- "Make this slide less cluttered."
- "Use a different layout for slide three."
- "Make the heading bigger."
- "Use more of the plum colour."
- "Make all slides feel more cohesive."
- "Rewrite this text to sound more conversational."

Behaviour:

- Each request has a scope: this slide or all slides.
- Each answer says what changed and on how many slides, with **Undo** and **Compare** beside it.
- Suggested requests sit above the input.
- Selecting an element offers "Ask about this", which opens the panel scoped to that element.
- Edits come back as a validated change to the carousel's structured data, never as pixels.

### 8.4 Regenerating a slide

Any slide can be regenerated on its own without touching the rest of the carousel. Its content is kept
unless the user asks for new wording.

### 8.5 On a phone

The editor works at 390 px wide: the slide on a stage, a filmstrip row under it, and a bottom toolbar
(Ask, Text, Colour, Layout, Images). Ask Compose opens as a bottom sheet with the slide still visible
above it, so the user sees each change land.

## 9. Design variations

Users can explore other visual directions after the first generation, for example:

- A: Editorial magazine.
- B: Scrapbook journal.
- C: Minimal modern.

Requirements:

- Generate several directions from the same content.
- Preview them before choosing.
- Apply a chosen direction to the whole carousel.
- Offer layout alternatives for an individual slide.
- Keep all content, words and images, when the style changes.

## 10. Brand kit

Reusable brand identities, applied automatically during generation.

A brand kit holds:

- Name, handle, tagline and logo.
- Colours with roles: base, main, and sparing accents, plus how much of each to use.
- A type pairing: headlines, body, and an optional accent face (such as handwriting).
- Preferred visual direction, which decorative elements it uses, and how much decoration.
- Voice: how it sounds and what it never sounds like.
- Audience and content pillars. Pillars become starting points on the home screen.
- Rules Compose always follows ("Never invent titles, authors, reviews or opinions").
- Reusable images and design assets (stickers, tape, textures).

Users can create several kits and pick one when generating. Changing a kit restyles the carousels that
use it.

## 11. Asset library

Uploads (photos, covers, logos, stickers, reference images) live in one library and can be reused
across carousels and kits. Images uploaded while creating a carousel are added to it.

## 12. Quality checks

Before a carousel is presented as complete, and again at export, Compose checks for:

- Text overflowing slide boundaries.
- Text too small to read on a phone.
- Inconsistent margins and spacing.
- Misaligned elements.
- Low-resolution images.
- Inconsistent typography and colours.
- Missing or duplicated content, including unfilled placeholders.
- Spelling and grammar errors.
- Incorrect slide dimensions.

Each issue names its slide, explains the problem in plain words ("At 36 px it shows at about 13 px in
the feed"), and offers a one-click fix where one exists. Export is never blocked; open checks are stated
beside the download button.

## 13. Export and publishing preparation

### 13.1 Export options

- Individual PNG and JPG downloads.
- PDF export.
- A ZIP of all slides.

Exports keep the correct dimensions, quality and slide order, numbered.

### 13.2 Publishing preparation

Optionally generated:

- A caption.
- Relevant hashtags.
- Suggested post titles.
- A preview of the carousel as it will appear on the platform, in the feed and on the profile grid.

Direct publishing comes in a later phase, through official platform APIs only.

## 14. Home

- The create box comes first: "What are we posting?"
- A brand kit switcher in the header.
- The selected kit's content pillars as starting points.
- Recent carousels shown as their covers.
- No analytics dashboard.

## 15. Architecture

```text
AI decides WHAT
Renderer decides HOW
```

### 15.1 Pipeline

```text
Prompt + inputs + brand kit
        ↓
Interpret ── read, outline, missing information (validated Plan JSON)
        ↓
User approves the plan
        ↓
Structure ── slide text from the approved plan and the user's inputs
        ↓
Design ── direction, layout per slide, palette roles, type
        ↓
Validate (Zod)
        ↓
Render (deterministic)
        ↓
Check (section 12)
        ↓
Present
```

Every AI response is validated against a Zod schema before it is stored or rendered. Ask Compose edits
go through the same validation as a patch to the stored carousel.

### 15.2 Rendering

- The in-app preview and the export use the same rendering code.
- Rendering is deterministic: same carousel data and brand kit, same image.
- Important text is never drawn by an image model.
- Image generation is limited to decorative elements, textures, illustrations and backgrounds, never
  objects the user should supply (section 7.3).

### 15.3 Renderer capability

v1 renders with `next/og` (Satori): flexbox only, inline styles, bundled fonts (see `AGENTS.md`). The
v2 directions need rotation, layered and overlapping elements, torn edges, paper textures, free
positioning for manual editing, and handwriting faces. Whether Satori can draw all of this is an open
question (section 20); a spike decides it before the new layouts are built.

## 16. Data model

The v1 tables (`user`, `brand`, `asset`, `post`, `slide`, `template`) carry over. Proposed changes,
to be settled in the data model task:

- **brand:** many per user with a default; adds tagline, audience, pillars, colour roles, type pairing
  with accent face, visual direction, decorative elements, decoration level and rules.
- **post:** adds the brief (replacing `originalContent`), `brandId`, format, configuration (section 5)
  and the approved plan (section 6).
- **post_input:** files and links attached to a post, with the slide each is assigned to.
- **slide:** adds role and layout, structured fields for repeated items, and element overrides
  (position, size) for manual editing.
- **edit:** Ask Compose history: request, scope, resulting change, and what Undo restores.

## 17. MVP prioritisation

| Priority      | Features                                                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0, essential | Prompt input, image uploads, the Plan step, content structuring, multi-slide generation, consistent styling, carousel preview, AI-assisted editing, quality checks, PNG export |
| P1, next      | Manual editor, slide reordering, individual slide regeneration, design variations, ZIP export, text and reference uploads, links, more formats                                 |
| P2, later     | Saved brand kits (several per user), reusable templates, PDF export, caption generation, publishing integrations                                                               |

Several P1 and P2 items already exist in v1 and get adapted rather than rebuilt: slide reordering,
single-slide regeneration, ZIP export, caption and hashtags, saved looks (reusable templates) and one
Brand Kit per user.

Not in scope until asked: direct publishing, scheduling, analytics, teams, video.

## 18. Product principles

1. **Design experience over image generation:** complete, structured designs, not unrelated images.
2. **Minimal design knowledge required:** no understanding of typography, layout or hierarchy needed.
3. **AI-first, user-controlled:** the AI does the heavy lifting; the user keeps the final say.
4. **Plan before pixels:** the user sees and approves what Compose will make before it makes it.
5. **Never invent:** what the user didn't supply is asked for or left as a visible placeholder.
6. **Consistency:** every slide is part of the same carousel and the same brand.
7. **Iterative editing:** small changes without starting over; every AI change can be undone.
8. **Ready to publish:** the result needs little or no work outside Compose.

## 19. Success criteria

A user with no graphic design experience goes from a simple content idea to a polished, publishable
carousel in a few minutes, without designing any slide by hand.

Measured as in v1: time from idea to first export (target under five minutes), and the share of
generated carousels that get exported. Generating twenty and exporting two means the product isn't
solving the problem.

## 20. Open questions

- **Renderer.** Can Satori draw the scrapbook direction (section 15.3), or does rendering move to
  headless Chromium?
- **Fonts.** How faces beyond the bundled set (DM Sans, Caveat and other handwriting faces) are added
  and licensed.
- **v1 templates.** Which of the nine developer templates (code, comparison and so on) survive as
  layouts inside the new directions.
- **Booked & Slightly Busy handle.** Unknown; previews show the brand name until it is set.
