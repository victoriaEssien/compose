"use client";

import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { SlideFill, SlideFrame } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type CheckKind, checkPasses, type SlideReport, slideChecks } from "@/slides/checks";
import type { PostData } from "@/slides/contract";
import { getTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";

const FEED_WIDTH = 358;

/** The post as it will appear in a feed: one slide at a time, with the frame around it. */
function FeedPreview({
  document,
  theme,
  current,
  onCurrent,
}: {
  document: PostData;
  theme: SlideTheme;
  current: number;
  onCurrent: (index: number) => void;
}) {
  const count = document.slides.length;
  return (
    <div className="bg-card shadow-lift w-[360px] max-w-full overflow-hidden rounded-xl border">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <span
          className="grid size-8 place-items-center rounded-full text-xs font-bold text-white"
          style={{ background: theme.colors.primary }}
          aria-hidden
        >
          {theme.brandName.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{theme.brandName}</span>
        <MoreHorizontal className="text-muted-foreground size-5" aria-hidden />
      </div>
      <div className="relative">
        <SlideFrame
          post={document}
          index={current}
          theme={theme}
          width={FEED_WIDTH}
          label={`Slide ${current + 1} of ${count}`}
          className="mx-auto"
        />
        {count > 1 && (
          <span
            className="absolute top-3 right-3 rounded-full bg-black/65 px-2 py-0.5 text-xs font-medium text-white"
            data-numeric
          >
            {current + 1}/{count}
          </span>
        )}
        {current > 0 && (
          <button
            type="button"
            onClick={() => onCurrent(current - 1)}
            aria-label="Previous slide"
            className="absolute top-1/2 left-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow"
          >
            <ChevronLeft className="size-4" />
          </button>
        )}
        {current < count - 1 && (
          <button
            type="button"
            onClick={() => onCurrent(current + 1)}
            aria-label="Next slide"
            className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow"
          >
            <ChevronRight className="size-4" />
          </button>
        )}
      </div>
      <div className="relative flex items-center gap-3.5 px-3 py-3" aria-hidden>
        <Heart className="size-6" />
        <MessageCircle className="size-6" />
        <Send className="size-6" />
        {count > 1 && (
          <span className="absolute left-1/2 flex -translate-x-1/2 gap-1">
            {document.slides.slice(0, 20).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "size-1.5 rounded-full",
                  i === current ? "bg-ai" : "bg-muted-foreground/30",
                )}
              />
            ))}
          </span>
        )}
        <Bookmark className="ml-auto size-6" />
      </div>
    </div>
  );
}

/** The cover among your other posts, three across as a profile shows them. */
function GridPreview({
  document,
  others,
  theme,
}: {
  document: PostData;
  others: PostData[];
  theme: SlideTheme;
}) {
  const tiles = [document, ...others].slice(0, 9);
  return (
    <div className="bg-card shadow-lift w-[360px] max-w-full rounded-xl border p-1">
      <ul className="grid grid-cols-3 gap-0.5">
        {tiles.map((post, i) => (
          <li key={i} className={cn("relative", i === 0 && "ring-ai z-10 ring-2")}>
            <SlideFill
              post={post}
              index={0}
              theme={theme}
              label={i === 0 ? "This post" : "An earlier post"}
            />
          </li>
        ))}
        {Array.from({ length: Math.max(0, 3 - tiles.length) }, (_, i) => (
          <li key={`empty-${i}`} className="bg-muted aspect-[4/5]" />
        ))}
      </ul>
      {others.length === 0 && (
        <p className="text-muted-foreground px-2 py-2.5 text-xs">
          Your other posts show here as you make them.
        </p>
      )}
    </div>
  );
}

export function ExportView({
  postId,
  title,
  document,
  theme,
  others,
}: {
  postId: string;
  title: string;
  document: PostData;
  theme: SlideTheme;
  others: PostData[];
}) {
  const template = getTemplate(document.template.id, document.template.version)!;
  const count = document.slides.length;
  // Shown from the browser's cache this page can hold an older copy of the slides (the download
  // is always drawn fresh); asking once for the current one keeps the preview honest.
  const router = useRouter();
  useEffect(() => router.refresh(), [router]);
  const [reports, setReports] = useState<Record<number, SlideReport>>({});
  const [view, setView] = useState<"feed" | "grid">("feed");
  const [current, setCurrent] = useState(0);
  const [what, setWhat] = useState<"all" | "one">("all");
  const [which, setWhich] = useState(0);
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const report = useCallback(
    (i: number, next: SlideReport) => setReports((all) => ({ ...all, [i]: next })),
    [],
  );
  const measured = Object.keys(reports).length >= count;
  const checks = useMemo(
    () =>
      slideChecks(
        template,
        document,
        document.slides.map((_, i) => reports[i]),
      ),
    [template, document, reports],
  );
  const failing = new Set<CheckKind>(checks.map((c) => c.kind));

  async function download() {
    setError(null);
    setState("working");
    const url = `/api/slides/${postId}${what === "one" ? `?slide=${which + 1}` : ""}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        setError((await response.text()) || "The download did not work. Try again.");
        setState("idle");
        return;
      }
      const { url: file } = (await response.json()) as { url: string; name: string };
      // The file is served as an attachment, so following the link downloads it in place.
      const link = window.document.createElement("a");
      link.href = file;
      link.click();
      setState("done");
    } catch {
      setError("Could not reach Compose. Check your connection and try again.");
      setState("idle");
    }
  }

  return (
    <div>
      <Link
        href={`/posts/${postId}/edit`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to editing
      </Link>
      <h1 className="display-lg mt-3 text-[2rem] text-balance sm:text-[2.5rem]">{title}</h1>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px_minmax(0,1fr)]">
        <section className="flex flex-col items-center gap-4 lg:col-start-2 lg:row-start-1">
          <div
            className="bg-card flex rounded-full border p-0.5"
            role="radiogroup"
            aria-label="Preview"
          >
            {(["feed", "grid"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                onClick={() => setView(v)}
                className="aria-checked:bg-foreground aria-checked:text-background rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
              >
                {v === "feed" ? "Feed" : "Grid"}
              </button>
            ))}
          </div>
          {view === "feed" ? (
            <FeedPreview
              document={document}
              theme={theme}
              current={current}
              onCurrent={setCurrent}
            />
          ) : (
            <GridPreview document={document} others={others} theme={theme} />
          )}

          {/* Every slide, which also measures each one for the checks. */}
          <ol
            className="flex max-w-[360px] flex-wrap justify-center gap-1.5"
            aria-label="All slides"
          >
            {document.slides.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    setView("feed");
                    setCurrent(i);
                  }}
                  aria-label={`Show slide ${i + 1}`}
                  className={cn(
                    "block overflow-hidden rounded-[3px] transition-all",
                    i === current && view === "feed"
                      ? "ring-foreground ring-2 ring-offset-1"
                      : "ring-border hover:ring-foreground/40 ring-1",
                  )}
                >
                  <SlideFrame
                    post={document}
                    index={i}
                    theme={theme}
                    width={40}
                    label={`Slide ${i + 1}`}
                    onReport={(next) => report(i, next)}
                  />
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-card rounded-2xl border p-5 lg:col-start-1 lg:row-start-1">
          <h2 className="font-display text-lg">Before you post</h2>
          {!measured ? (
            <p className="text-muted-foreground mt-3 flex items-center gap-2 text-sm">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Checking every slide
            </p>
          ) : (
            <>
              {checks.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {checks.map((check, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm">
                      <span
                        className="bg-tone-dot mt-1.5 size-2 shrink-0 rounded-full"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 text-pretty">
                        <span className="text-muted-foreground" data-numeric>
                          Slide {check.slide + 1}.
                        </span>{" "}
                        {check.text}{" "}
                        <Link
                          href={`/posts/${postId}/edit?slide=${check.slide + 1}`}
                          className="font-medium underline underline-offset-2"
                        >
                          Fix
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <ul
                className={cn(
                  "flex flex-col gap-2 text-sm",
                  checks.length ? "mt-5 border-t pt-4" : "mt-4",
                )}
              >
                {(Object.keys(checkPasses) as CheckKind[])
                  .filter((kind) => !failing.has(kind))
                  .map((kind) => (
                    <li key={kind} className="text-muted-foreground flex items-center gap-2.5">
                      <Check className="text-foreground size-4 shrink-0" aria-hidden />
                      {checkPasses[kind]}
                    </li>
                  ))}
              </ul>
            </>
          )}
        </section>

        <section className="bg-card rounded-2xl border p-5 lg:col-start-3 lg:row-start-1">
          <h2 className="font-display text-lg">Download</h2>
          <fieldset className="mt-4 flex flex-col gap-2" disabled={state === "working"}>
            <legend className="sr-only">What to download</legend>
            <label className="hover:bg-accent has-[:checked]:border-foreground flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
              <input
                type="radio"
                name="what"
                className="accent-foreground mt-0.5"
                checked={what === "all"}
                onChange={() => setWhat("all")}
              />
              <span>
                <span className="font-medium">
                  All {count} {count === 1 ? "slide" : "slides"}
                </span>
                <span className="text-muted-foreground block">
                  A ZIP, numbered in posting order
                </span>
              </span>
            </label>
            <label className="hover:bg-accent has-[:checked]:border-foreground flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
              <input
                type="radio"
                name="what"
                className="accent-foreground mt-0.5"
                checked={what === "one"}
                onChange={() => setWhat("one")}
              />
              <span className="flex flex-1 flex-wrap items-center gap-2">
                <span className="font-medium">Just slide</span>
                <select
                  value={which}
                  onChange={(e) => {
                    setWhat("one");
                    setWhich(Number(e.target.value));
                  }}
                  className="bg-card rounded-md border px-2 py-1 text-sm"
                  aria-label="Which slide"
                >
                  {document.slides.map((_, i) => (
                    <option key={i} value={i}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </span>
            </label>
          </fieldset>

          <Button
            size="lg"
            className="mt-4 w-full"
            onClick={() => void download()}
            disabled={state === "working"}
          >
            {state === "working" ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Download aria-hidden />
            )}
            {state === "working" ? "Drawing your slides" : "Download"}
          </Button>

          {error && (
            <p role="alert" className="text-destructive mt-3 text-sm text-pretty">
              {error}
            </p>
          )}
          <p className="text-muted-foreground mt-3 text-sm text-pretty" data-numeric>
            {state === "done"
              ? "Downloaded. The files are numbered in the order to post them."
              : `${template.format.width} × ${template.format.height} PNG.${
                  measured && checks.length
                    ? ` ${checks.length} ${checks.length === 1 ? "check is" : "checks are"} still open; you can download anyway.`
                    : ""
                }`}
          </p>
        </section>
      </div>
    </div>
  );
}
