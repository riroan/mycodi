import { describe, it, expect } from "vitest";
import { sampleSteps, sampleStepWeek, stepKcal, stepKm, stepWeek } from "./steps";

describe("steps", () => {
  it("예시 걸음 수는 날짜마다 고정, 범위 안", () => {
    expect(sampleSteps("2026-12-10")).toBe(sampleSteps("2026-12-10"));
    for (let i = 1; i <= 28; i++) {
      const s = sampleSteps(`2026-02-${String(i).padStart(2, "0")}`);
      expect(s).toBeGreaterThanOrEqual(4500);
      expect(s).toBeLessThan(13500);
    }
  });
  it("불러오기는 있는 값을 덮지 않는다", () => {
    const w = sampleStepWeek({ "2026-12-10": 123 }, "2026-12-10");
    expect(w["2026-12-10"]).toBe(123);
    expect(Object.keys(w)).toHaveLength(7);
  });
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
    expect(stepWeek({}, "2026-12-10").note).toContain("불러오면");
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

import { sampleSleep, sampleSleepWeek, sleepMinutes } from "./sleep";
describe("sample sleep", () => {
  it("예시 수면은 5~9시간 반, 기록 있는 날은 그대로", () => {
    for (let i = 1; i <= 28; i++) {
      const m = sleepMinutes(sampleSleep(`2026-02-${String(i).padStart(2, "0")}`));
      expect(m).toBeGreaterThan(5 * 60);
      expect(m).toBeLessThan(9.5 * 60);
    }
    const w = sampleSleepWeek({ "2026-12-10": { bed: "01:00", wake: "06:00" } }, "2026-12-10");
    expect(w["2026-12-10"]!.bed).toBe("01:00");
    expect(Object.keys(w)).toHaveLength(7);
  });
});
