"use client";

import { Info } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Where a real constraint has to be explained but nobody needs it on screen.
 *
 * Most of what the interface used to say out loud was answering a question the
 * user had not asked yet. This puts that answer one hover, tap or Tab away
 * instead of in the middle of the form. Anything the user must act on stays
 * inline; only background explains itself in here.
 */
export function Hint({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          type="button"
          aria-label={label}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex shrink-0 cursor-help rounded-full align-middle transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <Info className="size-3.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent className="max-w-56 leading-relaxed">{children}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
