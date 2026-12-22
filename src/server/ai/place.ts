/** Placement (spec 6): the user's notes and photos into a template, word for word. */
import "server-only";

import { env } from "@/lib/env";
import { assemble, type Assembled } from "@/placement/assemble";
import {
  PLACEMENT_PROMPT_VERSION,
  PLACEMENT_SYSTEM,
  photoLabel,
  placementRequest,
} from "@/placement/prompt";
import { type PlacementNote, type PlacementPhoto, placementSchema } from "@/placement/schema";
import type { PostData, Template } from "@/slides/contract";
import { anthropicProvider, placementProviderName } from "./anthropic";
import { openAiProvider } from "./openai";
import type { AiProvider } from "./provider";
import { generateStructured } from "./structured";

const score = (a: Assembled) => a.problems.length + a.note.rejected.length;

/**
 * One placement, and one retry when anything had to be rejected, with the reasons. Whichever is
 * cleaner is kept; anything still rejected stays out of the slides and is listed in the note.
 */
export async function placeNotes(
  input: { template: Template; notes: string; photos: PlacementPhoto[] },
  provider?: AiProvider,
): Promise<{ post: PostData; note: PlacementNote }> {
  const { template, notes, photos } = input;
  const which = placementProviderName();
  const ai = provider ?? (which === "anthropic" ? anthropicProvider() : openAiProvider());
  const model = which === "anthropic" ? env().ANTHROPIC_MODEL : env().OPENAI_MODEL;
  const request = placementRequest(template, notes, photos);
  const images = photos.map((photo) => ({ label: photoLabel(photo), url: photo.url }));

  const ask = async (feedback?: string) =>
    assemble(
      template,
      notes,
      photos,
      await generateStructured(ai, {
        name: PLACEMENT_PROMPT_VERSION,
        system: PLACEMENT_SYSTEM,
        user: feedback ? `${request}\n\n${feedback}` : request,
        schema: placementSchema,
        images,
      }),
    );

  let best = await ask();
  if (best.problems.length > 0) {
    const retry = await ask(
      [
        "A previous placement of these notes had these problems, so those pieces were left out:",
        ...best.problems.map((problem) => `- ${problem}`),
        "Place the notes again. Copy every piece from the notes exactly.",
      ].join("\n"),
    );
    if (score(retry) <= score(best)) best = retry;
  }

  return { post: best.post, note: { ...best.note, model } };
}
