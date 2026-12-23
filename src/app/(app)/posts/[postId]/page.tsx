import { notFound, redirect } from "next/navigation";

import { requireUserId } from "@/server/auth";
import { isSlidePost } from "@/server/slide-posts";

/** Old links to a post open its editor. */
export default async function Page({ params }: { params: Promise<{ postId: string }> }) {
  const userId = await requireUserId();
  const { postId } = await params;
  if (await isSlidePost(userId, postId)) redirect(`/posts/${postId}/edit`);
  notFound();
}
