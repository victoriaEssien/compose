import { twoDigits } from "../text";
import type { SlideTheme } from "../theme";

export type BookVariant = "a" | "b" | "c";

export type CoverSlots = {
  title: string;
  subtitle: string;
};

export type BookSlots = {
  title: string;
  author: string;
  /** The user's words, split only at sentence or line boundaries. */
  reaction: string[];
  /** One of the user's own lines, set in handwriting. */
  aside?: string;
  cover: { src: string };
};

export type SlidePosition = {
  slideNo: number;
  slideCount: number;
};

const VARIANTS: BookVariant[] = ["a", "b", "c"];

/** Neighbouring book slides alternate layouts unless the user picks one. */
export function variantFor(index: number): BookVariant {
  return VARIANTS[index % VARIANTS.length];
}

export function SlideHeader({ theme, slideNo, slideCount }: { theme: SlideTheme } & SlidePosition) {
  return (
    <div
      style={{
        position: "absolute",
        left: 88,
        right: 88,
        top: 76,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span
        style={{
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: ".18em",
          textTransform: "uppercase",
        }}
      >
        {theme.brandName}
      </span>
      <span
        style={{
          fontWeight: 500,
          fontSize: 22,
          color: theme.colors.secondary,
          letterSpacing: ".06em",
        }}
      >
        {twoDigits(slideNo)} / {twoDigits(slideCount)}
      </span>
    </div>
  );
}
