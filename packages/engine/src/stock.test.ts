import { describe, expect, it } from "vitest";
import { restocked, sampleStock, stockLabel } from "./stock";

const days = (from: string, n: number) =>
  Array.from({ length: n }, (_, i) => new Date(Date.parse(from + "T00:00:00Z") + i * 86400000).toISOString().slice(0, 10));

describe("stock", () => {
  it("is deterministic and restocks on the promised day", () => {
    let soldOutSeen = 0;
    for (const id of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
      for (const size of ["S", "M", "L", "XL"]) {
        for (const d of days("2026-12-01", 40)) {
          const s = sampleStock(id, size, d);
          expect(s).toEqual(sampleStock(id, size, d));
          if (s.left === 0) {
            soldOutSeen++;
            expect(s.restockOn! > d).toBe(true);
            expect(sampleStock(id, size, s.restockOn!).left).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(soldOutSeen).toBeGreaterThan(0);
  });

  it("labels low stock", () => {
    expect(stockLabel({ left: 0 })).toBe("품절");
    expect(stockLabel({ left: 3 })).toBe("3개 남음");
    expect(stockLabel({ left: 20 })).toBeUndefined();
  });

  it("finds restocked watches", () => {
    const w = [
      { productId: "x", size: "M", since: "2026-12-01", name: "니트" },
      { productId: "y", size: "L", since: "2026-12-01", name: "코트" },
    ];
    const r = restocked(w, "2026-12-10", (x) => ({ left: x.productId === "x" ? 4 : 0 }));
    expect(r.map((x) => x.productId)).toEqual(["x"]);
  });
});
