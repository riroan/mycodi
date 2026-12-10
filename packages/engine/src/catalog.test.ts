import { describe, expect, it } from "vitest";
import { CATALOG, DEFAULT_PROFILE, impactOf, productToItem, sampleCloset, searchCatalog, tryOn, budgetPlan, finalPrice, similarQuery, pairWith } from "./index";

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
});
