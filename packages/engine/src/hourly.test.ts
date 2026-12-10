import { describe, expect, it } from "vitest";
import { commuteBrief, sampleHours, type HourPoint } from "./hourly";

const w = (tMin: number, tMax: number, rainProb = 0) => ({ tMin, tMax, rainProb });

describe("hourly", () => {
  it("draws a day curve between min and max", () => {
    const h = sampleHours([{ date: "2026-12-10", weather: w(-2, 8) }]);
    expect(h).toHaveLength(24);
    expect(h.find((x) => x.hour === 5)!.temp).toBe(-2);
    expect(h.find((x) => x.hour === 15)!.temp).toBe(8);
    for (const x of h) expect(x.temp >= -2 && x.temp <= 8).toBe(true);
  });

  it("puts rain in a window on rainy days only", () => {
    const dry = sampleHours([{ date: "2026-12-10", weather: w(0, 5, 10) }]);
    expect(Math.max(...dry.map((x) => x.rain))).toBeLessThan(30);
    const wet = sampleHours([{ date: "2026-12-10", weather: w(0, 5, 80) }]);
    expect(wet.filter((x) => x.rain === 80).length).toBeGreaterThanOrEqual(4);
  });

  it("summarizes the commute", () => {
    const hours: HourPoint[] = Array.from({ length: 24 }, (_, hour) => ({ date: "d", hour, temp: hour < 10 ? -1 : hour < 17 ? 9 : 2, rain: hour >= 18 ? 70 : 10 }));
    const b = commuteBrief(hours, "d", "08:20", "19:00")!;
    expect(b.go.temp).toBe(-1);
    expect(b.back.hour).toBe(19);
    expect(b.rainFrom!.hour).toBe(18);
    expect(b.notes.join(" ")).toContain("우산");
    expect(b.notes.join(" ")).toContain("10° 차이");
    expect(b.notes.join(" ")).toContain("출근길 영하");
    expect(commuteBrief(hours, "other")).toBeUndefined();
  });
});
