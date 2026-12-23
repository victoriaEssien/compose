/** Post reads and writes (spec sections 21 and 26). */
import "server-only";
import { and, desc, eq, isNotNull, ne, sql } from "drizzle-orm";

import { db } from "./db/client";
import { post } from "./db/schema";

// Posts made with a template. Posts from the first version of Compose have no template, cannot be
// opened any more, and are left out.
const made = isNotNull(post.templateId);

/** Everything past the draft stage, so the dashboard does not list a post twice. */
export async function listRecentPosts(userId: string, limit = 6) {
  return db()
    .select()
    .from(post)
    .where(and(eq(post.userId, userId), made, ne(post.status, "draft")))
    .orderBy(desc(post.updatedAt))
    .limit(limit);
}

export async function listDrafts(userId: string, limit = 6) {
  return db()
    .select()
    .from(post)
    .where(and(eq(post.userId, userId), made, eq(post.status, "draft")))
    .orderBy(desc(post.updatedAt))
    .limit(limit);
}

/** Deletes a post. Its photos stay in the asset library. */
export async function deletePost(userId: string, postId: string): Promise<boolean> {
  const rows = await db()
    .delete(post)
    .where(and(eq(post.id, postId), eq(post.userId, userId)))
    .returning({ id: post.id });
  return rows.length > 0;
}

/** coalesce keeps the first download stamped. */
export async function markExported(userId: string, postId: string) {
  await db()
    .update(post)
    .set({ status: "exported", firstExportedAt: sql`coalesce(${post.firstExportedAt}, now())` })
    .where(and(eq(post.id, postId), eq(post.userId, userId)));
}
