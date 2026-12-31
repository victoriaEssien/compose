import type { CSSProperties } from "react";

import type {
  ImageValue,
  PostData,
  SlideContext,
  SlideData,
  SlideKind,
  Template,
} from "./contract";
import { curlyQuotes } from "./text";
import { type DecorationLevel, decorationsOff, type SlideTheme } from "./theme";

/** A slide of `kind` with nothing in it yet and every option at its default. */
export function blankSlide(kind: SlideKind, variant: string): SlideData {
  const options = Object.fromEntries(
    Object.entries(kind.options ?? {}).map(([id, option]) => [id, option.default]),
  );
  return { kind: kind.id, variant, slots: {}, options, hidden: [], nudges: {} };
}

/** The layout a repeated slide gets by default: neighbours alternate. */
export function variantFor(kind: SlideKind, index: number): string {
  return kind.variants[index % kind.variants.length].id;
}

/**
 * A free template seen as a fixed one with these slides, each once: what placement and a new post
 * work from once the person has picked their slides.
 */
export function withKinds(template: Template, kinds: string[]): Template {
  return { ...template, free: undefined, sequence: kinds.map((kind) => ({ kind })) };
}

/**
 * An empty post with `items` repeated slides, ready to fill by hand or by placement. A free
 * template starts with its `start` slides. A kind's slides alternate their layouts.
 */
export function newPost(template: Template, items = 1): PostData {
  if (template.free) return newPost(withKinds(template, template.free.start));
  const seen = new Map<string, number>();
  const slides = template.sequence.flatMap((step) => {
    const kind = template.kinds[step.kind];
    const count = step.repeat ? Math.min(step.repeat.max, Math.max(step.repeat.min, items)) : 1;
    return Array.from({ length: count }, () => {
      const n = seen.get(kind.id) ?? 0;
      seen.set(kind.id, n + 1);
      return blankSlide(kind, variantFor(kind, n));
    });
  });
  return { template: { id: template.id, version: template.version }, slides };
}

/**
 * The post with the ornaments its brand's decoration level leaves off switched off on every slide.
 * For new posts and previews only: a saved post keeps the switches its slides have.
 */
export function withDecorationLevel(
  template: Template,
  post: PostData,
  level: DecorationLevel,
): PostData {
  const off = decorationsOff[level];
  if (!off.length) return post;
  return {
    ...post,
    slides: post.slides.map((slide) => {
      const kind = template.kinds[slide.kind];
      const add = kind.decorations.map((d) => d.id).filter((id) => off.includes(id));
      return { ...slide, hidden: [...new Set([...slide.hidden, ...add])] };
    }),
  };
}

/** Everything wrong with a post for its template, in plain words. Empty when it is valid. */
export function validatePost(post: PostData, template: Template): string[] {
  const problems: string[] = [];
  if (post.template.id !== template.id || post.template.version !== template.version) {
    problems.push(
      `post is for ${post.template.id}@${post.template.version}, not ${template.id}@${template.version}`,
    );
  }

  if (template.free && post.slides.length > template.free.max) {
    problems.push(`has ${post.slides.length} slides, at most ${template.free.max}`);
  }
  let i = template.free ? post.slides.length : 0;
  for (const step of template.sequence) {
    let count = 0;
    while (i < post.slides.length && post.slides[i].kind === step.kind) {
      count++;
      i++;
      if (!step.repeat) break;
    }
    const [min, max] = step.repeat ? [step.repeat.min, step.repeat.max] : [1, 1];
    if (count < min || count > max) {
      problems.push(
        step.repeat
          ? `needs ${min} to ${max} ${step.kind} slides, has ${count}`
          : `needs one ${step.kind} slide here`,
      );
    }
  }
  if (i < post.slides.length)
    problems.push(`slide ${i + 1} (${post.slides[i].kind}) is out of order`);

  post.slides.forEach((slide, n) => {
    const at = `slide ${n + 1}`;
    const kind = template.kinds[slide.kind];
    if (!kind) {
      problems.push(`${at}: unknown kind ${slide.kind}`);
      return;
    }
    if (!kind.variants.some((v) => v.id === slide.variant)) {
      problems.push(`${at}: unknown variant ${slide.variant}`);
    }
    for (const [id, value] of Object.entries(slide.options)) {
      const option = kind.options?.[id];
      if (!option) problems.push(`${at}: unknown option ${id}`);
      else if (!option.choices.some((c) => c.id === value)) {
        problems.push(`${at}: ${id} cannot be ${value}`);
      }
    }
    for (const id of slide.hidden) {
      if (!kind.decorations.some((d) => d.id === id))
        problems.push(`${at}: unknown decoration ${id}`);
    }
    for (const [id, value] of Object.entries(slide.slots)) {
      const def = kind.slots[id];
      if (!def) problems.push(`${at}: unknown slot ${id}`);
      else if (def.type === "text" && typeof value !== "string") {
        problems.push(`${at}: ${id} takes text`);
      } else if (def.type === "image" && typeof value === "string") {
        problems.push(`${at}: ${id} takes a photo`);
      } else if (def.type === "text" && !def.multiline && (value as string).includes("\n")) {
        problems.push(`${at}: ${id} is a single line`);
      }
    }
    for (const id of Object.keys(slide.nudges)) {
      if (!kind.slots[id]?.nudge) problems.push(`${at}: ${id} cannot be moved`);
    }
  });
  return problems;
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** The render context for one slide of a post. */
export function slideContext(
  post: PostData,
  template: Template,
  theme: SlideTheme,
  index: number,
): SlideContext {
  const slide = post.slides[index];
  const kind = template.kinds[slide.kind];
  const itemKinds =
    template.free?.items ?? template.sequence.flatMap((step) => (step.repeat ? [step.kind] : []));
  const isItem = (s: SlideData) => itemKinds.includes(s.kind);
  const items = post.slides.filter(isItem);
  const itemNo = isItem(slide) ? post.slides.slice(0, index + 1).filter(isItem).length : 0;

  return {
    theme,
    format: template.format,
    kind,
    variant: slide.variant,
    slideNo: index + 1,
    slideCount: post.slides.length,
    itemNo,
    itemCount: items.length,
    option: (id) => slide.options[id] ?? kind.options?.[id]?.default ?? "",
    shows: (decoration) =>
      kind.decorations.some((d) => d.id === decoration) && !slide.hidden.includes(decoration),
    text: (id) => {
      const value = slide.slots[id];
      return typeof value === "string" ? curlyQuotes(value.trim()) : "";
    },
    image: (id) => {
      const value = slide.slots[id];
      return typeof value === "object" ? (value as ImageValue) : undefined;
    },
    nudge: (id): CSSProperties => {
      const nudge = slide.nudges[id];
      const limit = kind.slots[id]?.nudge;
      if (!nudge || !limit) return {};
      return {
        translate: `${clamp(nudge.x, limit.move)}px ${clamp(nudge.y, limit.move)}px`,
        rotate: `${clamp(nudge.rotate, limit.rotate)}deg`,
      };
    },
  };
}
