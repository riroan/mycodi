import { describe, it, expect } from "vitest";
import { resaleCandidates, resaleEstimate, resaleTotal, usedMarketSearch } from "./resale";
import type { Item } from "./types";

const base = (o: Partial<Item>): Item => ({
  id: "x", name: "울 코트", category: "outer", sub: "coat", colors: ["navy"], warmth: 3, formality: 3,
  wornDates: [], createdAt: "2025-01-01", ...o,
} as Item);

describe("resale", () => {
  it("정가를 알면 그걸로, 모르면 기본값으로 추정", () => {
    const a = resaleEstimate(base({ source: { price: 200000 } }), "2025-02-01");
    expect(a.guessed).toBe(false);
    expect(a.high).toBeLessThan(200000);
    expect(a.low).toBeGreaterThan(0);
    expect(a.low).toBeLessThanOrEqual(a.high);
    const b = resaleEstimate(base({}), "2025-02-01");
    expect(b.guessed).toBe(true);
  });
  it("오래 갖고 많이 입을수록 값이 내려간다", () => {
    const fresh = resaleEstimate(base({ source: { price: 200000 } }), "2025-02-01");
    const worn = resaleEstimate(
      base({ source: { price: 200000 }, wornDates: Array.from({ length: 20 }, (_, i) => `2025-03-${String(i + 1).padStart(2, "0")}`) }),
      "2026-12-01",
    );
    expect(worn.high).toBeLessThan(fresh.high);
    expect(worn.likeNew).toBe(false);
  });
  it("정리 후보: 오래 안 입은 옷·한 번도 안 입은 옷", () => {
    const items = [
      base({ id: "a", wornDates: ["2026-11-20"] }),
      base({ id: "b", wornDates: ["2026-03-01"] }),
      base({ id: "c", createdAt: "2026-06-01" }),
      base({ id: "d", createdAt: "2026-10-01" }),
      base({ id: "e", wornDates: ["2026-03-01"], stored: true }),
    ];
    const c = resaleCandidates(items, "2026-12-10");
    expect(c.map((x) => x.item.id).sort()).toEqual(["b", "c"]);
    expect(c.find((x) => x.item.id === "c")!.reason).toContain("아직 안 입었어요");
    expect(resaleTotal(c)).toBeGreaterThan(0);
  });
  it("검색 링크는 이름을 인코딩", () => {
    expect(usedMarketSearch(base({}))).toContain(encodeURIComponent("울 코트"));
  });
});

import { ownershipCost } from "./resale";
describe("ownershipCost", () => {
  it("되판 값을 빼고 입은 횟수로 나눈다", () => {
    const it0 = { id: "x", name: "코트", category: "outer", sub: "coat", colors: ["navy"], warmth: 3, formality: 3, wornDates: [], createdAt: "2026-01-01" } as unknown as Parameters<typeof ownershipCost>[0];
    const c = ownershipCost(it0, 200000, "2026-12-10");
    expect(c.wears).toBe(104);
    expect(c.resale).toBeGreaterThan(0);
    expect(c.resale).toBeLessThan(200000);
    expect(c.net).toBe(200000 - c.resale);
    expect(c.perWear).toBeCloseTo(c.net / 104, -1);
    expect(ownershipCost(it0, 200000, "2026-12-10", 24, 3).perWear).toBeLessThan(c.perWear);
  });
});
