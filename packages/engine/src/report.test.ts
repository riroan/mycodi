import { describe, expect, it } from "vitest";
import { weekStart, weeklyReport, type ReportInput } from "./report";
import type { Item } from "./types";

const item = (id: string, wornDates: string[], extra: Partial<Item> = {}): Item => ({
  id, name: id, category: "top", sub: "tshirt", colors: ["white"], warmth: 2, formality: 1, wornDates, createdAt: "2026-01-01", ...extra,
} as Item);

describe("weeklyReport", () => {
  it("월요일 기준 주 시작", () => {
    expect(weekStart("2026-12-10")).toBe("2026-12-07");
    expect(weekStart("2026-12-07")).toBe("2026-12-07");
    expect(weekStart("2026-12-13")).toBe("2026-12-07");
  });

  it("지난 날만 세고 점수를 낸다", () => {
    const input: ReportInput = {
      wear: { "2026-12-07": { itemIds: ["a"] }, "2026-12-08": { itemIds: ["a", "b"] } },
      skin: { "2026-12-07": { am: true, pm: true }, "2026-12-08": { am: true }, "2026-12-11": { am: true } },
      workoutDone: { "2026-12-07": "상체" },
      workoutTarget: 4,
      lifts: { "2026-12-01": { 벤치프레스: [{ w: 60, r: 10 }] }, "2026-12-07": { 벤치프레스: [{ w: 65, r: 10 }] }, "2026-12-09": { 스쿼트: [{ w: 80, r: 10 }] } },
      body: { "2026-12-01": { weight: 77 }, "2026-12-08": { weight: 76 }, "2026-12-09": { weight: 75.6 } },
      closet: [item("a", ["2026-11-20", "2026-12-07", "2026-12-08"]), item("b", ["2026-12-08"], { createdAt: "2026-12-08", source: { price: 39000 } })],
    };
    const r = weeklyReport(input, "2026-12-07", "2026-12-09");
    expect(r.elapsed).toBe(3);
    expect(r.days[4]!.future).toBe(true);
    expect(r.skin).toEqual({ am: 2, pm: 1, pct: 50 });
    expect(r.workout.done).toBe(2);
    expect(r.workout.prs.map((p) => p.name)).toEqual(["벤치프레스"]);
    expect(r.outfit.most?.item.id).toBe("a");
    expect(r.outfit.firstWorn.map((i) => i.id)).toEqual(["b"]);
    expect(r.body).toMatchObject({ avg: 75.8, prevAvg: 77, change: -1.2 });
    expect(r.spend.total).toBe(39000);
    expect(r.score).toBeGreaterThan(50);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(r.highlights).toContain("벤치프레스 최고 기록");
  });

  it("단백질 목표 채운 날", () => {
    const g = (n: number) => ({ protein: [{ id: "p", name: "닭가슴살", g: n }] });
    const r = weeklyReport(
      { wear: {}, skin: {}, workoutDone: {}, workoutTarget: 3, lifts: {}, body: {}, closet: [], proteinTarget: 120, fuel: { "2026-12-07": g(130), "2026-12-08": g(125), "2026-12-09": g(80), "2026-12-10": g(140), "2026-12-12": g(200) }, stretch: { "2026-12-07": ["desk"], "2026-12-09": ["post", "morning"], "2026-12-11": ["desk"] } },
      "2026-12-07",
      "2026-12-10",
    );
    expect(r.protein).toEqual({ logged: 4, hit: 3 });
    expect(r.highlights).toContain("단백질 목표 3일 채움");
    expect(r.stretch).toBe(3);
    expect(r.highlights).toContain("스트레칭 3번");
  });

  it("빈 기록", () => {
    const r = weeklyReport({ wear: {}, skin: {}, workoutDone: {}, workoutTarget: 3, lifts: {}, body: {}, closet: [] }, "2026-12-07", "2026-12-10");
    expect(r.score).toBe(0);
    expect(r.highlights).toEqual([]);
  });
  it("목표 진행", () => {
    const input: ReportInput = {
      wear: {}, skin: {}, workoutDone: {}, workoutTarget: 3, closet: [],
      lifts: { "2026-12-01": { 벤치프레스: [{ w: 70, r: 5 }] }, "2026-12-08": { 벤치프레스: [{ w: 80, r: 5 }] } },
      body: { "2026-12-01": { weight: 76 }, "2026-12-08": { weight: 75 } },
      goals: [
        { id: "a", kind: "lift", lift: "벤치프레스", target: 80, start: 60, createdOn: "2026-11-20" },
        { id: "b", kind: "weight", target: 72, start: 78, createdOn: "2026-11-20" },
      ],
    };
    const r = weeklyReport(input, "2026-12-07", "2026-12-09");
    expect(r.goals[0]).toMatchObject({ label: "벤치프레스 80kg", pct: 100, delta: 50, done: true });
    expect(r.goals[1]!.delta).toBeGreaterThan(0);
    expect(r.highlights).toContain("벤치프레스 80kg 목표 달성");
  });
});
