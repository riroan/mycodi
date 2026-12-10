import { describe, expect, it } from "vitest";
import { buildPrefs, prefBonus } from "./prefs";
import { rankOutfits } from "./outfit";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";

describe("prefs", () => {
  it("builds pair scores and bonus", () => {
    const p = buildPrefs({ "2026-12-01": { itemIds: ["t", "b", "s"], rating: 1 }, "2026-12-02": { itemIds: ["t", "x"], rating: -1 }, "2026-12-03": { itemIds: ["t", "b"] } });
    expect(p.pairs["b|t"]).toBeGreaterThan(0);
    expect(p.pairs["t|x"]).toBeLessThan(0);
    const it = (id: string) => ({ id }) as never;
    expect(prefBonus({ top: it("t"), bottom: it("b"), shoes: it("s") }, p)).toBeGreaterThan(0);
    expect(prefBonus({ top: it("t"), bottom: it("x"), shoes: it("q") }, p)).toBeLessThan(0);
    expect(prefBonus({ top: it("t"), bottom: it("b"), shoes: it("s") })).toBe(0);
  });
  it("liked combo rises in ranking", () => {
    const closet = sampleCloset("2026-12-10");
    const cond = { weather: { tMin: 8, tMax: 16, rainProb: 0 }, tpo: "casual" as const, today: "2026-12-10" };
    const base = rankOutfits(closet, cond, DEFAULT_PROFILE);
    const target = base[8]!;
    const ids = [target.outer?.id, target.top.id, target.bottom.id, target.shoes.id].filter(Boolean) as string[];
    const log = Object.fromEntries(["2026-11-01", "2026-11-08", "2026-11-15"].map((d) => [d, { itemIds: ids, rating: 1 }]));
    const ranked = rankOutfits(closet, { ...cond, prefs: buildPrefs(log) }, DEFAULT_PROFILE);
    const pos = ranked.findIndex((o) => o.top.id === target.top.id && o.bottom.id === target.bottom.id && o.shoes.id === target.shoes.id && o.outer?.id === target.outer?.id);
    expect(pos).toBeLessThan(8);
    expect(ranked[pos]!.reasons[0]).toBe("전에 입고 좋았던 조합");
  });
});
