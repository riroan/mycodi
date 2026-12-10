import { describe, it, expect } from "vitest";
import { lookSavers, similarSaves } from "./crowd";
import { LOOKS } from "./looks";

describe("similar-body saves", () => {
  it("저장자는 룩마다 고정, 현실적인 범위", () => {
    const a = lookSavers(LOOKS[0]!.id);
    expect(a).toEqual(lookSavers(LOOKS[0]!.id));
    expect(a.length).toBeGreaterThanOrEqual(30);
    for (const s of a) {
      expect(s.height).toBeGreaterThan(150);
      expect(s.height).toBeLessThan(200);
      expect(s.weight).toBeGreaterThan(40);
      expect(s.weight).toBeLessThan(110);
    }
  });
  it("평균 체형이면 비슷한 사람이 있고, 극단 체형이면 적다", () => {
    const mid = LOOKS.reduce((s, l) => s + similarSaves(l.id, 175, 70), 0);
    const far = LOOKS.reduce((s, l) => s + similarSaves(l.id, 195, 110), 0);
    expect(mid).toBeGreaterThan(far);
    expect(far).toBeLessThan(5);
  });
});
