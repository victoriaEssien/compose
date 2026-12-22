// Pictures of real template output for the marketing pages, rendered from the made-up sample
// posts in a made-up brand by `pnpm landing-images`. Nothing here is a real account's content.

import type { FanSlide } from "./slide-fan";
import pinBoard from "@/assets/landing/pin-board.jpg";
import recapBookCentre from "@/assets/landing/recap-book-centre.jpg";
import recapBookLeft from "@/assets/landing/recap-book-left.jpg";
import recapBookRight from "@/assets/landing/recap-book-right.jpg";
import recapClosing from "@/assets/landing/recap-closing.jpg";
import recapCover from "@/assets/landing/recap-cover.jpg";
import sideBySide from "@/assets/landing/side-by-side.jpg";

export const pictures = {
  recapCover: { src: recapCover, alt: "Cover slide of a book recap: Three books later..." },
  recapBookLeft: {
    src: recapBookLeft,
    alt: "Book slide: The Quiet Orchard, with a short reaction",
  },
  recapBookRight: {
    src: recapBookRight,
    alt: "Book slide: Fourteen Locked Doors, with the reaction exactly as typed",
  },
  recapBookCentre: {
    src: recapBookCentre,
    alt: "Book slide: Salt Year, with its cover in the middle",
  },
  recapClosing: {
    src: recapClosing,
    alt: "Closing slide asking what people are reading this week",
  },
  sideBySide: {
    src: sideBySide,
    alt: "Side by side post comparing two books, one thick and one thin",
  },
  pinBoard: {
    src: pinBoard,
    alt: "A quote pinned to a cork board with red string and a SOLVED stamp",
  },
} satisfies Record<string, FanSlide>;
