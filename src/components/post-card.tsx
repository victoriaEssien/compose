import Link from "next/link";

import { PostMenu } from "@/components/post-menu";
import { SlideFill } from "@/components/slides/slide-frame";
import { StatusBadge } from "@/components/status-badge";
import type { PostRow } from "@/server/db/schema";
import { getTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });

/**
 * The cover slide, not just the title, because whether a grid of posts looks like one account is
 * a visual judgment. A v2 post's cover is drawn live by its template, exactly as it will export.
 */
export function PostCard({ post, theme }: { post: PostRow; theme: SlideTheme }) {
  const template =
    post.templateId && post.templateVersion
      ? getTemplate(post.templateId, post.templateVersion)
      : undefined;
  const document = template ? post.document : null;
  const count = document?.slides.length ?? 0;
  const kind = template
    ? `${template.name} · ${count} ${count === 1 ? "slide" : "slides"}`
    : "Post";

  return (
    <div className="group/card relative">
      <Link
        href={`/posts/${post.id}/edit`}
        className="group bg-card shadow-card hover:shadow-lift focus-visible:ring-ring block overflow-hidden rounded-lg border transition-all duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <div className="bg-muted relative aspect-4/5 overflow-hidden">
          {document && (
            <SlideFill post={document} index={0} theme={theme} label={`Cover of ${post.title}`} />
          )}

          <div className="absolute top-2.5 left-2.5">
            <StatusBadge status={post.status} />
          </div>
        </div>

        <div className="p-3.5">
          <p className="line-clamp-2 text-sm leading-snug font-semibold text-pretty">
            {post.title}
          </p>
          <p className="text-muted-foreground mt-1.5 text-xs" data-numeric>
            {kind} · {dateFormat.format(post.updatedAt)}
          </p>
        </div>
      </Link>
      {/* Beside the link, not in it: a button inside a link is two targets in one. */}
      <PostMenu
        postId={post.id}
        title={post.title}
        className="bg-card/90 shadow-card absolute top-2 right-2 size-8 rounded-full backdrop-blur-sm transition-all duration-200 group-hover/card:-translate-y-0.5 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:size-11 pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100"
      />
    </div>
  );
}
