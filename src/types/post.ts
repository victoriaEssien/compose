/**
 * Post statuses, and the shapes the first version of Compose stored on a post. The database still
 * holds those columns, so their types stay here; nothing writes them any more.
 */
import { z } from "zod";

import type { SlideSpec } from "./slide";

export const postTypes = [
  "educational",
  "tutorial",
  "project_showcase",
  "things_i_learned",
  "opinion",
  "tool_recommendation",
  "story",
] as const;

export const postStatuses = ["draft", "ready", "exported"] as const;
export const postStatusSchema = z.enum(postStatuses);
export type PostStatus = z.infer<typeof postStatusSchema>;

export type PostSpec = {
  postType: (typeof postTypes)[number];
  title: string;
  slideCount: number;
  slides: SlideSpec[];
};
