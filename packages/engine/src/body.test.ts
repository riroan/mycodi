import { describe, expect, it } from "vitest";
import { bmiLabel, bodyTrend, type BodyLog } from "./index";

const day = (i: number) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
function series(start: number, perDay: number, days = 14): BodyLog {
  const log: BodyLog = {};
  for (let i = 0; i < days; i++) log[day(i)] = { weight: Math.round((start + perDay * i) * 10) / 10 };
  return log;
}

describe("bodyTrend", () => {
  it("is empty without entries", () => {
    expect(bodyTrend({}, "weight", day(13)).latest).toBeUndefined();
  });
  it("smooths daily noise", () => {
    const log: BodyLog = { [day(0)]: { weight: 70 }, [day(1)]: { weight: 72 }, [day(2)]: { weight: 70 } };
    const tr = bodyTrend(log, "weight", day(2));
    expect(tr.latest!.smooth).toBeCloseTo(70.7, 1);
    expect(tr.verdict!.tone).toBe("info");
  });
  it("judges fat loss pace", () => {
    const good = bodyTrend(series(80, -0.06), "weight", day(13), { goal: "fatloss", height: 178 });
    expect(good.weekChange).toBeLessThan(0);
    expect(good.verdict!.tone).toBe("good");
    expect(good.bmi).toBeCloseTo(24.9, 0);
    const fast = bodyTrend(series(80, -0.2), "weight", day(13), { goal: "fatloss" });
    expect(fast.verdict!.tone).toBe("off");
    const flat = bodyTrend(series(80, 0), "weight", day(13), { goal: "fatloss" });
    expect(flat.verdict!.tone).toBe("slow");
  });
  it("judges muscle gain pace", () => {
    expect(bodyTrend(series(65, 0.03), "weight", day(13), { goal: "muscle" }).verdict!.tone).toBe("good");
    expect(bodyTrend(series(65, -0.05), "weight", day(13), { goal: "muscle" }).verdict!.tone).toBe("off");
  });
  it("tracks waist", () => {
    const log: BodyLog = {};
    for (let i = 0; i < 14; i++) log[day(i)] = { waist: 86 - i * 0.1 };
    expect(bodyTrend(log, "waist", day(13)).verdict!.tone).toBe("good");
  });
  it("labels BMI", () => {
    expect(bmiLabel(22)).toBe("정상");
    expect(bmiLabel(24)).toBe("비만 전 단계");
  });
});
