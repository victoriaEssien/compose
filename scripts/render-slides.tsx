// Renders posts to PNGs through headless Chrome and checks every slide.
//
//   pnpm slides               every sample post and every local fixture
//   pnpm slides pin board     only posts whose name contains "pin" or "board"
//   pnpm slides --once        skip the second pass that checks renders are identical
//
// Samples come from src/slides/samples.ts. Fixtures are any post data JSON under fixtures/, which
// is where real posts that are not out yet live: fixtures/bsb/ is gitignored because the repo is
// public. Their images are served from /fixtures/. In fixtures/bsb/four-books.json the titles are
// as printed on the covers; the drafts typed "A good girls guide to murder" and "Pretty girls",
// which placement would keep word for word until the user corrects them on the slide.
//
// Writes out/slides/<post>/NN-kind-variant.png and out/slides/index.html to look through them.

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { openRenderer } from "../src/slides/chrome";
import { type PostData, postDataSchema } from "../src/slides/contract";
import { validatePost } from "../src/slides/post";
import { getTemplate } from "../src/slides/registry";
import { slideHtml } from "../src/slides/render";
import { samples } from "../src/slides/samples";
import { bookedAndSlightlyBusy, type SlideTheme, sampleTheme } from "../src/slides/theme";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out", "slides");
const FIXTURES = path.join(ROOT, "fixtures");

type Named = { name: string; post: PostData; theme: SlideTheme };
type SlideResult = {
  file: string;
  hash: string;
  ms: number;
  problems: string[];
  flags: string[];
};

async function fixtures(): Promise<Named[]> {
  if (!existsSync(FIXTURES)) return [];
  const entries = await readdir(FIXTURES, { recursive: true, withFileTypes: true });
  const posts: Named[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const file = path.join(entry.parentPath, entry.name);
    const parsed = postDataSchema.safeParse(JSON.parse(await readFile(file, "utf8")));
    const rel = path.relative(FIXTURES, file);
    if (!parsed.success) {
      console.log(`skipping ${rel}: not post data`);
      continue;
    }
    posts.push({
      name: rel.replace(/\.json$/, "").replace(/[\\/]/g, "-"),
      post: parsed.data,
      theme: bookedAndSlightlyBusy,
    });
  }
  return posts;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function contactSheet(results: { name: string; slides: SlideResult[] }[]): string {
  const rows = results
    .map(
      ({ name, slides }) =>
        `<section><h2>${esc(name)}</h2><div class="row">${slides
          .map(
            (s) =>
              `<figure><a href="${esc(name)}/${esc(s.file)}"><img src="${esc(name)}/${esc(s.file)}" alt=""></a><figcaption>${esc(s.file)}${[
                ...s.problems,
                ...s.flags,
              ]
                .map((p) => `<br><b>${esc(p)}</b>`)
                .join("")}</figcaption></figure>`,
          )
          .join("")}</div></section>`,
    )
    .join("");
  return `<!doctype html><meta charset="utf-8"><title>Slides</title><style>
body{font:14px system-ui,sans-serif;margin:24px;background:#f4f1ec;color:#222}
h2{font-size:15px;margin:28px 0 10px}.row{display:flex;gap:14px;overflow-x:auto;padding-bottom:8px}
figure{margin:0;flex:none;width:288px}img{width:288px;display:block;box-shadow:0 1px 4px rgba(0,0,0,.2)}
figcaption{margin-top:6px;color:#555}b{color:#a11;font-weight:600}</style>${rows}`;
}

async function main() {
  const args = process.argv.slice(2);
  const once = args.includes("--once");
  const filters = args.filter((a) => !a.startsWith("--"));
  const all = [...samples.map((s) => ({ ...s, theme: sampleTheme })), ...(await fixtures())];
  const posts = filters.length ? all.filter((p) => filters.some((f) => p.name.includes(f))) : all;
  if (posts.length === 0) throw new Error(`No posts match ${filters.join(" ")}`);

  const renderer = await openRenderer({
    "/fonts/": path.join(ROOT, "public", "fonts"),
    "/fixtures/": FIXTURES,
  });
  console.log(`Chrome ${renderer.version}\n`);
  let failed = false;
  const results: { name: string; slides: SlideResult[] }[] = [];

  try {
    for (const { name, post, theme } of posts) {
      const template = getTemplate(post.template.id, post.template.version);
      const invalid = template
        ? validatePost(post, template)
        : [`no template ${post.template.id}@${post.template.version}`];
      console.log(name);
      for (const problem of invalid) console.log(`  INVALID: ${problem}`);
      if (!template) {
        failed = true;
        continue;
      }
      failed ||= invalid.length > 0;

      const dir = path.join(OUT, name);
      await rm(dir, { recursive: true, force: true });
      await mkdir(dir, { recursive: true });
      const slides: SlideResult[] = [];
      for (const [i, slide] of post.slides.entries()) {
        const html = slideHtml(post, i, theme);
        const first = await renderer.render(html, template.format);
        const file = `${String(i + 1).padStart(2, "0")}-${slide.kind}-${slide.variant}.png`;
        await writeFile(path.join(dir, file), first.png);
        const hash = createHash("sha256").update(first.png).digest("hex");
        const problems = [...first.problems];
        if (!once) {
          const second = await renderer.render(html, template.format);
          if (createHash("sha256").update(second.png).digest("hex") !== hash) {
            problems.push("differs on re-render");
          }
        }
        failed ||= problems.length > 0;
        slides.push({ file, hash, ms: first.ms, problems, flags: first.flags });
        console.log(`  ${file}  ${first.ms.toFixed(0)} ms`);
        for (const p of problems) console.log(`    PROBLEM: ${p}`);
        for (const f of first.flags) console.log(`    flag: ${f}`);
      }
      results.push({ name, slides });
    }
  } finally {
    await renderer.close();
  }

  await writeFile(path.join(OUT, "index.html"), contactSheet(results));
  console.log(`\n${path.relative(ROOT, path.join(OUT, "index.html"))}`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
