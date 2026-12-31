"use server";

import { z } from "zod";

import { AiError } from "@/server/ai/structured";
import { requireUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { placeNotes } from "@/server/ai/place";
import { type PhotoUpload, savePhotoUpload } from "@/server/photos";
import { createSlidePost, documentProblems, isOwnPhoto } from "@/server/slide-posts";
import type { PostData, Template } from "@/slides/contract";
import { newPost, withDecorationLevel, withKinds } from "@/slides/post";
import { latestTemplate } from "@/slides/registry";
import { type PostPhoto, postPhotoSchema } from "@/types/photo";

/** One photo, already resized in the browser. It goes into the asset library too. */
export async function uploadPhotoAction(formData: FormData): Promise<PhotoUpload> {
  const userId = await requireUserId();
  return savePhotoUpload(userId, formData);
}

const createSchema = z.object({
  templateId: z.string(),
  notes: z.string().max(20_000),
  photos: z.array(postPhotoSchema).max(24),
  mode: z.enum(["place", "hand"]),
  /** The slides picked for a free template, in order. */
  slides: z.array(z.string()).max(20).optional(),
});

export type CreatePostResult = { ok: true; postId: string } | { ok: false; error: string };

/** Fills image slots across the slides in order: what "fill in by hand" starts from. */
function photosInOrder(template: Template, document: PostData, photos: PostPhoto[]): PostData {
  const queue = [...photos];
  for (const slide of document.slides) {
    for (const [id, slot] of Object.entries(template.kinds[slide.kind].slots)) {
      const next = slot.type === "image" ? queue.shift() : undefined;
      if (next) slide.slots[id] = { src: next.url };
    }
  }
  return document;
}

export async function createPostAction(input: unknown): Promise<CreatePostResult> {
  const userId = await requireUserId();
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something in the form could not be read." };
  const { templateId, mode, photos } = parsed.data;
  const notes = parsed.data.notes.replace(/\r\n?/g, "\n");

  const template = latestTemplate(templateId);
  if (!template) return { ok: false, error: "That template is not available." };
  // A free template is placed into, and starts with, exactly the slides that were picked.
  const picked = parsed.data.slides ?? [];
  if (
    template.free &&
    (!picked.length ||
      picked.length > template.free.max ||
      picked.some((kind) => !template.kinds[kind]))
  ) {
    return { ok: false, error: "Pick your slides first." };
  }
  const shaped = template.free ? withKinds(template, picked) : template;
  // Earlier uploads arrive by URL, and placement hands every photo to the model.
  if (photos.some((photo) => !isOwnPhoto(userId, photo.url))) {
    return { ok: false, error: "Those photos could not be used. Upload them again." };
  }
  if (mode === "place" && !notes.trim()) {
    return { ok: false, error: "Add your notes first, or fill the slides in by hand." };
  }

  let document: PostData;
  let placement = null;
  if (mode === "place") {
    try {
      const placed = await placeNotes({
        template: shaped,
        notes,
        photos: photos.map((photo, i) => ({ id: `p${i + 1}`, name: photo.name, url: photo.url })),
      });
      document = placed.post;
      placement = placed.note;
    } catch (error) {
      console.error("[place]", error);
      return {
        ok: false,
        error:
          error instanceof AiError && error.message.includes("declined")
            ? "Compose could not place these notes. Your notes are still here; you can fill the slides in by hand."
            : "Placing your notes did not work this time. Your notes are still here; try again, or fill the slides in by hand.",
      };
    }
  } else {
    const items = Math.max(1, photos.length);
    document = photosInOrder(shaped, newPost(shaped, items), photos);
  }

  document = withDecorationLevel(template, document, (await loadSlideTheme(userId)).decoration);

  const problems = documentProblems(userId, document, template);
  if (problems.length) {
    console.error("[create]", problems);
    return { ok: false, error: "Those photos could not be used. Upload them again." };
  }

  const postId = await createSlidePost({ userId, template, notes, photos, document, placement });
  return { ok: true, postId };
}
