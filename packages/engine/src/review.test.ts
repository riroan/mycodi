import { describe, expect, it } from "vitest";
import { CATALOG } from "./catalog";
import { sampleSizeReviews, sizeBias, summarizeSizeReviews } from "./review";

const tops = CATALOG.filter((p) => p.category === "top");

describe("size reviews", () => {
  it("is deterministic and uses the product's sizes", () => {
    const p = tops[0]!;
    const a = sampleSizeReviews(p);
    expect(a).toEqual(sampleSizeReviews(p));
    expect(a.length).toBe(36);
    for (const r of a) expect(["S", "M", "L", "XL", "2XL"]).toContain(r.size);
  });

  it("verdict follows the product's bias", () => {
    for (const p of tops.slice(0, 12)) {
      const s = summarizeSizeReviews(sampleSizeReviews(p, 120));
      const b = sizeBias(p);
      if (b === 1) expect(s.share.large).toBeGreaterThan(s.share.small);
      if (b === -1) expect(s.share.small).toBeGreaterThan(s.share.large);
    }
  });

  it("finds similar bodies and a best size", () => {
    const p = tops.find((x) => sizeBias(x) === 0)!;
    const s = summarizeSizeReviews(sampleSizeReviews(p, 120), { height: 175, weight: 72 });
    expect(s.similar.length).toBeGreaterThanOrEqual(3);
    for (const r of s.similar) expect(Math.abs(r.height - 175)).toBeLessThanOrEqual(10);
    expect(s.bestSize).toBe("L");
    expect(s.bySize.reduce((a, b) => a + b.n, 0)).toBe(s.similar.length);
  });

  it("works without a body and for shoes", () => {
    expect(summarizeSizeReviews([]).verdict).toContain("없어요");
    const shoe = CATALOG.find((p) => p.category === "shoes")!;
    const s = summarizeSizeReviews(sampleSizeReviews(shoe));
    expect(s.similar).toEqual([]);
    for (const r of sampleSizeReviews(shoe)) expect(Number(r.size)).toBeGreaterThanOrEqual(250);
  });
});
