import { notFound } from "next/navigation";

import { requireUserId } from "@/server/auth";
import { listAssets } from "@/server/assets";
import { loadSlideTheme } from "@/server/brand";
import { loadSlidePost } from "@/server/slide-posts";
import { Editor } from "./editor";

type Props = {
  params: Promise<{ postId: string }>;
  searchParams: Promise<{ slide?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const userId = await requireUserId();
  const { postId } = await params;
  const post = await loadSlidePost(userId, postId);
  return { title: post ? post.title : "Post" };
}

export default async function Page({ params, searchParams }: Props) {
  const userId = await requireUserId();
  const { postId } = await params;
  const [post, theme, assets] = await Promise.all([
    loadSlidePost(userId, postId),
    loadSlideTheme(userId),
    listAssets(userId),
  ]);
  if (!post) notFound();
  const slide = Number((await searchParams).slide) - 1;

  // Earlier uploads, for a slot this post's own photos do not cover.
  const own = new Set(post.photos.map((p) => p.url));
  const library = assets
    .filter((a) => a.url.includes(`/users/${userId}/`) && !own.has(a.url))
    .map((a) => ({ id: a.id, url: a.url, name: a.name }));

  return (
    <Editor
      postId={post.id}
      templateId={post.template.id}
      templateVersion={post.template.version}
      initial={post.document}
      version={post.updatedAt.toISOString()}
      notes={post.notes}
      photos={post.photos}
      placement={post.placement}
      theme={theme}
      library={library}
      initialSlide={Number.isInteger(slide) && slide > 0 ? slide : 0}
    />
  );
}
