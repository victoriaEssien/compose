/** Draws a v2 post's slides as PNGs for download (spec 11), with headless Chrome. */
import "server-only";
import path from "node:path";

import type { PostData } from "@/slides/contract";
import { openRenderer } from "@/slides/chrome";
import { slideHtml } from "@/slides/render";
import type { SlideTheme } from "@/slides/theme";
import { isOwnPhoto, type SlidePost } from "./slide-posts";

const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

export class ExportError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/**
 * The renderer reaches nothing outside the slide (chrome.ts), so photos go in as data. Each is
 * fetched here, and only if it is one of the user's own uploads.
 */
async function inlinePhotos(userId: string, document: PostData): Promise<PostData> {
  const sources = new Set(
    document.slides.flatMap((slide) =>
      Object.values(slide.slots).flatMap((v) => (typeof v === "object" ? [v.src] : [])),
    ),
  );
  const data = new Map<string, string>();
  await Promise.all(
    [...sources].map(async (src) => {
      if (!isOwnPhoto(userId, src)) {
        throw new ExportError("A photo on these slides is not one of yours.", 400);
      }
      const response = await fetch(src, { signal: AbortSignal.timeout(15_000) }).catch(() => null);
      const type = response?.headers.get("content-type") ?? "";
      if (!response?.ok || !type.startsWith("image/")) {
        throw new ExportError("A photo could not be loaded. Try again in a moment.", 502);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > MAX_PHOTO_BYTES) throw new ExportError("A photo is too large.", 413);
      data.set(src, `data:${type};base64,${bytes.toString("base64")}`);
    }),
  );
  return {
    ...document,
    slides: document.slides.map((slide) => ({
      ...slide,
      slots: Object.fromEntries(
        Object.entries(slide.slots).map(([id, v]) => [
          id,
          typeof v === "object" ? { ...v, src: data.get(v.src)! } : v,
        ]),
      ),
    })),
  };
}

/** The slides as PNGs, all of them or just one, at the template's full size. */
export async function exportSlides(
  userId: string,
  post: SlidePost,
  theme: SlideTheme,
  only?: number,
): Promise<{ index: number; png: Buffer }[]> {
  const indices = only === undefined ? post.document.slides.map((_, i) => i) : [only];
  const document = await inlinePhotos(userId, post.document);

  let renderer;
  try {
    renderer = await openRenderer({ "/fonts/": path.join(process.cwd(), "public", "fonts") });
  } catch (error) {
    console.error("[export] could not start Chrome", error);
    throw new ExportError(
      "Downloading needs a browser to draw the slides, and this server does not have one yet.",
      503,
    );
  }
  try {
    const out = [];
    for (const index of indices) {
      const html = slideHtml(document, index, theme);
      const rendered = await renderer.render(html, post.template.format);
      if (rendered.problems.length) {
        console.warn("[export]", post.id, `slide ${index + 1}`, rendered.problems);
      }
      out.push({ index, png: rendered.png });
    }
    return out;
  } finally {
    await renderer.close();
  }
}
