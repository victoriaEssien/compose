import type { Template } from "../contract";
import { portrait } from "../document";
import { book } from "./book";
import { closing } from "./closing";
import { cover } from "./cover";

export const bookRecap: Template = {
  id: "book-recap",
  version: 1,
  name: "Book recap",
  description:
    "A cover, one slide per book with its real cover and your reaction, and a closing question.",
  format: portrait,
  // Instagram allows 20 slides: the cover, up to 18 books and the closing.
  sequence: [
    { kind: "cover" },
    { kind: "book", repeat: { min: 1, max: 18, item: "book" } },
    { kind: "closing" },
  ],
  kinds: { cover, book, closing },
};
