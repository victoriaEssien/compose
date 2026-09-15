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

export type BrandSummary = {
  name: string;
  username: string;
  swatches: string[];
  configured: boolean;
};

/**
 * What your brand currently looks like, which the nav link alone cannot say.
 * Unconfigured it is a prompt, because a slide signed with the placeholder
 * handle is a slide you cannot post.
 */
function BrandChip({ brand, onNavigate }: { brand: BrandSummary; onNavigate?: () => void }) {
  if (!brand.configured) {
    return (
      <Link
        href="/brand"
        onClick={onNavigate}
        className="border-tone/35 bg-tone-surface hover:border-tone/60 focus-visible:ring-ring flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        Set up your Brand Kit
        <ArrowRight className="text-tone ml-auto size-4 shrink-0" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <Link
      href="/brand"
      onClick={onNavigate}
      className="hover:bg-accent focus-visible:ring-ring flex items-center gap-2.5 rounded-md p-2 transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <span aria-hidden="true" className="flex shrink-0 -space-x-1.5">
        {brand.swatches.map((color) => (
          <span
            key={color}
            className="ring-border size-5 rounded-full ring-1"
            style={{ backgroundColor: color }}
          />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] font-medium">{brand.name}</span>
        <span className="text-muted-foreground block truncate text-xs">{brand.username}</span>
      </span>
    </Link>
  );
}

function SidebarBody({
  user,
  brand,
  onNavigate,
}: {
  user: SessionUser;
  brand: BrandSummary;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="px-4 pt-5 pb-6">
        <Logo href="/dashboard" size="md" onClick={onNavigate} />
      </div>

      <div className="px-4 pb-6">
        <Button asChild className="w-full justify-start gap-2">
          <Link href="/posts/new" onClick={onNavigate}>
            <Plus className="size-4" />
            New post
          </Link>
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        <AppNav onNavigate={onNavigate} />
      </div>

      <div className="grid gap-1 border-t p-4">
        <BrandChip brand={brand} onNavigate={onNavigate} />
        <UserMenu user={user} />
      </div>
    </>
  );
}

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
  const pathname = usePathname();

  // A drawer that survives the navigation it just triggered covers the page you
  // asked for. Closing on href change also covers the browser back button.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      {/* First thing in the tab order, so keyboard users can skip the nav. */}
      <a
        href="#main"
        className="bg-card focus-visible:ring-ring sr-only rounded-md border px-4 py-2 text-sm focus-visible:not-sr-only focus-visible:absolute focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:ring-2"
      >
        Skip to content
      </a>

      {/* Painted on the column, not only on the sticky child, so a page taller
          than the viewport never shows a seam beside the rail. */}
      <div className="bg-sidebar border-sidebar-border hidden border-r lg:block">
        <aside className="sticky top-0 flex h-dvh flex-col">
          <SidebarBody user={user} brand={brand} />
        </aside>
      </div>

      <div className="flex min-w-0 flex-col">
        <header className="bg-sidebar/90 sticky top-0 z-30 flex items-center gap-2 border-b px-3 py-2.5 backdrop-blur-md lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-sidebar pt-1">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SidebarBody user={user} brand={brand} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <Logo href="/dashboard" />

          <Button asChild size="sm" className="ml-auto gap-1.5">
            <Link href="/posts/new">
              <Plus className="size-4" />
              New post
            </Link>
          </Button>
        </header>

        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12 lg:px-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
