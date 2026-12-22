import { EmptyState } from "@/components/empty-state";
import { PageHeader, SectionHeader } from "@/components/page-header";
import { PostCard } from "@/components/post-card";
import { requireUserId } from "@/server/auth";
import { loadBrandKit, loadSlideTheme } from "@/server/brand";
import { listDrafts, listRecentPosts } from "@/server/posts";
import { isDefaultBrandKit } from "@/types/brand";

export default async function Page() {
  const userId = await requireUserId();
  const [recent, drafts, brandKit, theme] = await Promise.all([
    listRecentPosts(userId),
    listDrafts(userId),
    loadBrandKit(userId),
    loadSlideTheme(userId),
  ]);

  const firstRun = isDefaultBrandKit(brandKit) && recent.length === 0 && drafts.length === 0;

  return (
    <>
      <PageHeader title="Posts" />

      {/*
        On a brand new account both calls to action are empty states, and nothing
        said which came first. The Brand Kit does: it signs every slide.
      */}
      {firstRun && (
        <section className="mt-9">
          <EmptyState
            title="Start with your Brand Kit"
            description="Your fonts, colours and handle. Every post follows them."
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
