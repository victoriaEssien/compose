/**
 * The brand row as the first version of Compose stored it. New users still get the seeded default
 * row, which also holds the v2 slide theme (`src/slides/theme.ts`).
 */
import { z } from "zod";

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Expected a 6-digit hex color, for example #101014");

export const fontFamilies = [
  "Inter",
  "Space Grotesk",
  "IBM Plex Sans",
  "Playfair Display",
  "JetBrains Mono",
] as const;

export const fontFamilySchema = z.enum(fontFamilies);

export const cardStyles = ["flat", "outlined", "elevated", "glass"] as const;
export const illustrationStyles = ["none", "line", "flat", "isometric", "three_d"] as const;
export const codeBlockStyles = ["dark", "light", "terminal"] as const;

export const cardStyleSchema = z.enum(cardStyles);
export const illustrationStyleSchema = z.enum(illustrationStyles);
export const codeBlockStyleSchema = z.enum(codeBlockStyles);

export const brandFontsSchema = z.object({
  primary: fontFamilySchema,
  secondary: fontFamilySchema,
});

export const brandColorsSchema = z.object({
  background: hexColorSchema,
  text: hexColorSchema,
  accent: hexColorSchema,
  muted: hexColorSchema,
});

export const brandStyleSchema = z.object({
  /** Corner radius in px, applied to cards and images by the renderer. */
  radius: z.number().int().min(0).max(48),
  card: cardStyleSchema,
  illustration: illustrationStyleSchema,
  codeBlock: codeBlockStyleSchema,
});

/** Free text rather than a structured list: it is inlined into prompts verbatim. */
export const brandVoiceSchema = z.string().max(1000);

export const brandKitSchema = z.object({
  name: z.string().min(1).max(60),
  username: z.string().min(1).max(40),
  logoUrl: z.url().nullable(),
  avatarUrl: z.url().nullable(),
  fonts: brandFontsSchema,
  colors: brandColorsSchema,
  style: brandStyleSchema,
  voice: brandVoiceSchema.nullable(),
});

export type BrandFonts = z.infer<typeof brandFontsSchema>;
export type BrandColors = z.infer<typeof brandColorsSchema>;
export type BrandStyle = z.infer<typeof brandStyleSchema>;
export type BrandKit = z.infer<typeof brandKitSchema>;

/** Seeded for every new user. The slide theme is stored on the same row. */
export const defaultBrandKit: BrandKit = {
  name: "Your brand",
  username: "@yourhandle",
  logoUrl: null,
  avatarUrl: null,
  fonts: { primary: "Inter", secondary: "Inter" },
  colors: { background: "#0B0B0F", text: "#F5F5F7", accent: "#6E56CF", muted: "#8A8A96" },
  style: { radius: 16, card: "flat", illustration: "line", codeBlock: "dark" },
  voice: null,
};
