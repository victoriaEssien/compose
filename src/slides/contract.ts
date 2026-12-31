// The template contract (spec section 4.1). A template is code: slide kinds with named slots,
// layout variants, options and decorations. A post is data: which template and version, and for
// each slide its kind, variant and the user's slot values. Placement (spec 6) and the editor
// (spec 7) only ever produce post data; templates decide how it looks.

import type { CSSProperties, ReactElement } from "react";
import { z } from "zod";

import type { SlideSize } from "./document";
import type { SlideTheme } from "./theme";

export type Choice = { id: string; label: string };

type SlotBase = {
  label: string;
  /** What belongs here. Shown in an empty slot and given to placement. */
  hint: string;
  /** An empty required slot shows a placeholder and is flagged. An empty optional one disappears. */
  required: boolean;
  /** How far the user may move it (px) and turn it (degrees). Absent: it stays put. */
  nudge?: { move: number; rotate: number };
};

export type TextSlotDef = SlotBase & {
  type: "text";
  /** Line breaks in the value start new paragraphs. */
  multiline: boolean;
  /**
   * Rough capacity in characters, for placement: up to `fits` at full size, up to `max` with the
   * type at its smallest. The browser measures the real fit (`fit.ts`).
   */
  chars: { fits: number; max: number };
};

export type ImageSlotDef = SlotBase & {
  type: "image";
  /** Width over height of the frame the photo is cropped to. */
  aspect: number;
};

export type SlotDef = TextSlotDef | ImageSlotDef;

export type OptionDef = { label: string; choices: Choice[]; default: string };

export type SlideKind = {
  id: string;
  label: string;
  slots: Record<string, SlotDef>;
  /** Layouts of the same content. Repeated slides cycle through them unless the user picks one. */
  variants: Choice[];
  options?: Record<string, OptionDef>;
  /** Marks the template draws, all on by default. Each can be turned off. */
  decorations: Choice[];
  render: (ctx: SlideContext) => ReactElement;
};

export type SequenceStep = {
  kind: string;
  /** One slide per item, such as one per book. */
  repeat?: { min: number; max: number; item: string };
};

/** A template whose slides the person picks one at a time: any of its kinds, in any order. */
export type FreeShape = {
  max: number;
  /** What a new post starts with. */
  start: string[];
  /** The kinds to pick from, in the order the picker shows them, each with its name there. */
  groups: { label: string; kinds: Choice[] }[];
  /** Kinds that each hold one numbered item, such as a book: what "No. 2" and "all three" count. */
  items: string[];
  /** When a slide changes kind, a slot the new kind lacks hands its value to this one. */
  carry: Record<string, string>;
};

export type Template = {
  id: string;
  /** Bumped whenever a change would move or restyle existing posts. Slides pin the version. */
  version: number;
  name: string;
  description: string;
  format: SlideSize;
  /** The slides in order. Empty when the template is free. */
  sequence: SequenceStep[];
  free?: FreeShape;
  kinds: Record<string, SlideKind>;
};

export const imageValueSchema = z.object({
  src: z.string().min(1),
  /** The point kept in frame when cropping, 0 to 1 from the top left. */
  focus: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
});

export const nudgeSchema = z.object({ x: z.number(), y: z.number(), rotate: z.number() });

export const slideDataSchema = z.object({
  kind: z.string(),
  variant: z.string(),
  /** Text exactly as the user wrote it, or a photo. A missing key is an empty slot. */
  slots: z.record(z.string(), z.union([z.string(), imageValueSchema])),
  options: z.record(z.string(), z.string()).default({}),
  /** Decorations turned off. */
  hidden: z.array(z.string()).default([]),
  nudges: z.record(z.string(), nudgeSchema).default({}),
});

export const postDataSchema = z.object({
  template: z.object({ id: z.string(), version: z.number().int().positive() }),
  slides: z.array(slideDataSchema).min(1),
});

export type ImageValue = z.infer<typeof imageValueSchema>;
export type Nudge = z.infer<typeof nudgeSchema>;
export type SlideData = z.infer<typeof slideDataSchema>;
export type PostData = z.infer<typeof postDataSchema>;

/** Everything a slide kind's renderer gets. Slot text arrives ready for display. */
export type SlideContext = {
  theme: SlideTheme;
  format: SlideSize;
  kind: SlideKind;
  variant: string;
  slideNo: number;
  slideCount: number;
  /** Position among the repeated slides (1 for the first book) and how many there are. */
  itemNo: number;
  itemCount: number;
  option: (id: string) => string;
  /** Whether to draw a decoration: declared by the kind and not turned off. */
  shows: (decoration: string) => boolean;
  /** Display text: curly quotes, otherwise exactly as written. Empty string when the slot is empty. */
  text: (slot: string) => string;
  image: (slot: string) => ImageValue | undefined;
  /** The user's nudge for a slot, clamped to what the slot allows, as CSS to spread on it. */
  nudge: (slot: string) => CSSProperties;
};
