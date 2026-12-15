import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE, findGaps, impactOf, rankOutfits, type Item, type Tpo } from "./index";
import { sampleCloset } from "../test/fixtures";

// 예전 방식: 옷장 전체를 다시 세어 비교한다
const profile = { ...DEFAULT_PROFILE, mainTpos: ["work", "casual", "date"] as Tpo[] };
const good = (items: Item[]) =>
  [30, 24, 19, 14, 10, 6, 0].flatMap((t) =>
    (["work", "casual", "date"] as Tpo[]).map(
      (tpo) =>
        rankOutfits(items, { weather: { tMin: t - 3, tMax: t + 3, rainProb: 10 }, tpo, today: "2000-01-01" }, { ...profile, coldSensitivity: 0 }).filter((o) => o.score >= 0.7).length,
    ),
  );
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe("impactOf counts only combos with the new item", () => {
  it("matches recounting the whole closet", () => {
    const closet = sampleCloset();
    const before = good(closet);
    for (const extra of closet.map((i) => ({ ...i, id: "x:" + i.id }))) {
      const after = good([...closet, extra]);
      expect(impactOf(extra, closet, profile)).toEqual({
        combosAdded: sum(after) - sum(before),
        unblocks: after.filter((n, i) => n > 0 && before[i] === 0).length,
      });
    }
  });

  it("empty closet suggests a first top, bottom and shoes instead of nothing", () => {
    const g = findGaps([], DEFAULT_PROFILE, 6);
    expect(g.length).toBeGreaterThan(0);
    expect(g.every((x) => x.starter)).toBe(true);
    expect(new Set(g.map((x) => x.essential.category))).toEqual(new Set(["top", "bottom", "shoes"]));
  });
});
