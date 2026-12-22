import type { ReactNode } from "react";

import { FIT_SCRIPT } from "./fit";

export const SLIDE_FONTS_HREF = "/fonts/slides/fonts.css";

export type SlideSize = { width: number; height: number };

export const portrait: SlideSize = { width: 1080, height: 1350 };

/** The document a slide is drawn in. The editor writes the same shell into its frames. */
export function slideShell(size: SlideSize): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${SLIDE_FONTS_HREF}"><style>${slideCss(size)}</style></head><body><div id="slide"></div></body></html>`;
}

function slideCss(size: SlideSize) {
  return `html,body{margin:0;width:${size.width}px;height:${size.height}px;overflow:hidden}body{font-synthesis:none}`;
}

/**
 * A slide is a whole document of its own, so nothing from the app's styles can leak in and the
 * editor and the export lay it out identically. Its script fits the text once fonts have loaded
 * and then sets data-ready on the root; export waits for that before the screenshot.
 */
export function SlideDocument({
  title,
  size,
  children,
}: {
  title: string;
  size: SlideSize;
  children: ReactNode;
}) {
  const css = slideCss(size);
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>{title}</title>
        <link rel="stylesheet" href={SLIDE_FONTS_HREF} />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <div id="slide">{children}</div>
        <script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} />
      </body>
    </html>
  );
}
