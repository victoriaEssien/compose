// Sample posts for every template, made up so they can be committed. They show each variant,
// emoji, straight quotes, long text near each slot's limit, and empty slots. Pictures are drawn
// shapes, never real covers or photos.

import { bookRecap } from "./book-recap";
import type { ImageValue, PostData, SlideData } from "./contract";
import { newPost } from "./post";

/** A made-up cover: a colour field with a few shapes, as an SVG data URL. */
function art(from: string, to: string, mark: string, seed: number): ImageValue {
  const circles = Array.from({ length: 3 }, (_, i) => {
    const x = 60 + ((seed * 97 + i * 131) % 220);
    const y = 90 + ((seed * 53 + i * 173) % 330);
    const r = 26 + ((seed + i) % 4) * 18;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${mark}" opacity="${0.35 + i * 0.2}"/>`;
  }).join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="1032" viewBox="0 0 340 516">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>` +
    `<rect width="340" height="516" fill="url(#g)"/>${circles}` +
    `<rect x="40" y="380" width="260" height="14" rx="7" fill="${mark}" opacity="0.8"/>` +
    `<rect x="70" y="408" width="200" height="10" rx="5" fill="${mark}" opacity="0.5"/></svg>`;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}` };
}

const book = (variant: string, slots: SlideData["slots"]): SlideData => ({
  kind: "book",
  variant,
  slots,
  options: {},
  hidden: [],
  nudges: {},
});

const recap: PostData = {
  template: { id: "book-recap", version: 1 },
  slides: [
    {
      kind: "cover",
      variant: "notebook",
      slots: { title: "Three books later...", subtitle: "A short recap of my month." },
      options: {},
      hidden: [],
      nudges: {},
    },
    book("left", {
      cover: art("#2D5B6B", "#13232B", "#F2C14E", 1),
      title: "The Quiet Orchard",
      author: "Nell Hartigan",
      reaction:
        "Slow to start, then I couldn't put it down. The sisters' letters made me cry on a bus, which was embarrassing.",
      aside: "Read it in two sittings!",
    }),
    book("right", {
      cover: art("#B5452F", "#4A1C13", "#F7E3C8", 2),
      title: "Fourteen Locked Doors",
      author: "R. J. Okafor",
      reaction:
        "A locked-room mystery where the narrator lies to you on page one. I guessed wrong THREE times lolll 😭\nThe last chapter is worth the whole book.",
      aside: "(the cat did it)",
    }),
    {
      ...book("centre", {
        cover: art("#6B5BA8", "#241B47", "#FFD9E8", 3),
        title: "Salt Year",
        author: "Imogen Fairweather",
        reaction:
          "Short, sharp and very funny. Every chapter is a month on a tiny island and I want to move there 🏝️",
        aside: "Ten out of ten",
      }),
      nudges: { cover: { x: 24, y: -12, rotate: 3 } },
    },
    {
      kind: "closing",
      variant: "notebook",
      slots: { title: "And that's three!", question: "What are you reading this week?" },
      options: {},
      hidden: [],
      nudges: {},
    },
  ],
};

// Each slot filled to about its limit, so the fitting is visible: nothing here should overflow.
const long: PostData = {
  template: { id: "book-recap", version: 1 },
  slides: [
    {
      kind: "cover",
      variant: "notebook",
      slots: {
        title: "Everything I read on holiday this summer",
        subtitle:
          "Twelve days, one suitcase of paperbacks and a very patient travelling companion.",
      },
      options: {},
      hidden: [],
      nudges: {},
    },
    ...["left", "right", "centre"].map((variant, i) =>
      book(variant, {
        cover: art(["#3F6B3A", "#8C3B5E", "#2E4C8C"][i], "#161616", "#F4EBD0", 4 + i),
        title: "The Extraordinarily Long Title of a Book About the Sea",
        author: "Alexandra Montgomery-Featherstonehaugh",
        reaction:
          "I went in knowing nothing and came out wanting to tell everyone about it. The first half is a slow, careful family story; the second half turns into a thriller so tense I read it standing up in the kitchen. The ending made me go back and reread the first chapter, which is something I never do. If you liked quiet books that suddenly aren't, this is the one for you.",
        aside: "Buy it, borrow it, just read it please",
      }),
    ),
    {
      kind: "closing",
      variant: "notebook",
      slots: {
        title: "And that's the lot!",
        question: "Which of these should I lend out first, and to whom?",
        prompt:
          "Leave your answer and your own holiday read in the comments, I read every single one.",
      },
      options: {},
      hidden: [],
      nudges: {},
    },
  ],
};

const compare: PostData = {
  template: { id: "side-by-side", version: 1 },
  slides: [
    {
      kind: "compare",
      variant: "panels",
      slots: {
        leftImage: art("#B5452F", "#4A1C13", "#F7E3C8", 8),
        leftCaption: "The book I meant to read",
        rightImage: art("#2D5B6B", "#13232B", "#F2C14E", 9),
        rightCaption: "The book I actually read on the beach",
      },
      options: { leftBook: "thick", rightBook: "thin" },
      hidden: [],
      nudges: {},
    },
  ],
};

const board: PostData = {
  template: { id: "pin-board", version: 1 },
  slides: [
    {
      kind: "board",
      variant: "cork",
      slots: {
        quote: '"So who left the lighthouse door open?"',
        stamp: "SOLVED",
        caption: "Some mysteries solve themselves",
      },
      options: {},
      hidden: [],
      nudges: {},
    },
  ],
};

export const samples: { name: string; post: PostData }[] = [
  { name: "book-recap", post: recap },
  { name: "book-recap-long", post: long },
  { name: "book-recap-empty", post: newPost(bookRecap, 3) },
  { name: "side-by-side", post: compare },
  { name: "pin-board", post: board },
];

/** The made-up post each template is previewed with, and the slide that shows it best. */
export const templateSamples: Record<string, { post: PostData; slide: number }> = {
  "book-recap": { post: recap, slide: 1 },
  "side-by-side": { post: compare, slide: 0 },
  "pin-board": { post: board, slide: 0 },
};
