import { describe, it, expect } from "vitest";
import { stepKcal, stepKm, stepWeek } from "./steps";

describe("steps", () => {
  it("칼로리·거리 어림", () => {
    expect(stepKcal(10000, 70)).toBe(350);
    expect(stepKm(10000, 175)).toBeCloseTo(7.3, 1);
  });
  it("주간 요약과 연속 달성", () => {
    const log = { "2026-12-08": 9000, "2026-12-09": 8500, "2026-12-10": 2000 };
    const w = stepWeek(log, "2026-12-10");
    expect(w.hit).toBe(2);
    expect(w.streak).toBe(2);
    expect(w.avg).toBe(Math.round((9000 + 8500 + 2000) / 3));
    expect(w.note).toContain("6,000걸음");
    expect(stepWeek({}, "2026-12-10").note).toContain("넣으면");
    expect(stepWeek({ "2026-12-10": 8000 }, "2026-12-10").streak).toBe(1);
  });
});

import { weeklyReport } from "./report";
describe("report steps", () => {
  it("주간 리포트에 걸음 요약", () => {
    const r = weeklyReport(
      { wear: {}, skin: {}, workoutDone: {}, workoutTarget: 3, lifts: {}, body: {}, closet: [], steps: { "2026-12-07": 9000, "2026-12-08": 8100, "2026-12-09": 8000, "2026-12-10": 3000, "2026-12-11": 99999 } },
      "2026-12-07",
      "2026-12-10",
    );
    expect(r.steps).toEqual({ count: 4, avg: 7025, hit: 3 });
    expect(r.highlights).toContain("8,000걸음 3일");
  });
});

