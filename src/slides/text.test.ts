import { describe, expect, it } from "vitest";

import { countWord, curlyQuotes, progressFraction, splitLastWord } from "./text";

describe("curlyQuotes", () => {
  it("curls straight quotes and apostrophes", () => {
    expect(
      curlyQuotes(`On one hand I'm like "Noahh!!" and on the other I'm like "Noah?!?!".`),
    ).toBe(
      "On one hand I\u2019m like \u201CNoahh!!\u201D and on the other I\u2019m like \u201CNoah?!?!\u201D.",
    );
  });

  it("opens single quotes at the start of a word and after brackets", () => {
    expect(curlyQuotes(`'quoted' ('aside')`)).toBe("\u2018quoted\u2019 (\u2018aside\u2019)");
  });

  it("keeps the apostrophe in '90s", () => {
    expect(curlyQuotes("back in the '90s")).toBe("back in the \u201990s");
  });

  it("leaves text that is already curly, slang and emoji alone", () => {
    const typed = "There\u2019s something genuinely wrong with Karin Slaughter \uD83D\uDE2D lolll";
    expect(curlyQuotes(typed)).toBe(typed);
  });
});

describe("splitLastWord", () => {
  it("splits off the last word", () => {
    expect(splitLastWord("Four books later...")).toEqual(["Four books", "later..."]);
  });

  it("returns a single word as the last part", () => {
    expect(splitLastWord("  Hello ")).toEqual(["", "Hello"]);
  });
});

describe("countWord", () => {
  it("spells small counts and falls back to digits", () => {
    expect(countWord(4)).toBe("four");
    expect(countWord(14)).toBe("14");
  });
});

describe("progressFraction", () => {
  it("reads a percentage", () => {
    expect(progressFraction("45% through")).toBe(0.45);
  });

  it("reads page x of y and x/y", () => {
    expect(progressFraction("Page 120 of 480 😭")).toBe(0.25);
    expect(progressFraction("300/400")).toBe(0.75);
  });

  it("draws no bar without a number to go on", () => {
    expect(progressFraction("Halfway, help")).toBeNull();
    expect(progressFraction("0/0")).toBeNull();
  });

  it("never goes past the end", () => {
    expect(progressFraction("520 of 480")).toBe(1);
  });
});
