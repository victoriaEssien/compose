"use client";

import { ArrowLeft, ArrowRight, Loader2, Redo2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PostMenu } from "@/components/post-menu";
import { KindPicker } from "@/components/slides/kind-picker";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { PlacementNote } from "@/placement/schema";
import { type SlideReport, slideChecks } from "@/slides/checks";
import type { PostData } from "@/slides/contract";
import {
  addItem,
  addSlide,
  changeKind,
  duplicateSlide,
  isMovable,
  isRepeated,
  moveSlide,
  removeSlide,
  repeatGroup,
} from "@/slides/edit";
import { getTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";
import type { LibraryPhoto, PostPhoto } from "@/types/photo";
import { Filmstrip } from "./filmstrip";
import { Panel } from "./panel";
import { latestDocumentAction } from "./actions";
import { Stage } from "./stage";
import { useAutosave } from "./use-autosave";
import { useHistory } from "./use-history";

const statusCopy = { saved: "Saved", saving: "Saving", error: "Not saved" } as const;

/**
 * The editor (spec 7): the slides as the template draws them, everything in them editable in
 * place. The words stay exactly as typed; nothing here rewrites them.
 */
export function Editor({
  postId,
  templateId,
  templateVersion,
  initial,
  version,
  notes,
  photos: initialPhotos,
  placement,
  theme,
  library,
  initialSlide = 0,
}: {
  postId: string;
  templateId: string;
  templateVersion: number;
  initial: PostData;
  /** When `initial` was saved, to tell a cached copy from the latest one. */
  version: string;
  notes: string;
  photos: PostPhoto[];
  placement: PlacementNote | null;
  theme: SlideTheme;
  library: LibraryPhoto[];
  initialSlide?: number;
}) {
  const template = getTemplate(templateId, templateVersion)!;
  const router = useRouter();
  const history = useHistory(initial);
  const doc = history.present;
  const autosave = useAutosave(postId, doc);
  const [selection, setSelection] = useState<{ slide: number; slot: string | null }>({
    slide: initialSlide,
    slot: null,
  });
  const [focusNonce, setFocusNonce] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [reports, setReports] = useState<Record<number, SlideReport>>({});
  const [photos, setPhotos] = useState(initialPhotos);
  const [tab, setTab] = useState("content");
  const [leaving, setLeaving] = useState<string | null>(null);
  // A free template's slide picker: adding a slide after this one, or changing this one.
  const [picking, setPicking] = useState<"add" | "change" | null>(null);

  // A cached copy of this page holds the post as it was when the editor first opened: without
  // this, Back to editing showed the photos but not the words typed since, and the next save
  // wrote that old copy over them.
  const { reset } = history;
  const { rebase } = autosave;
  useEffect(() => {
    let live = true;
    void latestDocumentAction(postId).then((latest) => {
      if (!live || !latest || latest.version === version) return;
      reset(latest.document);
      rebase(latest.document);
      setPhotos(latest.photos);
    });
    return () => {
      live = false;
    };
  }, [postId, version, reset, rebase]);

  // Undo can take away the slide or slot that was selected.
  const index = Math.min(selection.slide, doc.slides.length - 1);
  const slide = doc.slides[index];
  const kind = template.kinds[slide.kind];
  const slot = selection.slot && kind.slots[selection.slot] ? selection.slot : null;
  const group = repeatGroup(template, doc);
  const repeated = isRepeated(template, doc, index);

  const checks = useMemo(
    () =>
      slideChecks(
        template,
        doc,
        doc.slides.map((_, i) => reports[i]),
      ),
    [template, doc, reports],
  );
  const flagged = useMemo(() => new Set(checks.map((c) => c.slide)), [checks]);

  const report = useCallback(
    (i: number, next: SlideReport) => setReports((all) => ({ ...all, [i]: next })),
    [],
  );

  const go = useCallback(
    (i: number) => {
      setSelection({ slide: Math.max(0, Math.min(doc.slides.length - 1, i)), slot: null });
      setHover(null);
    },
    [doc.slides.length],
  );

  const pick = (slide: number, slot: string | null) => {
    setSelection({ slide, slot });
    if (slot) {
      setTab("content");
      setFocusNonce((n) => n + 1);
    }
  };

  const title = (() => {
    const value = doc.slides[0]?.slots.title;
    return typeof value === "string" && value.trim() ? value.replace(/\s+/g, " ") : template.name;
  })();

  async function leave(href: string) {
    setLeaving(href);
    if (await autosave.flush()) router.push(href);
    else setLeaving(null);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) history.redo();
        else history.undo();
        return;
      }
      if (mod && key === "y") {
        event.preventDefault();
        history.redo();
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") go(index + 1);
      else if (event.key === "ArrowLeft" || event.key === "PageUp") go(index - 1);
      else if (event.key === "Escape") setSelection((s) => ({ ...s, slot: null }));
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history, go, index]);

  /** A change that lands on a slide, as a button's action, or nothing when it cannot be made. */
  const run = (result: { post: PostData; index: number } | null) =>
    result
      ? () => {
          history.apply(() => result.post);
          go(result.index);
        }
      : undefined;
  const removed = removeSlide(template, doc, index);
  const actions = isMovable(template, doc, index)
    ? {
        earlier: run(moveSlide(template, doc, index, index - 1)),
        later: run(moveSlide(template, doc, index, index + 1)),
        duplicate: run(duplicateSlide(template, doc, index)),
        remove: run(
          removed && { post: removed, index: Math.min(index, removed.slides.length - 1) },
        ),
      }
    : {};

  const itemLabel =
    repeated && group ? `${kind.label} ${index - group.start + 1} of ${group.count}` : kind.label;

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-4rem)]">
      <header className="bg-card sticky top-14 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-2 sm:px-4 lg:static">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to posts"
          onClick={() => void leave("/dashboard")}
          disabled={leaving !== null}
        >
          <ArrowLeft />
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="text-muted-foreground truncate text-xs">
            {template.name} · 4:5 ·{" "}
            <span className={cn(autosave.status === "error" && "text-destructive font-medium")}>
              {statusCopy[autosave.status]}
            </span>
            {autosave.status === "error" && (
              <>
                {" "}
                <button
                  type="button"
                  className="text-foreground font-medium underline underline-offset-2"
                  onClick={() => void autosave.retry()}
                  title={autosave.error ?? undefined}
                >
                  Retry
                </button>
              </>
            )}
          </p>
        </div>

        <div className="hidden items-center sm:flex">
          <Button
            variant="ghost"
            size="icon"
            onClick={history.undo}
            disabled={!history.canUndo}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={history.redo}
            disabled={!history.canRedo}
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 />
          </Button>
        </div>

        {checks.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="border-tone-border bg-tone-surface text-tone flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium whitespace-nowrap"
              >
                <span className="bg-tone-dot size-2 rounded-full" aria-hidden />
                {checks.length} {checks.length === 1 ? "check" : "checks"}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Before you post</DropdownMenuLabel>
              {checks.map((check, i) => (
                <DropdownMenuItem
                  key={i}
                  onSelect={() => pick(check.slide, check.slot)}
                  className="items-start gap-2"
                >
                  <span
                    className="text-muted-foreground w-14 shrink-0 text-xs leading-5"
                    data-numeric
                  >
                    Slide {check.slide + 1}
                  </span>
                  <span className="text-pretty">{check.text}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <PostMenu postId={postId} title={title} onDeleted={() => router.replace("/dashboard")} />

        <Button
          onClick={() => void leave(`/posts/${postId}/export`)}
          disabled={leaving !== null}
          className="gap-1.5"
        >
          {leaving?.endsWith("/export") ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Export
          <ArrowRight aria-hidden />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[128px_minmax(0,1fr)_minmax(320px,380px)]">
        <div className="order-2 border-b lg:order-none lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
          <Filmstrip
            template={template}
            doc={doc}
            theme={theme}
            index={index}
            flagged={flagged}
            onSelect={go}
            onReport={report}
            onMove={(from, to) => {
              const moved = moveSlide(template, doc, from, to);
              if (moved) {
                history.apply(() => moved.post);
                go(moved.index);
              }
            }}
            onAdd={() => {
              if (template.free) setPicking("add");
              else run(addItem(template, doc, repeated ? index : undefined))?.();
            }}
          />
        </div>

        <section
          aria-label={`Slide ${index + 1}, ${itemLabel}`}
          className="order-1 h-[min(78dvh,640px)] px-4 py-5 lg:order-none lg:h-auto lg:min-h-0 lg:px-8 lg:py-6"
          onMouseLeave={() => setHover(null)}
        >
          <Stage
            template={template}
            doc={doc}
            theme={theme}
            index={index}
            slot={slot}
            hover={hover}
            report={reports[index]}
            label={`Slide ${index + 1}, ${itemLabel}`}
            onSlotClick={(s) => pick(index, s)}
            onSlotHover={setHover}
            onGo={go}
            onReport={(next) => report(index, next)}
            actions={actions}
          />
        </section>

        <div className="bg-card order-3 lg:order-none lg:min-h-0 lg:overflow-y-auto lg:border-l">
          <div className="flex items-end justify-between gap-3 px-4 pt-4">
            <div className="min-w-0">
              <p className="text-muted-foreground text-xs font-medium" data-numeric>
                Slide {index + 1} of {doc.slides.length}
              </p>
              <h2 className="font-display mt-0.5 truncate text-lg">{itemLabel}</h2>
            </div>
            {template.free && (
              <Button variant="outline" size="sm" onClick={() => setPicking("change")}>
                Change slide
              </Button>
            )}
          </div>
          <Panel
            template={template}
            doc={doc}
            index={index}
            slot={slot}
            focusNonce={focusNonce}
            report={reports[index]}
            checks={checks.filter((c) => c.slide === index)}
            placement={placement}
            notes={notes}
            postId={postId}
            photos={photos}
            library={library}
            tab={tab}
            onTab={setTab}
            onSelectSlot={(s) => setSelection({ slide: index, slot: s })}
            onSelectSlide={go}
            onPhotos={setPhotos}
            apply={history.apply}
          />
        </div>
      </div>

      {template.free && (
        <KindPicker
          template={template}
          theme={theme}
          open={picking !== null}
          onOpenChange={(open) => {
            if (!open) setPicking(null);
          }}
          title={picking === "change" ? "Change this slide" : "Add a slide"}
          current={picking === "change" ? slide.kind : undefined}
          onPick={(next) => {
            if (picking === "change") {
              const changed = changeKind(template, doc, index, next, theme.decoration);
              if (changed) history.apply(() => changed);
            } else {
              run(addSlide(template, doc, next, index, theme.decoration))?.();
            }
          }}
        />
      )}
    </div>
  );
}
