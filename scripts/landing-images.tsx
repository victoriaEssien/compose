// Renders the pictures of slides on the landing and sign-in pages from the made-up sample posts,
// so the marketing pages show real template output without anyone's unposted content.
//
//   pnpm landing-images
//
// Writes JPEGs to src/assets/landing/. Rerun after changing a template or a sample, and commit
// the results. Paper grain is left off: it is invisible at these sizes and triples the file size.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { openRenderer } from "../src/slides/chrome";
import type { PostData } from "../src/slides/contract";
import { getTemplate } from "../src/slides/registry";
import { slideHtml } from "../src/slides/render";
import { samples } from "../src/slides/samples";
import { sampleTheme as theme } from "../src/slides/theme";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "src", "assets", "landing");

/** File name, sample post and slide index. */
const pictures: [string, string, number][] = [
  ["recap-cover", "book-recap", 0],
  ["recap-book-left", "book-recap", 1],
  ["recap-book-right", "book-recap", 2],
  ["recap-book-centre", "book-recap", 3],
  ["recap-closing", "book-recap", 4],
  ["side-by-side", "side-by-side", 0],
  ["pin-board", "pin-board", 0],
];

function withoutGrain(post: PostData): PostData {
  const template = getTemplate(post.template.id, post.template.version)!;
  return {
    ...post,
    slides: post.slides.map((slide) =>
      template.kinds[slide.kind].decorations.some((d) => d.id === "grain")
        ? { ...slide, hidden: [...slide.hidden, "grain"] }
        : slide,
    ),
  };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const renderer = await openRenderer({ "/fonts/": path.join(ROOT, "public", "fonts") });
  let failed = false;
  try {
    for (const [file, name, index] of pictures) {
      const sample = samples.find((s) => s.name === name);
      if (!sample) throw new Error(`No sample ${name}`);
      const post = withoutGrain(sample.post);
      const template = getTemplate(post.template.id, post.template.version)!;
      const result = await renderer.render(slideHtml(post, index, theme), template.format, {
        type: "jpeg",
        quality: 86,
      });
      const problems = [...result.problems, ...result.flags];
      failed ||= problems.length > 0;
      await writeFile(path.join(OUT, `${file}.jpg`), result.png);
      console.log(`${file}.jpg  ${(result.png.length / 1024).toFixed(0)} KB`);
      for (const p of problems) console.log(`  PROBLEM: ${p}`);
    }
  } finally {
    await renderer.close();
  }
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
