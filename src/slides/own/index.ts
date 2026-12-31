import { book } from "../book-recap/book";
import { closing } from "../book-recap/closing";
import { cover } from "../book-recap/cover";
import type { Template } from "../contract";
import { portrait } from "../document";
import { cardCover, pick } from "../recommendations";

// The slides of the other carousels, picked one at a time. The kinds are the same code as in their
// own templates, so a change that bumps one of those templates bumps this one too.

export const buildYourOwn: Template = {
  id: "own",
  version: 1,
  name: "Build your own",
  description: "Pick each slide yourself: a cover, your books in either style, a closing question.",
  format: portrait,
  sequence: [],
  free: {
    // Instagram allows 20 slides.
    max: 20,
    start: ["cover"],
    groups: [
      {
        label: "Covers",
        kinds: [
          { id: "cover", label: "Notebook" },
          { id: "card-cover", label: "Index card" },
        ],
      },
      {
        label: "Books",
        kinds: [
          { id: "book", label: "Notebook" },
          { id: "pick", label: "Index card" },
        ],
      },
      { label: "Endings", kinds: [{ id: "closing", label: "Question" }] },
    ],
    items: ["book", "pick"],
    carry: { reaction: "why", why: "reaction", aside: "audience", audience: "aside" },
  },
  kinds: {
    cover: { ...cover, label: "Notebook cover" },
    "card-cover": { ...cardCover, id: "card-cover", label: "Card cover" },
    book,
    pick: { ...pick, label: "Book card" },
    closing,
  },
};
