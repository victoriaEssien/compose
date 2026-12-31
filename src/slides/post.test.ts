import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { bookRecap } from "./book-recap";
import { type PostData, postDataSchema } from "./contract";
import { buildYourOwn } from "./own";
import {
  newPost,
  slideContext,
  validatePost,
  variantFor,
  withDecorationLevel,
  withKinds,
} from "./post";
import { getTemplate, latestTemplates, templateShape, templates } from "./registry";
import { kindSamples, samples, templateExamples, templateSamples } from "./samples";
import { unbroken } from "./slots";
import { bookedAndSlightlyBusy as theme } from "./theme";

const filled = (): PostData => {
  const post = newPost(bookRecap, 2);
  post.slides[0].slots = { title: "Two books later..." };
  for (const slide of post.slides.slice(1, 3)) {
    slide.slots = {
      cover: { src: "/cover.jpg" },
      title: "A title",
      author: "An author",
      reaction: "Loved it.\nWould read again.",
    };
  }
  post.slides[3].slots = { title: "And that's two!", question: "What are you reading?" };
  return post;
};

describe("newPost", () => {
  it("lays out the sequence with the repeated kind once per item", () => {
    expect(newPost(bookRecap, 3).slides.map((s) => s.kind)).toEqual([
      "cover",
      "book",
      "book",
      "book",
      "closing",
    ]);
  });

  it("keeps the item count within the template's range", () => {
    expect(newPost(bookRecap, 0).slides).toHaveLength(3);
    expect(newPost(bookRecap, 99).slides).toHaveLength(20);
  });

  it("alternates the layouts of repeated slides", () => {
    const book = bookRecap.kinds.book;
    expect([0, 1, 2, 3].map((i) => variantFor(book, i))).toEqual([
      "left",
      "right",
      "centre",
      "left",
    ]);
    expect(newPost(bookRecap, 2).slides.map((s) => s.variant)).toEqual([
      "notebook",
      "left",
      "right",
      "notebook",
    ]);
  });

  it("starts every option at its default", () => {
    const sideBySide = getTemplate("side-by-side", 1)!;
    expect(newPost(sideBySide).slides[0].options).toEqual({ leftBook: "flat", rightBook: "flat" });
  });
});

describe("validatePost", () => {
  it("accepts a well-formed post, and an empty new one", () => {
    expect(validatePost(filled(), bookRecap)).toEqual([]);
    expect(validatePost(newPost(bookRecap), bookRecap)).toEqual([]);
  });

  it("names a post for another template or version", () => {
    const post = filled();
    post.template.version = 2;
    expect(validatePost(post, bookRecap)).toEqual(["post is for book-recap@2, not book-recap@1"]);
  });

  it("finds slides missing, out of order or past the limit", () => {
    const noCover = filled();
    noCover.slides.shift();
    expect(validatePost(noCover, bookRecap)).toContain("needs one cover slide here");

    const swapped = filled();
    swapped.slides.reverse();
    expect(validatePost(swapped, bookRecap).length).toBeGreaterThan(0);

    const tooMany = newPost(bookRecap, 18);
    tooMany.slides.splice(1, 0, tooMany.slides[1]);
    expect(validatePost(tooMany, bookRecap)).toContain("needs 1 to 18 book slides, has 19");
  });

  it("finds unknown kinds, variants, options, decorations and slots", () => {
    const post = filled();
    post.slides[1].variant = "upside-down";
    post.slides[1].hidden = ["fireworks"];
    post.slides[1].slots.blurb = "Hi";
    post.slides[2].options = { size: "huge" };
    expect(validatePost(post, bookRecap)).toEqual([
      "slide 2: unknown variant upside-down",
      "slide 2: unknown decoration fireworks",
      "slide 2: unknown slot blurb",
      "slide 3: unknown option size",
    ]);
  });

  it("checks what each slot takes", () => {
    const post = filled();
    post.slides[1].slots.cover = "a cover";
    post.slides[1].slots.title = { src: "/title.png" };
    post.slides[2].slots.author = "Two\nlines";
    expect(validatePost(post, bookRecap)).toEqual([
      "slide 2: cover takes a photo",
      "slide 2: title takes text",
      "slide 3: author is a single line",
    ]);
  });

  it("only lets movable slots be nudged", () => {
    const post = filled();
    post.slides[1].nudges = { cover: { x: 4, y: 0, rotate: 0 }, title: { x: 4, y: 0, rotate: 0 } };
    expect(validatePost(post, bookRecap)).toEqual(["slide 2: title cannot be moved"]);
  });
});

describe("slideContext", () => {
  it("numbers the slide and its item", () => {
    const post = filled();
    const ctx = slideContext(post, bookRecap, theme, 2);
    expect([ctx.slideNo, ctx.slideCount, ctx.itemNo, ctx.itemCount]).toEqual([3, 4, 2, 2]);
    expect(slideContext(post, bookRecap, theme, 0).itemNo).toBe(0);
  });

  it("shows text as written apart from quotes and the ends of the slot", () => {
    const post = filled();
    post.slides[1].slots.title = `  The "girl" said  `;
    expect(slideContext(post, bookRecap, theme, 1).text("title")).toBe("The \u201Cgirl\u201D said");
    expect(slideContext(post, bookRecap, theme, 1).text("aside")).toBe("");
  });

  it("clamps a nudge to what the slot allows", () => {
    const post = filled();
    post.slides[1].nudges = { cover: { x: 500, y: -10, rotate: -45 } };
    expect(slideContext(post, bookRecap, theme, 1).nudge("cover")).toEqual({
      translate: "60px -10px",
      rotate: "-8deg",
    });
    expect(slideContext(post, bookRecap, theme, 1).nudge("aside")).toEqual({});
  });

  it("shows only decorations the kind has and the user left on", () => {
    const post = filled();
    post.slides[1].hidden = ["tape"];
    const ctx = slideContext(post, bookRecap, theme, 1);
    expect(ctx.shows("band")).toBe(true);
    expect(ctx.shows("tape")).toBe(false);
    expect(ctx.shows("string")).toBe(false);
  });
});

describe("templates", () => {
  it("has one entry per id and version", () => {
    const keys = templates.map((t) => `${t.id}@${t.version}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps slots, variants and defaults consistent", () => {
    for (const template of templates) {
      for (const step of template.sequence) expect(template.kinds[step.kind]).toBeDefined();
      for (const kind of Object.values(template.kinds)) {
        expect(kind.variants.length).toBeGreaterThan(0);
        for (const option of Object.values(kind.options ?? {})) {
          expect(option.choices.map((c) => c.id)).toContain(option.default);
        }
        for (const slot of Object.values(kind.slots)) {
          if (slot.type === "text") expect(slot.chars.fits).toBeLessThanOrEqual(slot.chars.max);
        }
      }
    }
  });

  it("has a preview sample for every template", () => {
    for (const template of latestTemplates) {
      const sample = templateSamples[template.id];
      expect(sample?.post.template.id, template.id).toBe(template.id);
    }
  });

  it("shows every template on the Templates page with its own posts", () => {
    for (const template of latestTemplates) {
      const examples = templateExamples[template.id] ?? [];
      expect(examples.length, template.id).toBeGreaterThan(0);
      for (const post of examples)
        expect(post.template, template.id).toEqual({ id: template.id, version: template.version });
    }
  });

  it("validates and renders every sample", () => {
    for (const { name, post } of samples) {
      const template = getTemplate(post.template.id, post.template.version)!;
      expect(postDataSchema.safeParse(post).success, name).toBe(true);
      expect(validatePost(post, template), name).toEqual([]);
      for (let i = 0; i < post.slides.length; i++) {
        const ctx = slideContext(post, template, theme, i);
        expect(renderToStaticMarkup(ctx.kind.render(ctx)).length, `${name} ${i}`).toBeGreaterThan(
          0,
        );
      }
    }
  });
});

describe("unbroken", () => {
  it("keeps hyphenated words on one line and leaves the text alone", () => {
    const html = renderToStaticMarkup(unbroken("Pippa Fitz-Amobi’s brains"));
    expect(html).toBe('Pippa <span style="white-space:nowrap">Fitz-Amobi’s</span> brains');
    expect(unbroken("No hyphens - here")).toBe("No hyphens - here");
  });
});

describe("withDecorationLevel", () => {
  it("leaves off only ornaments, and only on slides that have them", () => {
    const post = withDecorationLevel(bookRecap, newPost(bookRecap, 1), "minimal");
    const [cover, book, closing] = post.slides.map((slide) => slide.hidden);
    expect(cover).toEqual(["tape", "doodles", "shelf", "swipe", "grain"]);
    expect(book).toEqual(["tape", "doodles", "grain"]);
    expect(closing).toEqual(["doodles", "tape", "turn", "grain"]);
  });

  it("keeps what a slide already has off, once, and changes nothing at full", () => {
    const post = newPost(bookRecap, 1);
    post.slides[1].hidden = ["doodles", "number"];
    expect(withDecorationLevel(bookRecap, post, "light").slides[1].hidden).toEqual([
      "doodles",
      "number",
    ]);
    expect(withDecorationLevel(bookRecap, post, "full")).toBe(post);
  });
});

describe("account name", () => {
  it("is followed by the handle once the brand kit has one", () => {
    const post = newPost(bookRecap, 1);
    const draw = (handle: string) => {
      const ctx = slideContext(post, bookRecap, { ...theme, handle }, 1);
      return renderToStaticMarkup(ctx.kind.render(ctx));
    };
    expect(draw("booked.busy")).toContain("@booked.busy");
    expect(draw("")).not.toContain("@");
  });
});

describe("a free template", () => {
  const mixed: PostData = {
    template: { id: "own", version: 1 },
    slides: ["closing", "book", "card-cover", "pick", "book"].map((kind) => ({
      ...newPost(withKinds(buildYourOwn, [kind])).slides[0],
    })),
  };

  it("starts with a cover", () => {
    expect(newPost(buildYourOwn).slides.map((s) => s.kind)).toEqual(["cover"]);
  });

  it("takes its kinds in any order, up to twenty slides", () => {
    expect(validatePost(mixed, buildYourOwn)).toEqual([]);
    const long = { ...mixed, slides: Array.from({ length: 21 }, () => mixed.slides[1]) };
    expect(validatePost(long, buildYourOwn)).toEqual(["has 21 slides, at most 20"]);
    const foreign = { ...mixed, slides: [{ ...mixed.slides[0], kind: "board" }] };
    expect(validatePost(foreign, buildYourOwn)).toEqual(["slide 1: unknown kind board"]);
  });

  it("numbers its books across both styles", () => {
    const numbers = mixed.slides.map((_, i) => slideContext(mixed, buildYourOwn, theme, i));
    expect(numbers.map((ctx) => ctx.itemNo)).toEqual([0, 1, 0, 2, 3]);
    expect(numbers[0].itemCount).toBe(3);
  });

  it("is a carousel of up to twenty slides", () => {
    expect(templateShape(buildYourOwn)).toBe("Carousel, 1 to 20 slides");
  });

  it("names every kind it offers in the picker, and has a sample of each", () => {
    const offered = buildYourOwn.free!.groups.flatMap((g) => g.kinds.map((k) => k.id));
    expect(offered.sort()).toEqual(Object.keys(buildYourOwn.kinds).sort());
    for (const id of offered) expect(kindSamples.own[id]?.kind, id).toBe(id);
    for (const kind of Object.values(buildYourOwn.kinds))
      expect(buildYourOwn.kinds[kind.id], kind.id).toBe(kind);
  });
});
