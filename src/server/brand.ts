/** The brand kit row and the slide theme stored on it. */
import "server-only";
import { eq } from "drizzle-orm";

import { sampleTheme, type SlideTheme, slideThemeSchema } from "@/slides/theme";
import { defaultBrandKit } from "@/types/brand";
import { db } from "./db/client";
import { brand } from "./db/schema";

export async function seedBrandKit(userId: string) {
  await db()
    .insert(brand)
    .values({ userId, ...defaultBrandKit })
    .onConflictDoNothing();
}

/**
 * The kit as slide templates read it. Until the user picks colours, slides use the made-up
 * sample palette under their own brand name.
 */
export async function loadSlideTheme(userId: string): Promise<SlideTheme> {
  const [row] = await db()
    .select({ name: brand.name, theme: brand.theme })
    .from(brand)
    .where(eq(brand.userId, userId))
    .limit(1);
  // Parsed, so a kit saved before a field existed gets that field's default.
  const saved = slideThemeSchema.safeParse(row?.theme);
  if (saved.success) return saved.data;
  return { ...sampleTheme, brandName: row?.name ?? defaultBrandKit.name, tagline: "" };
}

export async function hasSlideTheme(userId: string): Promise<boolean> {
  const [row] = await db()
    .select({ theme: brand.theme })
    .from(brand)
    .where(eq(brand.userId, userId))
    .limit(1);
  return Boolean(row?.theme);
}

export async function saveSlideTheme(userId: string, theme: SlideTheme) {
  await seedBrandKit(userId);
  await db().update(brand).set({ theme }).where(eq(brand.userId, userId));
}
