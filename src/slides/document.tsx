import type { ReactNode } from "react";

export const SLIDE_FONTS_HREF = "/fonts/slides/fonts.css";

export type SlideSize = { width: number; height: number };

export const portrait: SlideSize = { width: 1080, height: 1350 };

/**
 * A slide is a whole document of its own, so nothing from the app's styles can leak in and the
 * editor and the export lay it out identically.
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
  const css = `html,body{margin:0;width:${size.width}px;height:${size.height}px;overflow:hidden}body{font-synthesis:none}`;
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>{title}</title>
        <link rel="stylesheet" href={SLIDE_FONTS_HREF} />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
