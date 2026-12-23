// Node only. Exports slides with the Chrome installed on the machine, through playwright-core,
// and checks each render: what loaded, what was painted, and what the user still needs to fix.
//
// Code passed to page.evaluate is a string on purpose: tsx keeps function names by injecting a
// helper the page does not have, so named functions inside evaluated code break under the scripts.

import { existsSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";

import { type Browser, chromium, type Page } from "playwright-core";

import type { SlideSize } from "./document";

const ORIGIN = "http://slides.local";
// GPU rasterising alternated between two resamplings of a scaled photo (about 1 render in 4).
// Software rasterising is deterministic and is what a server without a GPU does anyway.
const CHROME_ARGS = ["--disable-gpu", "--force-color-profile=srgb"];

export type Rendered = {
  /** PNG unless the render asked for JPEG. */
  png: Buffer;
  /** The render went wrong: a font, image or emoji did not draw, the page errored, or it reached outside. */
  problems: string[];
  /** The render is right but the post needs the user: text that does not fit, empty required slots. */
  flags: string[];
  faces: string[];
  ms: number;
};

/**
 * A slot once the slide is fitted: where it is, the size its type ended at (null for a photo), and
 * whether it still does not fit or runs off the slide.
 */
export type SlotMeasure = {
  slot: string;
  fontSize: number | null;
  overflow: boolean;
  box: { x: number; y: number; width: number; height: number };
};

export type SlideRenderer = {
  version: string;
  render: (html: string, size: SlideSize, image?: ImageType) => Promise<Rendered>;
  /** Lays the slide out and fits it, without a picture: for measuring what slots hold. */
  measure: (html: string, size: SlideSize) => Promise<SlotMeasure[]>;
  close: () => Promise<void>;
};

/** Export format. JPEG is for web pictures of slides, where a PNG would be several times bigger. */
export type ImageType = { type: "png" } | { type: "jpeg"; quality: number };

type EmojiBox = { emoji: string; x: number; y: number; width: number; height: number };
type Inspection = {
  families: string[];
  faces: { family: string; style: string; status: string }[];
  brokenImages: string[];
  emoji: EmojiBox[];
  overflow: string[][];
  empty: string[];
  offSlide: string[];
};

// Runs in the slide once it is ready: the font every piece of text asked for first, the faces that
// loaded, images that failed, where each colour emoji was laid out, and the fit and empty flags.
const INSPECT = `(async () => {
  await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => undefined)));
  const families = new Set();
  const emoji = [];
  const colourEmoji = /\\p{Emoji_Presentation}|\\uFE0F/u;
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent || "";
    const parent = node.parentElement;
    if (!text.trim() || !parent || parent.closest("script,style")) continue;
    families.add(getComputedStyle(parent).fontFamily.split(",")[0].trim().replace(/"/g, ""));
    for (const { segment, index } of graphemes.segment(text)) {
      if (!colourEmoji.test(segment)) continue;
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const r = range.getBoundingClientRect();
      emoji.push({ emoji: segment, x: r.x, y: r.y, width: r.width, height: r.height });
    }
  }
  return {
    families: Array.from(families),
    faces: Array.from(document.fonts)
      .filter((f) => f.status !== "unloaded")
      .map((f) => ({ family: f.family.replace(/"/g, ""), style: f.style, status: f.status })),
    brokenImages: Array.from(document.images)
      .filter((img) => img.naturalWidth === 0)
      .map((img) => (img.getAttribute("src") || "").slice(0, 80)),
    emoji,
    overflow: Array.from(document.querySelectorAll("[data-overflow]"), (el) =>
      Array.from(el.querySelectorAll("[data-slot]"), (s) => s.getAttribute("data-slot") || "")
        .concat(el.getAttribute("data-slot") || "")
        .filter(Boolean),
    ),
    empty: Array.from(document.querySelectorAll("[data-empty]"), (el) => el.getAttribute("data-slot") || ""),
    offSlide: Array.from(document.querySelectorAll("[data-slot]:not(img):not([data-empty])"))
      .filter((el) => {
        if (!(el.textContent || "").trim()) return false;
        const r = el.getBoundingClientRect();
        return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
      })
      .map((el) => el.getAttribute("data-slot") || ""),
  };
})()`;

// Share of strongly coloured pixels in the exported PNG where each emoji was laid out. A font can
// load and reserve space yet paint nothing, so this looks at the output itself.
const EMOJI_COLOUR = `async ({ data, type, boxes }) => {
  const img = new Image();
  img.src = "data:image/" + type + ";base64," + data;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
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
      if (Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) > 60) colourful++;
    }
    return { emoji: b.emoji, share: colourful / (px.length / 4) };
  });
}`;

/**
 * Serves the slide and its bundled files from one made-up origin. Anything else is blocked, so
 * nothing outside Compose can change a render. `assets` maps URL prefixes to folders.
 */
async function serve(
  page: Page,
  assets: Record<string, string>,
  current: { html: string; blocked: string[] },
) {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) {
      current.blocked.push(url.href);
      return route.abort("blockedbyclient");
    }
    if (url.pathname === "/") {
      return route.fulfill({ contentType: "text/html; charset=utf-8", body: current.html });
    }
    const prefix = Object.keys(assets).find((p) => url.pathname.startsWith(p));
    if (!prefix) return route.fulfill({ status: 404, body: "" });
    const dir = path.resolve(assets[prefix]);
    const file = path.resolve(dir, decodeURIComponent(url.pathname.slice(prefix.length)));
    if (!file.startsWith(dir + path.sep) || !existsSync(file)) {
      return route.fulfill({ status: 404, body: "" });
    }
    return route.fulfill({ path: file });
  });
}

function problemsWith(
  check: Inspection,
  colour: { emoji: string; share: number }[],
  errors: string[],
  blocked: string[],
): string[] {
  const problems: string[] = [];
  const loaded = new Set(check.faces.filter((f) => f.status === "loaded").map((f) => f.family));
  const wanted = new Set(check.families);
  if (check.emoji.length > 0) wanted.add("Noto Color Emoji");
  for (const family of wanted) {
    if (!loaded.has(family)) problems.push(`font not loaded: ${family}`);
  }
  for (const face of check.faces.filter((f) => f.status === "error")) {
    problems.push(`font failed: ${face.family} ${face.style}`);
  }
  for (const src of check.brokenImages) problems.push(`image failed: ${src}`);
  for (const c of colour.filter((c) => c.share < 0.1)) {
    problems.push(
      `emoji not painted in colour: ${c.emoji} (${(c.share * 100).toFixed(0)}% coloured)`,
    );
  }
  for (const error of errors) problems.push(`page error: ${error}`);
  for (const url of blocked) problems.push(`blocked request: ${url.slice(0, 120)}`);
  return problems;
}

function flagsFrom(check: Inspection): string[] {
  const flags = check.overflow.map(
    (slots) =>
      `does not fit at the smallest size: ${[...new Set(slots)].join(", ") || "a text block"}`,
  );
  for (const slot of new Set(check.offSlide)) flags.push(`runs off the slide: ${slot}`);
  for (const slot of new Set(check.empty)) flags.push(`empty: ${slot}`);
  return flags;
}

// Runs in the fitted slide: where each slot is, the smallest type its text is set in (read from
// the text itself, since a slot can be a wrapper), and whether it does not fit its box or runs off
// the slide.
const MEASURE = `(() => {
  const over = new Set();
  for (const el of document.querySelectorAll("[data-overflow]")) {
    for (const s of [el, ...el.querySelectorAll("[data-slot]")]) {
      const slot = s.getAttribute("data-slot");
      if (slot) over.add(slot);
    }
  }
  const slots = new Map();
  for (const el of document.querySelectorAll("[data-slot]")) {
    if (el.hasAttribute("data-empty")) continue;
    const slot = el.getAttribute("data-slot");
    const r = el.getBoundingClientRect();
    const entry = slots.get(slot) || { slot, fontSize: null, left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    entry.left = Math.min(entry.left, r.left);
    entry.top = Math.min(entry.top, r.top);
    entry.right = Math.max(entry.right, r.right);
    entry.bottom = Math.max(entry.bottom, r.bottom);
    if (!(el instanceof HTMLImageElement)) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!(n.textContent || "").trim() || !n.parentElement) continue;
        const size = parseFloat(getComputedStyle(n.parentElement).fontSize);
        entry.fontSize = Math.min(entry.fontSize ?? Infinity, size);
      }
    }
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
      over.add(slot);
    }
    slots.set(slot, entry);
  }
  return Array.from(slots.values(), (e) => ({
    slot: e.slot,
    fontSize: e.fontSize,
    overflow: over.has(e.slot),
    box: { x: e.left, y: e.top, width: e.right - e.left, height: e.bottom - e.top },
  }));
})()`;

/** A Chromium build to run instead of the installed Chrome, such as the serverless one. */
export type BrowserBuild = { executablePath: string; args: string[] };

/** One Chrome for many slides. Close it when done. */
export async function openRenderer(
  assets: Record<string, string>,
  build?: BrowserBuild,
): Promise<SlideRenderer> {
  const browser: Browser = await chromium.launch(
    build
      ? { executablePath: build.executablePath, args: [...build.args, ...CHROME_ARGS] }
      : { channel: "chrome", args: CHROME_ARGS },
  );
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const current = { html: "", blocked: [] as string[] };
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await serve(page, assets, current);

  return {
    version: browser.version(),
    async render(html, size, image = { type: "png" }) {
      const start = performance.now();
      current.html = html;
      current.blocked = [];
      errors.length = 0;
      await page.setViewportSize(size);
      await page.goto(`${ORIGIN}/`, { waitUntil: "load" });
      await page.waitForSelector("html[data-ready]", { state: "attached", timeout: 15_000 });
      const check = (await page.evaluate(INSPECT)) as Inspection;
      const png = await page.screenshot({
        ...image,
        clip: { x: 0, y: 0, ...size },
        animations: "disabled",
        caret: "hide",
      });
      const colour =
        check.emoji.length === 0
          ? []
          : ((await page.evaluate(
              `(${EMOJI_COLOUR})(${JSON.stringify({ data: png.toString("base64"), type: image.type, boxes: check.emoji })})`,
            )) as {
              emoji: string;
              share: number;
            }[]);
      return {
        png,
        problems: problemsWith(check, colour, [...errors], [...current.blocked]),
        flags: flagsFrom(check),
        faces: [
          ...new Set(
            check.faces.filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.style}`),
          ),
        ],
        ms: performance.now() - start,
      };
    },
    async measure(html, size) {
      current.html = html;
      current.blocked = [];
      await page.setViewportSize(size);
      await page.goto(`${ORIGIN}/`, { waitUntil: "load" });
      await page.waitForSelector("html[data-ready]", { state: "attached", timeout: 15_000 });
      return (await page.evaluate(MEASURE)) as SlotMeasure[];
    },
    close: () => browser.close(),
  };
}
