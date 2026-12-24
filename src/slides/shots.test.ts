import { describe, expect, it } from "vitest";

import baselines from "./screenshots.json";
import { shots } from "./shots";

describe("screenshot baselines", () => {
  it("has one for every shot, and none for a shot that is gone", () => {
    // Out of step after adding or removing a sample slide: run
    // `pnpm screenshots <deployment-url> --update` on a deployment of this branch.
    expect(Object.keys(baselines.shots)).toEqual(shots.map((shot) => shot.name));
  });
});
