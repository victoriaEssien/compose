import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { requireUserId } from "@/server/auth";
import { loadBrandKit } from "@/server/brand";
import { hasPlaceholderHandle } from "@/types/brand";
import { CreatePostForm } from "./create-post-form";

export const metadata = { title: "New post" };

export default async function Page() {
  const userId = await requireUserId();
  const brandKit = await loadBrandKit(userId);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-2xl flex-col justify-center">
      <PageHeader title="New post" />

      {hasPlaceholderHandle(brandKit) && (
        <p className="border-tone/30 bg-tone-surface mt-6 rounded-lg border px-4 py-3 text-sm text-pretty">
          Slides are signed <span className="font-medium">{brandKit.username}</span> until you set
          your handle, and downloads stay blocked until then.{" "}
          <Link href="/brand" className="text-tone font-medium underline underline-offset-4">
            Set your handle
          </Link>
          .
        </p>
      )}

      <div className="mt-7">
        <CreatePostForm />
      </div>
    </div>
  );
}
