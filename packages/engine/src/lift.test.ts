import { describe, expect, it } from "vitest";
import { liftKind, liftStats, nextTarget, parseReps, platesFor, prsOn, stepFor, usesBarbell, warmupSets, type LiftLog } from "./lift";

const plan = { sets: 3, reps: "8~12" };

describe("lift", () => {
  it("분류와 증량 단위", () => {
    expect(liftKind("벤치프레스")).toBe("weight");
    expect(liftKind("푸시업")).toBe("body");
    expect(liftKind("플랭크")).toBe("time");
    expect(liftKind("덤벨 로우(물병 가능)")).toBe("weight");
    expect(liftKind("풀업 또는 랫풀다운")).toBe("weight");
    expect(stepFor("스쿼트")).toBe(5);
    expect(stepFor("덤벨 컬")).toBe(1);
    expect(stepFor("벤치프레스")).toBe(2.5);
    expect(parseReps("30~45초")).toEqual([30, 45]);
    expect(parseReps("10")).toEqual([10, 10]);
  });

  it("기록이 없으면 시작 안내", () => {
    expect(nextTarget({}, "벤치프레스", plan, "2026-12-10").tone).toBe("start");
  });

  it("윗값을 다 채우면 무게를 올린다", () => {
    const log: LiftLog = { "2026-12-07": { 벤치프레스: [{ w: 60, r: 12 }, { w: 60, r: 12 }, { w: 60, r: 12 }] } };
    const t = nextTarget(log, "벤치프레스", plan, "2026-12-10");
    expect(t.tone).toBe("up");
    expect(t.weight).toBe(62.5);
    expect(t.reps).toBe(8);
    expect(t.last).toBe("60kg 12·12·12");
  });

  it("범위 안이면 같은 무게로 반복수 +1", () => {
    const log: LiftLog = { "2026-12-07": { 벤치프레스: [{ w: 60, r: 10 }, { w: 60, r: 9 }, { w: 60, r: 9 }] } };
    const t = nextTarget(log, "벤치프레스", plan, "2026-12-10");
    expect(t).toMatchObject({ tone: "same", weight: 60, reps: 10 });
  });

  it("같은 무게에서 두 번 연속 실패하면 10% 내린다", () => {
    const miss = [{ w: 80, r: 7 }, { w: 80, r: 6 }, { w: 80, r: 6 }];
    const log: LiftLog = { "2026-12-03": { 스쿼트: miss }, "2026-12-07": { 스쿼트: miss } };
    const t = nextTarget(log, "스쿼트", plan, "2026-12-10");
    expect(t).toMatchObject({ tone: "down", weight: 72 });
    const once = nextTarget({ "2026-12-07": { 스쿼트: miss } }, "스쿼트", plan, "2026-12-10");
    expect(once).toMatchObject({ tone: "same", weight: 80, reps: 8 });
  });

  it("같은 날 기록은 목표 계산에 쓰지 않는다", () => {
    const log: LiftLog = { "2026-12-10": { 벤치프레스: [{ w: 60, r: 12 }] } };
    expect(nextTarget(log, "벤치프레스", plan, "2026-12-10").tone).toBe("start");
  });

  it("맨몸·시간 운동", () => {
    const log: LiftLog = { "2026-12-07": { 푸시업: [{ w: 0, r: 15 }, { w: 0, r: 15 }, { w: 0, r: 15 }], 플랭크: [{ w: 0, r: 40 }] } };
    const p = nextTarget(log, "푸시업", { sets: 3, reps: "12~15" }, "2026-12-10");
    expect(p).toMatchObject({ tone: "up", reps: 17 });
    expect(nextTarget(log, "플랭크", { sets: 3, reps: "30~45초" }, "2026-12-10").reps).toBe(45);
  });

  it("PR과 기간 통계", () => {
    const log: LiftLog = {
      "2026-12-03": { 벤치프레스: [{ w: 60, r: 10 }] },
      "2026-12-07": { 벤치프레스: [{ w: 62.5, r: 10 }], 푸시업: [{ w: 0, r: 20 }] },
    };
    const prs = prsOn(log, "2026-12-07");
    expect(prs.map((p) => p.name)).toEqual(["벤치프레스"]);
    expect(liftStats(log, "2026-12-01", "2026-12-07")).toEqual({ days: 2, sets: 3, volume: 1225 });
  });
});

import { restFor } from "./lift";
describe("restFor", () => {
  it("목표와 종목에 따라", () => {
    expect(restFor("스쿼트", "muscle")).toBe(120);
    expect(restFor("덤벨 컬", "muscle")).toBe(90);
    expect(restFor("푸시업", "fatloss")).toBe(60);
    expect(restFor("플랭크", "muscle")).toBe(45);
  });
});

import { alternativesFor, weeklyPlan } from "./workout";
describe("swap", () => {
  it("계획 종목을 바꾼다", () => {
    const plan = weeklyPlan({ goal: "muscle", daysPerWeek: 3, place: "gym", level: "beginner", swaps: { 벤치프레스: "덤벨 벤치프레스" } });
    const ex = plan[0]!.exercises.find((e) => e.orig === "벤치프레스");
    expect(ex?.name).toBe("덤벨 벤치프레스");
    expect(alternativesFor("벤치프레스")).toContain("푸시업");
  });
});

import { liftOverview } from "./lift";
describe("liftOverview", () => {
  it("최근 순, 변화량", () => {
    const o = liftOverview({
      "2026-12-01": { 벤치프레스: [{ w: 60, r: 10 }], 푸시업: [{ w: 0, r: 15 }] },
      "2026-12-08": { 벤치프레스: [{ w: 65, r: 10 }] },
    });
    expect(o.map((x) => x.name)).toEqual(["벤치프레스", "푸시업"]);
    expect(o[0]!.sessions).toBe(2);
    expect(o[0]!.gain).toBe(6.7);
    expect(o[1]!.best).toBe(15);
  });
});

describe("platesFor", () => {
  it("splits per side", () => {
    expect(platesFor(100)).toEqual({ side: [25, 15], rest: 0 });
    expect(platesFor(62.5)).toEqual({ side: [20, 1.25], rest: 0 });
    expect(platesFor(20)).toEqual({ side: [], rest: 0 });
    expect(platesFor(61)).toEqual({ side: [20], rest: 1 });
  });
  it("detects barbell lifts", () => {
    expect(usesBarbell("벤치프레스")).toBe(true);
    expect(usesBarbell("스쿼트")).toBe(true);
    expect(usesBarbell("바벨 로우")).toBe(true);
    expect(usesBarbell("고블릿 스쿼트")).toBe(false);
    expect(usesBarbell("덤벨 로우")).toBe(false);
    expect(usesBarbell("레그프레스")).toBe(false);
  });
});

describe("warmupSets", () => {
  it("barbell heavy", () => {
    expect(warmupSets(100, true)).toEqual([{ w: 20, r: 10 }, { w: 50, r: 5 }, { w: 70, r: 3 }, { w: 85, r: 1 }]);
  });
  it("light barbell just bar", () => {
    expect(warmupSets(25, true)).toEqual([{ w: 20, r: 10 }]);
  });
  it("dumbbell moderate", () => {
    expect(warmupSets(20, false)).toEqual([{ w: 12.5, r: 8 }]);
    expect(warmupSets(60, false)).toEqual([{ w: 30, r: 6 }, { w: 45, r: 3 }]);
  });
});
