import { describe, expect, it } from "vitest";
import { monthDays, monthRecap, prevMonth, nextMonth } from "./month";

const base = { wear: {}, skin: {}, workoutDone: {}, workoutTarget: 3, lifts: {}, body: {}, closet: [] };

describe("month recap", () => {
  it("month helpers", () => {
    expect(monthDays("2026-02").length).toBe(28);
    expect(prevMonth("2026-01")).toBe("2025-12");
    expect(nextMonth("2026-12")).toBe("2027-01");
  });
  it("counts only this month up to today", () => {
    const r = monthRecap(
      {
        ...base,
        workoutDone: { "2026-12-01": "a", "2026-12-05": "b", "2026-11-30": "c", "2026-12-20": "d" },
        skin: { "2026-12-01": { am: true, pm: true }, "2026-12-02": { am: true } },
        wear: { "2026-12-01": { itemIds: ["x", "y"] }, "2026-12-03": { itemIds: ["x"] } },
        body: { "2026-12-01": { weight: 75 }, "2026-12-09": { weight: 74.2 } },
        lifts: { "2026-12-05": { 벤치프레스: [{ w: 60, r: 8 }] } },
        sleep: { "2026-12-02": { bed: "23:00", wake: "07:00" } },
        cycles: { haircut: { done: ["2026-11-20", "2026-12-04"] } },
      },
      "2026-12",
      "2026-12-10",
    );
    expect(r.days).toBe(10);
    expect(r.workouts).toBe(2);
    expect(r.skinRate).toBe(10);
    expect(r.top[0]).toEqual({ id: "x", n: 2 });
    expect(r.distinctItems).toBe(2);
    expect(r.weight?.delta).toBe(-0.8);
    expect(r.volume).toBe(480);
    expect(r.sleepAvg).toBe(480);
    expect(r.care).toEqual([{ label: "이발", n: 1 }]);
  });
});
