import { describe, it, expect } from "vitest";
import { CREAM_KINDS, creamPicks, creamProducts } from "./creams";

const w = (tMin: number, tMax: number, humidity?: number) => ({ tMin, tMax, rainProb: 0, humidity });

describe("creams", () => {
  it("종류마다 예시 제품이 있다", () => {
    for (const k of CREAM_KINDS) expect(creamProducts(k).length, k).toBeGreaterThan(0);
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
