import { describe, expect, it } from "vitest";
import { spendStats, type Item } from "./index";

const it0 = (id: string, price: number | undefined, wears: number): Item => ({
  id, name: id, category: "top", sub: "tshirt", colors: ["white"], warmth: 1, formality: 2, createdAt: "2026-01-01",
  wornDates: Array.from({ length: wears }, (_, i) => `2026-02-${String(i + 1).padStart(2, "0")}`),
  source: price ? { price } : undefined,
});

describe("spendStats", () => {
  it("is empty without prices", () => {
    expect(spendStats([it0("a", undefined, 3)])).toBeUndefined();
  });
  it("computes totals, cost per wear and unworn", () => {
    const s = spendStats([it0("a", 30000, 10), it0("b", 100000, 2), it0("c", 200000, 0), it0("d", 50000, 0), it0("e", undefined, 5)])!;
    expect(s.count).toBe(4);
    expect(s.total).toBe(380000);
    expect(s.best!.item.id).toBe("a");
    expect(s.best!.perWear).toBe(3000);
    expect(s.avgPerWear).toBe(Math.round(130000 / 12));
    expect(s.unworn.map((i) => i.id)).toEqual(["c", "d"]);
  });
});
