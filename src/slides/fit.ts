// Text fitting in the browser (spec 4.1). An element marked with data-fit-base and data-fit-min
// gets the base font size, then shrinks in small steps until its content fits its box. Still too
// big at the minimum, it is marked data-overflow for the quality checks. Children size themselves
// in em, so a whole block shrinks together.
//
// Plain DOM code with no inner named functions: the export inlines `fitSlide.toString()` into the
// slide document, and bundlers that keep names would otherwise inject helpers it cannot see.

export function fitSlide(root: ParentNode): void {
  const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-fit-min]"));
  for (const el of elements) {
    const base = Number(el.getAttribute("data-fit-base"));
    const min = Number(el.getAttribute("data-fit-min"));
    const style = el.style;
    const box = [style.maxHeight, style.height, style.flex];
    let size = base;
    for (;;) {
      style.fontSize = `${size}px`;
      // The height the box allows, then the height its content needs with no limit. Not
      // scrollHeight: with tight line spacing Chrome counts the glyphs' full height as overflow,
      // a few px past a box the lines fit in.
      const allowed = el.offsetHeight;
      style.maxHeight = "none";
      style.height = "auto";
      style.flex = "none";
      const needed = el.offsetHeight;
      style.maxHeight = box[0];
      style.height = box[1];
      style.flex = box[2];
      const fits = needed <= allowed + 1 && el.scrollWidth <= el.clientWidth + 1;
      if (fits || size <= min) {
        if (fits) el.removeAttribute("data-overflow");
        else el.setAttribute("data-overflow", "");
        break;
      }
      size = Math.max(min, Math.floor(size * 0.96 * 10) / 10);
    }
  }
}

/**
 * Runs in the exported document once the page has loaded: lay out, wait for the fonts that layout
 * asked for, fit, then flag the document ready for the screenshot.
 */
export const FIT_SCRIPT = `addEventListener("load", function () {
  document.body.getBoundingClientRect();
  document.fonts.ready.then(function () {
    (${fitSlide.toString()})(document.body);
    document.documentElement.setAttribute("data-ready", "");
  });
});`;

/** Props for a box whose type shrinks to fit: base and smallest font size in px. */
export function fitProps(base: number, min: number) {
  return { "data-fit-base": base, "data-fit-min": min };
}

/** A size in px expressed relative to a fitted block's base size, so it shrinks with the block. */
export function em(px: number, base: number): string {
  return `${Math.round((px / base) * 1000) / 1000}em`;
}
