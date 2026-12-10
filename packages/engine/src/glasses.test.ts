import { describe, expect, it } from "vitest";
import { framePicks, frameProducts } from "./glasses";

describe("glasses", () => {
  it("round faces get angular frames", () => {
    const r = framePicks("round");
    expect(r.picks[0]!.shape).toBe("wellington");
    expect(r.avoid).toContain("round");
  });

  it("products follow face shape and tone", () => {
    const p = frameProducts("square", "summer");
    expect(p.every((x) => ["round", "boston", "rimless"].includes(x.shape))).toBe(true);
    expect(p[0]!.shape).toBe("round");
    expect(p[0]!.color).toBe("실버");
    expect(frameProducts("oval").length).toBeGreaterThan(0);
  });
});
