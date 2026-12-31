"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { SlideFill } from "@/components/slides/slide-frame";
import { cn } from "@/lib/utils";
import type { SlideReport } from "@/slides/checks";
import type { PostData, Template } from "@/slides/contract";
import { isMovable, repeatGroup } from "@/slides/edit";
import type { SlideTheme } from "@/slides/theme";

/**
 * Every slide, small, in order: a column beside the stage on a wide screen, a row under it on a
 * phone. Repeated slides, and every slide of a free template, can be dragged into a new order; the
 * buttons on the stage do the same from the keyboard.
 */
export function Filmstrip({
  template,
  doc,
  theme,
  index,
  flagged,
  onSelect,
  onReport,
  onMove,
  onAdd,
}: {
  template: Template;
  doc: PostData;
  theme: SlideTheme;
  index: number;
  /** Slides with a check still open. */
  flagged: Set<number>;
  onSelect: (index: number) => void;
  onReport: (index: number, report: SlideReport) => void;
  onMove: (from: number, to: number) => void;
  onAdd: () => void;
}) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const group = repeatGroup(template, doc);
  // A free template adds after the last slide; a fixed one after its repeated slides.
  const addAfter = template.free
    ? doc.slides.length < template.free.max
      ? doc.slides.length - 1
      : -1
    : group && group.count < group.max
      ? group.end
      : -1;
  const addLabel = template.free ? "Add slide" : `Add ${group?.item}`;

  return (
    <ol className="flex gap-3 overflow-x-auto px-4 py-3 lg:flex-col lg:items-center lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:py-5">
      {doc.slides.map((slide, i) => {
        const kind = template.kinds[slide.kind];
        const movable = isMovable(template, doc, i);
        return (
          <li key={i} className="flex shrink-0 flex-col items-center gap-3">
            <div className="flex items-start gap-1.5">
              <span
                className={cn(
                  "w-4 pt-0.5 text-right text-[0.6875rem] font-semibold",
                  i === index ? "text-foreground" : "text-muted-foreground",
                )}
                data-numeric
                aria-hidden
              >
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => onSelect(i)}
                draggable={movable}
                onDragStart={(e) => {
                  setDragging(i);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setOver(null);
                }}
                onDragOver={(e) => {
                  if (dragging === null || !movable) return;
                  e.preventDefault();
                  setOver(i);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragging !== null && movable) onMove(dragging, i);
                  setDragging(null);
                  setOver(null);
                }}
                aria-label={`Slide ${i + 1}, ${kind.label}${flagged.has(i) ? ", has checks" : ""}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "relative block w-16 overflow-hidden rounded-[4px] transition-all lg:w-[88px]",
                  i === index
                    ? "ring-foreground ring-2 ring-offset-2 ring-offset-[var(--color-background)]"
                    : "ring-border hover:ring-foreground/40 ring-1",
                  dragging === i && "opacity-40",
                  over === i && dragging !== i && "ring-ai ring-2",
                  movable && "cursor-grab active:cursor-grabbing",
                )}
              >
                <SlideFill
                  post={doc}
                  index={i}
                  theme={theme}
                  label={`Slide ${i + 1}`}
                  onReport={(report) => onReport(i, report)}
                />
                {flagged.has(i) && (
                  <span className="bg-tone-dot ring-card absolute top-1 right-1 size-2 rounded-full ring-2" />
                )}
              </button>
            </div>

            {i === addAfter && (
              <button
                type="button"
                onClick={onAdd}
                className="text-muted-foreground hover:text-foreground hover:border-foreground/40 ml-5.5 flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-[4px] border border-dashed text-[0.6875rem] font-medium transition-colors lg:h-14 lg:w-[88px]"
              >
                <Plus className="size-4" aria-hidden />
                {addLabel}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
