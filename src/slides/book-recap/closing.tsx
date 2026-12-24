import type { SlideContext, SlideKind } from "../contract";
import { Sparkle, Star, Tape } from "../decorations";
import { em, fitProps } from "../fit";
import { SlotText } from "../slots";
import { splitLastWord } from "../text";
import { alpha } from "../theme";
import { fonts, Page, ruled, SlideHeader } from "../parts";

const TORN_BOTTOM =
  "polygon(0% 0%,100% 0%,100% 92%,95% 98%,89% 93%,83% 99%,77% 94%,70% 100%,64% 94%,58% 99%,51% 93%,45% 99%,38% 94%,32% 100%,26% 94%,19% 99%,13% 93%,7% 99%,0% 94%)";
const TITLE = 140;
const CARD = 64;

function ClosingSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const [lead, last] = splitLastWord(ctx.text("title"));

  return (
    <Page ctx={ctx} glow="none">
      <div
        style={{
          position: "absolute",
          left: -20,
          right: -20,
          top: 0,
          height: 680,
          background: c.primary,
          clipPath: TORN_BOTTOM,
        }}
      />
      <SlideHeader ctx={ctx} color={c.page} counterColor={c.soft} />

      <div
        {...fitProps(TITLE, 90)}
        style={{
          position: "absolute",
          left: 88,
          top: 196,
          width: 904,
          maxHeight: 380,
          fontFamily: f.display,
          color: c.page,
          lineHeight: 1,
          fontSize: TITLE,
        }}
      >
        {last ? (
          <>
            {lead && (
              <div data-slot="title" style={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
                {lead}
              </div>
            )}
            <div
              data-slot="title"
              style={{ fontStyle: "italic", fontWeight: 500, marginTop: em(6, TITLE) }}
            >
              {last}
            </div>
          </>
        ) : (
          <SlotText ctx={ctx} slot="title" style={{ fontWeight: 700 }} />
        )}
      </div>

      {ctx.shows("doodles") && (
        <>
          <Star
            size={92}
            color={c.accent}
            style={{ left: 470, top: 358, transform: "rotate(-10deg)" }}
          />
          <Star
            size={52}
            color={c.soft}
            style={{ left: 580, top: 330, transform: "rotate(14deg)" }}
          />
          <Sparkle size={40} color={c.accent} style={{ left: 880, top: 240 }} />
        </>
      )}

      <div
        {...fitProps(CARD, 44)}
        style={{
          position: "absolute",
          left: 120,
          top: 604,
          width: 840,
          maxHeight: 520,
          ...ruled(ctx, 58, 40, CARD),
          transform: "rotate(-1.5deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 34px 60px -30px ${alpha(c.primary, 0.45)}`,
          padding: `${em(64, CARD)} ${em(72, CARD)} ${em(60, CARD)}`,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: em(26, CARD),
          fontSize: CARD,
        }}
      >
        <SlotText
          ctx={ctx}
          slot="question"
          style={{
            fontFamily: f.display,
            fontStyle: "italic",
            fontWeight: 500,
            lineHeight: 1.12,
            textWrap: "balance",
            color: c.primary,
          }}
        />
        <SlotText
          ctx={ctx}
          slot="prompt"
          style={{ fontWeight: 500, fontSize: em(36, CARD), lineHeight: 1.45, color: c.secondary }}
        />
      </div>
      {ctx.shows("tape") && (
        <Tape
          color={alpha(c.soft, 0.9)}
          style={{ left: 440, top: 578, width: 200, height: 58, transform: "rotate(3deg)" }}
        />
      )}

      {ctx.shows("turn") && (
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 1030,
            display: "flex",
            alignItems: "center",
            gap: 10,
            transform: "rotate(-4deg)",
          }}
        >
          <span style={{ fontFamily: f.hand, fontWeight: 700, fontSize: 58, color: c.secondary }}>
            your turn
          </span>
          <svg aria-hidden width={80} height={70} viewBox="0 0 80 70">
            <path
              d="M6 10 C 40 6, 66 26, 66 58"
              stroke={c.accent}
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M52 44 L66 60 L76 42"
              stroke={c.accent}
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {ctx.shows("signature") && (
        <div
          style={{
            position: "absolute",
            left: 88,
            bottom: 92,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <span
            style={{
              fontFamily: f.display,
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 48,
              color: c.primary,
            }}
          >
            {ctx.theme.brandName}
          </span>
          <span style={{ fontSize: 27, color: c.secondary }}>{ctx.theme.tagline}</span>
        </div>
      )}
    </Page>
  );
}

export const closing: SlideKind = {
  id: "closing",
  label: "Closing",
  slots: {
    title: {
      type: "text",
      label: "Closing line",
      hint: "A short sign-off. Its last word is set in italics.",
      required: true,
      multiline: false,
      chars: { fits: 18, max: 34 },
    },
    question: {
      type: "text",
      label: "Question",
      hint: "The question that starts the conversation in the comments.",
      required: true,
      multiline: false,
      chars: { fits: 50, max: 140 },
    },
    prompt: {
      type: "text",
      label: "Invitation to comment",
      hint: "Optional: the user's own line asking people to comment.",
      required: false,
      multiline: false,
      chars: { fits: 80, max: 250 },
    },
  },
  variants: [{ id: "notebook", label: "Notebook page" }],
  decorations: [
    { id: "doodles", label: "Stars and doodles" },
    { id: "tape", label: "Tape" },
    { id: "turn", label: "\u201Cyour turn\u201D note" },
    { id: "signature", label: "Name and tagline" },
    { id: "grain", label: "Paper grain" },
  ],
  render: ClosingSlide,
};
