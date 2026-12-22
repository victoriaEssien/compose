/** Brand Kit reads and writes (spec sections 10, 15 and 27). */
import "server-only";
import { eq } from "drizzle-orm";

import { sampleTheme, type SlideTheme } from "@/slides/theme";
import { defaultBrandKit } from "@/types/brand";
import type { BrandKit } from "@/types/brand";
import { db } from "./db/client";
import { brand } from "./db/schema";

function toBrandKit(row: typeof brand.$inferSelect): BrandKit {
  return {
    name: row.name,
    username: row.username,
    logoUrl: row.logoUrl,
    avatarUrl: row.avatarUrl,
    fonts: row.fonts,
    colors: row.colors,
    style: row.style,
    voice: row.voice,
  };
}

/** Falls back to the defaults so the renderer and AI always have a kit to work from. */
export async function loadBrandKit(userId: string): Promise<BrandKit> {
  const [row] = await db().select().from(brand).where(eq(brand.userId, userId)).limit(1);
  return row ? toBrandKit(row) : defaultBrandKit;
}

export async function seedBrandKit(userId: string) {
  await db()
    .insert(brand)
    .values({ userId, ...defaultBrandKit })
    .onConflictDoNothing();
}

export async function saveBrandKit(userId: string, kit: BrandKit) {
  await db()
    .insert(brand)
    .values({ userId, ...kit })
    .onConflictDoUpdate({ target: brand.userId, set: kit });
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
  if (row?.theme) return row.theme;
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
