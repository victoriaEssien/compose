import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { SlideFill } from "@/components/slides/slide-frame";
import { listPhotoLibrary } from "@/server/assets";
import { requireUserId } from "@/server/auth";
import { loadSlideTheme } from "@/server/brand";
import { withDecorationLevel } from "@/slides/post";
import { latestTemplate, latestTemplates, templateShape } from "@/slides/registry";
import type { Template } from "@/slides/contract";
import { templateSamples } from "@/slides/samples";
import { NotesForm } from "./notes-form";

export const metadata = { title: "New post" };

// Placement reads the notes and every photo, checks each piece, and may retry once.
export const maxDuration = 300;

/**
 * Two steps on one route: pick a template, then add your notes and photos. The choice lives in
 * the URL, so back goes back to the templates and a refresh keeps your place.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const userId = await requireUserId();
  const [{ template: chosen }, theme] = await Promise.all([searchParams, loadSlideTheme(userId)]);
  const template = chosen ? latestTemplate(chosen) : undefined;

  // Samples are shown decorated as this brand's new posts start.
  const sampleFor = (t: Template) => {
    const sample = templateSamples[t.id];
    return sample && { ...sample, post: withDecorationLevel(t, sample.post, theme.decoration) };
  };

  if (template) {
    const sample = sampleFor(template);
    const library = await listPhotoLibrary(userId);
    return (
      <div>
        <Link
          href="/posts/new"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Templates
        </Link>
        <PageHeader className="mt-3" title={template.name} />
        <NotesForm templateId={template.id} theme={theme} sample={sample} library={library} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="New post" />
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {latestTemplates.map((t) => {
          const sample = sampleFor(t);
          return (
            <li key={t.id}>
              <Link
                href={`/posts/new?template=${t.id}`}
                className="group bg-card focus-visible:ring-ring hover:shadow-lift block h-full rounded-2xl border p-3 transition-all duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <div className="overflow-hidden rounded-xl">
                  {sample && (
                    <SlideFill
                      post={sample.post}
                      index={sample.slide}
                      theme={theme}
                      label={`An example of ${t.name}`}
                    />
                  )}
                </div>
                <div className="px-2 pt-4 pb-2">
                  <h2 className="font-display text-lg">{t.name}</h2>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed text-pretty">
                    {t.description}
                  </p>
                  <p className="text-muted-foreground mt-3 text-xs font-medium">
                    {templateShape(t)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
