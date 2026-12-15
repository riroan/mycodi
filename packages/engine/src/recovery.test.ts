import { describe, expect, it } from "vitest";
import { musclesOf, recovery, recoveryAdvice } from "./recovery";

describe("recovery", () => {
  it("maps exercise names to muscles", () => {
    expect(musclesOf("벤치프레스")).toEqual(["chest"]);
    expect(musclesOf("루마니안 데드리프트").sort()).toEqual(["back", "legs"]);
    expect(musclesOf("레그컬")).toEqual(["legs"]);
    expect(musclesOf("덤벨 컬")).toEqual(["arms"]);
    expect(musclesOf("리버스 플라이")).toEqual(["back"]);
    expect(musclesOf("행잉 니레이즈")).toEqual(["core"]);
    expect(musclesOf("레그 레이즈")).toEqual(["core"]);
    expect(musclesOf("딥스(의자)").sort()).toEqual(["arms", "chest"]);
    expect(musclesOf("오버헤드 프레스")).toEqual(["shoulders"]);
  });

  it("status by days since and weekly sets", () => {
    const log = {
      "2026-12-10": { 벤치프레스: [{ w: 60, r: 8 }, { w: 60, r: 8 }, { w: 60, r: 0 }] },
      "2026-12-08": { 스쿼트: [{ w: 80, r: 5 }, { w: 80, r: 5 }, { w: 80, r: 5 }] },
      "2026-12-01": { "바벨 로우": [{ w: 50, r: 8 }] },
      "2026-11-30": { 벤치프레스: [{ w: 55, r: 8 }] },
    };
    const r = Object.fromEntries(recovery(log, "2026-12-10").map((x) => [x.muscle, x]));
    expect(r.chest).toMatchObject({ status: "sore", daysAgo: 0, weekSets: 2 });
    expect(r.legs).toMatchObject({ status: "almost", weekSets: 3 });
    expect(r.back).toMatchObject({ status: "ready", daysAgo: 9, weekSets: 0 });
    expect(r.arms).toMatchObject({ status: "ready", last: undefined });
    expect(recoveryAdvice(Object.values(r))).toBe("가슴은 쉬게 두고, 오늘은 등·어깨·팔 위주가 좋아요.");
  });

  it("particle", async () => {
    const { eunNeun } = await import("./recovery");
    expect(eunNeun("가슴")).toBe("은");
    expect(eunNeun("하체")).toBe("는");
    expect(eunNeun("가슴·어깨")).toBe("는");
  });

  it("almost-recovered muscles are not called fully recovered", () => {
    const r = recovery({ "2026-12-13": { 스쿼트: [{ w: 80, r: 5 }] } }, "2026-12-15");
    expect(recoveryAdvice(r)).toBe("하체는 거의 회복됐으니 가볍게, 가슴·등·어깨 위주가 좋아요.");
    expect(recoveryAdvice(recovery({ "2026-12-10": { 스쿼트: [{ w: 80, r: 5 }] } }, "2026-12-15"))).toContain("모든 부위가 회복됐어요");
  });

  it("empty log", () => {
    expect(recoveryAdvice(recovery({}, "2026-12-10"))).toContain("세트를 기록하면");
  });
});
