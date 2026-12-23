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

export type CheckKind = "empty" | "overflow" | "small" | "lowRes" | "moved";

export type Check = { slide: number; slot: string; kind: CheckKind; text: string };

/** What each kind of check confirms when nothing fails it, for the list of what passed. */
export const checkPasses: Record<CheckKind, string> = {
  empty: "Every required slot is filled",
  overflow: "All text fits",
  small: "Text is big enough to read on a phone",
  lowRes: "Photos are sharp at full size",
  moved: "Moved elements clear the edges and each other",
};

/** On a 390px-wide phone a 1080px slide shows at about a third: 30px is about 11px there. */
export const SMALLEST_READABLE = 30;

/** How near the edge, in slide pixels, a moved element may come: about 1% of the slide. */
export const EDGE_MARGIN = 24;

function union(boxes: SlotBox[]): SlotBox {
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x, y, width: right - x, height: bottom - y };
}

function gap(box: SlotBox, size: { width: number; height: number }) {
  return Math.min(box.x, box.y, size.width - box.x - box.width, size.height - box.y - box.height);
}

function overlap(a: SlotBox, b: SlotBox) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
}

/**
 * Elements the user moved that ended up near the edge, or over another slot, when they were not
 * where the template put them. The template's own placement is never flagged.
 */
function movedChecks(
  template: Template,
  slide: PostData["slides"][number],
  report: SlideReport,
): { slot: string; text: string }[] {
  const kind = template.kinds[slide.kind];
  const label = (slot: string) => kind.slots[slot]?.label ?? slot;
  const found: { slot: string; text: string }[] = [];
  for (const [slot, nudge] of Object.entries(slide.nudges)) {
    const limit = kind.slots[slot]?.nudge;
    const boxes = report.boxes[slot];
    if (!limit || !boxes?.length || (nudge.x === 0 && nudge.y === 0 && nudge.rotate === 0))
      continue;
    const clamp = (v: number) => Math.max(-limit.move, Math.min(limit.move, v));
    const now = union(boxes);
    const before = { ...now, x: now.x - clamp(nudge.x), y: now.y - clamp(nudge.y) };

    const edge = gap(now, template.format);
    if (edge < EDGE_MARGIN && edge < gap(before, template.format)) {
      found.push({ slot, text: `${label(slot)} is close to the edge.` });
    }
    for (const [other, otherBoxes] of Object.entries(report.boxes)) {
      if (other === slot || !otherBoxes.length) continue;
      const box = union(otherBoxes);
      const covered = overlap(now, box);
      // A sliver is not worth a warning: a tenth of the smaller of the two.
      const worth = 0.1 * Math.min(now.width * now.height, box.width * box.height);
      if (covered > worth && overlap(before, box) <= worth) {
        found.push({ slot, text: `${label(slot)} covers ${label(other).toLowerCase()}.` });
      }
    }
  }
  return found;
}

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
      ...report.overflow.map((s) => at("overflow", s, `${label(s)} doesn’t fit.`)),
      ...report.small
        .filter((s) => !report.overflow.includes(s))
        .map((s) => at("small", s, `${label(s)} is small on a phone.`)),
      ...report.lowRes.map((s) => at("lowRes", s, `${label(s)} may look soft.`)),
      ...movedChecks(template, slide, report).map((m) => at("moved", m.slot, m.text)),
    ];
  });
}
