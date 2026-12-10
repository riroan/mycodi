import { describe, expect, it } from "vitest";
import { fuelStats, fuelTargets, latestWeight, proteinOf } from "./fuel";

describe("fuel", () => {
  it("targets scale with weight and goal", () => {
    expect(fuelTargets(75, "muscle")).toMatchObject({ protein: 120, water: 10, weightAssumed: false });
    expect(fuelTargets(75, "fitness").protein).toBe(90);
    expect(fuelTargets(undefined, "muscle")).toMatchObject({ protein: 110, weightAssumed: true });
  });
  it("latest weight from body log", () => {
    expect(latestWeight({ "2026-12-01": { weight: 72 }, "2026-12-05": { waist: 80 }, "2026-12-03": { weight: 71.5 } })).toBe(71.5);
    expect(latestWeight({}, 68)).toBe(68);
  });
  it("stats count hit days", () => {
    const log = {
      "2026-12-09": { protein: [{ id: "a", name: "x", g: 130 }], water: 10 },
      "2026-12-08": { protein: [{ id: "b", name: "x", g: 60 }], water: 4 },
      "2026-12-01": { water: 12 },
    };
    const s = fuelStats(log, "2026-12-10", { protein: 120, water: 10 });
    expect(s.logged).toBe(2);
    expect(s.proteinHit).toBe(1);
    expect(s.waterHit).toBe(1);
    expect(s.avgProtein).toBe(95);
    expect(proteinOf(log["2026-12-09"])).toBe(130);
  });
});
