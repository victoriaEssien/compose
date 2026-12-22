"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { templateNames } from "@/templates/names";
import type { EditableSlide } from "./editor-state";

/**
 * The post as one unbroken row of steps, which is what a carousel is.
 *
 * The row scales instead of wrapping: a nine-slide post and a three-slide post
 * are the same shape at different sizes, so the arc stays readable and the
 * position light always means the same thing. Dragging is an accelerator, never
 * the only way; Move earlier and Move later stay in the editor for keyboard and
 * screen reader use.
 */
export function SlideFilmstrip({
  slides,
  thumbs,
  index,
  slideWidth,
  slideHeight,
  disabled,
  onSelect,
  onReorder,
}: {
  slides: EditableSlide[];
  thumbs: React.ReactNode[];
  index: number;
  slideWidth: number;
  slideHeight: number;
  disabled: boolean;
  onSelect: (at: number) => void;
  onReorder: (from: number, to: number) => void;
}) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  // The row owns a fixed width and divides it, rather than growing past the edge.
  const thumbWidth = Math.round(Math.max(34, Math.min(62, 460 / slides.length)));
  const scale = thumbWidth / slideWidth;

  function drop(at: number) {
    if (dragging !== null && dragging !== at) onReorder(dragging, at);
    setDragging(null);
    setOver(null);
  }

  return (
    <ol className="flex max-w-full items-end justify-center gap-1.5 overflow-x-auto pb-1">
      {slides.map((row, at) => (
        <li key={row.id} className="shrink-0">
          <button
            type="button"
            draggable={!disabled && slides.length > 1}
            onClick={() => onSelect(at)}
            onDragStart={() => setDragging(at)}
            onDragEnd={() => {
              setDragging(null);
              setOver(null);
            }}
            onDragOver={(event) => {
              if (dragging === null) return;
              event.preventDefault();
              setOver(at);
            }}
            onDrop={(event) => {
              event.preventDefault();
              drop(at);
            }}
            aria-label={`Slide ${at + 1}, ${templateNames[row.template].toLowerCase()}`}
            aria-current={at === index ? "true" : undefined}
            title={`Slide ${at + 1}: ${templateNames[row.template]}`}
            className={cn(
              "focus-visible:ring-ring group block cursor-pointer rounded-md focus-visible:ring-2 focus-visible:outline-none",
              dragging === at && "opacity-25",
            )}
          >
            <span
              className={cn(
                "block overflow-hidden rounded-md border transition-colors",
                at === index ? "border-foreground ring-foreground ring-1" : "border-border",
                over === at &&
                  dragging !== at &&
                  "ring-foreground/40 ring-offset-background ring-2 ring-offset-2",
              )}
              style={{ width: thumbWidth, height: Math.round(slideHeight * scale) }}
            >
              <span
                className="block"
                style={{
                  width: slideWidth,
                  height: slideHeight,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {thumbs[at]}
              </span>
            </span>

            {/* The position light: which step is running, lit rather than implied. */}
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 block h-0.75 rounded-full transition-colors",
                at === index ? "bg-foreground" : "bg-border group-hover:bg-muted-foreground/50",
              )}
            />
            <span className="text-muted-foreground mt-1 block text-center text-[10px]" data-numeric>
              {at + 1}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
