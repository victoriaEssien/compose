import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { contrastIssues, fontSets, sampleTheme, slideThemeSchema, themePresets } from "./theme";

describe("contrastIssues", () => {
  it("passes every preset, so picking one never raises a warning", () => {
    for (const preset of themePresets) expect(contrastIssues(preset.colors), preset.id).toEqual([]);
  });

  it("names the text colour and what it sits on", () => {
    const issues = contrastIssues({ ...sampleTheme.colors, secondary: "#E8DCCB" });
    expect(issues.map(({ text, on }) => `${text} on ${on}`)).toEqual([
      "secondary on page",
      "secondary on paper",
    ]);
    expect(issues[0].ratio).toBeLessThan(4.5);
  });

  it("stays quiet about a colour still being typed", () => {
    expect(contrastIssues({ ...sampleTheme.colors, primary: "#1F35" })).toEqual([]);
  });
});

describe("slideThemeSchema", () => {
  it("explains a missing name in words", () => {
    const result = slideThemeSchema.safeParse({ ...sampleTheme, brandName: "  " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Give your slides a name");
  });
});

describe("slideThemeSchema", () => {
  it("loads a kit saved before the handle and decoration level existed", () => {
    const older: Partial<typeof sampleTheme> = { ...sampleTheme };
    delete older.handle;
    delete older.decoration;
    const parsed = slideThemeSchema.parse(older);
    expect(parsed.handle).toBe("");
    expect(parsed.decoration).toBe("full");
  });

  it("keeps a handle without its @, and refuses one Instagram would", () => {
    expect(slideThemeSchema.parse({ ...sampleTheme, handle: " @book.club_2 " }).handle).toBe(
      "book.club_2",
    );
    expect(slideThemeSchema.safeParse({ ...sampleTheme, handle: "book club" }).success).toBe(false);
  });

  it("takes any one font set whole, never a mix of two", () => {
    for (const set of fontSets) {
      expect(slideThemeSchema.safeParse({ ...sampleTheme, fonts: set.fonts }).success, set.id).toBe(
        true,
      );
    }
    const mixed = { ...fontSets[0].fonts, display: fontSets[2].fonts.display };
    expect(slideThemeSchema.safeParse({ ...sampleTheme, fonts: mixed }).success).toBe(false);
  });
});

describe("font sets", () => {
  const css = readFileSync(
    path.join(process.cwd(), "public", "fonts", "slides", "fonts.css"),
    "utf8",
  );
  const faces = [...css.matchAll(/font-family: "([^"]+)";\s*font-style: (\w+);/g)].map(
    ([, family, style]) => `${family} ${style}`,
  );

  it("declares every face a set uses, with italics for headlines", () => {
    for (const { id, fonts } of fontSets) {
      for (const family of Object.values(fonts)) expect(faces, id).toContain(`${family} normal`);
      expect(faces, id).toContain(`${fonts.display} italic`);
    }
  });
});
