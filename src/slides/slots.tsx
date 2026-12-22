import type { CSSProperties, ReactNode } from "react";

import type { SlideContext } from "./contract";

// How templates draw slots. A filled slot shows the user's words; an empty required slot shows its
// label as a dashed placeholder (data-empty, flagged by the checks); an empty optional slot draws
// nothing.
// Nudges are applied by the template on the element that moves, which may hold more than the text.

const HYPHENATED = /(\S*[\p{L}\p{N}]-[\p{L}\p{N}]\S*)/u;

/**
 * The text with each hyphenated word kept on one line, so "Fitz-Amobi" never breaks at its hyphen.
 * Display only: the characters are unchanged.
 */
export function unbroken(text: string): ReactNode {
  const parts = text.split(HYPHENATED);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const placeholder: CSSProperties = {
  outline: "0.06em dashed currentColor",
  outlineOffset: "0.12em",
  opacity: 0.45,
};

export function SlotText({
  ctx,
  slot,
  style,
}: {
  ctx: SlideContext;
  slot: string;
  style?: CSSProperties;
}) {
  const value = ctx.text(slot);
  const def = ctx.kind.slots[slot];
  if (!value) {
    if (!def?.required) return null;
    return (
      <span data-slot={slot} data-empty="" style={{ ...style, ...placeholder }}>
        {def.label}
      </span>
    );
  }
  return (
    <span data-slot={slot} style={style}>
      {unbroken(value)}
    </span>
  );
}

/** A multiline slot, one block per paragraph, its lines balanced so none is left nearly empty. */
export function SlotParagraphs({
  ctx,
  slot,
  style,
}: {
  ctx: SlideContext;
  slot: string;
  style?: CSSProperties;
}) {
  const value = ctx.text(slot);
  if (!value) return <SlotText ctx={ctx} slot={slot} style={{ display: "block", ...style }} />;
  return value.split("\n").map((paragraph, i) => (
    <span key={i} data-slot={slot} style={{ display: "block", textWrap: "balance", ...style }}>
      {unbroken(paragraph)}
    </span>
  ));
}

/** A photo cropped to its frame, or a placeholder of the same size. */
export function SlotImage({
  ctx,
  slot,
  width,
  height,
  style,
  empty,
}: {
  ctx: SlideContext;
  slot: string;
  width: number;
  height: number;
  style?: CSSProperties;
  /** Drawn when an optional slot is empty, instead of nothing. */
  empty?: CSSProperties;
}) {
  const value = ctx.image(slot);
  const def = ctx.kind.slots[slot];
  if (!value) {
    if (!def?.required && !empty) return null;
    return (
      <div
        data-slot={slot}
        {...(def?.required ? { "data-empty": "" } : {})}
        style={{
          width,
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 26,
          fontWeight: 500,
          ...(def?.required
            ? { border: "4px dashed currentColor", opacity: 0.4, boxSizing: "border-box" }
            : empty),
          ...style,
        }}
      >
        {def?.required ? def.label : null}
      </div>
    );
  }
  const focus = value.focus ?? { x: 0.5, y: 0.5 };
  return (
    <img
      data-slot={slot}
      src={value.src}
      alt={def?.label ?? ""}
      style={{
        display: "block",
        width,
        height,
        objectFit: "cover",
        objectPosition: `${focus.x * 100}% ${focus.y * 100}%`,
        ...style,
      }}
    />
  );
}
