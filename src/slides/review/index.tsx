import type { SlideContext, SlideKind, Template } from "../contract";
import { Rating, Sparkle, Squiggle } from "../decorations";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { BrandName, Byline, fonts, Page } from "../parts";
import { SlotImage, SlotParagraphs, SlotText } from "../slots";
import { alpha } from "../theme";

// One book, reviewed: the cover over a torn band with the title, the user's stars, and the review
// itself in full below.

const TORN_BOTTOM =
  "polygon(0% 0%,100% 0%,100% 93%,94% 98%,88% 94%,81% 100%,75% 95%,68% 99%,61% 94%,55% 100%,48% 95%,41% 99%,35% 94%,28% 100%,21% 95%,14% 99%,7% 94%,0% 98%)";
const COVER = { width: 330, height: 495 };
const TITLE = 82;
const REVIEW = 42;

const ratings = [
  { id: "none", label: "No stars" },
  ...[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((n) => ({
    id: String(n),
    label: `${Math.floor(n)}${n % 1 ? "½" : ""} ${n === 1 ? "star" : "stars"}`,
  })),
];

function ReviewSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const stars = Number(ctx.option("rating"));
  const verdict = ctx.text("verdict");

  return (
    <Page ctx={ctx} glow="none">
      <div
        style={{
          position: "absolute",
          left: -20,
          right: -20,
          top: 0,
          height: 640,
          background: c.primary,
          clipPath: TORN_BOTTOM,
        }}
      />
      {ctx.shows("header") && <BrandName ctx={ctx} top={70} color={c.page} />}

      <div
        {...fitProps(TITLE, 48)}
        style={{
          position: "absolute",
          left: 88,
          top: 150,
          width: 540,
          height: 420,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(16, TITLE),
          fontSize: TITLE,
        }}
      >
        <SlotText
          ctx={ctx}
          slot="title"
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.03,
            letterSpacing: "-0.01em",
            textWrap: "balance",
            color: c.page,
          }}
        />
        <Byline
          ctx={ctx}
          style={{ fontSize: em(32, TITLE), fontWeight: 500, lineHeight: 1.3, color: c.soft }}
        />
        {stars > 0 && (
          <Rating
            value={stars}
            size={52}
            color={c.accent}
            empty={alpha(c.page, 0.22)}
            style={{ marginTop: em(10, TITLE) }}
          />
        )}
      </div>

      <div
        data-slot="cover"
        style={{
          position: "absolute",
          left: 666,
          top: 156,
          padding: 14,
          background: c.frame,
          transform: "rotate(4deg)",
          boxShadow: `0 40px 50px -24px ${alpha("#000000", 0.5)}`,
          color: c.primary,
          ...ctx.nudge("cover"),
        }}
      >
        <SlotImage ctx={ctx} slot="cover" {...COVER} />
      </div>
      {ctx.shows("doodles") && (
        <>
          <Sparkle size={46} color={c.accent} style={{ left: 612, top: 120 }} />
          <Sparkle size={30} color={c.soft} style={{ left: 1004, top: 640 }} />
        </>
      )}

      {ctx.shows("quote") && (
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 56,
            top: 610,
            fontFamily: f.display,
            fontWeight: 700,
            fontSize: 300,
            lineHeight: 1,
            color: alpha(c.soft, 0.9),
          }}
        >
          {"\u201C"}
        </span>
      )}

      <div
        style={{
          position: "absolute",
          left: 96,
          top: 744,
          width: 888,
          height: 540,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div
          {...fitProps(REVIEW, 30)}
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            gap: em(18, REVIEW),
            fontSize: REVIEW,
          }}
        >
          <SlotParagraphs
            ctx={ctx}
            slot="review"
            style={{ fontWeight: 500, lineHeight: 1.42, color: c.primary }}
          />
        </div>
        {verdict && (
          <div
            data-slot="verdict"
            style={{
              alignSelf: "flex-end",
              maxWidth: 700,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              transform: "rotate(-3deg)",
              ...ctx.nudge("verdict"),
            }}
          >
            <span
              style={{
                fontFamily: f.hand,
                fontWeight: 700,
                fontSize: 62,
                lineHeight: 1.05,
                textAlign: "right",
                textWrap: "balance",
                color: c.secondary,
              }}
            >
              {verdict}
            </span>
            {ctx.shows("doodles") && <Squiggle width={220} color={c.accent} />}
          </div>
        )}
      </div>
    </Page>
  );
}

const review: SlideKind = {
  id: "review",
  label: "Review",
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
      chars: { fits: 40, max: 44 },
    },
    author: {
      type: "text",
      label: "Author",
      hint: 'The author\'s name, as the user wrote it. The template adds "by".',
      required: false,
      multiline: false,
      chars: { fits: 28, max: 50 },
    },
    review: {
      type: "text",
      label: "Review",
      hint: "The user's review, word for word, in their paragraphs.",
      required: true,
      multiline: true,
      chars: { fits: 300, max: 600 },
    },
    verdict: {
      type: "text",
      label: "Verdict",
      hint: "Optional: the user's one-line verdict, in handwriting at the end.",
      required: false,
      multiline: false,
      chars: { fits: 28, max: 100 },
      nudge: { move: 30, rotate: 6 },
    },
  },
  variants: [{ id: "band", label: "Torn band" }],
  options: {
    rating: {
      label: "Stars",
      choices: ratings,
      default: "none",
    },
  },
  decorations: [
    { id: "header", label: "Account name" },
    { id: "quote", label: "Quote mark" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: ReviewSlide,
};

export const singleReview: Template = {
  id: "review",
  version: 1,
  name: "Review",
  description: "One book: its cover, your stars and your full review.",
  format: portrait,
  sequence: [{ kind: "review" }],
  kinds: { review },
};
