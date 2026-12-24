import type { SlideContext, SlideKind } from "../contract";
import { Sparkle, Star, Tape } from "../decorations";
import { em, fitProps } from "../fit";
import { SlotText } from "../slots";
import { countWord, splitLastWord } from "../text";
import { alpha } from "../theme";
import { fonts, Page, SlideHeader } from "../parts";

const TORN_CARD =
  "polygon(0% 6%,5% 1%,11% 5%,17% 0%,24% 6%,31% 2%,38% 7%,45% 1%,52% 5%,59% 0%,66% 6%,73% 2%,80% 7%,87% 1%,94% 5%,100% 2%,100% 95%,94% 100%,87% 95%,80% 99%,73% 94%,66% 100%,59% 95%,52% 99%,45% 94%,38% 100%,31% 95%,24% 99%,17% 94%,10% 100%,4% 95%,0% 99%)";
const TORN_STRIP =
  "polygon(0% 8%,6% 2%,13% 7%,20% 1%,28% 6%,35% 0%,43% 6%,50% 2%,58% 7%,65% 1%,73% 6%,80% 0%,88% 6%,95% 1%,100% 5%,100% 100%,0% 100%)";
const BASE = 132;

function CoverSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const [lead, last] = splitLastWord(ctx.text("title"));
  const headline = { fontFamily: f.display, color: c.primary } as const;

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 18% 8%,rgba(255,255,255,.6),transparent 42%),radial-gradient(circle at 90% 95%,${alpha(c.primary, 0.07)},transparent 50%)`}
    >
      <SlideHeader ctx={ctx} />

      {ctx.shows("torn") && (
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 150,
            width: 400,
            height: 250,
            background: c.secondary,
            transform: "rotate(7deg)",
            clipPath: TORN_CARD,
          }}
        />
      )}

      <div
        {...fitProps(BASE, 84)}
        style={{
          position: "absolute",
          left: 80,
          top: 236,
          width: 920,
          height: 690,
          backgroundColor: c.paper,
          backgroundImage: `repeating-linear-gradient(to bottom,transparent 0,transparent 62px,${c.rule} 62px,${c.rule} 64px)`,
          backgroundPosition: "0 44px",
          transform: "rotate(-1.5deg)",
          boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 34px 60px -30px ${alpha(c.primary, 0.4)}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "40px 64px 40px 132px",
          boxSizing: "border-box",
          fontSize: BASE,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 0,
            bottom: 0,
            width: 3,
            background: alpha(c.accent, 0.4),
          }}
        />
        {last ? (
          <>
            {lead && (
              <div
                data-slot="title"
                style={{ ...headline, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}
              >
                {lead}
              </div>
            )}
            <div
              data-slot="title"
              style={{
                ...headline,
                position: "relative",
                fontStyle: "italic",
                fontWeight: 500,
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
              }}
            >
              {last}
              <svg
                aria-hidden
                viewBox="0 0 440 40"
                style={{
                  position: "absolute",
                  left: em(-6, BASE),
                  top: em(134, BASE),
                  width: em(440, BASE),
                  height: em(40, BASE),
                }}
              >
                <path
                  d="M6 24 C 90 10, 200 32, 300 18 S 400 12, 430 22"
                  stroke={c.accent}
                  strokeWidth={9}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M30 34 C 120 24, 230 38, 360 28"
                  stroke={c.accent}
                  strokeWidth={4}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.7}
                />
              </svg>
            </div>
          </>
        ) : (
          <SlotText
            ctx={ctx}
            slot="title"
            style={{ ...headline, fontWeight: 700, lineHeight: 1 }}
          />
        )}
        <SlotText
          ctx={ctx}
          slot="subtitle"
          style={{
            marginTop: em(72, BASE),
            fontWeight: 500,
            fontSize: em(42, BASE),
            lineHeight: 1.3,
            color: c.secondary,
          }}
        />
      </div>

      {ctx.shows("tape") && (
        <>
          <Tape
            color={alpha(c.soft, 0.85)}
            style={{ left: 110, top: 206, width: 210, height: 58, transform: "rotate(-9deg)" }}
          />
          <Tape
            color={alpha(c.accent, 0.42)}
            style={{ left: 790, top: 214, width: 200, height: 58, transform: "rotate(8deg)" }}
          />
        </>
      )}
      {ctx.shows("doodles") && (
        <>
          <Star
            size={84}
            color={c.accent}
            style={{ left: 860, top: 318, transform: "rotate(12deg)" }}
          />
          <Sparkle size={44} color={c.secondary} style={{ left: 916, top: 452 }} />
        </>
      )}

      {ctx.shows("shelf") && <BookShelf ctx={ctx} />}

      {ctx.shows("swipe") && (
        <>
          <div
            style={{
              position: "absolute",
              left: 556,
              top: 1010,
              width: 470,
              height: 190,
              background: c.soft,
              transform: "rotate(-3deg)",
              clipPath: TORN_STRIP,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 596,
              top: 1066,
              display: "flex",
              alignItems: "center",
              gap: 10,
              transform: "rotate(-3deg)",
            }}
          >
            <span
              style={{
                fontFamily: f.hand,
                fontWeight: 700,
                fontSize: 54,
                lineHeight: 1,
                color: c.primary,
              }}
            >
              {ctx.itemCount > 1 ? `swipe for all ${countWord(ctx.itemCount)}` : "swipe"}
            </span>
            <svg aria-hidden width={72} height={42} viewBox="0 0 96 56">
              <path
                d="M4 36 C 30 10, 60 12, 86 30"
                stroke={c.primary}
                strokeWidth={4.5}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M68 18 L88 31 L70 44"
                stroke={c.primary}
                strokeWidth={4.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}
    </Page>
  );
}

function BookShelf({ ctx }: { ctx: SlideContext }) {
  const c = ctx.theme.colors;
  const band = (
    top: number | undefined,
    bottom: number | undefined,
    height: number,
    color: string,
    opacity: number,
  ) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        bottom,
        height,
        background: color,
        opacity,
      }}
    />
  );
  const spine = { position: "relative", borderRadius: "4px 4px 0 0" } as const;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 96,
          bottom: 124,
          display: "flex",
          alignItems: "flex-end",
          gap: 6,
        }}
      >
        <div style={{ ...spine, width: 72, height: 250, background: c.primary }}>
          {band(28, undefined, 6, c.page, 0.7)}
          {band(undefined, 32, 6, c.page, 0.7)}
        </div>
        <div style={{ ...spine, width: 58, height: 214, background: c.secondary }}>
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: 40,
              height: 60,
              border: `3px solid ${alpha(c.page, 0.6)}`,
              borderRadius: 30,
            }}
          />
        </div>
        <div style={{ ...spine, width: 80, height: 276, background: c.soft }}>
          {band(20, undefined, 4, c.primary, 0.5)}
          {band(30, undefined, 4, c.primary, 0.5)}
        </div>
        <div
          style={{
            ...spine,
            width: 66,
            height: 244,
            background: c.primarySoft,
            transform: "rotate(11deg)",
            transformOrigin: "0 100%",
            marginLeft: 4,
          }}
        >
          {band(50, undefined, 6, c.soft, 0.8)}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 118,
          width: 380,
          height: 6,
          borderRadius: 3,
          background: c.primary,
        }}
      />
    </>
  );
}

export const cover: SlideKind = {
  id: "cover",
  label: "Cover",
  slots: {
    title: {
      type: "text",
      label: "Title",
      hint: "The post's title. Its last word is set in italics.",
      required: true,
      multiline: false,
      chars: { fits: 28, max: 60 },
    },
    subtitle: {
      type: "text",
      label: "Supporting line",
      hint: "One line under the title.",
      required: false,
      multiline: false,
      chars: { fits: 90, max: 200 },
    },
  },
  variants: [{ id: "notebook", label: "Notebook page" }],
  decorations: [
    { id: "torn", label: "Torn paper" },
    { id: "tape", label: "Tape" },
    { id: "doodles", label: "Stars and doodles" },
    { id: "shelf", label: "Book shelf" },
    { id: "swipe", label: "Swipe note" },
    { id: "grain", label: "Paper grain" },
  ],
  render: CoverSlide,
};
