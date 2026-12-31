import { describe, expect, it } from "vitest";

import { bookRecap } from "@/slides/book-recap";
import { buildYourOwn } from "@/slides/own";
import { validatePost, withKinds } from "@/slides/post";
import { sideBySide } from "@/slides/side-by-side";
import { assemble } from "./assemble";
import { describeTemplate } from "./prompt";
import { findSlide } from "./note";
import { type Placement, type PlacementPhoto, placementNoteSchema } from "./schema";

// Made-up notes in the shape of a real reading recap: a title that says five books over four,
// slang, capitals, emoji, and an instruction mixed in.
const notes = `Five books later...

1. Night Ferry by Ana Reyes
The girl said she'd be back by nine. She wasn't. I guessed wrong THREE times lolll 😭
(the cat did it)

2. Salt Year by Imogen Fairweather
Short and very funny. LOVED IT!!!

3. The Quiet Orchard by Nell Hartigan [thin book]
Slow to start, then I couldn't put it down.

4. Paper Moons by Dami Ade
Okay this one made me cry on a bus 🥲

What have you been reading lately?`;

const photos: PlacementPhoto[] = [
  { id: "p1", name: "night-ferry.jpg", url: "https://example.com/p1.jpg" },
  { id: "p2", name: "salt-year.jpg", url: "https://example.com/p2.jpg" },
  { id: "p3", name: "orchard.jpg", url: "https://example.com/p3.jpg" },
  { id: "p4", name: "paper-moons.jpg", url: "https://example.com/p4.jpg" },
  { id: "p5", name: "my-cat.jpg", url: "https://example.com/p5.jpg" },
];

const book = (
  title: string,
  author: string,
  reaction: string,
  photo: string,
  aside?: string,
): Placement["slides"][number] => ({
  kind: "book",
  texts: [
    { slot: "title", text: title },
    { slot: "author", text: author },
    { slot: "reaction", text: reaction },
    ...(aside ? [{ slot: "aside", text: aside }] : []),
  ],
  photos: [{ slot: "cover", photo }],
  options: [],
});

const good: Placement = {
  slides: [
    {
      kind: "cover",
      texts: [{ slot: "title", text: "Five books later..." }],
      photos: [],
      options: [],
    },
    book(
      "Night Ferry",
      "Ana Reyes",
      "The girl said she'd be back by nine. She wasn't. I guessed wrong THREE times lolll 😭",
      "p1",
      "(the cat did it)",
    ),
    book("Salt Year", "Imogen Fairweather", "Short and very funny. LOVED IT!!!", "p2"),
    book("The Quiet Orchard", "Nell Hartigan", "Slow to start, then I couldn't put it down.", "p3"),
    book("Paper Moons", "Dami Ade", "Okay this one made me cry on a bus 🥲", "p4"),
    {
      kind: "closing",
      texts: [{ slot: "question", text: "What have you been reading lately?" }],
      photos: [],
      options: [],
    },
  ],
  instructions: [
    { quote: "[thin book]", effect: "Not on a slide; this template has no book shape.", slide: 4 },
  ],
  leftovers: [],
  mismatches: [{ text: "Your title says five books. Your notes have four.", slide: 1 }],
};

describe("assemble", () => {
  it("follows the content: four books make four book slides, and the title is left as written", () => {
    const { post, note, problems } = assemble(bookRecap, notes, photos, good);
    expect(problems).toEqual([]);
    expect(validatePost(post, bookRecap)).toEqual([]);
    expect(post.slides.map((s) => s.kind)).toEqual([
      "cover",
      "book",
      "book",
      "book",
      "book",
      "closing",
    ]);
    expect(post.slides[0].slots.title).toBe("Five books later...");
    expect(note.mismatches).toEqual([
      {
        text: "Your title says five books. Your notes have four.",
        at: { n: 1, kind: "cover", anchor: "Five books later..." },
      },
    ]);
  });

  it("alternates the book layouts", () => {
    const { post } = assemble(bookRecap, notes, photos, good);
    expect(post.slides.slice(1, 5).map((s) => s.variant)).toEqual([
      "left",
      "right",
      "centre",
      "left",
    ]);
  });

  it("places slang, capitals and emoji exactly as typed", () => {
    const { post } = assemble(bookRecap, notes, photos, good);
    expect(post.slides[1].slots.reaction).toBe(
      "The girl said she'd be back by nine. She wasn't. I guessed wrong THREE times lolll 😭",
    );
    expect(post.slides[2].slots.reaction).toBe("Short and very funny. LOVED IT!!!");
    expect(post.slides[1].slots.cover).toEqual({ src: "https://example.com/p1.jpg" });
  });

  it("lists instructions, unused photos and nothing as left over when everything was placed", () => {
    const { note } = assemble(bookRecap, notes, photos, good);
    expect(note.instructions).toEqual([
      {
        quote: "[thin book]",
        effect: "Not on a slide; this template has no book shape.",
        at: { n: 4, kind: "book", anchor: "The Quiet Orchard" },
      },
    ]);
    expect(note.unusedPhotos).toEqual(["my-cat.jpg"]);
    expect(note.leftovers).toEqual([]);
  });

  it("rejects reworded text, leaves the slot empty and asks for a retry", () => {
    const reworded = structuredClone(good);
    reworded.slides[1].texts[2].text = "She said she would be back by nine, but she was not.";
    const { post, note, problems } = assemble(bookRecap, notes, photos, reworded);
    expect(post.slides[1].slots.reaction).toBeUndefined();
    expect(note.rejected).toEqual([
      { slide: 2, slot: "reaction", text: "She said she would be back by nine, but she was not." },
    ]);
    expect(problems).toHaveLength(1);
    // The person's real sentences are now on no slide, so the note lists them.
    expect(note.leftovers.map((l) => l.text)).toContain("The girl said she'd be back by nine.");
  });

  it("never puts an instruction on a slide", () => {
    const sneaky = structuredClone(good);
    sneaky.slides[3].texts[0].text = "The Quiet Orchard by Nell Hartigan [thin book]";
    const { post, problems } = assemble(bookRecap, notes, photos, sneaky);
    expect(post.slides[3].slots.title).toBeUndefined();
    expect(problems.join()).toContain("contains an instruction");
  });

  it("lists what the model left out, even when it says nothing about it", () => {
    const forgetful = structuredClone(good);
    forgetful.slides.splice(4, 1);
    const { post, note } = assemble(bookRecap, notes, photos, forgetful);
    expect(post.slides.filter((s) => s.kind === "book")).toHaveLength(3);
    // Each goes with the slide just before it in the notes: The Quiet Orchard.
    const orchard = { n: 4, kind: "book", anchor: "The Quiet Orchard" };
    expect(note.leftovers).toEqual([
      { text: "Paper Moons by Dami Ade", at: orchard },
      { text: "Okay this one made me cry on a bus 🥲", at: orchard },
    ]);
  });

  it("keeps the template's order and fills in missing fixed slides", () => {
    const shuffled: Placement = {
      ...good,
      slides: [
        good.slides[2],
        good.slides[0],
        good.slides[1],
        { ...good.slides[0], kind: "poster" },
      ],
    };
    const { post, problems } = assemble(bookRecap, notes, photos, shuffled);
    expect(post.slides.map((s) => s.kind)).toEqual(["cover", "book", "book", "closing"]);
    expect(post.slides[1].slots.title).toBe("Salt Year");
    expect(post.slides[3].slots).toEqual({});
    expect(problems.join()).toContain('"poster"');
  });

  it("checks options against the template", () => {
    const compareNotes = "Pretty Thing\nPretty Thing if the detective could read [thin book]";
    const placement: Placement = {
      slides: [
        {
          kind: "compare",
          texts: [
            { slot: "leftCaption", text: "Pretty Thing" },
            { slot: "rightCaption", text: "Pretty Thing if the detective could read" },
          ],
          photos: [
            { slot: "leftImage", photo: "p1" },
            { slot: "rightImage", photo: "p1" },
          ],
          options: [
            { option: "rightBook", choice: "thin" },
            { option: "leftBook", choice: "enormous" },
          ],
        },
      ],
      instructions: [
        { quote: "[thin book]", effect: "The right picture is a thin book.", slide: 1 },
      ],
      leftovers: [],
      mismatches: [],
    };
    const { post, problems } = assemble(sideBySide, compareNotes, photos, placement);
    expect(post.slides[0].options).toEqual({ leftBook: "flat", rightBook: "thin" });
    expect(problems).toEqual(['slide 1 (compare): "leftBook" cannot be "enormous"']);
  });
});

describe("assemble, into slides the person picked", () => {
  const picked = withKinds(buildYourOwn, ["cover", "book", "book", "closing"]);
  const placement = (books: number): Placement => ({
    ...good,
    slides: [good.slides[0], ...good.slides.slice(1, 1 + books), good.slides[5]],
    instructions: [],
    mismatches: [],
  });

  it("fills a kind's slides in turn, alternating their layouts", () => {
    const { post, note, problems } = assemble(picked, notes, photos, placement(2));
    expect(problems).toEqual([]);
    expect(validatePost(post, buildYourOwn)).toEqual([]);
    expect(post.template).toEqual({ id: "own", version: 1 });
    expect(post.slides.map((s) => [s.kind, s.variant, s.slots.title])).toEqual([
      ["cover", "notebook", "Five books later..."],
      ["book", "left", "Night Ferry"],
      ["book", "right", "Salt Year"],
      ["closing", "notebook", undefined],
    ]);
    expect(note.mismatches).toEqual([]);
  });

  it("lists what does not fit the picked slides, and says so", () => {
    const { post, note } = assemble(picked, notes, photos, placement(4));
    expect(post.slides).toHaveLength(4);
    expect(note.leftovers.map((l) => l.text).join("\n")).toContain("The Quiet Orchard");
    expect(note.mismatches.map((m) => m.text)).toEqual([
      "Your notes have more than these slides hold, so the rest are listed as not placed.",
    ]);
  });

  it("describes a kind's slots once", () => {
    const text = describeTemplate(picked);
    expect(text).toContain('3. Kind "book" (Book), once. Slots as slide 2.');
    expect(text.match(/- reaction/g)).toHaveLength(1);
  });
});

describe("findSlide", () => {
  it("follows a slide that was moved, by its content", () => {
    const { post, note } = assemble(bookRecap, notes, photos, good);
    const moved = { ...post, slides: [...post.slides].reverse() };
    expect(findSlide(post, note.instructions[0].at)).toBe(3);
    expect(moved.slides[findSlide(moved, note.instructions[0].at)!].slots.title).toBe(
      "The Quiet Orchard",
    );
  });

  it("trusts the number of an empty slide only while a slide of its kind is there", () => {
    const untitled = structuredClone(good);
    untitled.slides[0].texts = [];
    const { post, note } = assemble(bookRecap, notes, photos, untitled);
    const at = note.mismatches[0].at;
    expect(at).toEqual({ n: 1, kind: "cover", anchor: null });
    expect(findSlide(post, at)).toBe(0);
    expect(findSlide({ ...post, slides: post.slides.slice(1) }, at)).toBeNull();
  });

  it("finds nothing for an item about no slide, or a slide whose content is gone", () => {
    const { post, note } = assemble(bookRecap, notes, photos, good);
    expect(findSlide(post, null)).toBeNull();
    const edited = structuredClone(post);
    edited.slides[3].slots.title = "The Quiet Orchard (reread)";
    expect(findSlide(edited, note.instructions[0].at)).toBeNull();
  });

  it("reads notes stored before items had slides", () => {
    const old = placementNoteSchema.parse({
      instructions: [{ quote: "[thin book]", effect: "Done." }],
      leftovers: ["(still is though)"],
      mismatches: ["The cover needs a title."],
      rejected: [],
      unusedPhotos: [],
      model: "claude-opus-5-6",
    });
    expect(old.leftovers).toEqual([{ text: "(still is though)", at: null }]);
    expect(old.mismatches[0]).toEqual({ text: "The cover needs a title.", at: null });
    expect(old.instructions[0].at).toBeNull();
  });
});
