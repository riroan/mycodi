import { describe, expect, it } from "vitest";
import { laundryList, laundryState, washAfter, washed, toBasket } from "./laundry";
import { rankOutfits } from "./outfit";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";
import type { Item } from "./types";

const mk = (o: Partial<Item>): Item => ({
  id: o.id ?? "x",
  name: "t",
  category: "top",
  sub: "tshirt",
  colors: ["white"],
  warmth: 1,
  formality: 2,
  wornDates: [],
  createdAt: "2026-01-01",
  ...o,
});

describe("laundry", () => {
  it("limits by sub type, shoes not counted", () => {
    expect(washAfter(mk({ sub: "tshirt" }))).toBe(1);
    expect(washAfter(mk({ category: "bottom", sub: "jeans" }))).toBe(8);
    expect(washAfter(mk({ category: "shoes", sub: "sneakers" }))).toBeUndefined();
    expect(washAfter(mk({ sub: "knit", tags: ["sport"] }))).toBe(1);
  });

  it("counts wears after the last wash", () => {
    const j = mk({ category: "bottom", sub: "jeans", wornDates: ["2026-11-01", "2026-11-05", "2026-11-10"], washedOn: "2026-11-05" });
    expect(laundryState(j)).toEqual({ wears: 1, limit: 8, due: false });
    const t = mk({ wornDates: ["2026-12-09"] });
    expect(laundryState(t).due).toBe(true);
    // 3주 넘은 착용은 그새 빨았다고 본다
    expect(laundryState(mk({ wornDates: ["2026-11-01"] }), "2026-12-10").due).toBe(false);
    expect(laundryState(mk({ wornDates: ["2026-11-25"] }), "2026-12-10").due).toBe(true);
  });

  it("lists due items and the basket, skipping stored", () => {
    const a = mk({ id: "a", wornDates: ["2026-12-09"] });
    const b = mk({ id: "b", sub: "knit", wornDates: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"] });
    const c = toBasket(mk({ id: "c" }));
    const d = mk({ id: "d", stored: true, wornDates: ["2026-12-09"] });
    const l = laundryList([a, b, c, d]);
    expect(l.due.map((x) => x.item.id)).toEqual(["b", "a"]);
    expect(l.basket.map((x) => x.id)).toEqual(["c"]);
    const w = washed(c, "2026-12-10");
    expect(w.inLaundry).toBe(false);
    expect(laundryState({ ...w, wornDates: ["2026-12-10"] }).wears).toBe(0);
  });

  it("items in the basket are not recommended", () => {
    const all = sampleCloset();
    const top0 = all.filter((i) => i.category === "top")[0]!;
    const closet = all.map((i) => (i.id === top0.id ? toBasket(i) : i));
    const r = rankOutfits(closet, { weather: { tMin: 10, tMax: 18, rainProb: 0 }, tpo: "casual", today: "2026-12-10" }, DEFAULT_PROFILE);
    expect(r.length).toBeGreaterThan(0);
    expect(r.some((o) => o.top.id === top0.id)).toBe(false);
  });
});

describe("wash loads", () => {
  it("groups basket items", async () => {
    const { washGroup, washLoads } = await import("./laundry");
    expect(washGroup(mk({ sub: "tshirt", colors: ["white"] }))).toBe("white");
    expect(washGroup(mk({ sub: "tshirt", colors: ["navy"] }))).toBe("dark");
    expect(washGroup(mk({ sub: "knit" }))).toBe("wool");
    expect(washGroup(mk({ sub: "shirt", material: "울 혼방" }))).toBe("wool");
    expect(washGroup(mk({ category: "bottom", sub: "jeans" }))).toBe("denim");
    expect(washGroup(mk({ category: "outer", sub: "padding" }))).toBe("dry");
    expect(washGroup(mk({ category: "bottom", sub: "jogger" }))).toBe("sport");
    expect(washGroup(mk({ category: "shoes", sub: "sneakers" }))).toBeUndefined();
    const l = washLoads([mk({ id: "a", sub: "knit" }), mk({ id: "b", colors: ["white"] }), mk({ id: "c", colors: ["ivory"] })]);
    expect(l.map((x) => [x.group, x.items.length])).toEqual([["white", 2], ["wool", 1]]);
  });
});
