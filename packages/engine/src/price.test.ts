import { describe, expect, it } from "vitest";
import { priceInsight, recordPrice, samplePriceHistory } from "./price";

describe("price history", () => {
  it("is deterministic, ends at current, has sales", () => {
    const h = samplePriceHistory("p1", 100000, 79000, "2026-12-10");
    expect(h).toHaveLength(60);
    expect(h).toEqual(samplePriceHistory("p1", 100000, 79000, "2026-12-10"));
    expect(h.at(-1)).toEqual({ date: "2026-12-10", price: 79000 });
    expect(Math.min(...h.slice(0, -1).map((p) => p.price))).toBeLessThan(100000);
    expect(Math.max(...h.map((p) => p.price))).toBe(100000);
    // 어느 상품이든 세일은 정가보다 10~30% 싸다
    for (const id of ["a", "b", "c", "d", "e", "f", "g"]) {
      const xs = samplePriceHistory(id, 86000, 86000, "2026-12-10").map((p) => p.price);
      expect(Math.max(...xs)).toBe(86000);
      expect(Math.min(...xs)).toBeLessThanOrEqual(77400);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(60200);
    }
  });
  it("verdicts", () => {
    const pts = (xs: number[]) => xs.map((price, i) => ({ date: `2026-12-${String(i + 1).padStart(2, "0")}`, price }));
    expect(priceInsight(pts([100, 100, 80, 100, 70]))!.verdict).toBe("lowest");
    expect(priceInsight(pts([100, 70, 100, 100, 100]))!.verdict).toBe("wait");
    expect(priceInsight(pts([100, 70, 100, 100, 85]))!.verdict).toBe("good");
    expect(priceInsight(pts([100, 100, 100]), 120)!.sinceWish).toBe(-17);
    expect(priceInsight(pts([100]))).toBeUndefined();
  });
  it("records observed prices", () => {
    let log = recordPrice({}, "2026-12-01", 100);
    log = recordPrice(log, "2026-12-01", 90);
    log = recordPrice(log, "2026-12-02", 80, 1);
    expect(log).toEqual({ "2026-12-02": 80 });
  });
});
