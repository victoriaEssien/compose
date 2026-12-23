"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUserId } from "@/server/auth";
import { deletePost } from "@/server/posts";
import { deleteExports } from "@/server/storage/blob";

export type DeletePostResult = { ok: true } | { ok: false; error: string };

export async function deletePostAction(postId: unknown): Promise<DeletePostResult> {
  const userId = await requireUserId();
  const id = z.uuid().safeParse(postId);
  if (!id.success || !(await deletePost(userId, id.data))) {
    return { ok: false, error: "This post is already gone." };
  }
  // The post is gone either way; a leftover download only costs storage.
  await deleteExports(userId, id.data).catch((error) =>
    console.error("[posts] could not remove the saved download", error),
  );
  revalidatePath("/dashboard");
  return { ok: true };
}
