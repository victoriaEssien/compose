// From the model's placement to a post (spec 6). Nothing the model says reaches a slide unchecked:
// every text is located in the notes and stored as the notes' own text, every photo and option
// is checked against the template, and the slides follow the template's sequence whatever order
// the model used. What fails is left out and listed; anything left out of the slides is listed too.

import type { PostData, SlideData, SlideKind, Template } from "@/slides/contract";
import { blankSlide, variantFor } from "@/slides/post";
import type { Placement, PlacementNote, PlacementPhoto, SlideRef } from "./schema";
import { type Located, locate, overlaps, type Range, slotText, uncovered } from "./verbatim";

type RawSlide = Placement["slides"][number];
/** A slide as the model sent it, with its number in the model's list. */
type Raw = { slide: RawSlide; n: number };

export type Assembled = {
  post: PostData;
  note: Omit<PlacementNote, "model">;
  /** What a retry should fix, in words the model can act on. Empty when the placement was clean. */
  problems: string[];
};

const short = (text: string) => (text.length > 60 ? `${text.slice(0, 57)}...` : text);

/** Something on the slide to find it by after edits: its first text, else its first photo. */
function anchorOf(kind: SlideKind, slide: SlideData): string | null {
  const values = Object.keys(kind.slots).flatMap((id) => {
    const value = slide.slots[id];
    return value === undefined ? [] : [value];
  });
  const text = values.find((v): v is string => typeof v === "string");
  if (text) return text;
  const photo = values.find((v) => typeof v === "object");
  return typeof photo === "object" ? photo.src : null;
}

export function assemble(
  template: Template,
  notes: string,
  photos: PlacementPhoto[],
  placement: Placement,
): Assembled {
  const problems: string[] = [];
  /** By the model's slide number, or null for one assemble finds itself. */
  const mismatches: { text: string; n: number | null }[] = placement.mismatches
    .map((m) => ({ text: m.text.trim(), n: Math.round(m.slide) }))
    .filter((m) => m.text);
  const rejected: PlacementNote["rejected"] = [];
  const placed: Range[] = [];
  /** The post's slide number for each range in `placed`. */
  const placedOn: number[] = [];
  /** The model's slide numbers, to the post's. */
  const postSlide = new Map<number, number>();
  const used = new Set<string>();

  // Instructions first, so no slot can take one. A quote that is not in the notes is dropped: the
  // note only ever shows the person's own words back to them.
  const instructions: { quote: string; effect: string; n: number }[] = [];
  const instructionRanges: Range[] = [];
  for (const instruction of placement.instructions) {
    const found = locate(notes, instruction.quote, instructionRanges);
    if (!found) continue;
    instructionRanges.push(found);
    instructions.push({
      quote: found.text,
      effect: instruction.effect.trim(),
      n: Math.round(instruction.slide),
    });
  }

  const byKind = new Map<string, Raw[]>();
  placement.slides.forEach((raw, i) => {
    if (!template.kinds[raw.kind]) {
      problems.push(`slide ${i + 1} has the kind "${raw.kind}", which this template does not have`);
      return;
    }
    byKind.set(raw.kind, [...(byKind.get(raw.kind) ?? []), { slide: raw, n: i + 1 }]);
  });

  const slides: SlideData[] = [];

  function fill(kind: SlideKind, slide: SlideData, entry: Raw | undefined) {
    if (!entry) return;
    const raw = entry.slide;
    postSlide.set(entry.n, slides.length + 1);
    const at = `slide ${slides.length + 1} (${kind.id})`;

    for (const { slot, text } of raw.texts) {
      const def = kind.slots[slot];
      if (!def || def.type !== "text") {
        problems.push(`${at}: "${slot}" is not one of its text slots`);
        continue;
      }
      if (slide.slots[slot] !== undefined) {
        problems.push(`${at}: "${slot}" was filled twice`);
        continue;
      }
      const found = locate(notes, text, placed);
      if (!found) {
        rejected.push({ slide: slides.length + 1, slot, text });
        problems.push(
          `${at}, ${slot}: "${short(text)}" is not word for word in the notes. Copy the notes exactly, or leave the slot out`,
        );
        continue;
      }
      if (instructionRanges.some((range) => overlaps(range, found))) {
        rejected.push({ slide: slides.length + 1, slot, text });
        problems.push(`${at}, ${slot}: "${short(text)}" contains an instruction`);
        continue;
      }
      slide.slots[slot] = slotText(found.text, def.multiline);
      placed.push(found);
      placedOn.push(slides.length + 1);
    }

    for (const { slot, photo } of raw.photos) {
      const def = kind.slots[slot];
      const match = photos.find((p) => p.id === photo);
      if (!def || def.type !== "image") {
        problems.push(`${at}: "${slot}" is not one of its photo slots`);
      } else if (!match) {
        problems.push(`${at}, ${slot}: there is no photo "${photo}"`);
      } else if (slide.slots[slot] === undefined) {
        slide.slots[slot] = { src: match.url };
        used.add(match.id);
      }
    }

    for (const { option, choice } of raw.options) {
      const def = kind.options?.[option];
      if (!def || !def.choices.some((c) => c.id === choice)) {
        problems.push(`${at}: "${option}" cannot be "${choice}"`);
      } else {
        slide.options[option] = choice;
      }
    }
  }

  // A kind can be in the sequence more than once (slides the person picked), so each step takes
  // the model's next slides of its kind.
  const taken = new Map<string, number>();
  const take = (kind: string, count: number) => {
    const from = taken.get(kind) ?? 0;
    taken.set(kind, from + count);
    return (byKind.get(kind) ?? []).slice(from, from + count);
  };
  const made = new Map<string, number>();
  const blank = (kind: SlideKind) => {
    const n = made.get(kind.id) ?? 0;
    made.set(kind.id, n + 1);
    return blankSlide(kind, variantFor(kind, n));
  };

  for (const step of template.sequence) {
    const kind = template.kinds[step.kind];
    if (!step.repeat) {
      const slide = blank(kind);
      fill(kind, slide, take(step.kind, 1)[0]);
      slides.push(slide);
      continue;
    }
    const { min, max, item } = step.repeat;
    const raws = take(step.kind, Infinity);
    if (raws.length > max) {
      mismatches.push({
        text: `Your notes have ${raws.length} ${item}s. This template holds ${max}, so the rest are listed as not placed.`,
        n: null,
      });
    }
    const count = Math.min(max, Math.max(min, raws.length));
    for (let i = 0; i < count; i++) {
      const slide = blank(kind);
      fill(kind, slide, raws[i]);
      slides.push(slide);
    }
  }
  const extra = [...byKind].some(([kind, raws]) => raws.length > (taken.get(kind) ?? 0));
  if (extra && !template.sequence.some((step) => step.repeat)) {
    mismatches.push({
      text: "Your notes have more than these slides hold, so the rest are listed as not placed.",
      n: null,
    });
  }

  // The model's leftovers, then anything else no slot or instruction covers.
  // A "leftover" that is on a slide after all is not one.
  const leftovers: Located[] = [];
  for (const quote of placement.leftovers) {
    const taken = [...placed, ...leftovers];
    const found = locate(notes, quote, taken);
    if (found && !taken.some((range) => overlaps(range, found))) leftovers.push(found);
  }
  for (const missed of uncovered(notes, [...placed, ...instructionRanges, ...leftovers])) {
    leftovers.push(missed);
  }
  leftovers.sort((a, b) => a.start - b.start);

  const ref = (slide: number | undefined): SlideRef | null => {
    const data = slide ? slides[slide - 1] : undefined;
    if (!slide || !data) return null;
    return { n: slide, kind: data.kind, anchor: anchorOf(template.kinds[data.kind], data) };
  };
  // A leftover goes with the slide holding the text just before it in the notes.
  const near = (start: number) => {
    let best: number | undefined;
    let from = -1;
    placed.forEach((range, i) => {
      if (range.start <= start && range.start > from) {
        from = range.start;
        best = placedOn[i];
      }
    });
    return best;
  };

  return {
    post: { template: { id: template.id, version: template.version }, slides },
    note: {
      instructions: instructions.map(({ quote, effect, n }) => ({
        quote,
        effect,
        at: ref(postSlide.get(n)),
      })),
      leftovers: leftovers.map((l) => ({ text: l.text, at: ref(near(l.start)) })),
      mismatches: mismatches.map(({ text, n }) => ({
        text,
        at: ref(n === null ? undefined : postSlide.get(n)),
      })),
      rejected,
      unusedPhotos: photos.filter((p) => !used.has(p.id)).map((p) => p.name),
    },
    problems,
  };
}
