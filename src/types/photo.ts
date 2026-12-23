/** Photos added to a post (spec 5 and 13). Each is also in the user's asset library. */
import { z } from "zod";

export const postPhotoSchema = z.object({
  /** The asset's id. */
  id: z.string(),
  url: z.url(),
  name: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export type PostPhoto = z.infer<typeof postPhotoSchema>;

/** An earlier upload, offered for a new post or a slot, with how many posts use it. */
export type LibraryPhoto = { id: string; url: string; name: string; uses: number };
