import { describe, expect, it } from "vitest";
import { sunPlan, uvAt } from "./sunscreen";

describe("sunscreen", () => {
  it("uv peaks around 1pm and is zero at night", () => {
    expect(uvAt(8, 13)).toBe(8);
    expect(uvAt(8, 6)).toBe(0);
    expect(uvAt(8, 10)).toBeLessThan(8);
  });

  it("plans reapply times inside the strong window", () => {
    const p = sunPlan(8, "out", ["08:00"]);
    expect(p.strong).not.toBeNull();
    expect(p.next[0]).toBe("10:30");
    expect(p.next.every((t) => Number(t.slice(0, 2)) < p.strong!.to)).toBe(true);
    expect(sunPlan(8, "sweat", ["08:00"]).next.length).toBeGreaterThan(p.next.length);
  });

  it("weak uv needs no reapply", () => {
    const p = sunPlan(2, "out", ["08:00"]);
    expect(p.strong).toBeNull();
    expect(p.next).toEqual([]);
    expect(sunPlan(6, "out", []).text).toContain("안 발랐어요");
  });
});
