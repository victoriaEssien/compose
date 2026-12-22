import { z } from "zod";

// What the model returns (spec 6.1). Lists of pairs rather than maps, because a JSON schema for a
// map with model-chosen keys is something structured output handles poorly. Every list is
// required, so an empty answer is explicit.

export const placementSchema = z.object({
  slides: z
    .array(
      z.object({
        kind: z.string().describe("The slide kind's id, from the template."),
        texts: z
          .array(
            z.object({
              slot: z.string().describe("A text slot's id."),
              text: z.string().describe("Copied exactly from the notes, character for character."),
            }),
          )
          .describe("Text slots you fill. Leave out a slot nothing in the notes belongs in."),
        photos: z
          .array(
            z.object({
              slot: z.string().describe("A photo slot's id."),
              photo: z.string().describe("A photo's id, such as p1."),
            }),
          )
          .describe("Photo slots you fill."),
        options: z
          .array(
            z.object({
              option: z.string().describe("An option's id."),
              choice: z.string().describe("One of that option's choice ids."),
            }),
          )
          .describe("Options the notes ask for. Leave out the rest."),
      }),
    )
    .describe("One entry per slide, in the template's order."),
  instructions: z
    .array(
      z.object({
        quote: z.string().describe("The instruction, copied exactly from the notes."),
        effect: z.string().describe("What you did about it, in a few plain words."),
      }),
    )
    .describe("Parts of the notes that are directions to you rather than text for the post."),
  leftovers: z
    .array(z.string())
    .describe(
      "Text from the notes you did not place and that is not an instruction, copied exactly.",
    ),
  mismatches: z
    .array(z.string())
    .describe(
      "Short sentences to the person about content that does not match itself or the template.",
    ),
});

export type Placement = z.infer<typeof placementSchema>;

/** A photo the user added, as placement sees it. */
export type PlacementPhoto = { id: string; name: string; url: string };

/** The note shown beside the filled slides (spec 6.3). Every quote in it is the notes' own text. */
export type PlacementNote = {
  instructions: { quote: string; effect: string }[];
  /** Text from the notes that is on no slide. */
  leftovers: string[];
  mismatches: string[];
  /** Pieces the model placed that were not word for word, and so were left out. */
  rejected: { slide: number; slot: string; text: string }[];
  /** File names of the photos no slot uses, as the person knows them. */
  unusedPhotos: string[];
  model: string;
};
