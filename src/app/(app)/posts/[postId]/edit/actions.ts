"use server";

import { requireUserId } from "@/server/auth";
import { savePhotoUpload } from "@/server/photos";
import { addPostPhotos, saveSlideDocument } from "@/server/slide-posts";
import type { PostPhoto } from "@/types/photo";

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

export async function saveDocumentAction(postId: string, document: unknown): Promise<SaveResult> {
  const userId = await requireUserId();
  const result = await saveSlideDocument(userId, postId, document);
  return result.ok ? { ok: true, savedAt: result.updatedAt.toISOString() } : result;
}

export type AddPhotoResult =
  { ok: true; photo: PostPhoto; photos: PostPhoto[] } | { ok: false; error: string };

/** A photo uploaded in the editor joins the post's photos, ready for any slot. */
export async function addPhotoAction(postId: string, form: FormData): Promise<AddPhotoResult> {
  const userId = await requireUserId();
  const upload = await savePhotoUpload(userId, form);
  if (!upload.ok) return upload;
  const photos = await addPostPhotos(userId, postId, [upload.photo]);
  if (!photos) return { ok: false, error: "This post no longer exists." };
  return { ok: true, photo: upload.photo, photos };
}
