/** v2 posts (spec 13): a template, the notes as typed, the photos, and the slides as data. */
import "server-only";
import { and, desc, eq, isNotNull, ne, or, sql } from "drizzle-orm";

import { type PlacementNote, placementNoteSchema } from "@/placement/schema";
import { type PostData, postDataSchema, type Template } from "@/slides/contract";
import { withoutPhoto } from "@/slides/edit";
import { validatePost } from "@/slides/post";
import { getTemplate } from "@/slides/registry";
import type { PostPhoto } from "@/types/photo";
import { db } from "./db/client";
import { post } from "./db/schema";

export type SlidePost = {
  id: string;
  title: string;
  status: "draft" | "ready" | "exported";
  notes: string;
  template: Template;
  document: PostData;
  photos: PostPhoto[];
  placement: PlacementNote | null;
  updatedAt: Date;
};

/** The cover's title as typed, or the template's name while it is empty. */
export function postTitle(document: PostData, template: Template): string {
  const title = document.slides[0]?.slots.title;
  return typeof title === "string" && title.trim()
    ? title.replace(/\s+/g, " ").trim().slice(0, 200)
    : template.name;
}

// Photos are the user's own uploads to Blob, or the drawn samples. Nothing else may be framed,
// because the editor loads it in the user's browser and export fetches it on the server.
const PHOTO_URL = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/users\/([^/]+)\//;

export function isOwnPhoto(userId: string, src: string) {
  return PHOTO_URL.exec(src)?.[1] === userId;
}

/** Everything wrong with a document for this user and template, in plain words. */
export function documentProblems(userId: string, document: PostData, template: Template) {
  const problems = validatePost(document, template);
  document.slides.forEach((slide, i) => {
    for (const [slot, value] of Object.entries(slide.slots)) {
      if (typeof value === "string") {
        if (value.length > 2000) problems.push(`slide ${i + 1}: ${slot} is too long`);
        continue;
      }
      if (!isOwnPhoto(userId, value.src)) {
        problems.push(`slide ${i + 1}: ${slot} is not one of your photos`);
      }
    }
  });
  return problems;
}

export async function createSlidePost(args: {
  userId: string;
  template: Template;
  notes: string;
  photos: PostPhoto[];
  document: PostData;
  placement: PlacementNote | null;
}) {
  const [row] = await db()
    .insert(post)
    .values({
      userId: args.userId,
      title: postTitle(args.document, args.template),
      status: "draft",
      originalContent: args.notes,
      templateId: args.template.id,
      templateVersion: args.template.version,
      document: args.document,
      photos: args.photos,
      placement: args.placement,
    })
    .returning({ id: post.id });
  return row.id;
}

export async function loadSlidePost(userId: string, postId: string): Promise<SlidePost | null> {
  const [row] = await db()
    .select()
    .from(post)
    .where(and(eq(post.id, postId), eq(post.userId, userId), isNotNull(post.document)))
    .limit(1);
  if (!row?.document || !row.templateId || !row.templateVersion) return null;

  const template = getTemplate(row.templateId, row.templateVersion);
  const document = postDataSchema.safeParse(row.document);
  if (!template || !document.success) return null;

  return {
    id: row.id,
    title: row.title,
    status: row.status,
    notes: row.originalContent,
    template,
    document: document.data,
    photos: row.photos ?? [],
    placement: row.placement ? (placementNoteSchema.safeParse(row.placement).data ?? null) : null,
    updatedAt: row.updatedAt,
  };
}

/** Whether a post is a v2 post, so v1 links can send it to the right editor. */
export async function isSlidePost(userId: string, postId: string) {
  const [row] = await db()
    .select({ id: post.id })
    .from(post)
    .where(and(eq(post.id, postId), eq(post.userId, userId), isNotNull(post.document)))
    .limit(1);
  return Boolean(row);
}

/** Saves the slides and keeps the title in step with the cover. Refuses an invalid document. */
export async function saveSlideDocument(
  userId: string,
  postId: string,
  input: unknown,
): Promise<{ ok: true; updatedAt: Date } | { ok: false; error: string }> {
  const parsed = postDataSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "The slides could not be read." };

  const current = await loadSlidePost(userId, postId);
  if (!current) return { ok: false, error: "This post no longer exists." };
  const document = parsed.data;
  if (
    document.template.id !== current.template.id ||
    document.template.version !== current.template.version
  ) {
    return { ok: false, error: "The slides belong to a different template." };
  }
  const problems = documentProblems(userId, document, current.template);
  if (problems.length) return { ok: false, error: problems[0] };

  const [row] = await db()
    .update(post)
    .set({ document, title: postTitle(document, current.template) })
    .where(and(eq(post.id, postId), eq(post.userId, userId)))
    .returning({ updatedAt: post.updatedAt });
  return row ? { ok: true, updatedAt: row.updatedAt } : { ok: false, error: "Not saved." };
}

export async function addPostPhotos(userId: string, postId: string, photos: PostPhoto[]) {
  const current = await loadSlidePost(userId, postId);
  if (!current) return null;
  const known = new Set(current.photos.map((p) => p.id));
  const next = [...current.photos, ...photos.filter((p) => !known.has(p.id))];
  await db()
    .update(post)
    .set({ photos: next })
    .where(and(eq(post.id, postId), eq(post.userId, userId)));
  return next;
}

/** The user's other v2 posts, newest first, for seeing a new cover next to them. */
export async function otherSlidePosts(userId: string, postId: string, limit = 8) {
  const rows = await db()
    .select({ id: post.id, document: post.document })
    .from(post)
    .where(and(eq(post.userId, userId), ne(post.id, postId), isNotNull(post.document)))
    .orderBy(desc(post.updatedAt))
    .limit(limit);
  return rows.flatMap((row) => {
    const document = postDataSchema.safeParse(row.document);
    return document.success &&
      getTemplate(document.data.template.id, document.data.template.version)
      ? [{ id: row.id, document: document.data }]
      : [];
  });
}

/** Every post that used a deleted photo, without it: off its slides and out of its photos. */
export async function detachPhoto(userId: string, url: string) {
  const rows = await db()
    .select({ id: post.id, document: post.document, photos: post.photos })
    .from(post)
    .where(
      and(
        eq(post.userId, userId),
        or(
          sql`strpos(${post.document}::text, ${url}) > 0`,
          sql`strpos(${post.photos}::text, ${url}) > 0`,
        ),
      ),
    );
  for (const row of rows) {
    const document = postDataSchema.safeParse(row.document);
    await db()
      .update(post)
      .set({
        document: document.success ? withoutPhoto(document.data, url) : row.document,
        photos: row.photos?.filter((photo) => photo.url !== url) ?? row.photos,
      })
      .where(and(eq(post.id, row.id), eq(post.userId, userId)));
  }
}
