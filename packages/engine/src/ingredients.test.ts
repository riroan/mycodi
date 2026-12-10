import { describe, expect, it } from "vitest";
import { analyzeIngredients } from "./ingredients";

describe("ingredients", () => {
  it("flags by skin type", () => {
    const tea = { ingredients: ["정제수", "티트리잎오일", "살리실릭애씨드", "향료", "글리세린"] };
    const s = analyzeIngredients(tea.ingredients, "sensitive", "민감성");
    expect(s.actives).toContain("bha");
    expect(s.cautions.map((c) => c.name)).toEqual(expect.arrayContaining(["티트리잎오일", "향료", "살리실릭애씨드"]));
    const o = analyzeIngredients(tea.ingredients, "oily", "지성");
    expect(o.cautions).toEqual([]);
    expect(o.verdict).toContain("없어요");
    expect(analyzeIngredients(["시어버터", "이소프로필미리스테이트", "스쿠알란", "세라마이드엔피", "향료"], "oily", "지성").cautions.length).toBe(2);
  });
});
