import type { ReactElement } from "react";

import type { PostData } from "./contract";
import { slideContext } from "./post";
import { getTemplate } from "./registry";
import type { SlideTheme } from "./theme";

/** One slide of a post, drawn by its template version. Safe in the browser and on the server. */
export function renderSlide(post: PostData, index: number, theme: SlideTheme): ReactElement {
  const template = getTemplate(post.template.id, post.template.version);
  if (!template) throw new Error(`No template ${post.template.id}@${post.template.version}`);
  const ctx = slideContext(post, template, theme, index);
  return ctx.kind.render(ctx);
}
