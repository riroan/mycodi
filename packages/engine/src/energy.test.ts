import { describe, it, expect } from "vitest";
import { energyPlan, latestFat } from "./energy";

describe("energy", () => {
  it("체지방률이 있으면 제지방량 공식", () => {
    const p = energyPlan({ weight: 80, height: 178, fat: 20, goal: "fitness" });
    expect(p.basis).toBe("fat");
    expect(p.bmr).toBe(Math.round((370 + 21.6 * 64) / 10) * 10);
    expect(p.target).toBe(p.burn);
  });
  it("키·몸무게 공식과 가정값", () => {
    expect(energyPlan({ weight: 70, height: 175, goal: "fitness" }).basis).toBe("body");
    expect(energyPlan({ goal: "fitness" }).basis).toBe("assumed");
  });
  it("걸음·운동이 소모를 늘리고 목표는 감량 -400, 증량 +250", () => {
    const a = energyPlan({ weight: 70, height: 175, goal: "fatloss" });
    const b = energyPlan({ weight: 70, height: 175, goal: "fatloss", steps: 10000, workout: true });
    expect(b.burn - a.burn).toBeGreaterThanOrEqual(590);
    expect(b.adjust).toBe(-400);
    expect(energyPlan({ weight: 70, height: 175, goal: "muscle" }).adjust).toBe(250);
  });
  it("감량 목표도 기초대사 아래로 안 내려간다", () => {
    const p = energyPlan({ weight: 45, height: 160, goal: "fatloss" });
    expect(p.target).toBeGreaterThanOrEqual(p.bmr);
  });
  it("최근 체지방률", () => {
    expect(latestFat({ "2026-12-01": { fat: 22 }, "2026-12-05": { weight: 70 }, "2026-12-03": { fat: 21 } })).toBe(21);
  });
});
