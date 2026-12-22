import type { CSSProperties } from "react";

import type { SlideContext, SlideKind } from "../contract";
import { Sparkle, Squiggle, Star, Tape } from "../decorations";
import { em, fitProps } from "../fit";
import { SlotImage, SlotParagraphs, SlotText, unbroken } from "../slots";
import { alpha } from "../theme";
import { fonts, Page, ruled, SlideHeader } from "../parts";

const TORN_BAND =
  "polygon(0% 14%,6% 6%,12% 12%,19% 4%,26% 11%,33% 3%,40% 10%,47% 2%,54% 9%,61% 3%,68% 11%,75% 4%,82% 10%,89% 2%,95% 9%,100% 4%,100% 100%,0% 100%)";
const TORN_PANEL =
  "polygon(0% 4%,6% 1%,13% 4%,20% 0%,28% 3%,35% 0%,43% 4%,50% 1%,58% 4%,65% 0%,73% 3%,80% 0%,88% 4%,95% 1%,100% 3%,100% 97%,93% 100%,85% 97%,77% 100%,69% 97%,61% 100%,53% 97%,45% 100%,37% 97%,29% 100%,21% 97%,13% 100%,6% 97%,0% 99%)";
const TORN_TOP =
  "polygon(0% 6%,6% 2%,13% 5%,20% 1%,27% 5%,34% 0%,41% 5%,48% 1%,55% 6%,62% 1%,69% 5%,76% 0%,83% 5%,90% 1%,96% 6%,100% 2%,100% 100%,0% 100%)";

const LAYOUTS = {
  left: { coverX: 76, coverY: 210, coverRot: -3, tapeX: 180, tapeY: 186, tapeRot: -6, colX: 516 },
  right: { coverX: 624, coverY: 206, coverRot: 3, tapeX: 846, tapeY: 186, tapeRot: 36, colX: 88 },
  centre: { coverX: 350, coverY: 168, coverRot: -1.5, tapeX: 455, tapeY: 146, tapeRot: 3, colX: 0 },
} as const;

type Layout = keyof typeof LAYOUTS;

const READING = 33;

function BookSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const variant = (ctx.variant in LAYOUTS ? ctx.variant : "left") as Layout;
  const layout = LAYOUTS[variant];

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 80% 6%,rgba(255,255,255,.6),transparent 40%),radial-gradient(circle at 8% 96%,${alpha(c.secondary, 0.07)},transparent 50%)`}
    >
      <SlideHeader ctx={ctx} />

      {variant === "left" && ctx.shows("band") && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 230,
              background: c.secondary,
              clipPath: TORN_BAND,
            }}
          />
          {ctx.shows("doodles") && (
            <Star size={64} color={c.page} style={{ right: 92, bottom: 44 }} />
          )}
        </>
      )}
      {variant === "right" && ctx.shows("doodles") && (
        <>
          <Sparkle size={44} color={c.secondary} style={{ left: 520, top: 166 }} />
          <Star
            size={60}
            color={c.accent}
            style={{ left: 92, bottom: 40, transform: "rotate(10deg)" }}
          />
        </>
      )}

      <div
        data-slot="cover"
        style={{
          position: "absolute",
          left: layout.coverX,
          top: layout.coverY,
          width: 380,
          padding: "20px 20px 44px",
          boxSizing: "border-box",
          background: c.frame,
          transform: `rotate(${layout.coverRot}deg)`,
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 30px 50px -26px ${alpha(c.primary, 0.45)}`,
          ...ctx.nudge("cover"),
        }}
      >
        <SlotImage ctx={ctx} slot="cover" width={340} height={516} />
      </div>
      {ctx.shows("tape") && (
        <Tape
          color={variant === "right" ? alpha(c.accent, 0.5) : alpha(c.soft, 0.9)}
          style={{
            left: layout.tapeX,
            top: layout.tapeY,
            width: 170,
            height: 52,
            transform: `rotate(${layout.tapeRot}deg)`,
            ...ctx.nudge("cover"),
          }}
        />
      )}

      {variant === "centre" ? (
        <Centred ctx={ctx} />
      ) : (
        <>
          <TitleColumn ctx={ctx} left={layout.colX} withAside={variant === "left"} />
          {variant === "left" ? (
            <div
              {...fitProps(READING, 24)}
              style={{
                position: "absolute",
                left: 88,
                top: 830,
                width: 904,
                maxHeight: 480,
                ...ruled(ctx, 52, 36, READING),
                transform: "rotate(0.8deg)",
                boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 24px 40px -24px ${alpha(c.primary, 0.35)}`,
                padding: `${em(40, READING)} ${em(56, READING)} ${em(44, READING)}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                fontSize: READING,
              }}
            >
              <SlotParagraphs
                ctx={ctx}
                slot="reaction"
                style={{ fontWeight: 500, lineHeight: em(52, READING), color: c.primary }}
              />
            </div>
          ) : (
            // One column, so a long reaction gives up room to the handwritten line instead of
            // running under it.
            <div
              style={{
                position: "absolute",
                left: 44,
                right: 44,
                top: 816,
                bottom: 40,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div
                {...fitProps(READING, 24)}
                style={{
                  flex: "0 1 auto",
                  minHeight: 0,
                  maxHeight: 394,
                  background: c.soft,
                  transform: "rotate(-1.2deg)",
                  clipPath: TORN_PANEL,
                  padding: "46px 96px 50px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  gap: em(14, READING),
                  fontSize: READING,
                }}
              >
                <SlotParagraphs
                  ctx={ctx}
                  slot="reaction"
                  style={{ fontWeight: 500, lineHeight: 1.45, color: c.primary }}
                />
              </div>
              <Aside
                ctx={ctx}
                fit={58}
                style={{
                  flex: "none",
                  alignSelf: "flex-end",
                  marginRight: 68,
                  marginBottom: 14,
                  maxWidth: 640,
                  maxHeight: 150,
                  transform: "rotate(-3deg)",
                }}
                color={c.secondary}
                arrow="corner"
              />
            </div>
          )}
        </>
      )}
    </Page>
  );
}

function BookNumber({ ctx, size, width }: { ctx: SlideContext; size: string; width: string }) {
  if (!ctx.shows("number")) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <span
        style={{
          fontFamily: fonts(ctx).hand,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1,
          color: ctx.theme.colors.secondary,
        }}
      >
        No. {ctx.itemNo}
      </span>
      <Squiggle
        width={width}
        height={`calc(${width} * 0.12)`}
        color={ctx.theme.colors.accent}
        style={{ marginTop: "-0.065em" }}
      />
    </div>
  );
}

function Byline({ ctx, style }: { ctx: SlideContext; style: CSSProperties }) {
  const author = ctx.text("author");
  if (!author) return <SlotText ctx={ctx} slot="author" style={style} />;
  return (
    <span data-slot="author" style={style}>
      by {unbroken(author)}
    </span>
  );
}

const TITLE = 62;

function TitleColumn({
  ctx,
  left,
  withAside,
}: {
  ctx: SlideContext;
  left: number;
  withAside: boolean;
}) {
  const c = ctx.theme.colors;
  return (
    <div
      {...fitProps(TITLE, 44)}
      style={{
        position: "absolute",
        left,
        top: 196,
        width: 470,
        height: 580,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: em(10, TITLE),
        fontSize: TITLE,
      }}
    >
      <BookNumber ctx={ctx} size={em(84, TITLE)} width={em(150, TITLE)} />
      <SlotText
        ctx={ctx}
        slot="title"
        style={{
          fontFamily: fonts(ctx).display,
          fontWeight: 700,
          lineHeight: 1.04,
          letterSpacing: "-0.01em",
          textWrap: "balance",
          color: c.primary,
        }}
      />
      <Byline
        ctx={ctx}
        style={{ fontWeight: 500, fontSize: em(32, TITLE), lineHeight: 1.3, color: c.secondary }}
      />
      {withAside && (
        <Aside
          ctx={ctx}
          style={{
            marginTop: em(22, TITLE),
            alignItems: "flex-start",
            transform: "rotate(-2deg)",
            fontSize: em(50, TITLE),
          }}
          color={c.primary}
          arrow="up"
        />
      )}
    </div>
  );
}

/**
 * The user's own line in handwriting, with an arrow. Moves as one piece when nudged. With `fit`
 * it is a fitted block of its own; without, it sizes from the block around it.
 */
function Aside({
  ctx,
  fit,
  style,
  color,
  arrow,
}: {
  ctx: SlideContext;
  fit?: number;
  style: CSSProperties;
  color: string;
  arrow: "up" | "corner" | "none";
}) {
  const aside = ctx.text("aside");
  if (!aside) return null;
  const accent = ctx.theme.colors.accent;
  const stroke = {
    stroke: accent,
    strokeWidth: 4.5,
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <div
      data-slot="aside"
      {...(fit ? fitProps(fit, Math.round(fit * 0.7)) : {})}
      style={{
        display: "flex",
        gap: "0.17em",
        ...(fit ? { fontSize: fit } : {}),
        ...style,
        ...ctx.nudge("aside"),
      }}
    >
      {arrow === "up" && (
        <svg
          aria-hidden
          viewBox="0 0 64 70"
          style={{ flex: "none", width: "1.08em", height: "1.2em", marginTop: "0.12em" }}
        >
          <path d="M40 66 C 18 54, 12 34, 22 8" {...stroke} />
          <path d="M10 22 L22 6 L34 22" {...stroke} />
        </svg>
      )}
      <span
        style={{
          fontFamily: fonts(ctx).hand,
          fontWeight: 700,
          lineHeight: arrow === "corner" ? 1 : 1.04,
          color,
          textAlign: arrow === "corner" ? "right" : "left",
          textWrap: "balance",
        }}
      >
        {/* Inline, so it stays against the first word however the line wraps. */}
        {arrow === "corner" && (
          <svg
            aria-hidden
            viewBox="0 0 80 70"
            style={{
              display: "inline-block",
              width: "1.1em",
              height: "0.97em",
              marginRight: "0.17em",
              verticalAlign: "-0.1em",
            }}
          >
            <path d="M6 60 C 30 62, 56 44, 62 14" {...stroke} />
            <path d="M48 24 L62 10 L74 28" {...stroke} />
          </svg>
        )}
        {unbroken(aside)}
      </span>
    </div>
  );
}

const CENTRE_TITLE = 64;

function Centred({ ctx }: { ctx: SlideContext }) {
  const c = ctx.theme.colors;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 236,
          transform: "rotate(-8deg)",
          fontSize: 92,
        }}
      >
        <BookNumber ctx={ctx} size="1em" width={em(160, 92)} />
      </div>
      {ctx.shows("doodles") && (
        <>
          <Star
            size={84}
            color={c.accent}
            style={{ left: 830, top: 300, transform: "rotate(12deg)" }}
          />
          <Sparkle size={40} color={c.secondary} style={{ left: 900, top: 430 }} />
        </>
      )}
      <Aside
        ctx={ctx}
        fit={44}
        style={{
          position: "absolute",
          left: 790,
          top: 520,
          width: 230,
          maxHeight: 230,
          transform: "rotate(4deg)",
        }}
        color={c.primary}
        arrow="none"
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 770,
          bottom: -40,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          gap: 30,
        }}
      >
        <div
          {...fitProps(CENTRE_TITLE, 44)}
          style={{
            maxHeight: 210,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: em(8, CENTRE_TITLE),
            padding: "0 108px",
            textAlign: "center",
            fontSize: CENTRE_TITLE,
          }}
        >
          <SlotText
            ctx={ctx}
            slot="title"
            style={{
              fontFamily: fonts(ctx).display,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.01em",
              textWrap: "balance",
              color: c.primary,
            }}
          />
          <Byline
            ctx={ctx}
            style={{ fontWeight: 500, fontSize: em(32, CENTRE_TITLE), color: c.secondary }}
          />
        </div>
        {/* minHeight 0 keeps the panel at its share of the slide, so long text shrinks instead of growing it. */}
        <div
          {...fitProps(READING, 24)}
          style={{
            flex: 1,
            minHeight: 0,
            margin: "0 -20px",
            background: c.secondary,
            transform: "rotate(-1.5deg)",
            clipPath: TORN_TOP,
            padding: "64px 128px 80px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: em(14, READING),
            fontSize: READING,
          }}
        >
          <SlotParagraphs
            ctx={ctx}
            slot="reaction"
            style={{ fontWeight: 500, lineHeight: 1.5, color: c.page }}
          />
        </div>
      </div>
    </>
  );
}

export const book: SlideKind = {
  id: "book",
  label: "Book",
  slots: {
    cover: {
      type: "image",
      label: "Book cover",
      hint: "The real cover of this book, from the user's photos. Never a stand-in.",
      required: true,
      aspect: 340 / 516,
      nudge: { move: 60, rotate: 8 },
    },
    title: {
      type: "text",
      label: "Book title",
      hint: "The book's title, as the user wrote it.",
      required: true,
      multiline: false,
      chars: { fits: 30, max: 60 },
    },
    author: {
      type: "text",
      label: "Author",
      hint: 'The author\'s name, as the user wrote it. The template adds "by".',
      required: true,
      multiline: false,
      chars: { fits: 24, max: 44 },
    },
    reaction: {
      type: "text",
      label: "Your reaction",
      hint: "What the user thought of the book, in their words. Split only between sentences or lines.",
      required: true,
      multiline: true,
      chars: { fits: 240, max: 420 },
    },
    aside: {
      type: "text",
      label: "Handwritten line",
      hint: "Optional: one short line of the user's own, set in handwriting. Often the last line of their reaction.",
      required: false,
      multiline: false,
      chars: { fits: 36, max: 70 },
      nudge: { move: 80, rotate: 10 },
    },
  },
  variants: [
    { id: "left", label: "Cover on the left" },
    { id: "right", label: "Cover on the right" },
    { id: "centre", label: "Cover in the middle" },
  ],
  decorations: [
    { id: "number", label: "Book number" },
    { id: "tape", label: "Tape" },
    { id: "doodles", label: "Stars and doodles" },
    { id: "band", label: "Torn band" },
    { id: "grain", label: "Paper grain" },
  ],
  render: BookSlide,
};
