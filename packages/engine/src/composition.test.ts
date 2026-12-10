import { describe, expect, it } from "vitest";
import { bodyTrend, recompSummary, sampleComposition } from "./body";

describe("body composition", () => {
  it("estimates plausible values", () => {
    const c = sampleComposition(72, 176, "2026-12-10");
    expect(c.fat).toBeGreaterThan(12);
    expect(c.fat).toBeLessThan(25);
    expect(c.muscle).toBeGreaterThan(28);
    expect(c.muscle).toBeLessThan(38);
    expect(sampleComposition(72, 176, "2026-12-10")).toEqual(c);
  });

  it("trends and summarizes recomposition", () => {
    const log = {
      "2026-11-01": { weight: 75, muscle: 32, fat: 22 },
      "2026-11-20": { weight: 74.5 },
      "2026-12-01": { weight: 74, muscle: 33, fat: 19 },
    };
    expect(bodyTrend(log, "muscle", "2026-12-10").verdict?.text).toContain("1kg 늘었어요");
    expect(bodyTrend(log, "fat", "2026-12-10").verdict?.tone).toBe("good");
    const s = recompSummary(log, "2026-12-10")!;
    expect(s).toContain("골격근 +1kg");
    expect(s).toContain("근육은 늘고 지방은 빠지는 중");
    expect(recompSummary({ "2026-11-01": { weight: 75 } }, "2026-12-10")).toBeUndefined();
  });
});
