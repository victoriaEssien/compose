// Display-only transforms. The stored text is always exactly what the user wrote (spec 1.1);
// these change how it looks on the slide, never what is saved or checked.

const OPENS_AFTER = /[\s([{\u2014\u2013-]/;

/** Straight quotes and apostrophes shown as curly ones. Already-curly text passes through. */
export function curlyQuotes(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = i === 0 ? " " : text[i - 1];
    if (ch === '"') {
      out += OPENS_AFTER.test(prev) ? "\u201C" : "\u201D";
    } else if (ch === "'") {
      // '90s keeps an apostrophe, not an opening quote.
      const opens = OPENS_AFTER.test(prev) || prev === "\u201C";
      out += opens && !/\d/.test(text[i + 1] ?? "") ? "\u2018" : "\u2019";
    } else {
      out += ch;
    }
  }
  return out;
}

/** "Four books later..." becomes ["Four books", "later..."], so a template can style the last word. */
export function splitLastWord(text: string): [lead: string, last: string] {
  const trimmed = text.trim();
  const at = trimmed.search(/\s\S+$/);
  return at === -1 ? ["", trimmed] : [trimmed.slice(0, at), trimmed.slice(at + 1)];
}

const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

export function countWord(n: number): string {
  return WORDS[n] ?? String(n);
}

export function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}
