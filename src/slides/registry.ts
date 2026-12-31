import { bookRecap } from "./book-recap";
import type { Template } from "./contract";
import { conversationStarter } from "./conversation";
import { buildYourOwn } from "./own";
import { pinBoard } from "./pin-board";
import { readerHumour } from "./reader-humour";
import { readingUpdate } from "./reading-update";
import { recommendations } from "./recommendations";
import { singleReview } from "./review";
import { sideBySide } from "./side-by-side";

/**
 * Every template version a post can be on. A version stays here for as long as posts use it: a
 * change that would move or restyle existing posts is a new version alongside the old one.
 */
export const templates: Template[] = [
  buildYourOwn,
  bookRecap,
  recommendations,
  readingUpdate,
  singleReview,
  sideBySide,
  pinBoard,
  readerHumour,
  conversationStarter,
];

export function getTemplate(id: string, version: number): Template | undefined {
  return templates.find((t) => t.id === id && t.version === version);
}

/** The newest version of each template: what new posts are made with. */
export const latestTemplates: Template[] = Object.values(
  templates.reduce<Record<string, Template>>((latest, template) => {
    const current = latest[template.id];
    if (!current || template.version > current.version) latest[template.id] = template;
    return latest;
  }, {}),
);

export function latestTemplate(id: string): Template | undefined {
  return latestTemplates.find((t) => t.id === id);
}

/** True when a post can have more than one slide. */
export function isCarousel(template: Template): boolean {
  return (
    Boolean(template.free) ||
    template.sequence.some((step) => step.repeat) ||
    template.sequence.length > 1
  );
}

/** "3 to 20 slides" or "3 slides", from the template's sequence. */
export function slideRange(template: Template): string {
  if (template.free) return `1 to ${template.free.max} slides`;
  const fixed = template.sequence.filter((step) => !step.repeat).length;
  const repeat = template.sequence.find((step) => step.repeat)?.repeat;
  if (!repeat) return fixed === 1 ? "1 slide" : `${fixed} slides`;
  return `${fixed + repeat.min} to ${fixed + repeat.max} slides`;
}

/** "Carousel, 3 to 20 slides" or "Single post", from the template's sequence. */
export function templateShape(template: Template): string {
  return isCarousel(template) ? `Carousel, ${slideRange(template)}` : "Single post";
}
