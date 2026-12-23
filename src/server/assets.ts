/** Asset library reads and writes (spec section 16). */
import "server-only";
import { and, desc, eq, isNotNull } from "drizzle-orm";

import type { AssetType } from "@/types/asset";
import type { LibraryPhoto } from "@/types/photo";
import { db } from "./db/client";
import { asset, post } from "./db/schema";
import { detachPhoto, isOwnPhoto } from "./slide-posts";
import { deleteUserFile } from "./storage/blob";

export async function listAssets(userId: string) {
  return db().select().from(asset).where(eq(asset.userId, userId)).orderBy(desc(asset.createdAt));
}

export async function createAsset(input: {
  userId: string;
  name: string;
  type: AssetType;
  url: string;
}) {
  const [row] = await db().insert(asset).values(input).returning();
  return row;
}

export async function renameAsset(userId: string, id: string, name: string) {
  await db()
    .update(asset)
    .set({ name })
    .where(and(eq(asset.id, id), eq(asset.userId, userId)));
}

/** The user's uploads that can go on a slide, newest first, each with how many posts use it. */
export async function listPhotoLibrary(userId: string): Promise<LibraryPhoto[]> {
  const [assets, posts] = await Promise.all([
    listAssets(userId),
    db()
      .select({ document: post.document, photos: post.photos })
      .from(post)
      .where(and(eq(post.userId, userId), isNotNull(post.document))),
  ]);
  const used = posts.map((p) => JSON.stringify([p.document, p.photos]));
  return assets
    .filter((a) => isOwnPhoto(userId, a.url))
    .map((a) => ({
      id: a.id,
      url: a.url,
      name: a.name,
      uses: used.filter((text) => text.includes(a.url)).length,
    }));
}

/**
 * Deletes the file from Blob too, so the store does not accumulate orphans. Posts that used it
 * lose it first: a slide pointing at a deleted file would stop the post from exporting.
 */
export async function removeAsset(userId: string, id: string) {
  const [row] = await db()
    .delete(asset)
    .where(and(eq(asset.id, id), eq(asset.userId, userId)))
    .returning();
  if (!row) return;

  await detachPhoto(userId, row.url);
  await deleteUserFile(row.url);
}

/** Slides store an assetId; the renderer needs the URL behind it. */
