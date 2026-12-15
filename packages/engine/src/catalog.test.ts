import { describe, expect, it } from "vitest";
import { CATALOG, DEFAULT_PROFILE, impactOf, productToItem, searchCatalog, tryOn, budgetPlan, finalPrice, similarQuery, pairWith, unblockFor, rankOutfits, completeCost, LOOKS, matchLook, previewWith, workoutKit } from "./index";
import { sampleCloset } from "../test/fixtures";

describe("catalog", () => {
  it("예시 상품은 id가 겹치지 않고 할인가는 정가보다 싸다", () => {
    expect(new Set(CATALOG.map((p) => p.id)).size).toBe(CATALOG.length);
    for (const p of CATALOG) if (p.salePrice) expect(p.salePrice).toBeLessThan(p.price);
  });

  it("검색어의 종류와 색을 맞춘 상품이 먼저 나온다", () => {
    const r = searchCatalog("남성 브라운 페니 로퍼");
    expect(r[0]!.sub).toBe("loafers");
    expect(r[0]!.colors[0]).toBe("brown");
    expect(searchCatalog("그레이 울 슬랙스")[0]!.sub).toBe("slacks");
  });

  it("옷장에 없는 아이템을 입혀 보면 그 아이템이 들어간 조합을 돌려준다", () => {
    const closet = sampleCloset("2026-01-01");
    const loafer = CATALOG.find((p) => p.sub === "loafers" && p.colors[0] === "brown")!;
    const item = productToItem(loafer, "try", "2026-01-01");
    const fits = tryOn(item, closet, DEFAULT_PROFILE);
    expect(fits.length).toBeGreaterThan(0);
    expect(fits[0]!.pick.shoes.id).toBe("try");
    expect(impactOf(item, closet, DEFAULT_PROFILE).combosAdded).toBeGreaterThan(0);
  });
  it("has plausible ratings and review counts", () => {
    for (const p of CATALOG) {
      expect(p.reviews).toBeGreaterThan(0);
      expect(p.rating).toBeGreaterThanOrEqual(4.3);
      expect(p.rating).toBeLessThanOrEqual(4.9);
    }
  });
  it("keeps to the named garment's category", () => {
    const r = searchCatalog("남성 블랙 싱글 코트");
    expect(r[0]!.sub).toBe("coat");
    expect(r.every((p) => p.category === "outer")).toBe(true);
  });
  it("plans purchases within budget", () => {
    const closet = sampleCloset();
    const t = performance.now();
    const { picks, spent } = budgetPlan(closet, DEFAULT_PROFILE, 200000);
    const ms = performance.now() - t;
    expect(picks.length).toBeGreaterThan(0);
    expect(spent).toBeLessThanOrEqual(200000);
    expect(spent).toBe(picks.reduce((s, x) => s + finalPrice(x.product), 0));
    expect(new Set(picks.map((x) => x.product.sub)).size).toBe(picks.length);
    console.log("budgetPlan", Math.round(ms), "ms", picks.map((x) => `${x.product.name} ${finalPrice(x.product)} +${x.combosAdded}`));
  });
  it("an empty closet gets a starter top, bottom and shoes", () => {
    const { picks, spent } = budgetPlan([], DEFAULT_PROFILE, 200000);
    const cats = picks.map((x) => x.product.category);
    expect(cats).toEqual(expect.arrayContaining(["top", "bottom", "shoes"]));
    expect(spent).toBeLessThanOrEqual(200000);
    expect(picks.some((x) => x.combosAdded > 0)).toBe(true);
    expect(budgetPlan([], DEFAULT_PROFILE, 10000).picks).toEqual([]);
  });
  it("finds products similar to a closet item", () => {
    for (const item of sampleCloset()) {
      const r = searchCatalog(similarQuery(item), { category: item.category });
      expect(r.length, item.name).toBeGreaterThan(0);
      expect(r[0]!.category).toBe(item.category);
    }
  });
  it("suggests items of other categories to buy together", () => {
    const coat = CATALOG.find((p) => p.sub === "coat")!;
    const t = performance.now();
    const r = pairWith(coat, sampleCloset(), DEFAULT_PROFILE);
    const ms = performance.now() - t;
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.product.category !== "outer")).toBe(true);
    expect(new Set(r.map((x) => x.product.category)).size).toBe(r.length);
    console.log("pairWith", Math.round(ms), "ms", r.map((x) => x.product.name));
  });
  it("finds a single purchase that makes a blocked day wearable", () => {
    const closet = sampleCloset().filter((i) => i.warmth <= 2); // 겨울옷 없는 옷장
    const cond = { weather: { tMin: -8, tMax: -1, rainProb: 0 }, tpo: "casual" as const, today: "2026-01-10" };
    expect(rankOutfits(closet, cond, DEFAULT_PROFILE)).toHaveLength(0);
    const fixes = unblockFor(closet, cond, DEFAULT_PROFILE);
    expect(fixes.length).toBeGreaterThan(0);
    expect(fixes[0]!.warmth).toBeGreaterThanOrEqual(4); // 한겨울엔 두꺼운 아우터가 먼저
    for (const f of fixes) expect(rankOutfits([...closet, productToItem(f, "x", "")], cond, DEFAULT_PROFILE).length).toBeGreaterThan(0);
    expect(unblockFor(sampleCloset(), { ...cond, weather: { tMin: 12, tMax: 20, rainProb: 0 } }, DEFAULT_PROFILE)).toHaveLength(0);
  });
  it("prices the missing pieces of a look", () => {
    const ms = LOOKS.map((l) => matchLook(l, sampleCloset()));
    const full = ms.find((m) => m.owned === m.total);
    if (full) expect(completeCost(full)).toEqual({ total: 0, products: [] });
    const partial = ms.filter((m) => m.owned < m.total).map((m) => ({ m, c: completeCost(m) }));
    const priced = partial.filter((x) => x.c);
    expect(priced.length).toBeGreaterThan(partial.length / 2);
    for (const { m, c } of priced) expect(c!.products).toHaveLength(m.total - m.owned);
  });
  it("uses the product picked for a look piece", () => {
    const m = matchLook({ ...LOOKS[0]!, pieces: LOOKS[0]!.pieces.map((p) => ({ ...p, price: 10000 })) }, []);
    expect(completeCost(m)).toEqual({ total: 10000 * m.total, products: [] });
  });
  it("previews outfits made with several wished items", () => {
    const want = ["mock-loafers-brown", "mock-slacks-charcoal"].map((id) => CATALOG.find((p) => p.id === id)).filter((p) => !!p).map((p) => productToItem(p!, "w:" + p!.id, ""));
    expect(want.length).toBe(2);
    const t = performance.now();
    const r = previewWith(want, sampleCloset(), DEFAULT_PROFILE);
    console.log("previewWith", Math.round(performance.now() - t), "ms", r.length);
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) expect([x.pick.outer, x.pick.top, x.pick.bottom, x.pick.shoes].some((i) => i?.id.startsWith("w:"))).toBe(true);
  });
  it("fills missing workout clothes", () => {
    const kit = workoutKit([]);
    expect(kit.map((k) => k.product?.sub)).toEqual(["tshirt", "jogger", "running"]);
    const owned = workoutKit(sampleCloset());
    for (const k of owned) expect(!!k.owned !== !!k.product).toBe(true);
  });
});
