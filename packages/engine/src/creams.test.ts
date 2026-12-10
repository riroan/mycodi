import { describe, it, expect } from "vitest";
import { CREAM_KINDS, creamPicks, creamProducts } from "./creams";
import { SKINCARE_DB } from "./ingredients";

const w = (tMin: number, tMax: number, humidity?: number) => ({ tMin, tMax, rainProb: 0, humidity });

describe("creams", () => {
  it("종류마다 예시 제품이 있다", () => {
    for (const k of CREAM_KINDS) expect(creamProducts(k).length, k).toBeGreaterThan(0);
  });
  it("얼굴 크림은 스킨케어 DB에도, 손·면도용은 빠진다", () => {
    expect(SKINCARE_DB.some((r) => r.name === "시카 진정 크림")).toBe(true);
    expect(SKINCARE_DB.some((r) => r.name === "시어버터 핸드크림")).toBe(false);
  });
  it("피부·날씨로 메인 크림", () => {
    expect(creamPicks("oily", w(22, 30, 80))[0]!.kind).toBe("gel");
    expect(creamPicks("dry", w(-5, 3, 35))[0]!.kind).toBe("barrier");
    expect(creamPicks("sensitive", w(15, 22))[0]!.kind).toBe("calm");
    expect(creamPicks("normal", w(10, 16, 55))[0]!.kind).toBe("hydra");
    expect(creamPicks("normal", w(-5, 3, 35)).map((p) => p.kind)).toContain("hand");
    expect(creamPicks("normal", undefined, { shaves: true }).map((p) => p.kind)).toContain("after");
  });
});
