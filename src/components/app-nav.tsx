"use client";

import { Images, LayoutGrid, LayoutTemplate, Palette } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Posts", Icon: LayoutGrid },
  { href: "/templates", label: "Templates", Icon: LayoutTemplate },
  { href: "/brand", label: "Brand Kit", Icon: Palette },
  { href: "/assets", label: "Assets", Icon: Images },
];

/** True for /brand and /brand/anything, false for /brandish. */
function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * The four places in the app. `bar` is the desktop header: text only, set
 * in a row. `list` is the phone menu: stacked, with icons, at a 44px height.
 */
export function AppNav({
  variant = "list",
  onNavigate,
}: {
  variant?: "bar" | "list";
  onNavigate?: () => void;
}) {
  const pathname = usePathname() ?? "";
  const bar = variant === "bar";

  return (
    <nav aria-label="Main" className={bar ? "flex items-center gap-1" : "grid gap-0.5"}>
      {links.map(({ href, label, Icon }) => {
        // The editor lives under /posts/:id but belongs to the Posts list.
        const active =
          isActive(pathname, href) || (href === "/dashboard" && pathname.startsWith("/posts/"));

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-visible:ring-ring flex items-center rounded-sm text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
              bar ? "h-9 px-3 pointer-coarse:h-11" : "min-h-11 gap-3 px-3",
              active
                ? "bg-accent text-foreground font-medium"
                : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
            )}
          >
            {!bar && (
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              />
            )}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
