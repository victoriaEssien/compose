"use client";

import { ChevronsUpDown, LogOut, Monitor, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Avatar } from "@/components/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";

const themes = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

export type SessionUser = { name: string; email: string; image: string | null };

/**
 * Who you are, and everything about you rather than about the work. Keeping
 * these out of the main nav is what lets the nav be only the three places your
 * posts live.
 */
export function UserMenu({
  user,
  variant = "row",
}: {
  user: SessionUser;
  /** `avatar` is the round button in the desktop header; `row` is the phone menu. */
  variant?: "row" | "avatar";
}) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // The server cannot know the OS preference, so no tick is drawn until the
  // client has one. Otherwise the first paint disagrees with hydration.
  useEffect(() => setMounted(true), []);

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <DropdownMenu>
      {variant === "avatar" ? (
        <DropdownMenuTrigger className="bg-accent hover:ring-border focus-visible:ring-ring flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-shadow hover:ring-2 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none pointer-coarse:size-11">
          <Avatar name={user.name} email={user.email} image={user.image} />
          <span className="sr-only">Open account menu</span>
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger className="hover:bg-accent focus-visible:ring-ring flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md p-2 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none">
          <Avatar name={user.name} email={user.email} image={user.image} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {user.name || "Your account"}
            </span>
            <span className="text-muted-foreground block truncate text-xs">{user.email}</span>
          </span>
          <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">Open account menu</span>
        </DropdownMenuTrigger>
      )}

      <DropdownMenuContent
        align="end"
        side={variant === "avatar" ? "bottom" : "top"}
        className="w-60"
      >
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-medium">{user.name || "Your account"}</span>
          <span className="text-muted-foreground block truncate text-xs">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings className="size-4" />
            Account settings
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
          Appearance
        </DropdownMenuLabel>
        {themes.map(({ value, label, Icon }) => (
          <DropdownMenuItem
            key={value}
            onSelect={() => setTheme(value)}
            aria-current={mounted && theme === value ? "true" : undefined}
          >
            <Icon className="size-4" />
            {label}
            {mounted && theme === value && (
              <span aria-hidden="true" className="bg-foreground ml-auto size-1.5 rounded-full" />
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={signingOut} onSelect={signOut}>
          <LogOut className="size-4" />
          <span aria-live="polite">{signingOut ? "Signing out..." : "Sign out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
