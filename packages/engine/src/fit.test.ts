import { describe, expect, it } from "vitest";
import { fitGuide } from "./fit";

describe("fitGuide", () => {
  it("needs height and weight", () => {
    expect(fitGuide(undefined, 70)).toBeUndefined();
    expect(fitGuide(175)).toBeUndefined();
  });
  it("labels by height and BMI", () => {
    expect(fitGuide(166, 52)!.label).toBe("작은 키 · 마른 체형");
    expect(fitGuide(175, 70)!.label).toBe("보통 키 · 보통 체형");
    expect(fitGuide(185, 92)!.label).toBe("큰 키 · 덩치 있는 체형");
    const g = fitGuide(166, 52)!;
    expect(g.fit.bottom).toContain("크롭");
    expect(g.tips.length).toBeGreaterThanOrEqual(3);
  });
});
