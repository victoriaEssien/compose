import { renderToStaticMarkup } from "react-dom/server";

import type { PostData } from "./contract";
import { SlideDocument } from "./document";
import { renderSlide } from "./draw";
import { getTemplate } from "./registry";
import type { SlideTheme } from "./theme";

export { renderSlide };

/** The slide as the standalone HTML document the export screenshots. */
export function slideHtml(post: PostData, index: number, theme: SlideTheme): string {
  const template = getTemplate(post.template.id, post.template.version);
  if (!template) throw new Error(`No template ${post.template.id}@${post.template.version}`);
  const slide = post.slides[index];
  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <SlideDocument title={`${index + 1}. ${slide.kind}`} size={template.format}>
        {renderSlide(post, index, theme)}
      </SlideDocument>,
    )
  );
}
