import type { SlideContext, SlideKind, Template } from "../contract";
import { Sparkle, Squiggle, Tape } from "../decorations";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { BrandName, Byline, fonts, Page, ruled } from "../parts";
import { SlotImage, SlotParagraphs, SlotText } from "../slots";
import { progressFraction } from "../text";
import { alpha } from "../theme";

// A page from a reading journal: the book you are in, how far along, and what you think so far.

const COVER = { width: 372, height: 558 };
const TITLE = 80;
const THOUGHTS = 42;
const STATUS: Record<string, string> = {
  reading: "Currently reading",
  finished: "Just finished",
  next: "Up next",
  dnf: "Did not finish",
};

function UpdateSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const status = STATUS[ctx.option("status")];
  const progress = ctx.text("progress");
  const fraction = progress ? progressFraction(progress) : null;
  const aside = ctx.text("aside");

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 12% 8%,rgba(255,255,255,.7),transparent 42%),radial-gradient(circle at 90% 100%,${alpha(c.soft, 0.45)},transparent 45%)`}
    >
      {ctx.shows("header") && <BrandName ctx={ctx} top={74} />}

      <div
        data-slot="cover"
        style={{
          position: "absolute",
          left: 86,
          top: 176,
          padding: 16,
          background: c.frame,
          transform: "rotate(-3deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.1)},0 34px 50px -24px ${alpha(c.primary, 0.5)}`,
          color: c.primary,
          ...ctx.nudge("cover"),
        }}
      >
        <SlotImage ctx={ctx} slot="cover" {...COVER} />
      </div>
      {ctx.shows("tape") && (
        <Tape
          color={alpha(c.soft, 0.92)}
          style={{ left: 196, top: 150, width: 190, height: 54, transform: "rotate(-7deg)" }}
        />
      )}

      <div
        {...fitProps(TITLE, 48)}
        style={{
          position: "absolute",
          left: 540,
          top: 190,
          width: 460,
          height: 560,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(18, TITLE),
          fontSize: TITLE,
        }}
      >
        {status && (
          <span
            style={{
              alignSelf: "flex-start",
              fontSize: em(22, TITLE),
              fontWeight: 700,
              letterSpacing: ".16em",
              textTransform: "uppercase",
              color: c.page,
              background: c.secondary,
              padding: `${em(10, 22)} ${em(18, 22)}`,
              borderRadius: em(6, 22),
            }}
          >
            {status}
          </span>
        )}
        <SlotText
          ctx={ctx}
          slot="title"
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.03,
            letterSpacing: "-0.01em",
            textWrap: "balance",
            color: c.primary,
          }}
        />
        <Byline
          ctx={ctx}
          style={{
            fontSize: em(32, TITLE),
            fontWeight: 500,
            lineHeight: 1.3,
            color: c.secondary,
          }}
        />
        {progress && (
          <div
            data-slot="progress"
            style={{
              marginTop: em(14, TITLE),
              display: "flex",
              flexDirection: "column",
              gap: em(10, TITLE),
              ...ctx.nudge("progress"),
            }}
          >
            <span
              style={{
                fontFamily: f.hand,
                fontWeight: 700,
                fontSize: em(50, TITLE),
                lineHeight: 1.05,
                color: c.primary,
                transform: "rotate(-2deg)",
                transformOrigin: "left",
              }}
            >
              {progress}
            </span>
            {fraction !== null && ctx.shows("bar") && (
              <span
                aria-hidden
                style={{
                  position: "relative",
                  height: em(16, TITLE),
                  borderRadius: em(8, TITLE),
                  background: alpha(c.primary, 0.12),
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${Math.max(fraction * 100, 3)}%`,
                    borderRadius: em(8, TITLE),
                    background: c.accent,
                  }}
                />
              </span>
            )}
          </div>
        )}
      </div>

      {ctx.shows("doodles") && (
        <>
          <Sparkle size={44} color={c.accent} style={{ left: 470, top: 136 }} />
          <Squiggle
            width={150}
            color={alpha(c.secondary, 0.7)}
            style={{ position: "absolute", left: 140, top: 780, transform: "rotate(-4deg)" }}
          />
        </>
      )}

      <div
        style={{
          position: "absolute",
          left: 70,
          top: 838,
          width: 940,
          height: 452,
          transform: "rotate(0.8deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 30px 50px -28px ${alpha(c.primary, 0.45)}`,
          background: c.paper,
          display: "flex",
          flexDirection: "column",
          padding: "46px 64px 40px",
          boxSizing: "border-box",
        }}
      >
        <div
          {...fitProps(THOUGHTS, 30)}
          style={{
            flex: 1,
            minHeight: 0,
            ...ruled(ctx, 60, -8, THOUGHTS),
            display: "flex",
            flexDirection: "column",
            fontSize: THOUGHTS,
          }}
        >
          <SlotParagraphs
            ctx={ctx}
            slot="thoughts"
            style={{ fontWeight: 500, lineHeight: em(60, THOUGHTS), color: c.primary }}
          />
        </div>
        {aside && (
          <span
            data-slot="aside"
            style={{
              alignSelf: "flex-end",
              marginTop: 10,
              maxWidth: 640,
              fontFamily: f.hand,
              fontWeight: 700,
              fontSize: 54,
              lineHeight: 1.05,
              textAlign: "right",
              textWrap: "balance",
              color: c.secondary,
              transform: "rotate(-3deg)",
              ...ctx.nudge("aside"),
            }}
          >
            {aside}
          </span>
        )}
      </div>
    </Page>
  );
}

const update: SlideKind = {
  id: "update",
  label: "Reading update",
  slots: {
    cover: {
      type: "image",
      label: "Cover",
      hint: "The book's real cover, from the user's photos.",
      required: true,
      aspect: COVER.width / COVER.height,
      nudge: { move: 30, rotate: 6 },
    },
    title: {
      type: "text",
      label: "Title",
      hint: "The book's title, as the user wrote it.",
      required: true,
      multiline: false,
      chars: { fits: 28, max: 70 },
    },
    author: {
      type: "text",
      label: "Author",
      hint: 'The author\'s name, as the user wrote it. The template adds "by".',
      required: false,
      multiline: false,
      chars: { fits: 26, max: 50 },
    },
    progress: {
      type: "text",
      label: "Progress",
      hint: 'Optional: how far along, in the user\'s words, such as "Page 212 of 480" or "45%". A number draws a progress bar.',
      required: false,
      multiline: false,
      chars: { fits: 18, max: 34 },
      nudge: { move: 24, rotate: 4 },
    },
    thoughts: {
      type: "text",
      label: "Thoughts so far",
      hint: "What the user thinks of it so far, word for word.",
      required: true,
      multiline: true,
      chars: { fits: 170, max: 330 },
    },
    aside: {
      type: "text",
      label: "Handwritten note",
      hint: "Optional: a short line of the user's in handwriting at the end.",
      required: false,
      multiline: false,
      chars: { fits: 26, max: 50 },
      nudge: { move: 30, rotate: 6 },
    },
  },
  variants: [{ id: "journal", label: "Journal page" }],
  options: {
    status: {
      label: "Label",
      choices: [
        { id: "reading", label: STATUS.reading },
        { id: "finished", label: STATUS.finished },
        { id: "next", label: STATUS.next },
        { id: "dnf", label: STATUS.dnf },
        { id: "none", label: "No label" },
      ],
      default: "reading",
    },
  },
  decorations: [
    { id: "header", label: "Account name" },
    { id: "bar", label: "Progress bar" },
    { id: "tape", label: "Tape" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: UpdateSlide,
};

export const readingUpdate: Template = {
  id: "reading-update",
  version: 1,
  name: "Reading update",
  description: "The book you're on, how far you've got and what you think so far.",
  format: portrait,
  sequence: [{ kind: "update" }],
  kinds: { update },
};
