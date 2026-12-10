import { describe, it, expect } from "vitest";
import { crowdDay, crowdLabel, gymCrowd } from "./gym";

describe("gym crowd", () => {
  it("평일 저녁이 새벽보다 붐빈다, 문 닫은 시간은 0", () => {
    // 2026-12-07 월요일
    expect(gymCrowd("2026-12-07", 20)).toBeGreaterThan(gymCrowd("2026-12-07", 15));
    expect(crowdLabel(gymCrowd("2026-12-07", 20))).toBe("붐빔");
    expect(gymCrowd("2026-12-07", 3)).toBe(0);
    expect(gymCrowd("2026-12-07", 20)).toBe(gymCrowd("2026-12-07", 20));
  });
  it("주말은 낮이 가장 붐빈다", () => {
    const d = crowdDay("2026-12-12");
    const peak = [...d.hours].sort((a, b) => b.v - a.v)[0]!;
    expect(peak.hour).toBeGreaterThanOrEqual(12);
    expect(peak.hour).toBeLessThanOrEqual(16);
  });
  it("from 이후 가장 한산한 시간", () => {
    const d = crowdDay("2026-12-07", 18);
    expect(d.best!.hour).toBeGreaterThanOrEqual(18);
    expect(d.best!.v).toBe(Math.min(...d.hours.filter((h) => h.hour >= 18 && h.hour <= 22).map((h) => h.v)));
    expect(d.hours).toHaveLength(18);
  });
});
