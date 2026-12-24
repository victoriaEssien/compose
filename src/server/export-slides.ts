/** Draws a v2 post's slides as PNGs for download (spec 11), with headless Chrome. */
import "server-only";
import { createHash } from "node:crypto";
import path from "node:path";

import { env } from "@/lib/env";
import { type BrowserBuild, openRenderer, type SlideRenderer } from "@/slides/chrome";
import type { PostData } from "@/slides/contract";
import { getTemplate } from "@/slides/registry";
import { slideHtml } from "@/slides/render";
import { samples } from "@/slides/samples";
import { shots } from "@/slides/shots";
import { sampleTheme, type SlideTheme } from "@/slides/theme";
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

/**
 * Vercel has no Chrome, so there export runs the serverless Chromium build (unpacked into /tmp on
 * a cold start). Anywhere else it uses the Chrome installed on the machine, as `pnpm slides` does.
 */
async function browserBuild(): Promise<BrowserBuild | undefined> {
  if (!env().VERCEL) return undefined;
  const { default: Chromium } = await import("@sparticuz/chromium");
  // Slides need no WebGL; skipping it skips unpacking SwiftShader too.
  Chromium.setGraphicsMode = false;
  return { executablePath: await Chromium.executablePath(), args: Chromium.args };
}

async function withRenderer<T>(draw: (renderer: SlideRenderer) => Promise<T>): Promise<T> {
  let renderer;
  try {
    renderer = await openRenderer(
      { "/fonts/": path.join(process.cwd(), "public", "fonts") },
      await browserBuild(),
    );
  } catch (error) {
    console.error("[export] could not start Chrome", error);
    throw new ExportError("The browser that draws the slides did not start. Try again.", 503);
  }
  try {
    return await draw(renderer);
  } finally {
    await renderer.close();
  }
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
  return withRenderer(async (renderer) => {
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
  });
}

/**
 * Draws the made-up sample cover, touching no one's posts: proof that the browser starts here and
 * that fonts, emoji and drawing all work. `problems` lists anything that did not render.
 */
export async function renderCheck() {
  const sample = samples[0].post;
  const template = getTemplate(sample.template.id, sample.template.version)!;
  return withRenderer(async (renderer) => {
    const rendered = await renderer.render(slideHtml(sample, 0, sampleTheme), template.format);
    return {
      png: rendered.png,
      problems: rendered.problems,
      ms: Math.round(rendered.ms),
      browser: renderer.version,
    };
  });
}

/**
 * The screenshot tests' slides (shots.ts), drawn here. A SHA-256 of each picture, which is the
 * same on every run of the same code and Chrome, with anything that did not render.
 */
export async function drawShots() {
  return withRenderer(async (renderer) => {
    const drawn = [];
    for (const { name, post, index, theme } of shots) {
      const template = getTemplate(post.template.id, post.template.version)!;
      const rendered = await renderer.render(slideHtml(post, index, theme), template.format);
      const sha256 = createHash("sha256").update(rendered.png).digest("hex");
      drawn.push({ name, sha256, problems: rendered.problems });
    }
    return { browser: renderer.version, shots: drawn };
  });
}

/** One of the screenshot tests' slides as a PNG, or null when there is no shot by that name. */
export async function drawShot(name: string): Promise<Buffer | null> {
  const shot = shots.find((s) => s.name === name);
  if (!shot) return null;
  const template = getTemplate(shot.post.template.id, shot.post.template.version)!;
  return withRenderer(async (renderer) => {
    const rendered = await renderer.render(
      slideHtml(shot.post, shot.index, shot.theme),
      template.format,
    );
    return rendered.png;
  });
}
