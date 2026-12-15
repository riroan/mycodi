import { describe, it, expect } from "vitest";
import { budgetState, localDay, monthSpend } from "./budget";
import type { Item } from "./types";

const it_ = (o: Partial<Item>) => ({ id: "x", name: "셔츠", category: "top", sub: "shirt", colors: ["white"], warmth: 2, formality: 3, wornDates: [], createdAt: "2026-12-03T10:00:00Z", ...o }) as Item;

describe("budget", () => {
  it("이번 달 옷장 옷과 진행 중 주문, 반품·옷장에 넣은 주문은 뺀다", () => {
    const s = monthSpend(
      [it_({ source: { price: 50000 } }), it_({ source: { price: 30000 }, createdAt: "2026-11-30T10:00:00Z" }), it_({})],
      [
        { id: "a", productId: "p", name: "코트", price: 150000, orderedOn: "2026-12-05" },
        { id: "b", productId: "p", name: "니트", price: 70000, orderedOn: "2026-12-05", returnedOn: "2026-12-08" },
        { id: "c", productId: "p", name: "셔츠", price: 50000, orderedOn: "2026-12-01", closetOn: "2026-12-03" },
      ],
      "2026-12-10",
    );
    expect(s.total).toBe(200000);
    expect(s.lines.map((l) => l.kind)).toEqual(["order", "closet"]);
  });
  it("예산 상태", () => {
    expect(budgetState(300000, 360000)).toMatchObject({ left: -60000, pct: 120, over: true });
    expect(budgetState(0, 0).pct).toBe(0);
  });
});

describe("localDay", () => {
  it("uses the device time zone, not UTC", () => {
    // 엔진은 node 타입을 안 쓰므로 직접 꺼낸다
    const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
    const prev = env.TZ;
    env.TZ = "Asia/Seoul";
    try {
      // 한국 12월 1일 오전 8시 = UTC 11월 30일 23시
      expect(localDay("2026-11-30T23:00:00.000Z")).toBe("2026-12-01");
      expect(localDay("2026-12-01")).toBe("2026-12-01");
      const item = { id: "a", name: "코트", category: "outer", sub: "coat", colors: ["navy"], warmth: 4, formality: 4, wornDates: [], createdAt: "2026-11-30T23:00:00.000Z", source: { price: 100000 } } as const;
      expect(monthSpend([{ ...item, colors: ["navy"], wornDates: [] }], [], "2026-12-15").total).toBe(100000);
    } finally {
      if (prev === undefined) delete env.TZ;
      else env.TZ = prev;
    }
  });
});
