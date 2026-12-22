import { describe, expect, it } from "vitest";

import { locate, slotText, uncovered } from "./verbatim";

const notes = `The girl said she'd be back by nine. She wasn't.
I guessed wrong THREE times lolll 😭
LOVED IT!!!
“Who’s taking the picture?”`;

describe("locate", () => {
  it("finds a piece written exactly as in the notes and returns the notes' own text", () => {
    expect(locate(notes, "The girl said she'd be back by nine.")?.text).toBe(
      "The girl said she'd be back by nine.",
    );
  });

  it("never accepts reworded text", () => {
    expect(locate(notes, "She said the girl would be back by nine.")).toBeNull();
    expect(locate(notes, "said by the girl")).toBeNull();
  });

  it("keeps capitals, slang and emoji as typed", () => {
    expect(locate(notes, "I guessed wrong THREE times lolll 😭")?.text).toBe(
      "I guessed wrong THREE times lolll 😭",
    );
    expect(locate(notes, "I guessed wrong three times lolll 😭")).toBeNull();
    expect(locate(notes, "I guessed wrong THREE times lol 😭")).toBeNull();
  });

  it("does not cut inside a word or a run of emphatic punctuation", () => {
    expect(locate(notes, "lol")).toBeNull();
    expect(locate(notes, "LOVED IT")).toBeNull();
    expect(locate(notes, "LOVED IT!!!")?.text).toBe("LOVED IT!!!");
  });

  it("lets only whitespace, line breaks and quote styles differ, and stores what was typed", () => {
    const found = locate(notes, "She wasn't.   I guessed wrong\nTHREE times");
    expect(found?.text).toBe("She wasn't.\nI guessed wrong THREE times");
    expect(locate(notes, '"Who\'s taking the picture?"')?.text).toBe("“Who’s taking the picture?”");
  });

  it("tells repeated words apart by what is already placed", () => {
    const twice = "Book one by Ana Reyes\nBook two by Ana Reyes";
    const first = locate(twice, "Ana Reyes");
    const second = locate(twice, "Ana Reyes", [first!]);
    expect(first?.start).toBe(12);
    expect(second?.start).toBe(34);
  });
});

describe("slotText", () => {
  it("keeps single-line slots on one line", () => {
    expect(slotText("Five books\nlater...", false)).toBe("Five books later...");
  });

  it("keeps paragraphs in multiline slots without blank lines", () => {
    expect(slotText("First.\r\n\r\n  Second.", true)).toBe("First.\nSecond.");
  });
});

describe("uncovered", () => {
  it("lists sentences no slot took, and emoji left off a slide", () => {
    const placedOnly = [locate(notes, "The girl said she'd be back by nine.")!];
    const missed = uncovered(notes, [
      ...placedOnly,
      locate(notes, "I guessed wrong THREE times lolll")!,
      locate(notes, "LOVED IT!!!")!,
      locate(notes, "“Who’s taking the picture?”")!,
    ]).map((m) => m.text);
    expect(missed).toEqual(["She wasn't.", "😭"]);
  });

  it("ignores fragments without two words", () => {
    const list = "1. Night Ferry by Ana Reyes";
    const covered = [locate(list, "Night Ferry")!, locate(list, "Ana Reyes")!];
    expect(uncovered(list, covered)).toEqual([]);
  });
});
