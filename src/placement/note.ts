// Finding the slide a placement note item is about, in the post as it is now.

import type { PostData } from "@/slides/contract";
import type { SlideRef } from "./schema";

/**
 * The slide's index now, or null when it cannot be found for sure. A slide is found by its anchor
 * wherever it has moved. Without an anchor (it was placed empty) its number is trusted only while
 * a slide of the same kind is still there.
 */
export function findSlide(post: PostData, at: SlideRef | null): number | null {
  if (!at) return null;
  if (at.anchor !== null) {
    const index = post.slides.findIndex((slide) =>
      Object.values(slide.slots).some(
        (value) => (typeof value === "string" ? value : value.src) === at.anchor,
      ),
    );
    return index >= 0 ? index : null;
  }
  const index = at.n - 1;
  return post.slides[index]?.kind === at.kind ? index : null;
}
