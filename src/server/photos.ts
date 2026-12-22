/** A photo for a slide: stored, added to the asset library (spec 9) and described for the post. */
import "server-only";

import type { PostPhoto } from "@/types/photo";
import { createAsset } from "./assets";
import { uploadUserFile } from "./storage/blob";

export type PhotoUpload = { ok: true; photo: PostPhoto } | { ok: false; error: string };

/** Reads one photo the browser has already resized, with its size, from a form. */
export async function savePhotoUpload(userId: string, form: FormData): Promise<PhotoUpload> {
  const file = form.get("file");
  const width = Number(form.get("width"));
  const height = Number(form.get("height"));
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a photo." };
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    return { ok: false, error: "That photo could not be read." };
  }

  const upload = await uploadUserFile(userId, file);
  if (!upload.ok) return { ok: false, error: upload.error };
  const name = file.name.slice(0, 120);
  const asset = await createAsset({ userId, name, type: "photo", url: upload.url });
  return { ok: true, photo: { id: asset.id, url: upload.url, name, width, height } };
}
