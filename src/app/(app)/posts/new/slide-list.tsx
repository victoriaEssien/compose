"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useState } from "react";

import { KindPicker, useKindExamples } from "@/components/slides/kind-picker";
import { SlideFill } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import type { Template } from "@/slides/contract";
import type { SlideTheme } from "@/slides/theme";

const iconButton = "size-8 pointer-coarse:size-11";

/** The slides of a free template, picked before the notes go into them. */
export function SlideList({
  template,
  theme,
  kinds,
  onChange,
}: {
  template: Template;
  theme: SlideTheme;
  kinds: string[];
  onChange: (kinds: string[]) => void;
}) {
  const [picking, setPicking] = useState<number | "add" | null>(null);
  const examples = useKindExamples(template, theme);
  const max = template.free?.max ?? kinds.length;

  const move = (from: number, to: number) => {
    const next = [...kinds];
    const [kind] = next.splice(from, 1);
    next.splice(to, 0, kind);
    onChange(next);
  };

  return (
    <>
      <h2 className="font-display text-base">Your slides</h2>
      <ol className="mt-4 flex flex-col gap-2">
        {kinds.map((kind, i) => {
          const label = template.kinds[kind].label;
          return (
            <li key={i} className="flex items-center gap-1.5">
              <span
                className="text-muted-foreground w-4 shrink-0 text-right text-[0.6875rem] font-semibold"
                data-numeric
                aria-hidden
              >
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => setPicking(i)}
                aria-label={`Slide ${i + 1}, ${label}. Change it`}
                className="hover:border-foreground/30 focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border p-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="ring-border w-8 shrink-0 overflow-hidden rounded-[3px] ring-1">
                  {examples[kind] && (
                    <SlideFill post={examples[kind]} index={0} theme={theme} label={label} />
                  )}
                </span>
                <span className="truncate text-sm font-medium">{label}</span>
              </button>
              <Button
                variant="ghost"
                size="icon"
                className={iconButton}
                aria-label={`Move slide ${i + 1} up`}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={iconButton}
                aria-label={`Move slide ${i + 1} down`}
                disabled={i === kinds.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={iconButton}
                aria-label={`Remove slide ${i + 1}`}
                disabled={kinds.length === 1}
                onClick={() => onChange(kinds.filter((_, at) => at !== i))}
              >
                <X />
              </Button>
            </li>
          );
        })}
      </ol>
      {kinds.length < max && (
        <Button variant="outline" className="mt-3 w-full" onClick={() => setPicking("add")}>
          <Plus aria-hidden />
          Add slide
        </Button>
      )}
      <KindPicker
        template={template}
        theme={theme}
        open={picking !== null}
        onOpenChange={(open) => {
          if (!open) setPicking(null);
        }}
        title={picking === "add" ? "Add a slide" : "Change this slide"}
        current={typeof picking === "number" ? kinds[picking] : undefined}
        onPick={(kind) => {
          if (picking === "add") onChange([...kinds, kind]);
          else if (picking !== null) onChange(kinds.map((k, i) => (i === picking ? kind : k)));
        }}
      />
    </>
  );
}
