import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Two sheets, offset. One idea becomes a sequence, which is the whole product.
 *
 * Monochrome and built from two shapes on purpose: it has to hold at 16px in a
 * tab, sit on a dark band and on paper, and never compete with the user's own
 * colours, which are the only saturated thing the app should show.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true" className={cn("size-7", className)}>
      <rect x="2.5" y="5" width="17" height="21" rx="4.5" opacity="0.34" />
      <rect x="8.5" y="2" width="17" height="21" rx="4.5" />
    </svg>
  );
}

const sizes = {
  sm: { mark: "size-6", name: "text-[1.0625rem]" },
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
  onClick,
}: {
  href?: string;
  size?: keyof typeof sizes;
  className?: string;
  showName?: boolean;
  onClick?: () => void;
}) {
  const style = sizes[size];

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Compose home"
      className={cn(
        "focus-visible:ring-ring inline-flex items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        className,
      )}
    >
      <LogoMark className={cn("shrink-0", style.mark)} />
      {showName && (
        <span
          className={cn("font-display leading-none tracking-[-0.03em]", style.name)}
          aria-hidden="true"
        >
          Compose
        </span>
      )}
    </Link>
  );
}
