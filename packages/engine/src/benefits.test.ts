import { describe, expect, it } from "vitest";
import { GRADES, benefitPrice, sampleCoupons } from "./benefits";

const g = (lv: number) => GRADES.find((x) => x.lv === lv)!;

describe("benefit price", () => {
  it("applies grade then the best single coupon", () => {
    const b = benefitPrice(100000, g(5), [
      { label: "브랜드", kind: "rate", value: 10 },
      { label: "장바구니", kind: "amount", value: 5000, min: 50000 },
    ]);
    expect(b.steps.map((s) => s.amount)).toEqual([5000, 9500]);
    expect(b.final).toBe(85500);
    expect(b.points).toBe(2565);
    expect(b.coupon?.label).toBe("브랜드");
  });

  it("skips coupons under the minimum and grade 1 has no discount", () => {
    const b = benefitPrice(30000, g(1), [{ label: "장바구니", kind: "amount", value: 5000, min: 50000 }]);
    expect(b.steps).toEqual([]);
    expect(b.final).toBe(30000);
    expect(b.coupon).toBeUndefined();
  });

  it("sample coupons are stable", () => {
    expect(sampleCoupons("x", "모노웍스")).toEqual(sampleCoupons("x", "모노웍스"));
    const all = ["a", "b", "c", "d", "e", "f", "g", "h"].map((id) => sampleCoupons(id).length);
    expect(Math.max(...all)).toBeGreaterThan(0);
  });
});
