import { describe, expect, it } from "vitest";
import { seasonSwap } from "./season";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";
import { rankOutfits } from "./outfit";

describe("seasonSwap", () => {
  const closet = sampleCloset("2026-12-10");
  it("winter: store summer clothes, keep padding", () => {
    const s = seasonSwap(closet, 11);
    const names = s.toStore.map((i) => i.name);
    expect(s.toStore.every((i) => i.warmth <= 2 || i.category === "outer")).toBe(true);
    expect(names.some((n) => /반팔|린넨|반바지/.test(n))).toBe(true);
    expect(s.toStore.some((i) => i.warmth >= 4)).toBe(false);
  });
  it("summer: bring stored light items back", () => {
    const stored = closet.map((i) => (i.warmth <= 2 && i.category !== "shoes" ? { ...i, stored: true } : i));
    const s = seasonSwap(stored, 5);
    expect(s.toBring.length).toBeGreaterThan(0);
    expect(s.toStore.some((i) => i.warmth >= 5)).toBe(true);
  });
  it("stored items are excluded from outfits", () => {
    const stored = closet.map((i) => (i.category === "top" ? { ...i, stored: true } : i));
    expect(rankOutfits(stored, { weather: { tMin: 8, tMax: 16, rainProb: 0 }, tpo: "casual", today: "2026-12-10" }, DEFAULT_PROFILE)).toHaveLength(0);
  });
});
