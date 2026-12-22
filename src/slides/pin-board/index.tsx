import type { CSSProperties } from "react";

import type { SlideContext, SlideKind, Template } from "../contract";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { fonts, Page, ruled } from "../parts";
import { SlotImage, SlotParagraphs, SlotText } from "../slots";
import { alpha, tint } from "../theme";

// A quote pinned to a cork board and tied up with red string. The cork, the string and the stamp
// ink belong to the template, the way a notebook's paper does: the brand colours the rest.
const CORK = "#C39A6B";
const STRING = "#B3261E";
const SHADOW = "#28160A";
const TORN_STRIP =
  "polygon(0% 8%,6% 2%,13% 7%,20% 1%,28% 6%,35% 0%,43% 6%,50% 2%,58% 7%,65% 1%,73% 6%,80% 0%,88% 6%,95% 1%,100% 5%,100% 94%,93% 100%,85% 95%,77% 100%,69% 94%,61% 99%,53% 94%,45% 100%,37% 95%,29% 100%,21% 94%,13% 100%,6% 95%,0% 99%)";
const QUOTE = 80;
const CAPTION = 56;

const lifted = `0 18px 30px -16px ${alpha(SHADOW, 0.55)}`;

function Pin({ x, y, color, size = 32 }: { x: number; y: number; color: string; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%,${tint(color, 0.3)},${color} 60%)`,
        boxShadow: `0 6px 8px -2px ${alpha(SHADOW, 0.55)}`,
      }}
    />
  );
}

/** A photo slot in a white frame. Left empty, it shows a wash of the brand's colours. */
function Polaroid({
  ctx,
  slot,
  wash,
  style,
}: {
  ctx: SlideContext;
  slot: string;
  wash: string;
  style: CSSProperties;
}) {
  const def = ctx.kind.slots[slot];
  if (def?.type !== "image") return null;
  if (!ctx.image(slot) && !ctx.shows("cards")) return null;
  const width = 238;
  const height = Math.round(width / def.aspect);
  return (
    <div
      style={{
        position: "absolute",
        padding: "16px 16px 58px",
        background: ctx.theme.colors.frame,
        boxShadow: lifted,
        ...style,
      }}
    >
      <SlotImage ctx={ctx} slot={slot} width={width} height={height} empty={{ background: wash }} />
    </div>
  );
}

function BoardSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const stamp = ctx.text("stamp");

  return (
    <Page ctx={ctx} glow="none" background={CORK}>
      <svg
        aria-hidden
        width={ctx.format.width}
        height={ctx.format.height}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <filter id="cork-speckle">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.62"
            numOctaves={3}
            seed={7}
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.22  0 0 0 0 0.11  0 0 0 1.5 -0.55" />
        </filter>
        <rect width={ctx.format.width} height={ctx.format.height} filter="url(#cork-speckle)" />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 45%,transparent 45%,${alpha(SHADOW, 0.3)} 100%)`,
        }}
      />

      <Polaroid
        ctx={ctx}
        slot="photoA"
        wash={`linear-gradient(160deg,${c.primary},${c.secondary})`}
        style={{ left: -36, top: 150, transform: "rotate(-8deg)" }}
      />
      {ctx.shows("cards") && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 780,
            top: 104,
            width: 300,
            height: 196,
            ...ruled(ctx, 36, 26, 16),
            transform: "rotate(6deg)",
            boxShadow: lifted,
            padding: "40px 34px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {[80, 62, 72].map((w) => (
            <span
              key={w}
              style={{
                height: 8,
                width: `${w}%`,
                borderRadius: 4,
                background: alpha(c.primary, 0.35),
              }}
            />
          ))}
        </div>
      )}
      {ctx.shows("question") && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: -24,
            top: 1100,
            width: 250,
            height: 250,
            background: c.soft,
            transform: "rotate(-6deg)",
            boxShadow: lifted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily: f.hand,
              fontWeight: 700,
              fontSize: 150,
              lineHeight: 1,
              color: c.primary,
            }}
          >
            ?
          </span>
        </div>
      )}
      <Polaroid
        ctx={ctx}
        slot="photoB"
        wash={`linear-gradient(200deg,${c.secondary},${c.primary})`}
        style={{ left: 846, top: 1060, transform: "rotate(7deg)" }}
      />

      {ctx.shows("string") && (
        <svg
          aria-hidden
          width={ctx.format.width}
          height={ctx.format.height}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <g stroke={STRING} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.95}>
            <path d="M104 176 Q 320 270, 538 360" />
            <path d="M928 128 Q 740 230, 538 360" />
            <path d="M104 176 Q 520 700, 940 1080" />
            <path d="M928 128 Q 500 640, 92 1122" />
            <path d="M92 1122 Q 520 1150, 940 1080" />
          </g>
        </svg>
      )}

      <div
        {...fitProps(QUOTE, 52)}
        style={{
          position: "absolute",
          left: 104,
          top: 356,
          width: 872,
          maxHeight: 664,
          ...ruled(ctx, 64, 46, QUOTE),
          transform: "rotate(-2deg)",
          boxShadow: `0 2px 4px ${alpha(SHADOW, 0.15)},0 40px 60px -30px ${alpha(SHADOW, 0.6)}`,
          padding: `${em(84, QUOTE)} ${em(76, QUOTE)}`,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: em(46, QUOTE),
          fontSize: QUOTE,
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: em(96, QUOTE),
            top: 0,
            bottom: 0,
            width: 3,
            background: alpha(c.accent, 0.45),
          }}
        />
        <SlotParagraphs
          ctx={ctx}
          slot="quote"
          style={{
            fontFamily: f.display,
            fontStyle: "italic",
            fontWeight: 500,
            lineHeight: 1.1,
            textWrap: "balance",
            color: c.primary,
            paddingLeft: em(22, QUOTE),
          }}
        />
        {stamp && (
          <span
            data-slot="stamp"
            style={{
              alignSelf: "flex-end",
              marginRight: em(8, QUOTE),
              transform: "rotate(-7deg)",
              fontSize: em(128, QUOTE),
              border: `${em(9, 128)} solid ${STRING}`,
              borderRadius: em(10, 128),
              padding: `${em(4, 128)} ${em(30, 128)} ${em(8, 128)}`,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: ".05em",
              whiteSpace: "nowrap",
              color: STRING,
            }}
          >
            {stamp}
          </span>
        )}
      </div>

      {ctx.text("caption") && (
        <div
          {...fitProps(CAPTION, 40)}
          style={{
            position: "absolute",
            left: 160,
            top: 1050,
            width: 760,
            maxHeight: 230,
            background: c.page,
            transform: "rotate(2deg)",
            clipPath: TORN_STRIP,
            padding: `${em(34, CAPTION)} ${em(40, CAPTION)} ${em(38, CAPTION)}`,
            boxSizing: "border-box",
            display: "flex",
            justifyContent: "center",
            fontSize: CAPTION,
          }}
        >
          <SlotText
            ctx={ctx}
            slot="caption"
            style={{
              fontFamily: f.hand,
              fontWeight: 700,
              lineHeight: 1.05,
              textWrap: "balance",
              textAlign: "center",
              color: c.secondary,
            }}
          />
        </div>
      )}

      {ctx.shows("label") && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 58,
            transform: "rotate(-2deg)",
            background: c.primary,
            padding: "10px 18px",
            boxShadow: `0 8px 14px -8px ${alpha(SHADOW, 0.6)}`,
          }}
        >
          <span
            style={{
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              color: c.page,
            }}
          >
            {ctx.theme.brandName}
          </span>
        </div>
      )}

      {ctx.shows("pins") && (
        <>
          <Pin x={88} y={160} color={c.primary} />
          <Pin x={912} y={112} color={c.accent} />
          <Pin x={522} y={344} color={STRING} size={34} />
          <Pin x={76} y={1106} color={c.secondary} />
          <Pin x={924} y={1064} color={c.soft} />
        </>
      )}
    </Page>
  );
}

const board: SlideKind = {
  id: "board",
  label: "Pin board",
  slots: {
    quote: {
      type: "text",
      label: "Quote",
      hint: "The line at the centre of the board, as the user wrote it, quotation marks included.",
      required: true,
      multiline: true,
      chars: { fits: 60, max: 130 },
    },
    stamp: {
      type: "text",
      label: "Stamp",
      hint: "Optional: one word or two stamped on the card, such as a verdict, as the user wrote it.",
      required: false,
      multiline: false,
      chars: { fits: 7, max: 12 },
    },
    caption: {
      type: "text",
      label: "Handwritten caption",
      hint: "Optional: a line of the user's in handwriting under the card.",
      required: false,
      multiline: false,
      chars: { fits: 40, max: 80 },
    },
    photoA: {
      type: "image",
      label: "Top photo",
      hint: "Optional: a photo pinned at the top left. Left empty, the frame shows a colour wash.",
      required: false,
      aspect: 238 / 250,
    },
    photoB: {
      type: "image",
      label: "Bottom photo",
      hint: "Optional: a photo pinned at the bottom right. Left empty, the frame shows a colour wash.",
      required: false,
      aspect: 238 / 250,
    },
  },
  variants: [{ id: "cork", label: "Cork board" }],
  decorations: [
    { id: "string", label: "Red string" },
    { id: "pins", label: "Pins" },
    { id: "cards", label: "Cards and photo frames" },
    { id: "question", label: "Question mark note" },
    { id: "label", label: "Account name" },
  ],
  render: BoardSlide,
};

export const pinBoard: Template = {
  id: "pin-board",
  version: 1,
  name: "Pin board",
  description: "A quote pinned to a cork board with red string, a stamp and a handwritten caption.",
  format: portrait,
  sequence: [{ kind: "board" }],
  kinds: { board },
};
