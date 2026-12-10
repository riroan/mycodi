import { describe, expect, it } from "vitest";
import { FOOD_DB, proteinFill, searchFoods } from "./foods";
import { PROTEIN_FOODS } from "./fuel";

describe("foods", () => {
  it("names are unique and macros add up roughly", () => {
    expect(new Set(FOOD_DB.map((x) => x.name)).size).toBe(FOOD_DB.length);
    for (const x of FOOD_DB) {
      const est = x.protein * 4 + x.carb * 4 + x.fat * 9;
      expect(Math.abs(est - x.kcal) / x.kcal, x.name).toBeLessThan(0.25);
    }
  });

  it("searches names and aliases", () => {
    expect(searchFoods("닭")[0]!.name).toBe("닭가슴살");
    expect(searchFoods("달걀").map((x) => x.name)).toContain("계란");
    expect(searchFoods("김밥").map((x) => x.name)).toEqual(["김밥", "참치김밥"]);
    expect(searchFoods(" ")).toEqual([]);
  });

  it("fills the protein gap with one or two foods", () => {
    expect(proteinFill(0, PROTEIN_FOODS)).toEqual([]);
    expect(proteinFill(5, PROTEIN_FOODS)[0]!.g).toBe(6);
    const two = proteinFill(40, PROTEIN_FOODS);
    expect(two.reduce((a, x) => a + x.g * x.n, 0)).toBeGreaterThanOrEqual(40);
    expect(two.length).toBeLessThanOrEqual(2);
    expect(proteinFill(80, PROTEIN_FOODS)).toEqual([]);
  });
});
