import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

/**
 * One face across the whole product, set at weight and negative tracking where a
 * heading is wanted. A second display family would be decoration: at this craft
 * level the hierarchy comes from size, weight and space, not from a new voice.
 */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Compose",
    template: "%s · Compose",
  },
  description: "Paste what you wrote. Get an Instagram carousel that looks like you.",
};

const contract = `<!--
THESIS: Compose is a quiet workshop around loud work. The chrome spends nothing on
itself so a user's slide is the only saturated thing on screen. Refuses the
branded-shell approach where the app competes with its own output.
OWN-WORLD: Warm dark first, at Notion and Attio craft. Warm near-black grounds,
warm ink on the light edition, soft hairlines, generous space, 8px radii, Inter at
600 with negative tracking. The primary action is the highest-contrast neutral,
never a brand colour. Amber is the single chromatic token and is reserved for
focus, the active route and links.
STORY: Someone who writes but cannot design sees real slides, re-inks them in one
click, and signs up free.
FIRST VIEWPORT: A dark band carrying the wordmark, one headline at display scale,
one neutral action, and the real product beside it: three rendered slides plus a
row of Brand Kits that re-render them live.
FORM: Notion and Attio register, set by the user after the Overprint round was rejected.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
-->`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // next-themes writes the class on <html> before paint, which React sees as a mismatch.
    <html lang="en" suppressHydrationWarning>
      {/* Extensions add attributes to body before React hydrates. Applies to this
          element only, so real mismatches inside the app still surface. */}
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${geistMono.variable} antialiased`}
      >
        {/* React only emits a comment through this door, and the contract has to
            survive into the built markup to be auditable. */}
        <div hidden dangerouslySetInnerHTML={{ __html: contract }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
