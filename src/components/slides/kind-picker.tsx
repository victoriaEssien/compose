"use client";

import { useMemo } from "react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { PostData, Template } from "@/slides/contract";
import { withDecorationLevel } from "@/slides/post";
import { kindSamples } from "@/slides/samples";
import type { SlideTheme } from "@/slides/theme";
import { SlideFill } from "./slide-frame";

/** A made-up one-slide post of each kind a free template offers, decorated as the brand starts. */
export function useKindExamples(template: Template, theme: SlideTheme) {
  return useMemo(() => {
    const samples = kindSamples[template.id] ?? {};
    return Object.fromEntries(
      Object.entries(samples).map(([kind, slide]): [string, PostData] => [
        kind,
        withDecorationLevel(
          template,
          { template: { id: template.id, version: template.version }, slides: [slide] },
          theme.decoration,
        ),
      ]),
    );
  }, [template, theme.decoration]);
}

/** The slides a free template offers, each as a made-up example in the brand's style. */
export function KindPicker({
  template,
  theme,
  open,
  onOpenChange,
  title,
  current,
  onPick,
}: {
  template: Template;
  theme: SlideTheme;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The kind the slide being changed has now. */
  current?: string;
  onPick: (kind: string) => void;
}) {
  const examples = useKindExamples(template, theme);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-6">
          {template.free?.groups.map((group) => (
            <section key={group.label}>
              <h3 className="text-sm font-semibold">{group.label}</h3>
              <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {group.kinds.map((choice) => {
                  const example = examples[choice.id];
                  const chosen = current === choice.id;
                  return (
                    <li key={choice.id}>
                      <button
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => {
                          onPick(choice.id);
                          onOpenChange(false);
                        }}
                        className="group focus-visible:ring-ring block w-full rounded-md text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                      >
                        <div
                          className={cn(
                            "overflow-hidden rounded-md transition-shadow",
                            chosen
                              ? "ring-foreground ring-2"
                              : "ring-border group-hover:ring-foreground/40 ring-1",
                          )}
                        >
                          {example && (
                            <SlideFill
                              post={example}
                              index={0}
                              theme={theme}
                              label={`${group.label}: ${choice.label}`}
                            />
                          )}
                        </div>
                        <span className="mt-1.5 block text-sm font-medium">{choice.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
