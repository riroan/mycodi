import { describe, expect, it } from "vitest";
import { CATALOG, recommendSize } from "./index";

const knit = CATALOG.find((p) => p.sub === "knit")!;
const slacks = CATALOG.find((p) => p.sub === "slacks")!;
const shoes = CATALOG.find((p) => p.category === "shoes")!;

describe("recommendSize", () => {
  it("needs height and weight for clothes", () => {
    expect(recommendSize(knit, {})).toBeUndefined();
    expect(recommendSize(shoes, {})?.note).toBeTruthy();
  });
  it("scales with body size", () => {
    expect(recommendSize(knit, { height: 172, weight: 58 })!.pick).toBe("S");
    expect(recommendSize(knit, { height: 175, weight: 70 })!.pick).toBe("L");
    expect(recommendSize(knit, { height: 185, weight: 58 })!.pick).toBe("M");
    expect(recommendSize(knit, { height: 180, weight: 95 })!.pick).toBe("2XL");
  });
  it("picks a waist for bottoms", () => {
    expect(recommendSize(slacks, { height: 175, weight: 60 })!.pick).toBe("28");
    expect(recommendSize(slacks, { height: 175, weight: 75 })!.pick).toBe("32");
    expect(recommendSize(slacks, { height: 165, weight: 70 })!.note).toContain("수선");
  });
});
