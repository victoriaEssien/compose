import type { SlotDef, Template } from "@/slides/contract";
import type { PlacementPhoto } from "./schema";

/** Bumped when the instructions change, so placements can be compared across versions. */
export const PLACEMENT_PROMPT_VERSION = "place.v2";

export const PLACEMENT_SYSTEM = `You place a person's own words and photos into a social media post template. You never write copy.

The rule: every piece of text you place is copied exactly from the person's notes, character for character, with the same spelling, capitals, punctuation, emoji, slang and typos. "The girl said" stays "The girl said", never "said by the girl". "lolll", "LOVED IT!!!" and 😭 stay exactly as typed. Never paraphrase, summarise, reorder words, correct, tidy, translate or add a word, and never drop emoji or punctuation from a piece. You choose which piece goes in which slot, and you may split the notes only between sentences or at line breaks. Code checks every piece against the notes and rejects anything that is not an exact copy.

What you decide:
- Which part of the notes goes in each slot. Each slot has a hint saying what belongs there and a rough capacity in characters. Prefer pieces that fit, but never cut a sentence short to make one fit.
- For a repeated slide, how many to make: one per item in the notes, such as one per book. Follow the content, not a title: if the title says five books and the notes describe four, make four slides and report the mismatch.
- Which photo goes in each photo slot. Match photos to items by what they show (such as the title on a book cover) and by file name. Use only the photos given. Use a photo twice only when the notes ask for it.
- Options, only when the notes ask for them.
- Which line, if any, goes in a handwritten slot: a short line of the person's own, often the last line of a reaction. A line placed there is not repeated in another slot.

Instructions: notes often contain directions to you rather than text for the post, such as "(i.e side by side)", "[thin book]" or "red string murder board background?". Never place an instruction on a slide. List each one, quoted exactly, with what you did about it.

Leave a slot out when nothing in the notes belongs there. Never fill a slot with your own words: an empty slot is shown to the person, which is the right outcome.

Report, besides the slides:
- leftovers: exact quotes of anything in the notes you did not place and that is not an instruction.
- mismatches: short plain sentences to the person about content that does not match itself or the template, such as "Your title says five books. Your notes have four." Never suggest new wording.

Give each instruction and mismatch the number of the slide in your slides list it is about, so the person can go straight to it, or 0 when it is about none.`;

function describeSlot(id: string, slot: SlotDef): string {
  const need = slot.required ? "required" : "optional";
  if (slot.type === "image") return `- ${id} (photo, ${need}): ${slot.label}. ${slot.hint}`;
  const lines = slot.multiline ? "line breaks allowed" : "one line";
  return `- ${id} (text, ${need}, ${lines}, fits about ${slot.chars.fits} characters, at most about ${slot.chars.max}): ${slot.label}. ${slot.hint}`;
}

/** The template as placement needs it: its slides in order, their slots, limits and options. */
export function describeTemplate(template: Template): string {
  const described = new Map<string, number>();
  const steps = template.sequence.map((step, n) => {
    const kind = template.kinds[step.kind];
    const count = step.repeat
      ? `repeated, one per ${step.repeat.item}, ${step.repeat.min} to ${step.repeat.max}`
      : "once";
    const first = described.get(kind.id);
    if (first)
      return `${n + 1}. Kind "${kind.id}" (${kind.label}), ${count}. Slots as slide ${first}.`;
    described.set(kind.id, n + 1);
    const slots = Object.entries(kind.slots).map(([id, slot]) => describeSlot(id, slot));
    const options = Object.entries(kind.options ?? {}).map(
      ([id, option]) =>
        `- ${id}: ${option.label}. Choices: ${option.choices.map((c) => `${c.id} (${c.label})`).join(", ")}. Default ${option.default}.`,
    );
    return [
      `${n + 1}. Kind "${kind.id}" (${kind.label}), ${count}.`,
      "Slots:",
      ...slots,
      ...(options.length ? ["Options:", ...options] : []),
    ].join("\n");
  });
  return [
    `Template: ${template.name}. ${template.description}`,
    "Slides, in order:",
    ...steps,
  ].join("\n");
}

export function placementRequest(
  template: Template,
  notes: string,
  photos: PlacementPhoto[],
): string {
  const photoList = photos.length
    ? photos.map((p) => `- ${p.id}: "${p.name}" (shown above, labelled ${p.id})`).join("\n")
    : "None.";
  return [
    describeTemplate(template),
    "",
    "Photos:",
    photoList,
    "",
    "The notes, exactly as the person wrote them, between the two lines of dashes:",
    "-----",
    notes,
    "-----",
    "",
    'Return one entry in "slides" per slide, in template order, each with "kind" set to its kind id.',
  ].join("\n");
}

/** The label each photo is introduced with, so the model can tell them apart. */
export function photoLabel(photo: PlacementPhoto): string {
  return `Photo ${photo.id}, "${photo.name}":`;
}
