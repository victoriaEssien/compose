import type { CSSProperties, ReactNode } from "react";

import type { SlideContext } from "./contract";
import { Grain } from "./decorations";
import { em } from "./fit";
import { twoDigits } from "./text";
import { SlotText, unbroken } from "./slots";
import { fontStack } from "./theme";

export function fonts(ctx: SlideContext) {
  return {
    display: fontStack(ctx.theme.fonts.display, "serif"),
    body: fontStack(ctx.theme.fonts.body, "sans-serif"),
    hand: fontStack(ctx.theme.fonts.hand, "cursive"),
  };
}

/** The page a scrapbook slide sits on, with its grain on top. */
export function Page({
  ctx,
  glow,
  background,
  children,
}: {
  ctx: SlideContext;
  glow: string;
  /** Instead of the brand's page colour, for templates with their own surface (a cork board). */
  background?: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: ctx.format.width,
        height: ctx.format.height,
        overflow: "hidden",
        background: background ?? ctx.theme.colors.page,
        fontFamily: fonts(ctx).body,
        color: ctx.theme.colors.primary,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: glow }} />
      {children}
      {ctx.shows("grain") && <Grain width={ctx.format.width} height={ctx.format.height} />}
    </div>
  );
}

/**
 * The account name in capitals, then the handle when the brand kit has one. Without a handle it
 * is the bare name span: a wrapper shifts centred labels by a fraction of a pixel.
 */
export function AccountName({ ctx, color }: { ctx: SlideContext; color?: string }) {
  const { brandName, handle } = ctx.theme;
  const name = (
    <span
      style={{
        fontWeight: 700,
        fontSize: 22,
        letterSpacing: ".18em",
        textTransform: "uppercase",
        color,
      }}
    >
      {brandName}
    </span>
  );
  if (!handle) return name;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 16,
        minWidth: 0,
        overflow: "hidden",
        whiteSpace: "nowrap",
        color,
      }}
    >
      {name}
      <span style={{ fontWeight: 500, fontSize: 22, letterSpacing: ".02em" }}>@{handle}</span>
    </span>
  );
}

/** Account name and slide counter, from the brand kit and the slide's position. */
export function SlideHeader({
  ctx,
  color,
  counterColor,
}: {
  ctx: SlideContext;
  color?: string;
  counterColor?: string;
}) {
  const label: CSSProperties = { fontSize: 22, letterSpacing: ".18em" };
  return (
    <div
      style={{
        position: "absolute",
        left: 88,
        right: 88,
        top: 76,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <AccountName ctx={ctx} color={color} />
      <span
        style={{
          ...label,
          fontWeight: 500,
          letterSpacing: ".06em",
          flex: "none",
          color: counterColor ?? ctx.theme.colors.secondary,
        }}
      >
        {twoDigits(ctx.slideNo)} / {twoDigits(ctx.slideCount)}
      </span>
    </div>
  );
}

/**
 * Notebook paper ruled every `pitch` px with a 2px line, measured at the block's `base` font size.
 * In em, so the lines stay under the text when the block's type shrinks to fit.
 */
export function ruled(
  ctx: SlideContext,
  pitch: number,
  offset: number,
  base: number,
): CSSProperties {
  const c = ctx.theme.colors;
  return {
    backgroundColor: c.paper,
    backgroundImage: `repeating-linear-gradient(to bottom,transparent 0,transparent ${em(pitch - 2, base)},${c.rule} ${em(pitch - 2, base)},${c.rule} ${em(pitch, base)})`,
    backgroundPosition: `0 ${em(offset, base)}`,
  };
}

/** The account name, centred across the top of a single post. */
export function BrandName({ ctx, top, color }: { ctx: SlideContext; top: number; color?: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <AccountName ctx={ctx} color={color} />
    </div>
  );
}

/** The author's name with "by" in front, or the slot's placeholder while it is empty. */
export function Byline({
  ctx,
  slot = "author",
  style,
}: {
  ctx: SlideContext;
  slot?: string;
  style: CSSProperties;
}) {
  const author = ctx.text(slot);
  if (!author) return <SlotText ctx={ctx} slot={slot} style={style} />;
  return (
    <span data-slot={slot} style={style}>
      by {unbroken(author)}
    </span>
  );
}
