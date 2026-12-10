import { describe, expect, it } from "vitest";
import { sweatIndex, sweatShows, sweatWarning } from "./sweat";
import type { Item } from "./types";

const top = (c: Item["colors"][0], material?: string): Item => ({ id: c, name: `${c} 티`, category: "top", sub: "tshirt", colors: [c], warmth: 1, formality: 2, wornDates: [], createdAt: "2026-01-01", material });

describe("sweat", () => {
  it("index rises with heat and humidity", () => {
    expect(sweatIndex({ tMax: 10, humidity: 50 })).toBe(0);
    expect(sweatIndex({ tMax: 30, humidity: 80 })).toBeGreaterThan(sweatIndex({ tMax: 30, humidity: 40 }));
    expect(sweatIndex({ tMax: 35, humidity: 90 })).toBe(100);
  });

  it("grey shows sweat, black and white do not", () => {
    expect(sweatShows(top("grey"))).toBe(1);
    expect(sweatShows(top("black"))).toBe(0);
    expect(sweatShows(top("white"))).toBe(0);
    expect(sweatShows(top("grey", "폴리 기능성"))).toBeLessThan(1);
  });

  it("warns only on hot days with risky tops", () => {
    const hot = { tMax: 31, humidity: 75 };
    expect(sweatWarning({ top: top("grey") }, hot)).toContain("땀자국");
    expect(sweatWarning({ top: top("navy") }, hot)).toBeUndefined();
    expect(sweatWarning({ top: top("grey") }, { tMax: 18, humidity: 50 })).toBeUndefined();
  });
});
