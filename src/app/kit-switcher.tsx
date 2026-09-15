"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export type Kit = {
  id: string;
  name: string;
  background: string;
  accent: string;
  /** Three real slides from one post, already rendered on the server. */
  deck: React.ReactNode[];
};

/**
 * The one claim worth making, demonstrated instead of written.
 *
 * Every deck is drawn by the production renderer before this reaches the
 * browser, so switching kits is instant and is the product working rather than a
 * picture of it. All four sit in the DOM and the hidden ones stay display:none,
 * which also keeps the browser from fetching four sets of Brand Kit fonts up
 * front.
 */
export function KitSwitcher({ kits }: { kits: Kit[] }) {
  const [active, setActive] = useState(kits[0].id);

  return (
    <div className="flex flex-col items-center gap-9">
      <div className="w-full">
        {kits.map((kit) => (
          <div
            key={kit.id}
            className={cn("justify-center gap-4 sm:gap-5", kit.id === active ? "flex" : "hidden")}
          >
            {kit.deck.map((slide, at) => (
              <div
                key={at}
                className={cn(
                  "shadow-pop overflow-hidden rounded-lg ring-1 ring-white/15",
                  // Each slide is drawn at a fixed size, so the row earns its
                  // extra slide at the width that actually fits one.
                  at === 1 && "hidden sm:block",
                  at === 2 && "hidden lg:block",
                )}
              >
                {slide}
              </div>
            ))}
          </div>
        ))}
      </div>

      <fieldset className="flex flex-col items-center gap-3.5">
        <legend className="legend text-ink-muted mb-3.5 w-full text-center">
          Pick a Brand Kit
        </legend>
        <div className="flex flex-wrap justify-center gap-2">
          {kits.map((kit) => {
            const on = kit.id === active;

            return (
              <button
                key={kit.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(kit.id)}
                className={cn(
                  "focus-visible:ring-ink-foreground flex cursor-pointer items-center gap-2 rounded-md py-1.5 pr-3 pl-1.5 text-[0.8125rem] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  on
                    ? "bg-ink-foreground/12 text-ink-foreground ring-1 ring-white/20"
                    : "text-ink-muted hover:bg-ink-foreground/8 hover:text-ink-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-[5px] ring-1 ring-white/15"
                  style={{ backgroundColor: kit.background }}
                >
                  <span className="size-2 rounded-full" style={{ backgroundColor: kit.accent }} />
                </span>
                {kit.name}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
