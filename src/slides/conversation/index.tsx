import type { CSSProperties } from "react";

import type { SlideContext, SlideKind, SlotDef, Template } from "../contract";
import { Sparkle, Star } from "../decorations";
import { portrait } from "../document";
import { em, fitProps } from "../fit";
import { BrandName, fonts, Page } from "../parts";
import { SlotImage, SlotParagraphs, SlotText } from "../slots";
import { alpha } from "../theme";

// A question for the comments, in a speech bubble. With two choices it becomes this-or-that: the
// choices sit side by side under the question, with a photo each if the user adds one.

const PROMPT = 52;
const CHOICE = 56;
const PHOTO = { width: 220, height: 330 };

function Choice({
  ctx,
  side,
  style,
}: {
  ctx: SlideContext;
  side: "A" | "B";
  style: CSSProperties;
}) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const photo = ctx.image(`image${side}`);
  return (
    <div
      style={{
        position: "absolute",
        top: 676,
        width: 420,
        height: 470,
        background: c.paper,
        boxShadow: `0 2px 4px ${alpha(c.primary, 0.08)},0 34px 50px -30px ${alpha(c.primary, 0.5)}`,
        padding: "34px 30px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        color: c.primary,
        ...style,
      }}
    >
      {photo && (
        <div data-slot={`image${side}`} style={ctx.nudge(`image${side}`)}>
          <SlotImage
            ctx={ctx}
            slot={`image${side}`}
            {...PHOTO}
            style={{ boxShadow: `0 18px 24px -14px ${alpha(c.primary, 0.6)}` }}
          />
        </div>
      )}
      <div
        {...fitProps(photo ? 40 : CHOICE, 30)}
        style={{
          width: "100%",
          maxHeight: photo ? 110 : 380,
          display: "flex",
          justifyContent: "center",
          fontSize: photo ? 40 : CHOICE,
        }}
      >
        <SlotText
          ctx={ctx}
          slot={`choice${side}`}
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.08,
            textAlign: "center",
            textWrap: "balance",
          }}
        />
      </div>
    </div>
  );
}

function QuestionSlide(ctx: SlideContext) {
  const c = ctx.theme.colors;
  const f = fonts(ctx);
  const pair = Boolean(
    ctx.text("choiceA") || ctx.text("choiceB") || ctx.image("imageA") || ctx.image("imageB"),
  );
  const question = pair ? 74 : 112;
  const bubble = pair ? { top: 160, height: 420 } : { top: 220, height: 760 };

  return (
    <Page
      ctx={ctx}
      glow={`radial-gradient(circle at 50% 0%,rgba(255,255,255,.6),transparent 45%),radial-gradient(circle at 90% 90%,${alpha(c.soft, 0.5)},transparent 40%)`}
    >
      {ctx.shows("header") && <BrandName ctx={ctx} top={72} />}

      <div
        style={{
          position: "absolute",
          left: 80,
          width: 920,
          ...bubble,
          background: c.primary,
          borderRadius: 64,
          boxShadow: `0 40px 60px -36px ${alpha(c.primary, 0.75)}`,
        }}
      />
      <svg
        aria-hidden
        width={120}
        height={90}
        viewBox="0 0 120 90"
        style={{ position: "absolute", left: 170, top: bubble.top + bubble.height - 2 }}
      >
        <path d="M0 0 L120 0 L18 88 Z" fill={c.primary} />
      </svg>
      <div
        {...fitProps(question, pair ? 46 : 64)}
        style={{
          position: "absolute",
          left: 150,
          top: bubble.top + 60,
          width: 780,
          height: bubble.height - 120,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: em(16, question),
          fontSize: question,
        }}
      >
        <SlotParagraphs
          ctx={ctx}
          slot="question"
          style={{
            fontFamily: f.display,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: "-0.01em",
            textAlign: "center",
            color: c.page,
          }}
        />
      </div>

      {pair && (
        <>
          <Choice ctx={ctx} side="A" style={{ left: 84, transform: "rotate(-2deg)" }} />
          <Choice ctx={ctx} side="B" style={{ left: 576, transform: "rotate(2deg)" }} />
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 480,
              top: 852,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: c.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 14px 24px -12px ${alpha(c.primary, 0.6)}`,
            }}
          >
            <span
              style={{
                fontFamily: f.display,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 56,
                lineHeight: 1,
                marginTop: -6,
                color: c.paper,
              }}
            >
              or
            </span>
          </div>
        </>
      )}

      {ctx.shows("doodles") && (
        <>
          <Star
            size={66}
            color={c.accent}
            style={{ left: 930, top: bubble.top - 40, transform: "rotate(14deg)" }}
          />
          <Sparkle size={40} color={c.secondary} style={{ left: 60, top: bubble.top - 20 }} />
        </>
      )}

      {ctx.text("prompt") && (
        <div
          {...fitProps(PROMPT, 36)}
          style={{
            position: "absolute",
            left: pair ? 120 : 320,
            top: pair ? 1180 : 1100,
            width: pair ? 840 : 680,
            maxHeight: pair ? 120 : 200,
            display: "flex",
            justifyContent: pair ? "center" : "flex-start",
            fontSize: PROMPT,
          }}
        >
          <SlotText
            ctx={ctx}
            slot="prompt"
            style={{
              fontFamily: f.hand,
              fontWeight: 700,
              lineHeight: 1.08,
              textAlign: pair ? "center" : "left",
              textWrap: "balance",
              color: c.secondary,
              transform: "rotate(-2deg)",
              ...ctx.nudge("prompt"),
            }}
          />
        </div>
      )}
    </Page>
  );
}

function choiceSlots(side: "A" | "B", name: string): Record<string, SlotDef> {
  return {
    [`choice${side}`]: {
      type: "text",
      label: `${name} choice`,
      hint: `Optional: the ${name.toLowerCase()} of two answers for this-or-that, as the user wrote it.`,
      required: false,
      multiline: false,
      chars: { fits: 36, max: 70 },
    },
    [`image${side}`]: {
      type: "image",
      label: `${name} photo`,
      hint: `Optional: a photo for the ${name.toLowerCase()} choice, such as a cover.`,
      required: false,
      aspect: PHOTO.width / PHOTO.height,
      nudge: { move: 20, rotate: 5 },
    },
  };
}

const question: SlideKind = {
  id: "question",
  label: "Question",
  slots: {
    question: {
      type: "text",
      label: "Question",
      hint: "The question for the comments, as the user wrote it.",
      required: true,
      multiline: true,
      chars: { fits: 64, max: 200 },
    },
    ...choiceSlots("A", "First"),
    ...choiceSlots("B", "Second"),
    prompt: {
      type: "text",
      label: "Handwritten prompt",
      hint: 'Optional: the user\'s nudge to answer, such as "Tell me in the comments", in handwriting.',
      required: false,
      multiline: false,
      chars: { fits: 38, max: 100 },
      nudge: { move: 24, rotate: 4 },
    },
  },
  variants: [{ id: "bubble", label: "Speech bubble" }],
  decorations: [
    { id: "header", label: "Account name" },
    { id: "doodles", label: "Doodles" },
    { id: "grain", label: "Paper grain" },
  ],
  render: QuestionSlide,
};

export const conversationStarter: Template = {
  id: "conversation",
  version: 1,
  name: "Conversation starter",
  description: "A question for your readers, or this-or-that with two choices.",
  format: portrait,
  sequence: [{ kind: "question" }],
  kinds: { question },
};
