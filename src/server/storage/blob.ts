/** Vercel Blob uploads, scoped to one user per path prefix. */
import "server-only";
import { del, list, put } from "@vercel/blob";

import { env } from "@/lib/env";
import { allowedUploadTypes, maxUploadBytes } from "@/types/asset";

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

const missingToken =
  "File uploads need BLOB_READ_WRITE_TOKEN. Create a Vercel Blob store and add it to .env.local.";

function isAllowedType(type: string): type is (typeof allowedUploadTypes)[number] {
  return (allowedUploadTypes as readonly string[]).includes(type);
}

/** Strips anything that would let a filename escape the user's own prefix. */
function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80);
}

export async function uploadUserFile(userId: string, file: File): Promise<UploadResult> {
  if (!isAllowedType(file.type)) {
    return { ok: false, error: "Upload a PNG, JPEG, WebP, GIF or SVG." };
  }
  if (file.size > maxUploadBytes) {
    return { ok: false, error: `Files are limited to ${maxUploadBytes / 1024 / 1024}MB.` };
  }

  const token = env().BLOB_READ_WRITE_TOKEN;
  if (!token) return { ok: false, error: missingToken };

  const blob = await put(`users/${userId}/${crypto.randomUUID()}-${safeName(file.name)}`, file, {
    access: "public",
    contentType: file.type,
    token,
  });

  return { ok: true, url: blob.url };
}

/** Skips the upload checks: these bytes came from our own image model, not a user. */
export async function uploadGeneratedImage(
  userId: string,
  bytes: Buffer,
  contentType: string,
): Promise<UploadResult> {
  const token = env().BLOB_READ_WRITE_TOKEN;
  if (!token) return { ok: false, error: missingToken };

  const blob = await put(`users/${userId}/illustrations/${crypto.randomUUID()}.png`, bytes, {
    access: "public",
    contentType,
    token,
  });

  return { ok: true, url: blob.url };
}

/**
 * A finished download. A function's response is capped at 4.5 MB on Vercel and a post's PNGs are
 * far bigger, so the file goes to Blob and the browser downloads it from there. One per post:
 * the previous one is removed. The URL is unguessable and served as an attachment.
 */
export async function saveExport(
  userId: string,
  postId: string,
  name: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<string> {
  const token = env().BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error(missingToken);
  const prefix = `users/${userId}/exports/${postId}/`;
  const { blobs } = await list({ prefix, token });
  if (blobs.length)
    await del(
      blobs.map((b) => b.url),
      { token },
    );
  const blob = await put(`${prefix}${crypto.randomUUID()}/${safeName(name)}`, Buffer.from(bytes), {
    access: "public",
    contentType,
    addRandomSuffix: false,
    token,
  });
  return blob.downloadUrl;
}

/** The saved download of a deleted post. */
export async function deleteExports(userId: string, postId: string) {
  const token = env().BLOB_READ_WRITE_TOKEN;
  if (!token) return;
  const { blobs } = await list({ prefix: `users/${userId}/exports/${postId}/`, token });
  if (blobs.length)
    await del(
      blobs.map((b) => b.url),
      { token },
    );
}

export async function deleteUserFile(url: string) {
  // Without a token nothing was ever uploaded, so there is no blob to orphan.
  const token = env().BLOB_READ_WRITE_TOKEN;
  if (!token) return;
  await del(url, { token });
}
