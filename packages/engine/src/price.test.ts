import { describe, expect, it } from "vitest";
import { priceInsight, recordPrice } from "./price";

describe("price history", () => {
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
