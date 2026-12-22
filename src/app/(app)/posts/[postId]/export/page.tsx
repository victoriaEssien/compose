import { notFound, redirect } from "next/navigation";

import { requireUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { isSlidePost, loadSlidePost, otherSlidePosts } from "@/server/slide-posts";
import { ExportView } from "./export-view";

type Props = { params: Promise<{ postId: string }> };

export const metadata = { title: "Export" };

export default async function Page({ params }: Props) {
  const userId = await requireUserId();
  const { postId } = await params;
  const [post, theme, others] = await Promise.all([
    loadSlidePost(userId, postId),
    loadSlideTheme(userId),
    otherSlidePosts(userId, postId),
  ]);
  if (!post) {
    // A v1 post exports from its own page.
    if (!(await isSlidePost(userId, postId))) redirect(`/posts/${postId}`);
    notFound();
  }

  return (
    <ExportView
      postId={post.id}
      title={post.title}
      document={post.document}
      theme={theme}
      others={others.map((o) => o.document)}
    />
  );
}
