import type { SlideContext, SlideKind, Template } from "../contract";
import { closing } from "../book-recap/closing";
import { Sparkle, Squiggle, Star, Tape } from "../decorations";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { Byline, fonts, Page, ruled, SlideHeader } from "../parts";
import { SlotImage, SlotParagraphs, SlotText } from "../slots";
import { countWord, splitLastWord, twoDigits } from "../text";
import { alpha } from "../theme";

// Recommendations as a stack of library index cards: a cover card with the list's title, one card
// per book with who it is for and why, and the book recap's closing question.

const TITLE = 116;
const PICK_TITLE = 70;
const WHY = 40;
const COVER = { width: 340, height: 510 };

/** The coloured line along the top of an index card. */
function cardLine(ctx: SlideContext, at: number) {
  return `linear-gradient(to bottom,transparent ${at}px,${alpha(ctx.theme.colors.accent, 0.7)} ${at}px,${alpha(ctx.theme.colors.accent, 0.7)} ${at + 3}px,transparent ${at + 3}px)`;
}

function CoverSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const [lead, last] = splitLastWord(ctx.text("title"));

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 20% 10%,rgba(255,255,255,.7),transparent 45%),radial-gradient(circle at 80% 95%,${alpha(c.soft, 0.5)},transparent 45%)`}
    >
      <SlideHeader ctx={ctx} />

      {ctx.shows("stack") && (
        <>
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 110,
              top: 250,
              width: 880,
              height: 820,
              background: c.soft,
              transform: "rotate(4deg)",
              boxShadow: `0 20px 40px -30px ${alpha(c.primary, 0.5)}`,
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 96,
              top: 236,
              width: 880,
              height: 820,
              background: c.paper,
              transform: "rotate(1.5deg)",
              boxShadow: `0 20px 40px -30px ${alpha(c.primary, 0.5)}`,
            }}
          />
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 224,
          width: 900,
          height: 830,
          background: c.paper,
          transform: "rotate(-2deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 40px 60px -30px ${alpha(c.primary, 0.55)}`,
          padding: "110px 80px 90px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 44,
        }}
      >
        <div
          {...fitProps(TITLE, 68)}
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            fontFamily: f.display,
            lineHeight: 1.02,
            color: c.primary,
            fontSize: TITLE,
          }}
        >
          {last ? (
            <span data-slot="title" style={{ textWrap: "balance" }}>
              {lead && <span style={{ fontWeight: 700, letterSpacing: "-0.02em" }}>{lead} </span>}
              <span style={{ fontStyle: "italic", fontWeight: 500 }}>{last}</span>
            </span>
          ) : (
            <SlotText ctx={ctx} slot="title" style={{ fontWeight: 700 }} />
          )}
        </div>
        {ctx.text("subtitle") && (
          <span
            aria-hidden
            style={{ flex: "none", width: 160, height: 5, borderRadius: 3, background: c.accent }}
          />
        )}
        {ctx.text("subtitle") && (
          <div {...fitProps(40, 30)} style={{ flex: "none", maxHeight: 170, fontSize: 40 }}>
            <SlotText
              ctx={ctx}
              slot="subtitle"
              style={{ fontWeight: 500, lineHeight: 1.35, color: c.primarySoft }}
            />
          </div>
        )}
      </div>

      {ctx.shows("tape") && (
        <Tape
          color={alpha(c.accent, 0.45)}
          style={{ left: 430, top: 196, width: 220, height: 56, transform: "rotate(-3deg)" }}
        />
      )}
      {ctx.shows("doodles") && (
        <>
          <Star
            size={78}
            color={c.accent}
            style={{ left: 930, top: 170, transform: "rotate(12deg)" }}
          />
          <Sparkle size={40} color={c.secondary} style={{ left: 58, top: 1090 }} />
        </>
      )}

      <div
        style={{
          position: "absolute",
          right: 96,
          bottom: 92,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: f.hand,
          fontWeight: 700,
          fontSize: 50,
          color: c.secondary,
          transform: "rotate(-3deg)",
        }}
      >
        {ctx.itemCount > 1 ? `swipe for all ${countWord(ctx.itemCount)}` : "swipe"}
        <svg aria-hidden width={70} height={34} viewBox="0 0 70 34">
          <path
            d="M4 18 C 24 12, 44 22, 62 16 M48 4 L64 16 L50 30"
            stroke={c.accent}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Page>
  );
}

function PickSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const audience = ctx.text("audience");

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 85% 10%,rgba(255,255,255,.7),transparent 40%)`}
    >
      <SlideHeader ctx={ctx} />

      <div
        data-slot="cover"
        style={{
          position: "absolute",
          left: 88,
          top: 170,
          padding: 14,
          background: c.frame,
          transform: "rotate(-2.5deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 34px 46px -24px ${alpha(c.primary, 0.5)}`,
          color: c.primary,
          ...ctx.nudge("cover"),
        }}
      >
        <SlotImage ctx={ctx} slot="cover" {...COVER} />
      </div>
      {ctx.shows("clip") && (
        <svg
          aria-hidden
          width={56}
          height={130}
          viewBox="0 0 56 130"
          style={{ position: "absolute", left: 340, top: 130, transform: "rotate(-6deg)" }}
        >
          <path
            d="M14 112 V24 A14 14 0 0 1 42 24 V100 A9 9 0 0 1 24 100 V36"
            stroke={alpha(c.primary, 0.55)}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}

      <div
        {...fitProps(PICK_TITLE, 44)}
        style={{
          position: "absolute",
          left: 486,
          top: 170,
          width: 506,
          height: 520,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(14, PICK_TITLE),
          fontSize: PICK_TITLE,
        }}
      >
        {ctx.shows("number") && (
          <span
            style={{
              fontFamily: f.display,
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: em(110, PICK_TITLE),
              lineHeight: 0.9,
              color: c.soft,
            }}
          >
            {twoDigits(ctx.itemNo)}
          </span>
        )}
        <SlotText
          ctx={ctx}
          slot="title"
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: "-0.01em",
            textWrap: "balance",
            color: c.primary,
          }}
        />
        <Byline
          ctx={ctx}
          style={{
            fontSize: em(30, PICK_TITLE),
            fontWeight: 500,
            lineHeight: 1.3,
            color: c.secondary,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 66,
          top: 752,
          width: 948,
          height: 530,
          backgroundColor: c.paper,
          backgroundImage: cardLine(ctx, 104),
          transform: "rotate(1deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 34px 50px -28px ${alpha(c.primary, 0.45)}`,
          padding: "26px 64px 44px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 30,
        }}
      >
        {audience ? (
          <div
            {...fitProps(50, 34)}
            style={{
              flex: "none",
              height: 64,
              display: "flex",
              alignItems: "center",
              fontSize: 50,
            }}
          >
            <SlotText
              ctx={ctx}
              slot="audience"
              style={{
                fontFamily: f.hand,
                fontWeight: 700,
                lineHeight: 1,
                whiteSpace: "nowrap",
                color: c.secondary,
              }}
            />
          </div>
        ) : (
          <div style={{ flex: "none", height: 64, display: "flex", alignItems: "center" }}>
            {ctx.shows("doodles") && <Squiggle width={180} color={alpha(c.accent, 0.8)} />}
          </div>
        )}
        <div
          {...fitProps(WHY, 28)}
          style={{
            flex: 1,
            minHeight: 0,
            ...ruled(ctx, 58, -10, WHY),
            display: "flex",
            flexDirection: "column",
            fontSize: WHY,
          }}
        >
          <SlotParagraphs
            ctx={ctx}
            slot="why"
            style={{ fontWeight: 500, lineHeight: em(58, WHY), color: c.primary }}
          />
        </div>
      </div>
    </Page>
  );
}

const cover: SlideKind = {
  id: "cover",
  label: "Cover",
  slots: {
    title: {
      type: "text",
      label: "Title",
      hint: "The list's title, such as \"Books for when you can't sleep\". Its last word is set in italics.",
      required: true,
      multiline: false,
      chars: { fits: 44, max: 120 },
    },
    subtitle: {
      type: "text",
      label: "Subtitle",
      hint: "Optional: a line under the title, as the user wrote it.",
      required: false,
      multiline: false,
      chars: { fits: 100, max: 200 },
    },
  },
  variants: [{ id: "card", label: "Index card" }],
  decorations: [
    { id: "stack", label: "Cards underneath" },
    { id: "tape", label: "Tape" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: CoverSlide,
};

const pick: SlideKind = {
  id: "pick",
  label: "Book",
  slots: {
    cover: {
      type: "image",
      label: "Cover",
      hint: "The book's real cover, from the user's photos.",
      required: true,
      aspect: COVER.width / COVER.height,
      nudge: { move: 24, rotate: 6 },
    },
    title: {
      type: "text",
      label: "Title",
      hint: "The book's title, as the user wrote it.",
      required: true,
      multiline: false,
      chars: { fits: 40, max: 60 },
    },
    author: {
      type: "text",
      label: "Author",
      hint: 'The author\'s name, as the user wrote it. The template adds "by".',
      required: false,
      multiline: false,
      chars: { fits: 26, max: 50 },
    },
    audience: {
      type: "text",
      label: "Who it's for",
      hint: 'Optional: the user\'s one line on who should read it, such as "If you loved Rebecca", in handwriting.',
      required: false,
      multiline: false,
      chars: { fits: 40, max: 64 },
    },
    why: {
      type: "text",
      label: "Why",
      hint: "Why the user recommends it, word for word.",
      required: true,
      multiline: true,
      chars: { fits: 240, max: 420 },
    },
  },
  variants: [{ id: "card", label: "Index card" }],
  decorations: [
    { id: "number", label: "Number" },
    { id: "clip", label: "Paper clip" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: PickSlide,
};

export const recommendations: Template = {
  id: "recommendations",
  version: 1,
  name: "Recommendations",
  description: "A list title, one card per book with who it's for and why, and a closing question.",
  format: portrait,
  sequence: [
    { kind: "cover" },
    { kind: "pick", repeat: { min: 1, max: 18, item: "book" } },
    { kind: "closing" },
  ],
  kinds: { cover, pick, closing },
};

export { cover as cardCover, pick };
