import type { CSSProperties } from "react";

import type { SlideContext, SlideKind, SlotDef, Template } from "../contract";
import { Sparkle, Tape } from "../decorations";
import { portrait } from "../document";
import { fitProps } from "../fit";
import { fonts, Page, ruled } from "../parts";
import { SlotImage, SlotText } from "../slots";
import { alpha } from "../theme";

const TORN_SIDES =
  "polygon(0% 1%,8% 0%,17% 1%,26% 0%,35% 1%,44% 0%,53% 1%,62% 0%,71% 1%,80% 0%,89% 1%,100% 0%,100% 100%,92% 99%,83% 100%,74% 99%,65% 100%,56% 99%,47% 100%,38% 99%,29% 100%,20% 99%,11% 100%,0% 99%)";
const CAPTION = 46;
const PHOTO = { width: 300, height: 456 };

/** A picture, optionally shown as the cover of a thick or thin book, with its caption under it. */
function Side({
  ctx,
  side,
  style,
}: {
  ctx: SlideContext;
  side: "left" | "right";
  style: CSSProperties;
}) {
  const c = ctx.theme.colors;
  const book = ctx.option(`${side}Book`);
  const edge: CSSProperties | null =
    book === "thick"
      ? {
          width: 96,
          backgroundColor: "#F3E7D6",
          backgroundImage:
            "repeating-linear-gradient(to right,#F3E7D6 0,#F3E7D6 3px,#DCCBB3 3px,#DCCBB3 4px)",
        }
      : book === "thin"
        ? { width: 7, background: "#DCCBB3" }
        : null;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        width: 472,
        height: 1050,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 46,
        padding: "110px 30px 56px",
        boxSizing: "border-box",
        ...style,
      }}
    >
      <div
        data-slot={`${side}Image`}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "stretch",
          filter: `drop-shadow(0 26px 22px ${alpha(c.primary, 0.32)})`,
          color: c.primary,
          ...ctx.nudge(`${side}Image`),
        }}
      >
        <SlotImage
          ctx={ctx}
          slot={`${side}Image`}
          {...PHOTO}
          style={{ borderRadius: edge ? "2px 0 0 2px" : 2 }}
        />
        {edge && (
          <div
            style={{
              height: PHOTO.height,
              clipPath: "polygon(0% 0%,100% 7%,100% 95%,0% 100%)",
              ...edge,
            }}
          />
        )}
      </div>
      <div
        {...fitProps(CAPTION, 30)}
        style={{ maxHeight: 472, width: "100%", textAlign: "center", fontSize: CAPTION }}
      >
        <SlotText
          ctx={ctx}
          slot={`${side}Caption`}
          style={{
            display: "block",
            fontFamily: fonts(ctx).display,
            fontWeight: 700,
            lineHeight: 1.1,
            textWrap: "balance",
            color: c.primary,
          }}
        />
      </div>
    </div>
  );
}

function CompareSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 50% 0%,rgba(255,255,255,.6),transparent 45%),radial-gradient(circle at 50% 100%,${alpha(c.primary, 0.07)},transparent 50%)`}
    >
      {ctx.shows("header") && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 74,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: ".18em",
              textTransform: "uppercase",
            }}
          >
            {ctx.theme.brandName}
          </span>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: 58,
          top: 168,
          width: 472,
          height: 1050,
          background: c.soft,
          transform: "rotate(-1.2deg)",
          clipPath: TORN_SIDES,
        }}
      >
        <Side ctx={ctx} side="left" style={{ left: 0 }} />
      </div>
      {ctx.shows("tape") && (
        <Tape
          color={alpha(c.accent, 0.5)}
          style={{ left: 210, top: 146, width: 170, height: 50, transform: "rotate(-5deg)" }}
        />
      )}
      {ctx.shows("doodles") && (
        <Sparkle size={42} color={c.secondary} style={{ left: 458, top: 226 }} />
      )}

      <div
        style={{
          position: "absolute",
          left: 550,
          top: 184,
          width: 472,
          height: 1050,
          ...ruled(ctx, 56, 30, 16),
          transform: "rotate(1.2deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 34px 60px -30px ${alpha(c.primary, 0.4)}`,
        }}
      >
        <Side ctx={ctx} side="right" style={{ left: 0 }} />
      </div>
      {ctx.shows("tape") && (
        <Tape
          color={alpha(c.soft, 0.95)}
          style={{ left: 700, top: 164, width: 170, height: 50, transform: "rotate(4deg)" }}
        />
      )}
      {ctx.shows("doodles") && (
        <svg
          aria-hidden
          width={86}
          height={70}
          viewBox="0 0 96 78"
          style={{ position: "absolute", left: 928, top: 420 }}
        >
          <path
            d="M90 66 C 70 70, 40 56, 18 24"
            stroke={c.accent}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M10 40 L16 20 L36 22"
            stroke={c.accent}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {ctx.shows("tagline") && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 46,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 26, color: c.secondary }}>{ctx.theme.tagline}</span>
        </div>
      )}
    </Page>
  );
}

const book = {
  label: "Show as",
  choices: [
    { id: "flat", label: "Just the picture" },
    { id: "thick", label: "A thick book" },
    { id: "thin", label: "A thin book" },
  ],
  default: "flat",
};

function sideSlots(side: "left" | "right", name: string): Record<string, SlotDef> {
  return {
    [`${side}Image`]: {
      type: "image",
      label: `${name} picture`,
      hint: `The ${side} picture, from the user's photos.`,
      required: true,
      aspect: PHOTO.width / PHOTO.height,
      nudge: { move: 30, rotate: 6 },
    },
    [`${side}Caption`]: {
      type: "text",
      label: `${name} caption`,
      hint: `The user's caption under the ${side} picture.`,
      required: true,
      multiline: false,
      chars: { fits: 100, max: 240 },
    },
  };
}

const compare: SlideKind = {
  id: "compare",
  label: "Side by side",
  slots: { ...sideSlots("left", "Left"), ...sideSlots("right", "Right") },
  variants: [{ id: "panels", label: "Two panels" }],
  options: {
    leftBook: { ...book, label: "Left picture shown as" },
    rightBook: { ...book, label: "Right picture shown as" },
  },
  decorations: [
    { id: "header", label: "Account name" },
    { id: "tagline", label: "Tagline" },
    { id: "tape", label: "Tape" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: CompareSlide,
};

export const sideBySide: Template = {
  id: "side-by-side",
  version: 1,
  name: "Side by side",
  description: "Two pictures with a caption under each, for comparisons and before and after.",
  format: portrait,
  sequence: [{ kind: "compare" }],
  kinds: { compare },
};
