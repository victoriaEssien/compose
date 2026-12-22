// The word-for-word check (spec 6.2). A placed piece is accepted only if it appears in the notes
// exactly, allowing nothing to differ but whitespace, line breaks and the typographic form of
// quotes and ellipses. What gets stored is then the notes' own text, so even those never change.

type Folded = { text: string; /** Index in the original of each folded character. */ at: number[] };

const SINGLE_QUOTES = /[\u2018\u2019\u201A\u201B\u2032]/;
const DOUBLE_QUOTES = /[\u201C\u201D\u201E\u201F\u2033]/;

/** Whitespace runs become one space; curly quotes and the ellipsis become their plain forms. */
function fold(source: string): Folded {
  let text = "";
  const at: number[] = [];
  let space = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      if (!space && text.length > 0) {
        text += " ";
        at.push(i);
      }
      space = true;
      continue;
    }
    space = false;
    const plain = SINGLE_QUOTES.test(ch)
      ? "'"
      : DOUBLE_QUOTES.test(ch)
        ? '"'
        : ch === "\u2026"
          ? "..."
          : ch;
    for (const c of plain) {
      text += c;
      at.push(i);
    }
  }
  if (text.endsWith(" ")) {
    text = text.slice(0, -1);
    at.pop();
  }
  return { text, at };
}

// A match may not start or end inside a word, a number or a run of emoji.
const JOINED = /[\p{L}\p{N}\p{M}\p{Extended_Pictographic}\u200D\uFE0F]/u;
// Nor may it stop just short of emphatic punctuation: "LOVED IT!!!" is not "LOVED IT".
const EMPHATIC = /^(?:[!?]|\.\.)/;

function clean(folded: string, start: number, end: number): boolean {
  const before = folded.slice(Math.max(0, start - 2), start);
  const after = folded.slice(end, end + 2);
  if (before && JOINED.test([...before].at(-1) ?? "")) return false;
  if (after && JOINED.test([...after][0] ?? "")) return false;
  if (EMPHATIC.test(after)) return false;
  return true;
}

export type Range = { start: number; end: number };
export type Located = Range & { text: string };

/**
 * Where `piece` appears in `notes`, as the notes' own text and its range. Null when it does not
 * appear word for word. Occurrences overlapping `avoid` (text already placed) are passed over
 * first, so the same words written twice land on both; the first occurrence is the fallback.
 */
export function locate(notes: string, piece: string, avoid: Range[] = []): Located | null {
  const haystack = fold(notes);
  const needle = fold(piece.trim()).text;
  if (!needle) return null;

  let fallback: Located | null = null;
  for (
    let at = haystack.text.indexOf(needle);
    at !== -1;
    at = haystack.text.indexOf(needle, at + 1)
  ) {
    const end = at + needle.length;
    if (!clean(haystack.text, at, end)) continue;
    const start = haystack.at[at];
    const stop = haystack.at[end - 1] + 1;
    const found = { text: notes.slice(start, stop), start, end: stop };
    if (!avoid.some((range) => overlaps(range, found))) return found;
    fallback ??= found;
  }
  return fallback;
}

/** A located piece as a slot stores it: one line, or paragraphs separated by single line breaks. */
export function slotText(text: string, multiline: boolean): string {
  if (!multiline) return text.replace(/\s+/g, " ").trim();
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]*\n\s*/g, "\n")
    .trim();
}

/** Whether two ranges share any character. */
export function overlaps(a: Range, b: Range) {
  return a.start < b.end && b.start < a.end;
}

const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });
const EMOJI = /\p{Extended_Pictographic}/u;

/**
 * What the placement left out, as the notes' own text, so the note can list it and nothing is
 * silently dropped: every sentence no range touches, and every emoji left off a slide ("lolll 😭"
 * placed as "lolll"). Fragments without two words in them (a bullet, a number, "by") are not
 * worth listing.
 */
export function uncovered(notes: string, covered: Range[]): Located[] {
  const found: Located[] = [];
  const isCovered = (range: Range) =>
    covered.some((c) => overlaps(c, range)) || found.some((f) => overlaps(f, range));

  let offset = 0;
  for (const line of notes.split("\n")) {
    for (const { segment, index } of sentences.segment(line)) {
      const text = segment.trim();
      if (!text) continue;
      const start = offset + index + segment.indexOf(text);
      const range = { start, end: start + text.length };
      const words = text.match(/[\p{L}\p{N}]+/gu) ?? [];
      if (words.length < 2 || isCovered(range)) continue;
      found.push({ text, ...range });
    }
    offset += line.length + 1;
  }

  for (const { segment, index } of graphemes.segment(notes)) {
    if (!EMOJI.test(segment)) continue;
    const range = { start: index, end: index + segment.length };
    if (isCovered(range)) continue;
    // A run like 😭😭 is listed once.
    const previous = found.at(-1);
    if (previous && previous.end === range.start && EMOJI.test(previous.text)) {
      previous.text += segment;
      previous.end = range.end;
    } else {
      found.push({ text: segment, ...range });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}
