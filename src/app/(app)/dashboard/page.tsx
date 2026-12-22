import { EmptyState } from "@/components/empty-state";
import { PageHeader, SectionHeader } from "@/components/page-header";
import { PostCard } from "@/components/post-card";
import { requireUserId } from "@/server/auth";
import { hasSlideTheme, loadSlideTheme } from "@/server/brand";
import { listDrafts, listRecentPosts } from "@/server/posts";

export default async function Page() {
  const userId = await requireUserId();
  const [recent, drafts, styled, theme] = await Promise.all([
    listRecentPosts(userId),
    listDrafts(userId),
    hasSlideTheme(userId),
    loadSlideTheme(userId),
  ]);

  const firstRun = !styled && recent.length === 0 && drafts.length === 0;

  return (
    <>
      <PageHeader title="Posts" />

      {/*
        On a brand new account both calls to action are empty states, and nothing
        said which came first. The slide style does: every slide wears it.
      */}
      {firstRun && (
        <section className="mt-9">
          <EmptyState
            title="Start with your slide style"
            description="Your name, tagline and colours. Every slide wears them."
            action={{ href: "/brand", label: "Set it up" }}
            primary
          />
        </section>
      )}

      {drafts.length > 0 && (
        <section className="mt-12">
          <SectionHeader title="Drafts" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13.5rem),1fr))] gap-5">
            {drafts.map((post) => (
              <PostCard key={post.id} post={post} theme={theme} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        {(drafts.length > 0 || recent.length > 0) && (
          <SectionHeader title={drafts.length > 0 ? "Everything else" : "Recent"} />
        )}
        {recent.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13.5rem),1fr))] gap-5">
            {recent.map((post) => (
              <PostCard key={post.id} post={post} theme={theme} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={drafts.length ? "Nothing finished yet" : "Nothing here yet"}
            description={
              drafts.length
                ? "Posts land here once you mark them ready or download them."
                : "Pick a template and add your notes. Compose puts your words on the slides, exactly as you wrote them."
            }
            action={drafts.length ? undefined : { href: "/posts/new", label: "New post" }}
            primary={!firstRun && drafts.length === 0}
            visual={drafts.length === 0}
          />
        )}
      </section>
    </>
  );
}
