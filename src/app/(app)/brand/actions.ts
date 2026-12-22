"use server";

import { revalidatePath } from "next/cache";

import { firstIssueMessage } from "@/lib/issues";
import { requireUserId } from "@/server/auth";
import { saveSlideTheme } from "@/server/brand";
import { slideThemeSchema } from "@/slides/theme";

export type SaveResult = { saved: boolean; error: string | null };

/** The slide style every template reads. Saving restyles every post on its next render. */
export async function saveSlideStyleAction(input: unknown): Promise<SaveResult> {
  const userId = await requireUserId();
  const parsed = slideThemeSchema.safeParse(input);

  if (!parsed.success) return { saved: false, error: firstIssueMessage(parsed.error) };

  await saveSlideTheme(userId, parsed.data);
  revalidatePath("/brand");
  revalidatePath("/dashboard");

  return { saved: true, error: null };
}
