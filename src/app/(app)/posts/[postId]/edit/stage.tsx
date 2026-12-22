"use client";

import { ChevronLeft, ChevronRight, Copy, MoveLeft, MoveRight, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { SlideFrame } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import type { SlideReport } from "@/slides/checks";
import type { PostData, Template } from "@/slides/contract";
import type { SlideTheme } from "@/slides/theme";

/** The slide being edited, as large as the space allows, with what is selected drawn over it. */
export function Stage({
  template,
  doc,
  theme,
  index,
  slot,
  hover,
  report,
  label,
  onSlotClick,
  onSlotHover,
  onGo,
  onReport,
  actions,
}: {
  template: Template;
  doc: PostData;
  theme: SlideTheme;
  index: number;
  slot: string | null;
  hover: string | null;
  report?: SlideReport;
  label: string;
  onSlotClick: (slot: string | null) => void;
  onSlotHover: (slot: string | null) => void;
  onGo: (index: number) => void;
  onReport: (report: SlideReport) => void;
  actions: {
    duplicate?: () => void;
    remove?: () => void;
    earlier?: () => void;
    later?: () => void;
  };
}) {
  const box = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const size = template.format;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setSpace({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // As big as fits: the width available, or the height on a wide screen, never past 560px.
  const tall = space.height > 0 && window.matchMedia("(min-width: 1024px)").matches;
  const byHeight = tall ? ((space.height - 24) * size.width) / size.height : Infinity;
  const width = Math.floor(Math.max(0, Math.min(space.width, byHeight, 560)));
  const scale = width / size.width;
  const kind = template.kinds[doc.slides[index].kind];

  const outline = (name: string, strong: boolean) =>
    (report?.boxes[name] ?? []).map((b, i) => (
      <div
        key={`${name}-${i}`}
        className="pointer-events-none absolute rounded-[3px]"
        style={{
          left: b.x * scale - 3,
          top: b.y * scale - 3,
          width: b.width * scale + 6,
          height: b.height * scale + 6,
          outline: strong
            ? "2px solid var(--color-ai)"
            : "1.5px dashed color-mix(in oklab, var(--color-ai) 60%, transparent)",
        }}
      />
    ));
  const first = slot ? report?.boxes[slot]?.[0] : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col items-center gap-4">
      <div ref={box} className="flex min-h-0 w-full flex-1 items-center justify-center">
        {width > 0 && (
          <div className="shadow-stage relative" style={{ width }}>
            <SlideFrame
              post={doc}
              index={index}
              theme={theme}
              width={width}
              label={label}
              onReport={onReport}
              onSlotClick={onSlotClick}
              onSlotHover={onSlotHover}
            />
            {hover && hover !== slot && outline(hover, false)}
            {slot && outline(slot, true)}
            {slot && first && (
              <span
                className="bg-ai text-ai-foreground pointer-events-none absolute rounded-[4px] px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap"
                style={{
                  left: Math.max(0, first.x * scale - 3),
                  top: Math.max(0, first.y * scale - 26),
                }}
              >
                {kind.slots[slot]?.label}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <div className="bg-card flex items-center rounded-full border p-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => onGo(index - 1)}
            disabled={index === 0}
            aria-label="Previous slide"
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-14 text-center text-sm font-medium" data-numeric>
            {index + 1} / {doc.slides.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => onGo(index + 1)}
            disabled={index === doc.slides.length - 1}
            aria-label="Next slide"
          >
            <ChevronRight />
          </Button>
        </div>

        {(actions.earlier || actions.later || actions.duplicate || actions.remove) && (
          <div className="flex items-center gap-1">
            {(actions.earlier || actions.later) && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  onClick={actions.earlier}
                  disabled={!actions.earlier}
                  aria-label="Move earlier"
                  title="Move earlier"
                >
                  <MoveLeft />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  onClick={actions.later}
                  disabled={!actions.later}
                  aria-label="Move later"
                  title="Move later"
                >
                  <MoveRight />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={actions.duplicate}
              disabled={!actions.duplicate}
            >
              <Copy aria-hidden />
              Duplicate
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={actions.remove}
              disabled={!actions.remove}
            >
              <Trash2 aria-hidden />
              Delete
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
