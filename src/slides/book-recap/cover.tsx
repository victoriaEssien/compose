import { Grain, Sparkle, Star, Tape } from "../decorations";
import { portrait } from "../document";
import { countWord, curlyQuotes, splitLastWord } from "../text";
import { alpha, fontStack, type SlideTheme } from "../theme";
import { SlideHeader, type CoverSlots, type SlidePosition } from "./parts";

const TORN_CARD =
  "polygon(0% 6%,5% 1%,11% 5%,17% 0%,24% 6%,31% 2%,38% 7%,45% 1%,52% 5%,59% 0%,66% 6%,73% 2%,80% 7%,87% 1%,94% 5%,100% 2%,100% 95%,94% 100%,87% 95%,80% 99%,73% 94%,66% 100%,59% 95%,52% 99%,45% 94%,38% 100%,31% 95%,24% 99%,17% 94%,10% 100%,4% 95%,0% 99%)";
const TORN_STRIP =
  "polygon(0% 8%,6% 2%,13% 7%,20% 1%,28% 6%,35% 0%,43% 6%,50% 2%,58% 7%,65% 1%,73% 6%,80% 0%,88% 6%,95% 1%,100% 5%,100% 100%,0% 100%)";

export function CoverSlide({
  theme,
  slots,
  itemCount,
  grain,
  ...position
}: {
  theme: SlideTheme;
  slots: CoverSlots;
  itemCount: number;
  grain: boolean;
} & SlidePosition) {
  const c = theme.colors;
  const display = fontStack(theme.fonts.display, "serif");
  const [lead, last] = splitLastWord(curlyQuotes(slots.title));

  return (
    <div
      style={{
        position: "relative",
        width: portrait.width,
        height: portrait.height,
        overflow: "hidden",
        background: c.page,
        fontFamily: fontStack(theme.fonts.body, "sans-serif"),
        color: c.primary,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 18% 8%,rgba(255,255,255,.6),transparent 42%),radial-gradient(circle at 90% 95%,${alpha(c.primary, 0.07)},transparent 50%)`,
        }}
      />
      <SlideHeader theme={theme} {...position} />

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

      <div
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
        {lead && (
          <div
            style={{
              fontFamily: display,
              fontWeight: 700,
              fontSize: 132,
              lineHeight: 1,
              letterSpacing: "-0.02em",
              color: c.primary,
            }}
          >
            {lead}
          </div>
        )}
        <div
          style={{
            position: "relative",
            fontFamily: display,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 132,
            lineHeight: 1.05,
            letterSpacing: "-0.01em",
            color: c.primary,
          }}
        >
          {last}
          <svg
            aria-hidden
            width={440}
            height={40}
            viewBox="0 0 440 40"
            style={{ position: "absolute", left: -6, top: 134 }}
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
        <div
          style={{
            marginTop: 72,
            fontWeight: 500,
            fontSize: 42,
            lineHeight: 1.3,
            color: c.secondary,
          }}
        >
          {curlyQuotes(slots.subtitle)}
        </div>
      </div>

      <Tape
        color={alpha(c.soft, 0.85)}
        style={{ left: 110, top: 206, width: 210, height: 58, transform: "rotate(-9deg)" }}
      />
      <Tape
        color={alpha(c.accent, 0.42)}
        style={{ left: 790, top: 214, width: 200, height: 58, transform: "rotate(8deg)" }}
      />
      <Star
        size={84}
        color={c.accent}
        style={{ left: 860, top: 318, transform: "rotate(12deg)" }}
      />
      <Sparkle size={44} color={c.secondary} style={{ left: 916, top: 452 }} />

      <BookStack theme={theme} />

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
            fontFamily: fontStack(theme.fonts.hand, "cursive"),
            fontWeight: 700,
            fontSize: 54,
            lineHeight: 1,
            color: c.primary,
          }}
        >
          swipe for all {countWord(itemCount)}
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

      {grain && <Grain width={portrait.width} height={portrait.height} />}
    </div>
  );
}

function BookStack({ theme }: { theme: SlideTheme }) {
  const c = theme.colors;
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
        <div
          style={{
            position: "relative",
            width: 72,
            height: 250,
            background: c.primary,
            borderRadius: "4px 4px 0 0",
          }}
        >
          {band(28, undefined, 6, c.page, 0.7)}
          {band(undefined, 32, 6, c.page, 0.7)}
        </div>
        <div
          style={{
            position: "relative",
            width: 58,
            height: 214,
            background: c.secondary,
            borderRadius: "4px 4px 0 0",
          }}
        >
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
        <div
          style={{
            position: "relative",
            width: 80,
            height: 276,
            background: c.soft,
            borderRadius: "4px 4px 0 0",
          }}
        >
          {band(20, undefined, 4, c.primary, 0.5)}
          {band(30, undefined, 4, c.primary, 0.5)}
        </div>
        <div
          style={{
            position: "relative",
            width: 66,
            height: 244,
            background: c.primarySoft,
            borderRadius: "4px 4px 0 0",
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
