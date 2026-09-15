import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Three blank plates waiting for a pass, so an empty page still shows its shape. */
function BlankPlates() {
  return (
    <div aria-hidden="true" className="mb-7 flex items-end justify-center gap-2">
      {[0, 1, 2].map((at) => (
        <div
          key={at}
          className="border-muted-foreground/30 aspect-4/5 w-11 rounded-md border border-dashed"
          style={{ opacity: 1 - at * 0.28, transform: `translateY(${at * 4}px)` }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  primary = false,
  visual = false,
  className,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
  /** Draws the call to action as the page's main next step rather than an aside. */
  primary?: boolean;
  visual?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed px-6 py-16 text-center",
        primary ? "border-tone/40 bg-tone-surface/70" : "bg-surface/60",
        className,
      )}
    >
      {visual && <BlankPlates />}
      <p className="font-display text-lg">{title}</p>
      <p className="text-muted-foreground mx-auto mt-3 max-w-xs text-sm leading-relaxed text-pretty">
        {description}
      </p>
      {action && (
        <Button
          asChild
          variant={primary ? "default" : "outline"}
          size={primary ? "default" : "sm"}
          className="mt-7"
        >
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
    </div>
  );
}
