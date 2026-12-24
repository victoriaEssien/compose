import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono, Inter } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

/**
 * Inter carries the interface; Bricolage Grotesque sets the headings, at 700 with
 * negative tracking. next/font self-hosts both at build time, so no request goes
 * to Google from a visitor's browser. All three faces here are under the SIL Open
 * Font License (checked in the served files); the licences are in public/fonts/app/.
 */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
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
THESIS: Compose is a light studio around loud work. The chrome is a warm desk and
white panels, so a user's slide is the most saturated thing on screen.
OWN-WORLD: Warm light desk #EFEEEA, white panels, hairline #E4E2DC edges, 10 to 18px
radii, Bricolage Grotesque 700 headings over Inter. Ink #17161A is every primary
action, focus ring and link. Cobalt #2B45E0 means the AI does this and appears on
nothing else. Amber means look before you go on and appears only on warnings. The
mark is three stacked cards: muted, cobalt, ink.
STORY: Someone who writes but cannot design picks a template, pastes their notes,
and gets their own words placed on slides that look like their account.
FORM: The light studio canvas the user approved in December 2026, replacing the
warm dark Notion and Attio round.
-->`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // next-themes writes the class on <html> before paint, which React sees as a mismatch.
    // The font variables live here, not on <body>: Tailwind resolves --font-sans and
    // --font-display at :root, and on <body> they were undefined there, so every
    // page fell back to the system stack.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${bricolage.variable} ${geistMono.variable}`}
    >
      {/* Extensions add attributes to body before React hydrates. Applies to this
          element only, so real mismatches inside the app still surface. */}
      <body suppressHydrationWarning className="antialiased">
        {/* React only emits a comment through this door, and the contract has to
            survive into the built markup to be auditable. */}
        <div hidden dangerouslySetInnerHTML={{ __html: contract }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
