import { describe, expect, it } from "vitest";
import { workoutConsistency } from "./consistency";

const mk = (dates: string[]) => Object.fromEntries(dates.map((d) => [d, "x"]));

describe("workoutConsistency", () => {
  // 2026-12-10 목요일, 주 시작 12-07
  it("groups by week and marks future days", () => {
    const r = workoutConsistency(mk(["2026-12-08", "2026-12-01"]), "2026-12-10", 2, 4);
    expect(r.weeks).toHaveLength(4);
    expect(r.weeks[3]!.start).toBe("2026-12-07");
    expect(r.weeks[3]!.count).toBe(1);
    expect(r.weeks[3]!.days[3]!.future).toBe(false);
    expect(r.weeks[3]!.days[4]!.future).toBe(true);
    expect(r.total).toBe(2);
  });
  it("counts streak from last week when this week is not met yet", () => {
    const r = workoutConsistency(mk(["2026-11-30", "2026-12-02", "2026-11-24", "2026-11-26", "2026-12-08"]), "2026-12-10", 2, 4);
    expect(r.streak).toBe(2);
  });
  it("includes this week once met and extends beyond window", () => {
    const d = ["2026-12-07", "2026-12-08", "2026-11-30", "2026-12-01", "2026-11-23", "2026-11-24"];
    const r = workoutConsistency(mk(d), "2026-12-10", 2, 2);
    expect(r.streak).toBe(3);
  });
  it("zero when nothing", () => {
    expect(workoutConsistency({}, "2026-12-10", 3).streak).toBe(0);
  });
});
