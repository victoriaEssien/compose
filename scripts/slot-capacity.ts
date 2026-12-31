// Measures how much text each slot really holds, so the capacities placement is told match the
// drawn slides (tasks.md, Phase 14).
//
//   pnpm slot-capacity            every template
//   pnpm slot-capacity recap      only templates whose id contains "recap"
//   pnpm slot-capacity --fonts modern   with another font set (theme.ts), Classic by default
//
// For every text slot of every slide kind, in each sample slide of that kind (so the other slots
// hold typical content), the slot gets longer and longer made-up prose, and is measured against
// the slide with a few words in it:
//   fits: the longest text at full size that changes nothing else on the slide
//   max:  the longest that still works: it fits its box and the slide, is readable on a phone,
//         covers no other slot, and leaves every other slot fitting and readable
// and prints both beside what the template declares. Free: local Chrome, no AI.

import path from "node:path";

import { SMALLEST_READABLE } from "../src/slides/checks";
import { openRenderer, type SlideRenderer, type SlotMeasure } from "../src/slides/chrome";
import type { PostData, SlideData, Template } from "../src/slides/contract";
import { blankSlide } from "../src/slides/post";
import { latestTemplates } from "../src/slides/registry";
import { slideHtml } from "../src/slides/render";
import { samples } from "../src/slides/samples";
import { fontSets, sampleTheme } from "../src/slides/theme";

const args = process.argv.slice(2);
const fontsAt = args.indexOf("--fonts");
const fontSet = (() => {
  const set = fontsAt >= 0 ? fontSets.find((f) => f.id === args[fontsAt + 1]) : fontSets[0];
  if (!set) throw new Error(`Font sets: ${fontSets.map((f) => f.id).join(", ")}`);
  return set;
})();
const theme = { ...sampleTheme, fonts: fontSet.fonts };

// Made up, in the voice of a reading account, so word lengths and punctuation are typical.
const PROSE =
  "I stayed up far too late with this one and I regret nothing. The twist in the middle had me " +
  "gasping on the sofa, and the ending? I did not see it coming at all. Short chapters, sharp " +
  "dialogue and a narrator you can never quite trust. My friends are sick of hearing about it, " +
  "honestly, but I will keep going until every one of them has read it too. Five stars, no notes. ";

/** About `n` characters of prose, cut back to a whole word. */
function prose(n: number) {
  const long = PROSE.repeat(Math.ceil(n / PROSE.length) + 1);
  const cut = long.slice(0, n);
  const end = long[n] === " " ? cut : cut.slice(0, Math.max(1, cut.lastIndexOf(" ")));
  return end.trim();
}

/** Each sample slide of a kind, as the context its slots are measured in; a blank one if none. */
function contexts(template: Template, kind: string): { label: string; slide: SlideData }[] {
  const found = samples.flatMap(({ name, post }) =>
    post.template.id === template.id
      ? post.slides
          .filter((s) => s.kind === kind)
          .map((slide) => ({ label: `${name} ${slide.variant}`, slide }))
      : [],
  );
  const seen = new Set<string>();
  const distinct = found.filter((c) => {
    const key = `${c.slide.variant}:${Object.keys(c.slide.slots).sort().join()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (distinct.length) return distinct;
  const def = template.kinds[kind];
  return def.variants.map((v) => ({ label: `blank ${v.id}`, slide: blankSlide(def, v.id) }));
}

async function measureWith(
  renderer: SlideRenderer,
  template: Template,
  slide: SlideData,
  slot: string,
  text: string,
): Promise<Map<string, SlotMeasure>> {
  const post: PostData = {
    template: { id: template.id, version: template.version },
    slides: [{ ...slide, slots: { ...slide.slots, [slot]: text } }],
  };
  const all = await renderer.measure(slideHtml(post, 0, theme), template.format);
  return new Map(all.map((m) => [m.slot, m]));
}

type Box = SlotMeasure["box"];
const area = (b: Box) => b.width * b.height;
function overlap(a: Box, b: Box) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
}

/**
 * Whether the slide still works with this text in `slot`, against the slide with a few words in
 * it. `strict` also asks for full size, with nothing else on the slide changed in size.
 */
function works(
  slot: string,
  now: Map<string, SlotMeasure>,
  before: Map<string, SlotMeasure>,
  strict: boolean,
) {
  const me = now.get(slot);
  const was = before.get(slot);
  if (!me || !was || me.overflow || me.fontSize === null || was.fontSize === null) return false;
  if (me.fontSize < (strict ? was.fontSize - 0.5 : SMALLEST_READABLE)) return false;
  for (const [other, then] of before) {
    if (other === slot) continue;
    const o = now.get(other);
    if (!o) return false;
    if (o.overflow && !then.overflow) return false;
    if (o.fontSize !== null && then.fontSize !== null) {
      if (
        o.fontSize < (strict ? then.fontSize - 0.5 : Math.min(then.fontSize, SMALLEST_READABLE))
      ) {
        return false;
      }
    }
    // Slots the template already lays over each other (a stamp on the quote's card) are left
    // alone; otherwise a sliver is not covering: 2% of the smaller of the two.
    if (overlap(was.box, then.box) > 0) continue;
    const slack = 0.02 * Math.min(area(me.box), area(o.box));
    if (overlap(me.box, o.box) > slack) return false;
  }
  return true;
}

/** The longest prose for which `ok` holds, by bisection on length. */
async function longest(ok: (text: string) => Promise<boolean>, hi = 1600) {
  if (!(await ok(prose(4)))) return 0;
  if (await ok(prose(hi))) return prose(hi).length;
  let lo = 4;
  while (hi - lo > 3) {
    const mid = Math.floor((lo + hi) / 2);
    if (await ok(prose(mid))) lo = mid;
    else hi = mid;
  }
  return prose(lo).length;
}

async function main() {
  const words = args
    .filter((_, i) => fontsAt < 0 || (i !== fontsAt && i !== fontsAt + 1))
    .map((w) => w.toLowerCase());
  // A free template's kinds are measured in the templates they come from.
  const templates = latestTemplates.filter(
    (t) => !t.free && (!words.length || words.some((w) => t.id.includes(w))),
  );
  const renderer = await openRenderer({
    "/fonts/": path.join(process.cwd(), "public", "fonts"),
  });
  try {
    console.log(`Font set: ${fontSet.label}`);
    console.log("template / kind / slot  [context]: declared fits/max -> measured fits/max");
    for (const template of templates) {
      for (const [kindId, kind] of Object.entries(template.kinds)) {
        for (const [slot, def] of Object.entries(kind.slots)) {
          if (def.type !== "text") continue;
          for (const { label, slide } of contexts(template, kindId)) {
            const before = await measureWith(renderer, template, slide, slot, prose(4));
            const full = before.get(slot)?.fontSize;
            if (!full) {
              console.log(`${template.id} / ${kindId} / ${slot}  [${label}]: not drawn`);
              continue;
            }
            const test = (strict: boolean) => async (text: string) =>
              works(slot, await measureWith(renderer, template, slide, slot, text), before, strict);
            const fits = await longest(test(true));
            const max = await longest(test(false));
            console.log(
              `${template.id} / ${kindId} / ${slot}  [${label}]: ${def.chars.fits}/${def.chars.max} -> ${fits}/${max}  (full size ${Math.round(full)}px)`,
            );
          }
        }
      }
    }
  } finally {
    await renderer.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
