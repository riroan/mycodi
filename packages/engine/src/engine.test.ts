import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROFILE,
  SAMPLE_SKIN_PRODUCTS,
  bandFor,
  colorHarmony,
  effectiveTemp,
  findGaps,
  nextCut,
  planToday,
  recommendHair,
  sampleCloset,
  skinPlan,
  weeklyPlan,
} from "./index";

const closet = sampleCloset();
const today = "2026-12-09";

describe("weather", () => {
  it("weights the morning low", () => {
    expect(effectiveTemp({ tMin: 0, tMax: 10, rainProb: 0 })).toBe(4);
  });
  it("cold-sensitive users dress one band warmer", () => {
    const w = { tMin: 8, tMax: 14, rainProb: 0 };
    expect(bandFor(effectiveTemp(w)).label).toBe("9~11°");
    expect(bandFor(effectiveTemp(w, 2)).label).toBe("5~8°");
  });
});

describe("color", () => {
  it("prefers at most one accent colour", () => {
    expect(colorHarmony(["navy", "white", "black", "white"], "white", "black").score).toBeGreaterThan(
      colorHarmony(["red", "green", "black", "white"], "red", "green").score,
    );
  });
  it("penalises 청청", () => {
    expect(colorHarmony(["indigo", "indigo", "white"], "indigo", "indigo").score).toBeLessThan(0.7);
  });
});

describe("planToday", () => {
  it("puts a warm outer on a freezing work day", () => {
    const plan = planToday(closet, { weather: { tMin: -6, tMax: 2, rainProb: 0 }, tpo: "work", today }, DEFAULT_PROFILE);
    expect(plan.picks.length).toBeGreaterThan(0);
    for (const p of plan.picks) {
      expect(p.outer).toBeDefined();
      expect(p.outer!.warmth).toBeGreaterThanOrEqual(4);
      expect(p.top.tags?.includes("sport")).not.toBe(true);
    }
  });
  it("skips outerwear in summer", () => {
    const plan = planToday(closet, { weather: { tMin: 26, tMax: 32, rainProb: 0 }, tpo: "casual", today }, DEFAULT_PROFILE);
    expect(plan.picks[0]?.outer).toBeUndefined();
    expect(plan.picks[0]?.top.warmth).toBe(1);
  });
  it("uses sport items for workouts", () => {
    const plan = planToday(closet, { weather: { tMin: 15, tMax: 22, rainProb: 0 }, tpo: "workout", today }, DEFAULT_PROFILE);
    expect(plan.picks[0]?.top.tags).toContain("sport");
    expect(plan.picks[0]?.shoes.tags).toContain("sport");
  });
  it("gives different tops across picks", () => {
    const plan = planToday(closet, { weather: { tMin: 4, tMax: 12, rainProb: 0 }, tpo: "casual", today }, DEFAULT_PROFILE);
    const tops = new Set(plan.picks.map((p) => p.top.id));
    expect(tops.size).toBe(plan.picks.length);
  });
  it("avoids yesterday's top", () => {
    const worn = closet.map((i) => (i.id === "s-knit-grey" ? { ...i, wornDates: ["2026-12-08"] } : i));
    const before = planToday(closet, { weather: { tMin: 4, tMax: 12, rainProb: 0 }, tpo: "work", today }, DEFAULT_PROFILE);
    const after = planToday(worn, { weather: { tMin: 4, tMax: 12, rainProb: 0 }, tpo: "work", today }, DEFAULT_PROFILE);
    const rank = (p: typeof before) => p.candidates.findIndex((c) => c.top.id === "s-knit-grey");
    expect(rank(after)).toBeGreaterThanOrEqual(rank(before));
  });
  it("reports what is missing with an empty closet", () => {
    const plan = planToday([], { weather: { tMin: 0, tMax: 5, rainProb: 0 }, tpo: "work", today }, DEFAULT_PROFILE);
    expect(plan.picks).toHaveLength(0);
    expect(plan.missing.length).toBeGreaterThan(0);
  });
});

describe("gaps", () => {
  it("suggests items the closet does not have", () => {
    const gaps = findGaps(closet, DEFAULT_PROFILE);
    expect(gaps.length).toBeGreaterThan(0);
    for (const g of gaps) expect(g.combosAdded > 0 || g.unblocks > 0).toBe(true);
    expect(gaps.map((g) => g.essential.key)).not.toContain("sneakers-white");
  });
});

describe("grooming", () => {
  it("flags retinol + BHA in the same evening", () => {
    const plan = skinPlan("oily", SAMPLE_SKIN_PRODUCTS, { tMin: 0, tMax: 5, rainProb: 0, uvIndex: 7, humidity: 30 });
    expect(plan.conflicts.some((c) => c.session === "저녁" && c.conflict.a === "retinol" && c.conflict.b === "bha")).toBe(true);
    expect(plan.am.find((s) => s.step === "sunscreen")?.suggestion).toBeTruthy();
    expect(plan.todayTips.some((t) => t.includes("자외선"))).toBe(true);
  });
  it("avoids fringe-heavy cuts for round faces", () => {
    const recs = recommendHair({ face: "round", thickness: "normal", density: "normal", curl: "straight", forehead: "any" });
    expect(recs.map((r) => r.style.key)).not.toContain("crop");
  });
  it("computes the next cut date", () => {
    expect(nextCut("2026-11-11", 4, today)).toEqual({ due: "2026-12-09", daysLeft: 0 });
  });
});

describe("workout", () => {
  it("builds an upper/lower split for 4 days", () => {
    const plan = weeklyPlan({ goal: "muscle", daysPerWeek: 4, place: "gym", level: "beginner" });
    expect(plan.map((s) => s.title)).toEqual(["상체", "하체", "상체", "하체"]);
    expect(plan[0]!.exercises[0]!.sets).toBe(3);
  });
  it("adds cardio for fat loss", () => {
    const plan = weeklyPlan({ goal: "fatloss", daysPerWeek: 3, place: "home", level: "beginner" });
    expect(plan.every((s) => s.cardio)).toBe(true);
  });
});
