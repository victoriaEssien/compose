import { describe, expect, it } from "vitest";

import { bookRecap } from "./book-recap";
import { type SlideReport, slideChecks } from "./checks";
import {
  addItem,
  duplicateSlide,
  isRepeated,
  moveSlide,
  removeSlide,
  repeatGroup,
  setDecoration,
  setNudge,
  setOption,
  setSlot,
  setVariant,
  withoutPhoto,
} from "./edit";
import { newPost, validatePost } from "./post";
import { sideBySide } from "./side-by-side";

const post = () => newPost(bookRecap, 3); // cover, 3 books, closing

describe("repeatGroup", () => {
  it("finds the books between the cover and the closing", () => {
    expect(repeatGroup(bookRecap, post())).toMatchObject({ start: 1, end: 3, count: 3, max: 18 });
    expect(isRepeated(bookRecap, post(), 0)).toBe(false);
    expect(isRepeated(bookRecap, post(), 2)).toBe(true);
  });

  it("is null for a template with nothing repeated", () => {
    expect(repeatGroup(sideBySide, newPost(sideBySide))).toBeNull();
  });
});

describe("setSlot", () => {
  it("stores text exactly as typed", () => {
    const next = setSlot(bookRecap, post(), 1, "reaction", "lolll 😭\nLOVED IT!!!");
    expect(next.slides[1].slots.reaction).toBe("lolll 😭\nLOVED IT!!!");
  });

  it("keeps a single-line slot on one line", () => {
    const next = setSlot(bookRecap, post(), 1, "title", "Night\nFerry");
    expect(next.slides[1].slots.title).toBe("Night Ferry");
  });

  it("empties a slot when the text is cleared", () => {
    const filled = setSlot(bookRecap, post(), 1, "title", "Night Ferry");
    expect(setSlot(bookRecap, filled, 1, "title", "  ").slides[1].slots).not.toHaveProperty(
      "title",
    );
  });

  it("ignores slots the kind does not have, and text in a photo slot", () => {
    const before = post();
    expect(setSlot(bookRecap, before, 1, "nope", "x")).toBe(before);
    expect(setSlot(bookRecap, before, 1, "cover", "x").slides[1].slots).not.toHaveProperty("cover");
  });

  it("sets a photo with its focus point", () => {
    const value = { src: "https://x.test/a.jpg", focus: { x: 0.2, y: 0.8 } };
    expect(setSlot(bookRecap, post(), 1, "cover", value).slides[1].slots.cover).toEqual(value);
  });
});

describe("design changes", () => {
  it("sets only known variants, options and decorations", () => {
    const p = newPost(sideBySide);
    expect(setOption(sideBySide, p, 0, "leftBook", "thick").slides[0].options.leftBook).toBe(
      "thick",
    );
    expect(setOption(sideBySide, p, 0, "leftBook", "huge")).toBe(p);
    const variant = bookRecap.kinds.book.variants[1].id;
    expect(setVariant(bookRecap, post(), 1, variant).slides[1].variant).toBe(variant);
    expect(setVariant(bookRecap, post(), 1, "nope").slides[1].variant).toBe(
      post().slides[1].variant,
    );
  });

  it("hides and shows a decoration", () => {
    const decoration = bookRecap.kinds.book.decorations[0].id;
    const hidden = setDecoration(bookRecap, post(), 1, decoration, false);
    expect(hidden.slides[1].hidden).toEqual([decoration]);
    expect(setDecoration(bookRecap, hidden, 1, decoration, true).slides[1].hidden).toEqual([]);
  });

  it("clamps a nudge to what the slot allows and drops a zero nudge", () => {
    const [slot, def] = Object.entries(bookRecap.kinds.book.slots).find(([, d]) => d.nudge)!;
    const far = setNudge(bookRecap, post(), 1, slot, { x: 9999, y: -9999, rotate: 99 });
    expect(far.slides[1].nudges[slot]).toEqual({
      x: def.nudge!.move,
      y: -def.nudge!.move,
      rotate: def.nudge!.rotate,
    });
    expect(
      setNudge(bookRecap, far, 1, slot, { x: 0, y: 0, rotate: 0 }).slides[1].nudges,
    ).not.toHaveProperty(slot);
  });
});

describe("slides", () => {
  it("adds a book after the one chosen, alternating the layout", () => {
    const added = addItem(bookRecap, post(), 1)!;
    expect(added.index).toBe(2);
    expect(added.post.slides).toHaveLength(6);
    expect(validatePost(added.post, bookRecap)).toEqual([]);
  });

  it("switches off on a new book what the last book has switched off", () => {
    const start = post();
    start.slides[3] = { ...start.slides[3], hidden: ["doodles", "tape"] };
    const added = addItem(bookRecap, start, 1)!;
    expect(added.post.slides[added.index].hidden).toEqual(["doodles", "tape"]);
  });

  it("adds at the end of the books when the slide chosen is not a book", () => {
    expect(addItem(bookRecap, post(), 0)!.index).toBe(4);
  });

  it("stops at the template's limit", () => {
    expect(addItem(bookRecap, newPost(bookRecap, 18))).toBeNull();
    expect(duplicateSlide(bookRecap, newPost(bookRecap, 18), 1)).toBeNull();
  });

  it("duplicates a book right after itself", () => {
    const p = setSlot(bookRecap, post(), 2, "title", "Night Ferry");
    const copy = duplicateSlide(bookRecap, p, 2)!;
    expect(copy.index).toBe(3);
    expect(copy.post.slides[3].slots.title).toBe("Night Ferry");
    copy.post.slides[3].slots.title = "Changed";
    expect(copy.post.slides[2].slots.title).toBe("Night Ferry");
  });

  it("never removes the cover, the closing or the last book", () => {
    expect(removeSlide(bookRecap, post(), 0)).toBeNull();
    expect(removeSlide(bookRecap, post(), 4)).toBeNull();
    expect(removeSlide(bookRecap, newPost(bookRecap, 1), 1)).toBeNull();
    expect(removeSlide(bookRecap, post(), 2)!.slides).toHaveLength(4);
  });

  it("moves a book only among the books", () => {
    const p = setSlot(bookRecap, post(), 1, "title", "First");
    const moved = moveSlide(bookRecap, p, 1, 3)!;
    expect(moved.index).toBe(3);
    expect(moved.post.slides[3].slots.title).toBe("First");
    expect(moveSlide(bookRecap, p, 1, 99)!.index).toBe(3);
    expect(moveSlide(bookRecap, p, 0, 2)).toBeNull();
    expect(validatePost(moved.post, bookRecap)).toEqual([]);
  });
});

describe("slideChecks", () => {
  it("turns measurements into sentences, skipping small type that already overflows", () => {
    const report = {
      empty: ["title"],
      overflow: ["reaction"],
      small: ["reaction", "author"],
      lowRes: ["cover"],
      boxes: {},
    };
    const checks = slideChecks(bookRecap, post(), [undefined, report]);
    expect(checks.map((c) => [c.slide, c.slot])).toEqual([
      [1, "title"],
      [1, "reaction"],
      [1, "author"],
      [1, "cover"],
    ]);
    expect(checks[0].text).toBe("Book title is empty.");
  });

  const measured = (boxes: SlideReport["boxes"]): SlideReport => ({
    empty: [],
    overflow: [],
    small: [],
    lowRes: [],
    boxes,
  });
  const box = (x: number, y: number, width: number, height: number) => [{ x, y, width, height }];

  it("flags a moved element that ends up near the edge", () => {
    const moved = setNudge(bookRecap, post(), 1, "cover", { x: -60, y: 0, rotate: 0 });
    const report = measured({ cover: box(10, 300, 372, 558), title: box(460, 300, 500, 120) });
    expect(slideChecks(bookRecap, moved, [undefined, report]).map((c) => c.text)).toEqual([
      "Book cover is close to the edge.",
    ]);
  });

  it("flags a moved element that now covers another slot", () => {
    const moved = setNudge(bookRecap, post(), 1, "aside", { x: 0, y: 80, rotate: 0 });
    const report = measured({ aside: box(460, 1050, 400, 90), reaction: box(460, 1100, 520, 200) });
    expect(slideChecks(bookRecap, moved, [undefined, report]).map((c) => c.text)).toEqual([
      "Handwritten line covers your reaction.",
    ]);
  });

  it("leaves the template's own placement alone", () => {
    const report = measured({ cover: box(10, 300, 372, 558), aside: box(460, 1000, 400, 90) });
    expect(slideChecks(bookRecap, post(), [undefined, report])).toEqual([]);
    const away = setNudge(bookRecap, post(), 1, "cover", { x: 40, y: 0, rotate: 0 });
    expect(slideChecks(bookRecap, away, [undefined, report])).toEqual([]);
  });
});

describe("withoutPhoto", () => {
  const a = "https://x.public.blob.vercel-storage.com/users/u1/a.jpg";
  const b = "https://x.public.blob.vercel-storage.com/users/u1/b.jpg";

  it("empties every slot that showed the photo and keeps the rest", () => {
    let both = setSlot(sideBySide, newPost(sideBySide), 0, "leftImage", {
      src: a,
      focus: { x: 0.2, y: 0.5 },
    });
    both = setSlot(sideBySide, both, 0, "rightImage", { src: a });
    both = setSlot(sideBySide, both, 0, "leftCaption", "Pretty girls");
    const next = withoutPhoto(both, a);
    expect(next.slides[0].slots).toEqual({ leftCaption: "Pretty girls" });
    expect(validatePost(next, sideBySide)).toEqual([]);
  });

  it("returns the same post when the photo is not on it", () => {
    const one = setSlot(sideBySide, newPost(sideBySide), 0, "leftImage", { src: b });
    expect(withoutPhoto(one, a)).toBe(one);
  });
});
