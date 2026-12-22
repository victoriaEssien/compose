"use client";

import { ArrowRight, Menu, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AppNav } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { UserMenu } from "@/components/user-menu";
import type { SessionUser } from "@/components/user-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type BrandSummary = {
  name: string;
  tagline: string;
  swatches: string[];
  /** Whether a slide style has been saved. Until then slides wear the sample colours. */
  configured: boolean;
};

/**
 * What your slides currently look like, which the nav link alone cannot say.
 * Unset it is an amber prompt, because until then every slide wears the sample
 * colours instead of yours.
 *
 * `pill` is the header chip from the canvas; `row` is the fuller version in the
 * phone menu, with the tagline underneath.
 */
function BrandChip({
  brand,
  variant,
  onNavigate,
}: {
  brand: BrandSummary;
  variant: "pill" | "row";
  onNavigate?: () => void;
}) {
  const pill = variant === "pill";

  if (!brand.configured) {
    return (
      <Link
        href="/brand"
        onClick={onNavigate}
        className={cn(
          "border-tone-border bg-tone-surface text-tone focus-visible:ring-ring flex items-center gap-2 border text-sm font-medium transition-colors hover:brightness-[0.98] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
          pill ? "h-10 rounded-full px-3.5 pointer-coarse:h-11" : "min-h-11 rounded-md px-3 py-2.5",
        )}
      >
        <span aria-hidden="true" className="bg-tone-dot size-2 shrink-0 rounded-full" />
        Set up your slide style
        <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden="true" />
      </Link>
    );
  }

  const swatches = (
    <span aria-hidden="true" className="flex shrink-0 -space-x-1.5">
      {brand.swatches.map((color) => (
        <span
          key={color}
          className={cn("ring-card rounded-full ring-2", pill ? "size-4" : "size-5")}
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );

  if (pill) {
    return (
      <Link
        href="/brand"
        onClick={onNavigate}
        title={brand.tagline ? `${brand.name}, ${brand.tagline}` : brand.name}
        className="bg-card hover:bg-accent focus-visible:ring-ring flex h-10 max-w-[16rem] items-center gap-2.5 rounded-full border pr-4 pl-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none pointer-coarse:h-11"
      >
        {swatches}
        <span className="truncate">{brand.name}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/brand"
      onClick={onNavigate}
      className="hover:bg-accent focus-visible:ring-ring flex min-h-11 items-center gap-2.5 rounded-md p-2 transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      {swatches}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] font-medium">{brand.name}</span>
        {brand.tagline && (
          <span className="text-muted-foreground block truncate text-xs">{brand.tagline}</span>
        )}
      </span>
    </Link>
  );
}

function NewPostButton({ compact = false }: { compact?: boolean }) {
  return (
    <Button asChild size={compact ? "sm" : "default"} className="gap-1.5">
      <Link href="/posts/new">
        <Plus className="size-4" aria-hidden="true" />
        New post
      </Link>
    </Button>
  );
}

/**
 * The light studio frame: a white bar across the top of the desk, with the
 * places your work lives on the left and who you are on the right. Below `lg`
 * the bar keeps the mark, the one action and a menu, and the rest moves into a
 * sheet so nothing wraps at 390px.
 */
export function AppShell({
  user,
  brand,
  children,
}: {
  user: SessionUser;
  brand: BrandSummary;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";

  // A drawer that survives the navigation it just triggered covers the page you
  // asked for. Closing on href change also covers the browser back button.
  useEffect(() => setOpen(false), [pathname]);

  const close = () => setOpen(false);
  // The editor is a workspace, not a page: it takes the whole width below the bar.
  const bleed = /^\/posts\/[^/]+\/edit$/.test(pathname);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* First thing in the tab order, so keyboard users can skip the nav. */}
      <a
        href="#main"
        className="bg-card focus-visible:ring-ring sr-only rounded-md border px-4 py-2 text-sm focus-visible:not-sr-only focus-visible:absolute focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:ring-2"
      >
        Skip to content
      </a>

      <header className="bg-card/95 sticky top-0 z-30 border-b backdrop-blur-md">
        {/* Desktop */}
        <div className="hidden h-16 items-center gap-6 px-6 lg:flex">
          <Logo href="/dashboard" size="md" />
          <AppNav variant="bar" />
          <div className="ml-auto flex items-center gap-2.5">
            <BrandChip brand={brand} variant="pill" />
            <NewPostButton />
            <UserMenu user={user} variant="avatar" />
          </div>
        </div>

        {/* Phone and tablet */}
        <div className="flex h-14 items-center gap-2 pr-2 pl-4 lg:hidden">
          <Logo href="/dashboard" />
          <div className="ml-auto flex items-center gap-1">
            <NewPostButton compact />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-11" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="flex h-14 items-center border-b px-4">
                  <Logo href="/dashboard" onClick={close} />
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto p-3">
                  <AppNav variant="list" onNavigate={close} />
                </div>
                <div className="grid gap-1 border-t p-3">
                  <BrandChip brand={brand} variant="row" onNavigate={close} />
                  <UserMenu user={user} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main
        id="main"
        className={cn(
          "w-full flex-1",
          !bleed && "mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10 lg:px-10 lg:py-12",
        )}
      >
        {children}
      </main>
    </div>
  );
}
