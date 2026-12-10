import { describe, expect, it } from "vitest";
import { fragrancesFor, scentFor } from "./scent";

describe("scentFor", () => {
  it("hot casual → light, 1 spray", () => {
    const s = scentFor(27, "casual");
    expect(s.families).toEqual(["citrus", "aquatic"]);
    expect(s.sprays).toBe(1);
  });
  it("cold date → spicy musk", () => {
    expect(scentFor(2, "date").families).toEqual(["spicy", "musk"]);
    expect(scentFor(2, "date").sprays).toBe(3);
  });
  it("office caps sprays, workout none", () => {
    expect(scentFor(2, "work").sprays).toBe(2);
    expect(scentFor(15, "workout").sprays).toBe(0);
  });
  it("finds example products by family", () => {
    const p = fragrancesFor(["woody", "musk"]);
    expect(p.every((x) => x.scent === "woody" || x.scent === "musk")).toBe(true);
    expect(p.at(-1)!.scent).toBe("musk");
    expect(p[0]!.scent).toBe("woody");
  });
});
