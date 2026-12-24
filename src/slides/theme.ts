// The brand kit tokens a slide template reads. Templates never hard-code a brand's colours or faces.

import { z } from "zod";

import { contrastRatio, readableContrast } from "@/lib/contrast";

export type SlideTheme = {
  brandName: string;
  tagline: string;
  /** The Instagram username, without the @. Empty until set. */
  handle: string;
  /** How much decoration new posts start with. */
  decoration: DecorationLevel;
  colors: {
    /** Slide background. */
    page: string;
    /** Notebook paper laid on the page. */
    paper: string;
    /** Ruled lines on the paper. */
    rule: string;
    /** Photo frames. */
    frame: string;
    /** Headlines and body text. */
    primary: string;
    primarySoft: string;
    secondary: string;
    /** Used sparingly: tape, panels. */
    soft: string;
    /** Doodles only. Fails contrast as text on the page colour. */
    accent: string;
  };
  fonts: {
    display: string;
    body: string;
    hand: string;
  };
};

export type FontSet = { id: string; label: string; fonts: SlideTheme["fonts"] };

/**
 * The font sets a brand kit chooses from: headlines, text and handwritten notes. Templates are
 * measured with every set, so each slot's `chars` holds in all of them.
 */
export const fontSets: FontSet[] = [
  {
    id: "classic",
    label: "Classic",
    fonts: { display: "Playfair Display", body: "DM Sans", hand: "Caveat" },
  },
  {
    id: "editorial",
    label: "Editorial",
    fonts: { display: "Fraunces", body: "Work Sans", hand: "Caveat" },
  },
  {
    id: "modern",
    label: "Modern",
    fonts: { display: "Plus Jakarta Sans", body: "Inter", hand: "Playpen Sans" },
  },
];

export function fontSetOf(fonts: SlideTheme["fonts"]): FontSet | undefined {
  return fontSets.find(
    (set) =>
      set.fonts.display === fonts.display &&
      set.fonts.body === fonts.body &&
      set.fonts.hand === fonts.hand,
  );
}

export const bookedAndSlightlyBusy: SlideTheme = {
  brandName: "Booked & Slightly Busy",
  tagline: "For people with books to read and things to do.",
  handle: "",
  decoration: "full",
  colors: {
    page: "#F7EDE3",
    paper: "#FFFBF6",
    rule: "#EADFF0",
    frame: "#FFFFFF",
    primary: "#4A274F",
    primarySoft: "#6E4574",
    secondary: "#2F4A3F",
    soft: "#D9C7E6",
    accent: "#E78A2F",
  },
  fonts: {
    display: "Playfair Display",
    body: "DM Sans",
    hand: "Caveat",
  },
};

/**
 * A made-up brand for the sample posts and the marketing pages, so nothing public carries a real
 * account's name or look without its owner's say-so.
 */
export const sampleTheme: SlideTheme = {
  brandName: "Your Book Club",
  tagline: "Books, notes and loud opinions.",
  handle: "",
  decoration: "full",
  colors: {
    page: "#F3EDE4",
    paper: "#FFFCF7",
    rule: "#E4DCCF",
    frame: "#FFFFFF",
    primary: "#1F3557",
    primarySoft: "#3C5578",
    secondary: "#8A3B26",
    soft: "#F1CDB0",
    accent: "#2F8F7A",
  },
  fonts: {
    display: "Playfair Display",
    body: "DM Sans",
    hand: "Caveat",
  },
};

/** Every face falls back to the bundled emoji font before anything on the machine. */
export function fontStack(family: string, generic: "serif" | "sans-serif" | "cursive"): string {
  return `"${family}", "Noto Color Emoji", ${generic}`;
}

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function alpha(hex: string, opacity: number): string {
  return `rgba(${rgb(hex).join(",")},${opacity})`;
}

/** The colour moved `amount` (0 to 1) of the way towards white. */
export function tint(hex: string, amount: number): string {
  const [r, g, b] = rgb(hex).map((c) => Math.round(c + (255 - c) * amount));
  return `rgb(${r},${g},${b})`;
}

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #4A274F");

/** A theme as stored on a brand kit and edited on the Brand Kit page. */
export const slideThemeSchema = z.object({
  brandName: z
    .string()
    .trim()
    .min(1, "Give your slides a name")
    .max(60, "Keep the name to 60 characters"),
  tagline: z.string().trim().max(90, "Keep the tagline to 90 characters"),
  // Kits saved before these two existed still load.
  handle: z
    .string()
    .trim()
    .transform((value) => value.replace(/^@/, ""))
    .pipe(
      z
        .string()
        .regex(
          /^[A-Za-z0-9._]{0,30}$/,
          "Use letters, numbers, full stops and underscores, up to 30",
        ),
    )
    .default(""),
  decoration: z.enum(["full", "light", "minimal"]).default("full"),
  colors: z.object({
    page: hex,
    paper: hex,
    rule: hex,
    frame: hex,
    primary: hex,
    primarySoft: hex,
    secondary: hex,
    soft: hex,
    accent: hex,
  }),
  fonts: z
    .object({ display: z.string(), body: z.string(), hand: z.string() })
    .refine((fonts) => fontSetOf(fonts), "Choose one of the font sets"),
});

export type DecorationLevel = "full" | "light" | "minimal";

export const decorationLevels: { id: DecorationLevel; label: string }[] = [
  { id: "full", label: "Full" },
  { id: "light", label: "Light" },
  { id: "minimal", label: "Minimal" },
];

/**
 * The decorations each level leaves off a new slide. Only ornaments: what holds the text (paper,
 * cards, bands) and the account name stay at every level.
 */
export const decorationsOff: Record<DecorationLevel, string[]> = {
  full: [],
  light: ["doodles"],
  minimal: ["doodles", "tape", "grain", "turn", "swipe", "shelf", "question", "quote"],
};

/** The roles a theme's colours play, in the words the Brand Kit page uses. */
export const colorRoles: Record<keyof SlideTheme["colors"], string> = {
  page: "Background",
  paper: "Paper",
  rule: "Ruled lines",
  frame: "Photo frames",
  primary: "Headlines and text",
  primarySoft: "Softer text",
  secondary: "Second colour",
  soft: "Tape and panels",
  accent: "Doodles",
};

/** Starting points on the Brand Kit page. Names describe the colours, not anyone's account. */
export const themePresets: { id: string; label: string; colors: SlideTheme["colors"] }[] = [
  { id: "plum", label: "Plum and cream", colors: bookedAndSlightlyBusy.colors },
  { id: "navy", label: "Navy and clay", colors: sampleTheme.colors },
  {
    id: "forest",
    label: "Forest and peach",
    colors: {
      page: "#EEF0E8",
      paper: "#FBFCF7",
      rule: "#DCE3D3",
      frame: "#FFFFFF",
      primary: "#23412F",
      primarySoft: "#46644F",
      secondary: "#A2482C",
      soft: "#F4C9A8",
      accent: "#C0841A",
    },
  },
];

/** The colours templates set text in, and what that text sits on. */
const textPairs = [
  { text: "primary", on: "page" },
  { text: "primary", on: "paper" },
  { text: "secondary", on: "page" },
  { text: "secondary", on: "paper" },
] as const;

export type ContrastIssue = {
  text: keyof SlideTheme["colors"];
  on: keyof SlideTheme["colors"];
  ratio: number;
};

/**
 * Text colours too close to what they sit on, for a warning on the Brand Kit page. The schema
 * accepts any colours: it is the user's brand, so this warns and never blocks.
 */
export function contrastIssues(colors: SlideTheme["colors"]): ContrastIssue[] {
  return textPairs.flatMap(({ text, on }) => {
    const ratio = contrastRatio(colors[text], colors[on]);
    return ratio !== null && ratio < readableContrast ? [{ text, on, ratio }] : [];
  });
}
