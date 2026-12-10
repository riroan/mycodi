import { describe, expect, it } from "vitest";
import { closetTone, toneBonus, toneFit, toneFrom, TONE_INFO } from "./tone";
import { rankOutfits } from "./outfit";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";

describe("tone", () => {
  it("quiz → season", () => {
    expect(toneFrom([0, 0, 0, 0, 0, 0]).tone).toBe("spring");
    expect(toneFrom([0, 0, 0, 0, 1, 1]).tone).toBe("autumn");
    expect(toneFrom([1, 1, 1, 1, 1, 1]).tone).toBe("summer");
    expect(toneFrom([1, 1, 1, 1, 0, 0]).tone).toBe("winter");
    // 웜쿨 동점이면 흰 티 문항으로
    expect(toneFrom([0, 1, 2, 0, 2, 2]).tone).toBe("spring");
    expect(toneFrom([2, 2, 2, 2, 2, 2]).tone).toBe("winter");
  });

  it("best and avoid never overlap", () => {
    for (const t of Object.values(TONE_INFO)) expect(t.best.filter((c) => t.avoid.includes(c))).toEqual([]);
    expect(toneFit("camel", "autumn")).toBe(1);
    expect(toneFit("camel", "winter")).toBe(-1);
    expect(toneFit("grey", "spring")).toBe(0);
  });

  it("bonus only from top/outer main colors and shifts ranking", () => {
    const closet = sampleCloset();
    const black = closet.find((i) => i.category === "top" && i.colors[0] === "black");
    if (black) expect(toneBonus([black], "spring")).toBe(-0.04);
    expect(toneBonus([undefined], "spring")).toBe(0);
    expect(toneBonus(closet, undefined)).toBe(0);
    const cond = { weather: { tMin: 8, tMax: 15, rainProb: 0 }, tpo: "casual" as const, today: "2026-12-10" };
    const plain = rankOutfits(closet, cond, DEFAULT_PROFILE);
    const toned = rankOutfits(closet, cond, { ...DEFAULT_PROFILE, tone: "autumn" });
    expect(toned.length).toBe(plain.length);
    const good = toned.find((o) => o.reasons.includes("얼굴 가까이에 내 톤에 맞는 색"));
    expect(good).toBeDefined();
    const ct = closetTone(closet, "winter");
    expect(ct.good.length + ct.avoid.length).toBeGreaterThan(0);
  });
});
