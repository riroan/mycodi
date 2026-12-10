import { describe, expect, it } from "vitest";
import { STRETCH_ROUTINES, expandSteps, routineSeconds } from "./stretch";

describe("stretch", () => {
  it("expands sides and sums time", () => {
    const r = STRETCH_ROUTINES.find((x) => x.key === "morning")!;
    expect(expandSteps(r)).toHaveLength(6);
    expect(routineSeconds(r)).toBe(190);
  });
  it("every routine 3~10 minutes", () => {
    for (const r of STRETCH_ROUTINES) {
      expect(routineSeconds(r)).toBeGreaterThanOrEqual(180);
      expect(routineSeconds(r)).toBeLessThanOrEqual(600);
    }
  });
});
