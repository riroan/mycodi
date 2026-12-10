import { describe, expect, it } from "vitest";
import { CARE_SYMBOLS, carePlan } from "./carelabel";

describe("carePlan", () => {
  it("turns a knit label into a plan", () => {
    const p = carePlan(["w30vg", "bno", "dtno", "dflat", "i1"]);
    expect(p.course).toContain("울");
    expect(p.warn).toEqual(["건조기 금지", "표백제 금지"]);
    expect(p.lines.length).toBe(5);
  });

  it("handles no-wash and empty", () => {
    expect(carePlan(["wno", "pp"]).course).toContain("세탁소");
    expect(carePlan([]).course).toContain("손세탁");
  });

  it("keys are unique", () => {
    expect(new Set(CARE_SYMBOLS.map((s) => s.key)).size).toBe(CARE_SYMBOLS.length);
  });
});
