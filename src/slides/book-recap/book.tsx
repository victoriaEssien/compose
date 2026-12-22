import type { CSSProperties } from "react";

import { Grain, Sparkle, Squiggle, Star, Tape } from "../decorations";
import { portrait } from "../document";
import { curlyQuotes } from "../text";
import { alpha, fontStack, type SlideTheme } from "../theme";
import { SlideHeader, type BookSlots, type BookVariant, type SlidePosition } from "./parts";

const TORN_BAND =
  "polygon(0% 14%,6% 6%,12% 12%,19% 4%,26% 11%,33% 3%,40% 10%,47% 2%,54% 9%,61% 3%,68% 11%,75% 4%,82% 10%,89% 2%,95% 9%,100% 4%,100% 100%,0% 100%)";
const TORN_PANEL =
  "polygon(0% 4%,6% 1%,13% 4%,20% 0%,28% 3%,35% 0%,43% 4%,50% 1%,58% 4%,65% 0%,73% 3%,80% 0%,88% 4%,95% 1%,100% 3%,100% 97%,93% 100%,85% 97%,77% 100%,69% 97%,61% 100%,53% 97%,45% 100%,37% 97%,29% 100%,21% 97%,13% 100%,6% 97%,0% 99%)";
const TORN_TOP =
  "polygon(0% 6%,6% 2%,13% 5%,20% 1%,27% 5%,34% 0%,41% 5%,48% 1%,55% 6%,62% 1%,69% 5%,76% 0%,83% 5%,90% 1%,96% 6%,100% 2%,100% 100%,0% 100%)";

const LAYOUTS = {
  a: {
    coverX: 76,
    coverY: 210,
    coverRot: -3,
    tapeX: 180,
    tapeY: 186,
    tapeRot: -6,
    tape: "soft",
    colX: 516,
  },
  b: {
    coverX: 624,
    coverY: 206,
    coverRot: 3,
    tapeX: 846,
    tapeY: 186,
    tapeRot: 36,
    tape: "accent",
    colX: 88,
  },
  c: {
    coverX: 350,
    coverY: 168,
    coverRot: -1.5,
    tapeX: 455,
    tapeY: 146,
    tapeRot: 3,
    tape: "soft",
    colX: 0,
  },
} as const;

type Fonts = { display: string; body: string; hand: string };

export function BookSlide({
  theme,
  slots,
  n,
  variant,
  grain,
  ...position
}: {
  theme: SlideTheme;
  slots: BookSlots;
  /** The book's number in the list: "No. 1". */
  n: number;
  variant: BookVariant;
  grain: boolean;
} & SlidePosition) {
  const c = theme.colors;
  const layout = LAYOUTS[variant];
  const fonts: Fonts = {
    display: fontStack(theme.fonts.display, "serif"),
    body: fontStack(theme.fonts.body, "sans-serif"),
    hand: fontStack(theme.fonts.hand, "cursive"),
  };
  const title = curlyQuotes(slots.title);
  const author = curlyQuotes(slots.author);
  const reaction = slots.reaction.map(curlyQuotes);
  const aside = slots.aside ? curlyQuotes(slots.aside) : "";
  const tapeColor = layout.tape === "soft" ? alpha(c.soft, 0.9) : alpha(c.accent, 0.5);

  return (
    <div
      style={{
        position: "relative",
        width: portrait.width,
        height: portrait.height,
        overflow: "hidden",
        background: c.page,
        fontFamily: fonts.body,
        color: c.primary,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 80% 6%,rgba(255,255,255,.6),transparent 40%),radial-gradient(circle at 8% 96%,${alpha(c.secondary, 0.07)},transparent 50%)`,
        }}
      />
      <SlideHeader theme={theme} {...position} />

      {variant === "a" && (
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
          <Star size={64} color={c.page} style={{ right: 92, bottom: 44 }} />
        </>
      )}
      {variant === "b" && (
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
        }}
      >
        <img
          src={slots.cover.src}
          alt={`Cover of ${title} by ${author}`}
          style={{ display: "block", width: 340, height: 516, objectFit: "cover" }}
        />
      </div>
      <Tape
        color={tapeColor}
        style={{
          left: layout.tapeX,
          top: layout.tapeY,
          width: 170,
          height: 52,
          transform: `rotate(${layout.tapeRot}deg)`,
        }}
      />

      {variant !== "c" && (
        <div
          style={{
            position: "absolute",
            left: layout.colX,
            top: 196,
            width: 470,
            height: 580,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <span
              style={{
                fontFamily: fonts.hand,
                fontWeight: 700,
                fontSize: 84,
                lineHeight: 1,
                color: c.secondary,
              }}
            >
              No. {n}
            </span>
            <Squiggle width={150} color={c.accent} style={{ marginTop: -4 }} />
          </div>
          <span
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 62,
              lineHeight: 1.04,
              letterSpacing: "-0.01em",
              color: c.primary,
            }}
          >
            {title}
          </span>
          <span style={{ fontWeight: 500, fontSize: 32, lineHeight: 1.3, color: c.secondary }}>
            by {author}
          </span>
          {variant === "a" && aside && (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
                marginTop: 22,
                transform: "rotate(-2deg)",
              }}
            >
              <svg
                aria-hidden
                width={54}
                height={60}
                viewBox="0 0 64 70"
                style={{ flex: "none", marginTop: 6 }}
              >
                <path
                  d="M40 66 C 18 54, 12 34, 22 8"
                  stroke={c.accent}
                  strokeWidth={4.5}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M10 22 L22 6 L34 22"
                  stroke={c.accent}
                  strokeWidth={4.5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  fontFamily: fonts.hand,
                  fontWeight: 700,
                  fontSize: 50,
                  lineHeight: 1.02,
                  color: c.primary,
                }}
              >
                {aside}
              </span>
            </div>
          )}
        </div>
      )}

      {variant === "a" && (
        <div
          style={{
            position: "absolute",
            left: 88,
            top: 830,
            width: 904,
            backgroundColor: c.paper,
            backgroundImage: `repeating-linear-gradient(to bottom,transparent 0,transparent 50px,${c.rule} 50px,${c.rule} 52px)`,
            backgroundPosition: "0 36px",
            transform: "rotate(0.8deg)",
            boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 24px 40px -24px ${alpha(c.primary, 0.35)}`,
            padding: "40px 56px 44px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Paragraphs
            lines={reaction}
            style={{ fontWeight: 500, fontSize: 33, lineHeight: "52px", color: c.primary }}
          />
        </div>
      )}

      {variant === "b" && (
        <>
          <div
            style={{
              position: "absolute",
              left: 44,
              top: 816,
              width: 992,
              background: c.soft,
              transform: "rotate(-1.2deg)",
              clipPath: TORN_PANEL,
              padding: "46px 96px 50px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <Paragraphs
              lines={reaction}
              style={{ fontWeight: 500, fontSize: 33, lineHeight: 1.45, color: c.primary }}
            />
          </div>
          {aside && (
            <div
              style={{
                position: "absolute",
                right: 112,
                bottom: 54,
                maxWidth: 640,
                display: "flex",
                alignItems: "flex-end",
                gap: 10,
                transform: "rotate(-3deg)",
              }}
            >
              <svg aria-hidden width={64} height={56} viewBox="0 0 80 70" style={{ flex: "none" }}>
                <path
                  d="M6 60 C 30 62, 56 44, 62 14"
                  stroke={c.accent}
                  strokeWidth={4.5}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M48 24 L62 10 L74 28"
                  stroke={c.accent}
                  strokeWidth={4.5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  fontFamily: fonts.hand,
                  fontWeight: 700,
                  fontSize: 58,
                  lineHeight: 1,
                  color: c.secondary,
                  textAlign: "right",
                }}
              >
                {aside}
              </span>
            </div>
          )}
        </>
      )}

      {variant === "c" && (
        <CentredBook
          theme={theme}
          fonts={fonts}
          n={n}
          title={title}
          author={author}
          reaction={reaction}
          aside={aside}
        />
      )}

      {grain && <Grain width={portrait.width} height={portrait.height} />}
    </div>
  );
}

function CentredBook({
  theme,
  fonts,
  n,
  title,
  author,
  reaction,
  aside,
}: {
  theme: SlideTheme;
  fonts: Fonts;
  n: number;
  title: string;
  author: string;
  reaction: string[];
  aside: string;
}) {
  const c = theme.colors;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          transform: "rotate(-8deg)",
        }}
      >
        <span
          style={{
            fontFamily: fonts.hand,
            fontWeight: 700,
            fontSize: 92,
            lineHeight: 1,
            color: c.secondary,
          }}
        >
          No. {n}
        </span>
        <Squiggle width={160} color={c.accent} style={{ marginTop: -4 }} />
      </div>
      <Star
        size={84}
        color={c.accent}
        style={{ left: 830, top: 300, transform: "rotate(12deg)" }}
      />
      <Sparkle size={40} color={c.secondary} style={{ left: 900, top: 430 }} />
      {aside && (
        <div
          style={{
            position: "absolute",
            left: 790,
            top: 520,
            width: 230,
            transform: "rotate(4deg)",
          }}
        >
          <span
            style={{
              fontFamily: fonts.hand,
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1.04,
              color: c.primary,
            }}
          >
            {aside}
          </span>
        </div>
      )}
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
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            padding: "0 108px",
            textAlign: "center",
          }}
        >
          <span
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 64,
              lineHeight: 1.04,
              letterSpacing: "-0.01em",
              color: c.primary,
            }}
          >
            {title}
          </span>
          <span style={{ fontWeight: 500, fontSize: 32, color: c.secondary }}>by {author}</span>
        </div>
        <div
          style={{
            flex: 1,
            margin: "0 -20px",
            background: c.secondary,
            transform: "rotate(-1.5deg)",
            clipPath: TORN_TOP,
            padding: "64px 128px 80px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <Paragraphs
            lines={reaction}
            style={{ fontWeight: 500, fontSize: 33, lineHeight: 1.5, color: c.page }}
          />
        </div>
      </div>
    </>
  );
}

function Paragraphs({ lines, style }: { lines: string[]; style: CSSProperties }) {
  return lines.map((line, i) => (
    <span key={i} style={{ display: "block", ...style }}>
      {line}
    </span>
  ));
}
