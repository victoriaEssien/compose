"use client";

import { ThemeProvider as NextThemes } from "next-themes";

/**
 * The light studio is the designed edition and the default. Dark stays available
 * in Settings, and "Match my system" follows the OS for anyone who picks it.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
