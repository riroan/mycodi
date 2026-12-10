import { describe, expect, it } from "vitest";
import { MISSIONS, dailyMission, missionStats, missionStreak } from "./missions";

describe("missions", () => {
  it("is stable per day and changes on skip", () => {
    expect(dailyMission("2026-12-10").key).toBe(dailyMission("2026-12-10").key);
    expect(dailyMission("2026-12-10", {}, 1).key).not.toBe(dailyMission("2026-12-10").key);
  });

  it("avoids missions done in the last two weeks and respects weekday", () => {
    const first = dailyMission("2026-12-10");
    const log = { "2026-12-09": first.key };
    expect(dailyMission("2026-12-10", log).key).not.toBe(first.key);
    // 2026-12-12 토요일: 평일 전용 미션은 안 나온다
    for (let s = 0; s < MISSIONS.length; s++) expect(dailyMission("2026-12-12", {}, s).when).not.toBe("weekday");
  });

  it("counts streaks and stats", () => {
    const log = { "2026-12-08": "water", "2026-12-09": "nails", "2026-12-10": "tuck" };
    expect(missionStreak(log, "2026-12-10")).toBe(3);
    expect(missionStreak({ "2026-12-09": "water" }, "2026-12-10")).toBe(1);
    expect(missionStreak({ "2026-12-07": "water" }, "2026-12-10")).toBe(0);
    expect(missionStats(log)).toMatchObject({ body: 1, groom: 1, style: 1, total: 3 });
  });
});
