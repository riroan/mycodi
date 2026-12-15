import { describe, expect, it } from "vitest";
import { goalStatus, topSets } from "./goals";
import { addDays } from "./report";

describe("goals", () => {
  const today = "2026-12-10";
  it("weight loss goal with ETA", () => {
    const body: Record<string, { weight: number }> = {};
    for (let i = 27; i >= 0; i--) body[addDays(today, -i)] = { weight: 80 - (27 - i) * 0.07 };
    const s = goalStatus({ id: "g", kind: "weight", target: 75, start: 80, createdOn: addDays(today, -28) }, body, {}, today);
    expect(s.done).toBe(false);
    expect(s.pct).toBeGreaterThan(20);
    expect(s.pct).toBeLessThan(50);
    expect(s.eta).toBeDefined();
    expect(s.ratePerWeek).toBeGreaterThan(0.3);
    expect(s.text).toContain("kg 남음");
  });
  it("lift goal done", () => {
    const lifts = { "2026-11-20": { 벤치프레스: [{ w: 60, r: 8 }] }, "2026-12-08": { 벤치프레스: [{ w: 70, r: 5 }, { w: 80, r: 1 }] } };
    expect(topSets(lifts, "벤치프레스")).toEqual([{ date: "2026-11-20", v: 60 }, { date: "2026-12-08", v: 80 }]);
    const s = goalStatus({ id: "g", kind: "lift", lift: "벤치프레스", target: 80, start: 60, createdOn: "2026-11-20" }, {}, lifts, today);
    expect(s.done).toBe(true);
    expect(s.pct).toBe(100);
  });
  it("a goal set before any record takes its direction from the first record", () => {
    const g = { id: "g", kind: "weight" as const, target: 70, start: 70, createdOn: "2026-12-01" };
    const s = goalStatus(g, { "2026-12-02": { weight: 80 } }, {}, "2026-12-02");
    expect(s.done).toBe(false);
    expect(s.pct).toBe(0);
    expect(goalStatus(g, { "2026-12-02": { weight: 80 }, "2026-12-09": { weight: 69.5 } }, {}, "2026-12-09").current).toBeDefined();
  });

  it("no data", () => {
    expect(goalStatus({ id: "g", kind: "waist", target: 80, start: 85, createdOn: today }, {}, {}, today).text).toContain("기록이 생기면");
  });
});
