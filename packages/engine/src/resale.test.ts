import { describe, it, expect } from "vitest";
import { resaleCandidates, usedMarketSearch } from "./resale";
import type { Item } from "./types";

const base = (o: Partial<Item>): Item => ({
  id: "x", name: "울 코트", category: "outer", sub: "coat", colors: ["navy"], warmth: 3, formality: 3,
  wornDates: [], createdAt: "2025-01-01", ...o,
} as Item);

describe("resale", () => {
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
  });
  it("검색 링크는 이름을 인코딩", () => {
    expect(usedMarketSearch(base({}))).toContain(encodeURIComponent("울 코트"));
  });
});

import { ownershipCost } from "./resale";
describe("ownershipCost", () => {
  it("입는 횟수로 나눈 한 번 가격", () => {
    const c = ownershipCost(200000);
    expect(c.wears).toBe(104);
    expect(c.perWear).toBe(1920);
    expect(ownershipCost(200000, 24, 3).perWear).toBeLessThan(c.perWear);
  });
});
