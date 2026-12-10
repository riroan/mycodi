import { describe, expect, it } from "vitest";
import { findInsights, type InsightInput } from "./insights";

const day = (i: number) => `2026-12-${String(10 - i).padStart(2, "0")}`;

describe("insights", () => {
  it("수면과 피부, 운동과 수면", () => {
    const input: InsightInput = { skin: {}, sleep: {}, workoutDays: new Set() };
    for (let i = 0; i < 8; i++) {
      const long = i % 2 === 0;
      input.sleep[day(i)] = long ? { bed: "23:00", wake: "07:00" } : { bed: "01:30", wake: "07:00" };
      input.skin[day(i)] = { cond: long ? 4 : 2, pm: true };
      if (i % 2 === 1) input.workoutDays.add(day(i));
    }
    const ins = findInsights(input, "2026-12-10");
    const keys = ins.map((x) => x.key);
    expect(keys).toContain("sleep-skin");
    expect(ins.find((x) => x.key === "sleep-skin")!.text).toContain("2점 좋아요");
    // 운동한 날(홀수 i) 다음 날 = 짝수 i-1 → 긴 수면
    expect(keys).toContain("workout-sleep");
  });

  it("표본이 적으면 말하지 않는다", () => {
    const ins = findInsights({ skin: { "2026-12-10": { cond: 5 } }, sleep: { "2026-12-10": { bed: "23:00", wake: "07:00" } }, workoutDays: new Set() }, "2026-12-10");
    expect(ins).toEqual([]);
  });
});
