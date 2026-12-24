import type { CSSProperties } from "react";

import type { SlideContext, SlideKind, Template } from "../contract";
import { Sparkle, Star, Tape } from "../decorations";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { BrandName, fonts, Page } from "../parts";
import { SlotParagraphs, SlotText } from "../slots";
import { alpha } from "../theme";

// A setup and a punchline, as a two-message chat or as a heading with the punchline on a sticky
// note. Same words, two layouts.

const CHAT = 74;
const SETUP = 76;
const NOTE = 88;
const CAPTION = 52;

function Caption({ ctx, top, color }: { ctx: SlideContext; top: number; color: string }) {
  if (!ctx.text("caption")) return null;
  return (
    <div
      {...fitProps(CAPTION, 32)}
      style={{
        position: "absolute",
        left: 120,
        top,
        width: 840,
        maxHeight: 130,
        display: "flex",
        justifyContent: "center",
        fontSize: CAPTION,
      }}
    >
      <SlotText
        ctx={ctx}
        slot="caption"
        style={{
          fontFamily: fonts(ctx).hand,
          fontWeight: 700,
          lineHeight: 1.1,
          textAlign: "center",
          textWrap: "balance",
          color,
          ...ctx.nudge("caption"),
        }}
      />
    </div>
  );
}

function Bubble({ ctx, slot, mine }: { ctx: SlideContext; slot: string; mine: boolean }) {
  const c = ctx.theme.colors;
  const style: CSSProperties = mine
    ? {
        alignSelf: "flex-end",
        background: c.primary,
        color: c.page,
        borderRadius: `${em(46, CHAT)} ${em(46, CHAT)} ${em(10, CHAT)} ${em(46, CHAT)}`,
        boxShadow: `0 24px 40px -24px ${alpha(c.primary, 0.7)}`,
      }
    : {
        alignSelf: "flex-start",
        background: c.paper,
        color: c.primary,
        borderRadius: `${em(46, CHAT)} ${em(46, CHAT)} ${em(46, CHAT)} ${em(10, CHAT)}`,
        boxShadow: `0 2px 3px ${alpha(c.primary, 0.08)},0 24px 40px -26px ${alpha(c.primary, 0.45)}`,
      };
  return (
    <div
      style={{
        maxWidth: "82%",
        padding: `${em(30, CHAT)} ${em(40, CHAT)} ${em(34, CHAT)}`,
        display: "flex",
        flexDirection: "column",
        gap: em(12, CHAT),
        ...style,
        ...ctx.nudge(slot),
      }}
    >
      <SlotParagraphs
        ctx={ctx}
        slot={slot}
        style={{ fontWeight: 500, lineHeight: 1.22, textWrap: "pretty" }}
      />
    </div>
  );
}

function ChatSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 85% 12%,${alpha(c.soft, 0.55)},transparent 40%),radial-gradient(circle at 10% 95%,${alpha(c.soft, 0.4)},transparent 40%)`}
    >
      {ctx.shows("header") && <BrandName ctx={ctx} top={74} />}
      {ctx.shows("doodles") && (
        <>
          <Star
            size={70}
            color={c.accent}
            style={{ left: 900, top: 160, transform: "rotate(12deg)" }}
          />
          <Sparkle size={40} color={c.secondary} style={{ left: 96, top: 1010 }} />
        </>
      )}
      <div
        {...fitProps(CHAT, 36)}
        style={{
          position: "absolute",
          left: 90,
          top: 200,
          width: 900,
          height: 880,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(44, CHAT),
          fontSize: CHAT,
        }}
      >
        <Bubble ctx={ctx} slot="setup" mine={false} />
        <Bubble ctx={ctx} slot="punchline" mine />
      </div>
      <Caption ctx={ctx} top={1128} color={c.secondary} />
    </Page>
  );
}

function NoteSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 50% 0%,rgba(255,255,255,.65),transparent 45%)`}
    >
      {ctx.shows("header") && <BrandName ctx={ctx} top={74} />}

      <div
        {...fitProps(SETUP, 46)}
        style={{
          position: "absolute",
          left: 96,
          top: 160,
          width: 888,
          height: 380,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(14, SETUP),
          fontSize: SETUP,
        }}
      >
        <SlotParagraphs
          ctx={ctx}
          slot="setup"
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: "-0.01em",
            color: c.primary,
            ...ctx.nudge("setup"),
          }}
        />
      </div>

      {ctx.shows("doodles") && (
        <svg
          aria-hidden
          width={120}
          height={150}
          viewBox="0 0 120 150"
          style={{ position: "absolute", left: 104, top: 560 }}
        >
          <path
            d="M20 6 C 6 60, 30 110, 96 128"
            stroke={c.accent}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M74 106 L98 129 L70 142"
            stroke={c.accent}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div
        style={{
          position: "absolute",
          left: 210,
          top: 600,
          width: 760,
          height: 500,
          background: c.soft,
          transform: "rotate(-2.5deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 40px 50px -30px ${alpha(c.primary, 0.55)}`,
          padding: "70px 66px 60px",
          boxSizing: "border-box",
          display: "flex",
          ...ctx.nudge("punchline"),
        }}
      >
        <div
          {...fitProps(NOTE, 52)}
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: em(12, NOTE),
            fontSize: NOTE,
          }}
        >
          <SlotParagraphs
            ctx={ctx}
            slot="punchline"
            style={{
              fontFamily: f.hand,
              fontWeight: 700,
              lineHeight: 1.04,
              textAlign: "center",
              color: c.primary,
            }}
          />
        </div>
      </div>
      <Tape
        color={alpha(c.paper, 0.85)}
        style={{ left: 490, top: 562, width: 220, height: 58, transform: "rotate(3deg)" }}
      />
      {ctx.shows("doodles") && (
        <Sparkle size={48} color={c.accent} style={{ left: 940, top: 560 }} />
      )}
      <Caption ctx={ctx} top={1160} color={c.secondary} />
    </Page>
  );
}

function HumourSlide(ctx: SlideContext) {
  return ctx.variant === "note" ? NoteSlide(ctx) : ChatSlide(ctx);
}

const joke: SlideKind = {
  id: "joke",
  label: "Reader humour",
  slots: {
    setup: {
      type: "text",
      label: "Setup",
      hint: 'The first line of the joke, as the user wrote it, such as "Me: one more chapter".',
      required: true,
      multiline: true,
      chars: { fits: 90, max: 280 },
      nudge: { move: 24, rotate: 3 },
    },
    punchline: {
      type: "text",
      label: "Punchline",
      hint: "The line that answers it, as the user wrote it.",
      required: true,
      multiline: true,
      chars: { fits: 90, max: 110 },
      nudge: { move: 30, rotate: 5 },
    },
    caption: {
      type: "text",
      label: "Handwritten caption",
      hint: "Optional: a short line of the user's in handwriting at the bottom.",
      required: false,
      multiline: false,
      chars: { fits: 90, max: 220 },
      nudge: { move: 24, rotate: 4 },
    },
  },
  variants: [
    { id: "chat", label: "Chat" },
    { id: "note", label: "Sticky note" },
  ],
  decorations: [
    { id: "header", label: "Account name" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: HumourSlide,
};

export const readerHumour: Template = {
  id: "reader-humour",
  version: 1,
  name: "Reader humour",
  description: "A setup and a punchline, as a chat or with the punchline on a sticky note.",
  format: portrait,
  sequence: [{ kind: "joke" }],
  kinds: { joke },
};
