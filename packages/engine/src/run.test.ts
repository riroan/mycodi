import { describe, expect, it } from "vitest";
import { fmtPace, fmtRunTime, runStats, type Run } from "./run";

const r = (date: string, min: number, km: number, hr?: number): Run => ({ start: `${date}T12:00:00+09:00`, date, min, km, hr });

describe("run", () => {
  it("formats pace and time", () => {
    expect(fmtPace(33.09 / 5.008)).toBe(`6'36"`);
    expect(fmtRunTime(33.09)).toBe("33:05");
    expect(fmtRunTime(65.5)).toBe("1:05:30");
  });
  // 2026-12-13 일요일, 주 시작 12-07
  it("sums week and month, picks fastest 5k", () => {
    const runs = [r("2026-11-30", 36, 5, 160), r("2026-12-06", 34, 5), r("2026-12-07", 33, 5.01, 150), r("2026-12-13", 20, 3)];
    const s = runStats(runs, "2026-12-13");
    expect(s.week).toEqual({ n: 2, km: 8.01 });
    expect(s.month.n).toBe(3);
    expect(s.recent[0]!.date).toBe("2026-12-13");
    expect(s.best5k!.date).toBe("2026-12-07");
    expect(s.hr).toEqual([160, 150]);
  });
  it("handles no runs", () => {
    const s = runStats([], "2026-12-13");
    expect(s.week.km).toBe(0);
    expect(s.best5k).toBeUndefined();
  });
});
