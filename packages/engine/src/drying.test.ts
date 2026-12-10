import { describe, it, expect } from "vitest";
import { bestDryDays, dryingLabel, dryingScore } from "./drying";

const w = (o: Partial<{ tMin: number; tMax: number; rainProb: number; humidity: number; wind: number }>) => ({ tMin: 5, tMax: 15, rainProb: 10, humidity: 50, wind: 2, ...o });

describe("drying", () => {
  it("맑고 건조하면 높고 비 오면 0", () => {
    expect(dryingScore(w({ tMax: 24, humidity: 35, wind: 4, rainProb: 0 }))).toBeGreaterThanOrEqual(90);
    expect(dryingScore(w({ rainProb: 70 }))).toBe(0);
    expect(dryingLabel(0)).toBe("비 소식");
    expect(dryingScore(w({ humidity: 85 }))).toBeLessThan(dryingScore(w({ humidity: 40 })));
  });
  it("좋은 날 순서", () => {
    const days = [
      { date: "2026-12-10", weather: w({ rainProb: 80 }) },
      { date: "2026-12-11", weather: w({ humidity: 70 }) },
      { date: "2026-12-12", weather: w({ humidity: 35, tMax: 18 }) },
    ];
    const b = bestDryDays(days);
    expect(b[0]!.date).toBe("2026-12-12");
    expect(b.map((d) => d.date)).not.toContain("2026-12-10");
    expect(b[0]!.why).toContain("건조");
  });
});
