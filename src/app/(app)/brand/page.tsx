import { PageHeader } from "@/components/page-header";
import { requireUserId } from "@/server/auth";
import { hasSlideTheme, loadSlideTheme } from "@/server/brand";
import { postMetrics } from "@/server/posts";
import { SlideStyleForm } from "./slide-style-form";

export const metadata = { title: "Brand Kit" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const userId = await requireUserId();
  const [{ welcome }, theme, saved, metrics] = await Promise.all([
    searchParams,
    loadSlideTheme(userId),
    hasSlideTheme(userId),
    postMetrics(userId),
  ]);

  return (
    <>
      <PageHeader
        title={welcome ? "Welcome to Compose" : "Brand Kit"}
        description={
          welcome
            ? "Set your name and colours once. Every slide wears them."
            : "Your name, tagline and colours, on every slide of every template."
        }
      />

      <div className="mt-8">
        <SlideStyleForm initial={theme} saved={saved} postCount={metrics.generated} />
      </div>
    </>
  );
}
