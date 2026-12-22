// The checks before posting (spec 10). The browser measures each slide once its text is fitted;
// these turn the measurements into plain sentences, one per problem, in slide order.

import type { PostData, Template } from "./contract";

/** A slot's boxes in slide pixels. A slot drawn as several paragraphs has one box each. */
export type SlotBox = { x: number; y: number; width: number; height: number };

/** What the browser measured on one slide once its text was fitted. */
export type SlideReport = {
  overflow: string[];
  /** Required slots with nothing in them, drawn as placeholders. */
  empty: string[];
  /** Text slots whose type ends up too small to read on a phone. */
  small: string[];
  /** Photos shown bigger than they are, so they look soft. */
  lowRes: string[];
  boxes: Record<string, SlotBox[]>;
};

export type CheckKind = "empty" | "overflow" | "small" | "lowRes";

export type Check = { slide: number; slot: string; kind: CheckKind; text: string };

/** What each kind of check confirms when nothing fails it, for the list of what passed. */
export const checkPasses: Record<CheckKind, string> = {
  empty: "Every required slot is filled",
  overflow: "All text fits",
  small: "Text is big enough to read on a phone",
  lowRes: "Photos are sharp at full size",
};

export function slideChecks(
  template: Template,
  post: PostData,
  reports: (SlideReport | undefined)[],
): Check[] {
  return post.slides.flatMap((slide, i) => {
    const report = reports[i];
    const kind = template.kinds[slide.kind];
    if (!report || !kind) return [];
    const label = (slot: string) => kind.slots[slot]?.label ?? slot;
    const at = (kind: CheckKind, slot: string, text: string): Check => ({
      slide: i,
      slot,
      kind,
      text,
    });
    return [
      ...report.empty.map((s) => at("empty", s, `${label(s)} is empty.`)),
      ...report.overflow.map((s) =>
        at("overflow", s, `${label(s)} does not fit, even at the smallest size.`),
      ),
      ...report.small
        .filter((s) => !report.overflow.includes(s))
        .map((s) => at("small", s, `${label(s)} is small to read on a phone.`)),
      ...report.lowRes.map((s) =>
        at("lowRes", s, `${label(s)} may look soft. A larger photo is sharper.`),
      ),
    ];
  });
}
