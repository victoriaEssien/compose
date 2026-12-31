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

const single = (
  template: string,
  kind: string,
  variant: string,
  slots: SlideData["slots"],
  options: SlideData["options"] = {},
): PostData => ({
  template: { id: template, version: 1 },
  slides: [{ kind, variant, slots, options, hidden: [], nudges: {} }],
});

const update = single(
  "reading-update",
  "update",
  "journal",
  {
    cover: art("#2F4A3F", "#14201B", "#F2D7A6", 11),
    title: "The House at Wren's End",
    author: "Maud Calloway",
    progress: "Page 212 of 480",
    thoughts:
      "Every chapter ends on a cliffhanger and I keep saying 'one more' at 1am. The narrator is definitely hiding something about the sister 😳",
    aside: "no spoilers pls!!",
  },
  { status: "reading" },
);

const review = single(
  "review",
  "review",
  "band",
  {
    cover: art("#8C3B5E", "#2A0F1E", "#F4D4E0", 12),
    title: "The Lantern Keeper's Daughter",
    author: "Odile Marsh",
    review:
      "I wanted to love this so badly. The first half is gorgeous: fog, lighthouses, a mother who writes letters she never sends.\nThen the twist arrives and nothing before it really matters anymore. Still thinking about the last page though 😭",
    verdict: "3.5, but I'd reread it",
  },
  { rating: "3.5" },
);

const joke = {
  setup: "Me: I'll just read one chapter before bed",
  punchline: "Also me at 3am: well I can't stop NOW 😭",
  caption: "every. single. time.",
};
const chat = single("reader-humour", "joke", "chat", joke);
const note = single("reader-humour", "joke", "note", joke);

const question = single("conversation", "question", "bubble", {
  question: "What's the one book you'd save in a fire?",
  prompt: "Tell me in the comments 📚",
});
const thisOrThat = single("conversation", "question", "bubble", {
  question: "Paper or ebook?",
  choiceA: "Paper, obviously",
  imageA: art("#B5452F", "#4A1C13", "#F7E3C8", 13),
  choiceB: "Ebook in bed",
  imageB: art("#2E4C8C", "#111A33", "#D8E4FF", 14),
  prompt: "Pick one. No fence sitting.",
});

const pick = (slots: SlideData["slots"]): SlideData => ({
  kind: "pick",
  variant: "card",
  slots,
  options: {},
  hidden: [],
  nudges: {},
});

const picks: PostData = {
  template: { id: "recommendations", version: 1 },
  slides: [
    {
      kind: "cover",
      variant: "card",
      slots: {
        title: "Books for when you can't sleep",
        subtitle: "Three page-turners worth the 2am regret.",
      },
      options: {},
      hidden: [],
      nudges: {},
    },
    pick({
      cover: art("#2D5B6B", "#13232B", "#F2C14E", 15),
      title: "Fourteen Locked Doors",
      author: "R. J. Okafor",
      audience: "If you loved a twisty locked room",
      why: "Short chapters, a narrator you can't trust and a reveal every few pages. I finished it in one night and regretted nothing.",
    }),
    pick({
      cover: art("#3F6B3A", "#161616", "#F4EBD0", 16),
      title: "Salt Year",
      author: "Imogen Fairweather",
      why: "Not a thriller, but every chapter is a month on a tiny island and you'll want to know what happens to all of them 🏝️",
    }),
    pick({
      cover: art("#6B5BA8", "#241B47", "#FFD9E8", 17),
      title: "The House at Wren's End",
      author: "Maud Calloway",
      audience: "For gothic house fans",
      why: "Creaky stairs, a locked wing and a sister who knows too much.",
    }),
    {
      kind: "closing",
      variant: "notebook",
      slots: { title: "Sleep is overrated", question: "What kept you up past midnight?" },
      options: {},
      hidden: [],
      nudges: {},
    },
  ],
};

/** A post built slide by slide, mixing the two styles. */
const own: PostData = {
  template: { id: "own", version: 1 },
  slides: [recap.slides[0], recap.slides[1], picks.slides[1], recap.slides[2], recap.slides[4]],
};

/** One made-up slide of each kind a free template offers, for the slide picker. */
export const kindSamples: Record<string, Record<string, SlideData>> = {
  own: {
    cover: recap.slides[0],
    "card-cover": { ...picks.slides[0], kind: "card-cover" },
    book: recap.slides[1],
    pick: picks.slides[1],
    closing: recap.slides[4],
  },
};

export const samples: { name: string; post: PostData }[] = [
  { name: "book-recap", post: recap },
  { name: "book-recap-long", post: long },
  { name: "book-recap-empty", post: newPost(bookRecap, 3) },
  { name: "side-by-side", post: compare },
  { name: "pin-board", post: board },
  { name: "reading-update", post: update },
  { name: "review", post: review },
  { name: "reader-humour-chat", post: chat },
  { name: "reader-humour-note", post: note },
  { name: "conversation-question", post: question },
  { name: "conversation-this-or-that", post: thisOrThat },
  { name: "recommendations", post: picks },
  { name: "own", post: own },
];

/** The made-up post each template is previewed with, and the slide that shows it best. */
export const templateSamples: Record<string, { post: PostData; slide: number }> = {
  own: { post: own, slide: 0 },
  "book-recap": { post: recap, slide: 1 },
  "side-by-side": { post: compare, slide: 0 },
  "pin-board": { post: board, slide: 0 },
  "reading-update": { post: update, slide: 0 },
  review: { post: review, slide: 0 },
  "reader-humour": { post: chat, slide: 0 },
  conversation: { post: thisOrThat, slide: 0 },
  recommendations: { post: picks, slide: 1 },
};

/** The made-up posts the Templates page shows for each template: every slide of each. */
export const templateExamples: Record<string, PostData[]> = {
  own: [own],
  "book-recap": [recap],
  recommendations: [picks],
  "reading-update": [update],
  review: [review],
  "side-by-side": [compare],
  "pin-board": [board],
  "reader-humour": [chat, note],
  conversation: [question, thisOrThat],
};
