import { PageHeader } from "@/components/page-header";
import { requireUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { SlideStyleForm } from "./slide-style-form";

export const metadata = { title: "Brand Kit" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const userId = await requireUserId();
  const [{ welcome }, theme] = await Promise.all([searchParams, loadSlideTheme(userId)]);

  return (
    <>
      <PageHeader title={welcome ? "Welcome to Compose" : "Brand Kit"} />

      <div className="mt-8">
        <SlideStyleForm initial={theme} />
      </div>
    </>
  );
}
