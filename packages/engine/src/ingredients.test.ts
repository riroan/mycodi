import { describe, expect, it } from "vitest";
import { INGREDIENTS, SKINCARE_DB, analyzeIngredients, searchSkincare } from "./ingredients";

describe("ingredients", () => {
  it("every product's ingredients are in the dictionary and ids are unique", () => {
    expect(new Set(SKINCARE_DB.map((r) => r.id)).size).toBe(SKINCARE_DB.length);
    for (const r of SKINCARE_DB) for (const i of r.ingredients) if (i !== "벤조일퍼옥사이드") expect(INGREDIENTS[i], `${r.name}: ${i}`).toBeDefined();
  });

  it("searches ignoring spaces", () => {
    expect(searchSkincare("나이아신 10").map((r) => r.name)).toContain("나이아신아마이드 10 세럼");
    expect(searchSkincare("수더랩").length).toBeGreaterThanOrEqual(3);
    expect(searchSkincare("")).toEqual([]);
  });

  it("unscented products have no fragrance", () => {
    for (const r of SKINCARE_DB.filter((x) => /무향/.test(x.name))) expect(r.ingredients).not.toContain("향료");
    const barrier = searchSkincare("세라마이드 장벽")[0]!;
    expect(barrier.ingredients).not.toContain("향료");
    expect(barrier.ingredients).toContain("세라마이드엔피");
  });

  it("flags by skin type", () => {
    const tea = searchSkincare("티트리")[0]!;
    const s = analyzeIngredients(tea.ingredients, "sensitive", "민감성");
    expect(s.actives).toContain("bha");
    expect(s.cautions.map((c) => c.name)).toEqual(expect.arrayContaining(["티트리잎오일", "향료", "살리실릭애씨드"]));
    const o = analyzeIngredients(tea.ingredients, "oily", "지성");
    expect(o.cautions).toEqual([]);
    expect(o.verdict).toContain("없어요");
    expect(analyzeIngredients(searchSkincare("코코 리치")[0]!.ingredients, "oily", "지성").cautions.length).toBe(2);
  });
});
