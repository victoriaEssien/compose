// Render proof (tasks.md, Phase 13): draws the "Four books later..." cover and book slides from
// the v2 slide components and exports them as PNGs through headless Chrome.
//
//   pnpm render-proof
//
// Uses the Chrome installed on this machine. Writes to out/render-proof/.
//
// Needs fixtures/bsb/, which is not committed: the repo is public and the post is not out yet.
// four-books.json holds the reactions exactly as written in the drafts (only the breaks between
// lines are placed) and covers/ the book covers. Titles are as printed on the covers; the drafts
// typed "A good girls guide to murder" and "Pretty girls", which the word-for-word rule would place
// until the user corrects them on the slide.

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";

import { chromium, type Page } from "playwright-core";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { z } from "zod";

import { BookSlide } from "../src/slides/book-recap/book";
import { CoverSlide } from "../src/slides/book-recap/cover";
import { variantFor } from "../src/slides/book-recap/parts";
import { portrait, SlideDocument } from "../src/slides/document";
import { bookedAndSlightlyBusy as theme } from "../src/slides/theme";

const ORIGIN = "http://slides.local";
const ROOT = process.cwd();
const OUT = path.join(ROOT, "out", "render-proof");
const FIXTURE = path.join(ROOT, "fixtures", "bsb", "four-books.json");
const ASSETS: Record<string, string> = {
  "/fonts/": path.join(ROOT, "public", "fonts"),
  "/covers/": path.join(ROOT, "fixtures", "bsb", "covers"),
};

const fixtureSchema = z.object({
  cover: z.object({ title: z.string(), subtitle: z.string() }),
  books: z
    .array(
      z.object({
        title: z.string(),
        author: z.string(),
        coverFile: z.string(),
        reaction: z.array(z.string()).min(1),
        aside: z.string().optional(),
      }),
    )
    .min(1),
});
const EMOJI = /\p{Extended_Pictographic}/u;
// GPU rasterising alternated between two resamplings of the scaled cover photo (about 1 render in
// 4). Software rasterising is deterministic and is what a server without a GPU does anyway.
const CHROME_ARGS = ["--disable-gpu", "--force-color-profile=srgb"];

type Slide = { name: string; element: ReactElement; text: string };

function buildSlides({ cover, books }: z.infer<typeof fixtureSchema>): Slide[] {
  const slideCount = books.length + 2;
  return [
    {
      name: "01-cover",
      text: cover.title + cover.subtitle,
      element: (
        <CoverSlide
          theme={theme}
          slots={cover}
          itemCount={books.length}
          slideNo={1}
          slideCount={slideCount}
          grain
        />
      ),
    },
    ...books.map((book, i) => ({
      name: `0${i + 2}-book-${variantFor(i)}`,
      text: [book.title, book.author, ...book.reaction, book.aside ?? ""].join(" "),
      element: (
        <BookSlide
          theme={theme}
          slots={{ ...book, cover: { src: `/covers/${book.coverFile}` } }}
          n={i + 1}
          variant={variantFor(i)}
          slideNo={i + 2}
          slideCount={slideCount}
          grain
        />
      ),
    })),
  ];
}

function toHtml(slide: Slide): string {
  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <SlideDocument title={slide.name} size={portrait}>
        {slide.element}
      </SlideDocument>,
    )
  );
}

/** Serves the slide and its bundled files; anything else is blocked, so nothing outside Compose can change a render. */
async function serve(page: Page, html: () => string, blocked: string[]) {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) {
      blocked.push(url.href);
      return route.abort("blockedbyclient");
    }
    if (url.pathname === "/") {
      return route.fulfill({ contentType: "text/html; charset=utf-8", body: html() });
    }
    const prefix = Object.keys(ASSETS).find((p) => url.pathname.startsWith(p));
    const file =
      prefix && path.join(ASSETS[prefix], decodeURIComponent(url.pathname.slice(prefix.length)));
    if (!file || !file.startsWith(ASSETS[prefix!]) || !existsSync(file)) {
      return route.fulfill({ status: 404, body: "" });
    }
    return route.fulfill({ path: file });
  });
}

type EmojiBox = { emoji: string; x: number; y: number; width: number; height: number };
type Check = {
  faces: { family: string; style: string; status: string }[];
  brokenImages: string[];
  emoji: EmojiBox[];
};

/** Waits for fonts and images, then reports what loaded and where every emoji was laid out. */
async function settle(page: Page): Promise<Check> {
  return page.evaluate(async () => {
    document.body.getBoundingClientRect();
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => undefined)));

    const emoji: EmojiBox[] = [];
    const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const { segment, index } of graphemes.segment(node.textContent ?? "")) {
        if (!new RegExp("\\p{Extended_Pictographic}", "u").test(segment)) continue;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const r = range.getBoundingClientRect();
        emoji.push({ emoji: segment, x: r.x, y: r.y, width: r.width, height: r.height });
      }
    }
    return {
      faces: Array.from(document.fonts)
        .filter((f) => f.status !== "unloaded")
        .map((f) => ({ family: f.family.replace(/"/g, ""), style: f.style, status: f.status })),
      brokenImages: Array.from(document.images)
        .filter((img) => img.naturalWidth === 0)
        .map((img) => img.getAttribute("src") ?? ""),
      emoji,
    };
  });
}

/**
 * Share of strongly coloured pixels in the exported PNG where each emoji was laid out. A font can
 * load and reserve space yet paint nothing, so this looks at the output itself.
 */
async function emojiColour(page: Page, png: Buffer, boxes: EmojiBox[]) {
  if (boxes.length === 0) return [];
  return page.evaluate(
    async ({ data, boxes }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return boxes.map((b) => {
        const px = ctx.getImageData(
          Math.floor(b.x),
          Math.floor(b.y),
          Math.max(1, Math.ceil(b.width)),
          Math.max(1, Math.ceil(b.height)),
        ).data;
        let colourful = 0;
        for (let i = 0; i < px.length; i += 4) {
          if (Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) > 60)
            colourful++;
        }
        return { emoji: b.emoji, share: colourful / (px.length / 4) };
      });
    },
    { data: png.toString("base64"), boxes },
  );
}

function problemsWith(
  slide: Slide,
  check: Check,
  colour: { emoji: string; share: number }[],
): string[] {
  const problems: string[] = [];
  const loaded = new Set(check.faces.filter((f) => f.status === "loaded").map((f) => f.family));
  const expected = [theme.fonts.display, theme.fonts.body, theme.fonts.hand];
  if (EMOJI.test(slide.text)) expected.push("Noto Color Emoji");
  for (const family of expected) {
    if (!loaded.has(family)) problems.push(`font not loaded: ${family}`);
  }
  for (const face of check.faces.filter((f) => f.status === "error")) {
    problems.push(`font failed: ${face.family} ${face.style}`);
  }
  for (const src of check.brokenImages) problems.push(`image failed: ${src}`);
  if (EMOJI.test(slide.text) && check.emoji.length === 0)
    problems.push("emoji in the text but none laid out");
  for (const c of colour.filter((c) => c.share < 0.1)) {
    problems.push(
      `emoji not painted in colour: ${c.emoji} (${(c.share * 100).toFixed(0)}% coloured)`,
    );
  }
  return problems;
}

async function renderAll(slides: Slide[], write: boolean) {
  const launchStart = performance.now();
  const browser = await chromium.launch({ channel: "chrome", args: CHROME_ARGS });
  const launchMs = performance.now() - launchStart;
  const context = await browser.newContext({ viewport: portrait, deviceScaleFactor: 1 });
  const page = await context.newPage();
  let html = "";
  const blocked: string[] = [];
  await serve(page, () => html, blocked);

  const results = [];
  for (const slide of slides) {
    const t0 = performance.now();
    html = toHtml(slide);
    await page.goto(`${ORIGIN}/`, { waitUntil: "load" });
    const t1 = performance.now();
    const check = await settle(page);
    const t2 = performance.now();
    const png = await page.screenshot({
      type: "png",
      clip: { x: 0, y: 0, ...portrait },
      animations: "disabled",
      caret: "hide",
    });
    const t3 = performance.now();
    const colour = await emojiColour(page, png, check.emoji);
    if (write) await writeFile(path.join(OUT, `${slide.name}.png`), png);
    results.push({
      name: slide.name,
      timing: `load ${(t1 - t0).toFixed(0)}, settle ${(t2 - t1).toFixed(0)}, screenshot ${(t3 - t2).toFixed(0)} ms`,
      hash: createHash("sha256").update(png).digest("hex").slice(0, 16),
      problems: problemsWith(slide, check, colour),
      faces: [
        ...new Set(
          check.faces.filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.style}`),
        ),
      ],
    });
  }
  const version = browser.version();
  await browser.close();
  return { launchMs, results, blocked, version };
}

async function main() {
  for (const needed of [FIXTURE, ASSETS["/covers/"]]) {
    if (!existsSync(needed))
      throw new Error(
        `Missing ${path.relative(ROOT, needed)} (local only, see the top of this script)`,
      );
  }
  const fixture = fixtureSchema.parse(JSON.parse(await readFile(FIXTURE, "utf8")));
  await mkdir(OUT, { recursive: true });
  const slides = buildSlides(fixture);

  const first = await renderAll(slides, true);
  const second = await renderAll(slides, false);

  console.log(`Chrome ${first.version}, launch ${first.launchMs.toFixed(0)} ms\n`);
  let failed = first.blocked.length > 0;
  for (const [i, r] of first.results.entries()) {
    const same = r.hash === second.results[i].hash;
    failed ||= r.problems.length > 0 || !same;
    console.log(
      `${r.name}  ${r.timing}  ${same ? "identical on re-render" : "DIFFERS on re-render"}`,
    );
    console.log(`  fonts: ${r.faces.join(", ")}`);
    for (const p of r.problems) console.log(`  PROBLEM: ${p}`);
  }
  for (const url of first.blocked) console.log(`BLOCKED request to ${url}`);
  console.log(`\nPNGs in ${path.relative(ROOT, OUT)}`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
