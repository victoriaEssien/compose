import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Three cards, fanned: one idea becomes a sequence, which is the whole product.
 *
 * The front card is currentColor so the mark follows the text it sits beside.
 * The back two read --mark-muted and --mark-accent, which flip with the theme;
 * `onInk` swaps them for the dark band without touching the theme.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={cn("size-7", className)}>
      <rect
        x="3"
        y="7"
        width="13"
        height="17"
        rx="3"
        transform="rotate(-12 9 15)"
        style={{ fill: "var(--mark-muted)" }}
      />
      <rect
        x="12"
        y="5"
        width="13"
        height="17"
        rx="3"
        transform="rotate(10 18 13)"
        style={{ fill: "var(--mark-accent)" }}
      />
      <rect x="7.5" y="5" width="13" height="17" rx="3" fill="currentColor" />
    </svg>
  );
}

const sizes = {
  sm: { mark: "size-[1.625rem]", name: "text-[1.1875rem]" },
  md: { mark: "size-7", name: "text-[1.25rem]" },
  lg: { mark: "size-9 sm:size-10", name: "text-[1.75rem] sm:text-[2rem]" },
} as const;

/**
 * The mark and the name, locked up, and always a link. Nothing in the product
 * draws the wordmark as inert text: it is the way home from every screen.
 */
export function Logo({
  href = "/",
  size = "sm",
  className,
  showName = true,
  onInk = false,
  onClick,
}: {
  href?: string;
  size?: keyof typeof sizes;
  className?: string;
  showName?: boolean;
  /** On the dark band the muted back card would glare, so it steps down. */
  onInk?: boolean;
  onClick?: () => void;
}) {
  const style = sizes[size];

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Compose home"
      className={cn(
        "focus-visible:ring-ring inline-flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        onInk && "[--mark-accent:#8c9bff] [--mark-muted:#5a5853]",
        className,
      )}
    >
      <LogoMark className={cn("shrink-0", style.mark)} />
      {showName && (
        <span className={cn("font-display leading-none", style.name)} aria-hidden="true">
          Compose
        </span>
      )}
    </Link>
  );
}
