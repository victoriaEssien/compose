// What the editor can do to a post (spec 7), as pure functions from one post to the next. Each one
// keeps the post valid for its template: fixed slides stay put and repeated slides stay within
// their limits, so the editor never has to check.

import type { ImageValue, Nudge, PostData, SlideData, Template } from "./contract";
import { blankSlide, variantFor } from "./post";

function withSlides(post: PostData, slides: SlideData[]): PostData {
  return { ...post, slides };
}

function replaceSlide(post: PostData, index: number, slide: SlideData): PostData {
  return withSlides(
    post,
    post.slides.map((s, i) => (i === index ? slide : s)),
  );
}

/** The repeated step, and where its slides sit in the post. */
export function repeatGroup(template: Template, post: PostData) {
  const step = template.sequence.find((s) => s.repeat);
  if (!step?.repeat) return null;
  const indices = post.slides.flatMap((s, i) => (s.kind === step.kind ? [i] : []));
  if (!indices.length) return null;
  return {
    kind: step.kind,
    item: step.repeat.item,
    min: step.repeat.min,
    max: step.repeat.max,
    start: indices[0],
    end: indices[indices.length - 1],
    count: indices.length,
  };
}

export function isRepeated(template: Template, post: PostData, index: number) {
  const group = repeatGroup(template, post);
  return Boolean(group && index >= group.start && index <= group.end);
}

/**
 * Sets a text slot exactly as typed, or a photo. Empty text removes the value, which is what an
 * empty slot is. A single-line slot gets no line breaks.
 */
export function setSlot(
  template: Template,
  post: PostData,
  index: number,
  slot: string,
  value: string | ImageValue | null,
): PostData {
  const slide = post.slides[index];
  const def = template.kinds[slide.kind]?.slots[slot];
  if (!def) return post;
  const slots = { ...slide.slots };
  if (value === null) delete slots[slot];
  else if (typeof value === "string") {
    const text = def.type === "text" && !def.multiline ? value.replace(/\r?\n/g, " ") : value;
    if (def.type !== "text" || !text.trim()) delete slots[slot];
    else slots[slot] = text;
  } else if (def.type === "image") slots[slot] = value;
  return replaceSlide(post, index, { ...slide, slots });
}

export function setVariant(template: Template, post: PostData, index: number, variant: string) {
  const slide = post.slides[index];
  if (!template.kinds[slide.kind]?.variants.some((v) => v.id === variant)) return post;
  return replaceSlide(post, index, { ...slide, variant });
}

export function setOption(
  template: Template,
  post: PostData,
  index: number,
  option: string,
  choice: string,
) {
  const slide = post.slides[index];
  const def = template.kinds[slide.kind]?.options?.[option];
  if (!def?.choices.some((c) => c.id === choice)) return post;
  return replaceSlide(post, index, { ...slide, options: { ...slide.options, [option]: choice } });
}

export function setDecoration(
  template: Template,
  post: PostData,
  index: number,
  decoration: string,
  shown: boolean,
) {
  const slide = post.slides[index];
  if (!template.kinds[slide.kind]?.decorations.some((d) => d.id === decoration)) return post;
  const hidden = slide.hidden.filter((d) => d !== decoration);
  return replaceSlide(post, index, { ...slide, hidden: shown ? hidden : [...hidden, decoration] });
}

/** Moves or turns a slot within what it allows. A nudge back to nothing is removed. */
export function setNudge(
  template: Template,
  post: PostData,
  index: number,
  slot: string,
  nudge: Nudge,
) {
  const slide = post.slides[index];
  const limit = template.kinds[slide.kind]?.slots[slot]?.nudge;
  if (!limit) return post;
  const clamp = (v: number, m: number) => Math.round(Math.max(-m, Math.min(m, v)));
  const next = {
    x: clamp(nudge.x, limit.move),
    y: clamp(nudge.y, limit.move),
    rotate: clamp(nudge.rotate, limit.rotate),
  };
  const nudges = { ...slide.nudges };
  if (next.x || next.y || next.rotate) nudges[slot] = next;
  else delete nudges[slot];
  return replaceSlide(post, index, { ...slide, nudges });
}

/**
 * A blank repeated slide after `after` (or at the end of the group), with the same decorations
 * switched off as the group's last slide. Returns its index.
 */
export function addItem(template: Template, post: PostData, after?: number) {
  const group = repeatGroup(template, post);
  if (!group || group.count >= group.max) return null;
  const kind = template.kinds[group.kind];
  const at =
    after !== undefined && after >= group.start && after <= group.end ? after + 1 : group.end + 1;
  const slide = blankSlide(kind, variantFor(kind, group.count));
  const like = post.slides[group.end];
  if (like) slide.hidden = [...like.hidden];
  const slides = [...post.slides];
  slides.splice(at, 0, slide);
  return { post: withSlides(post, slides), index: at };
}

/** A copy of a repeated slide right after it. Returns the copy's index. */
export function duplicateSlide(template: Template, post: PostData, index: number) {
  const group = repeatGroup(template, post);
  if (!group || !isRepeated(template, post, index) || group.count >= group.max) return null;
  const slides = [...post.slides];
  slides.splice(index + 1, 0, structuredClone(post.slides[index]));
  return { post: withSlides(post, slides), index: index + 1 };
}

export function removeSlide(template: Template, post: PostData, index: number) {
  const group = repeatGroup(template, post);
  if (!group || !isRepeated(template, post, index) || group.count <= group.min) return null;
  return withSlides(
    post,
    post.slides.filter((_, i) => i !== index),
  );
}

/** Moves a repeated slide to another place among the repeated slides. */
export function moveSlide(template: Template, post: PostData, from: number, to: number) {
  const group = repeatGroup(template, post);
  if (!group || !isRepeated(template, post, from)) return null;
  const target = Math.max(group.start, Math.min(group.end, to));
  if (target === from) return null;
  const slides = [...post.slides];
  const [slide] = slides.splice(from, 1);
  slides.splice(target, 0, slide);
  return { post: withSlides(post, slides), index: target };
}

/** Every photo on the post's slides. */
export function photosOnSlides(post: PostData): Set<string> {
  return new Set(
    post.slides.flatMap((slide) =>
      Object.values(slide.slots).flatMap((v) => (typeof v === "object" ? [v.src] : [])),
    ),
  );
}

/** The post with a deleted photo taken off every slot that showed it; the same post if none did. */
export function withoutPhoto(post: PostData, src: string): PostData {
  if (!photosOnSlides(post).has(src)) return post;
  return withSlides(
    post,
    post.slides.map((slide) => ({
      ...slide,
      slots: Object.fromEntries(
        Object.entries(slide.slots).filter(([, v]) => typeof v !== "object" || v.src !== src),
      ),
    })),
  );
}
