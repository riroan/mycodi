import { describe, expect, it } from "vitest";
import { planTrip } from "./trip";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";
import { outfitItems } from "./outfit";

describe("planTrip", () => {
  const closet = sampleCloset("2026-12-10");
  const w = { tMin: 8, tMax: 16, rainProb: 50 };
  it("plans each day and dedupes items", () => {
    const p = planTrip(closet, { start: "2026-12-12", days: 3, weather: w }, DEFAULT_PROFILE);
    expect(p.days).toHaveLength(3);
    expect(p.days.every((d) => d.pick)).toBe(true);
    const all = p.days.flatMap((d) => outfitItems(d.pick!).map((i) => i.id));
    expect(p.items.length).toBe(new Set(all).size);
    expect(p.items.length).toBeLessThan(all.length);
    // 짧은 여행은 상의가 겹치지 않게
    expect(new Set(p.days.map((d) => d.pick!.top.id)).size).toBe(3);
    expect(p.extras).toContain("접이식 우산");
    expect(p.extras[0]).toBe("속옷·양말 4벌");
  });
  it("marks first-day outfit as worn out", () => {
    const p = planTrip(closet, { start: "2026-12-12", days: 2, weather: w }, DEFAULT_PROFILE);
    const firstIds = outfitItems(p.days[0]!.pick!).map((i) => i.id);
    expect(p.items.filter((x) => x.wearOut).map((x) => x.item.id).sort()).toEqual([...firstIds].sort());
    expect(p.bagCount).toBe(p.items.length - firstIds.length);
  });
  it("uses per-day forecast, packs for the coldest day", () => {
    const cold = { tMin: -4, tMax: 2, rainProb: 0 };
    const p = planTrip(closet, { start: "2026-12-12", days: 3, weather: w, weathers: [w, cold, w] }, DEFAULT_PROFILE);
    expect(p.extras).toContain("목도리·장갑");
    expect(p.days[1]!.pick?.outer).toBeDefined();
  });
});
