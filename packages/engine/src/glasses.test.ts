import { describe, expect, it } from "vitest";
import { framePicks } from "./glasses";

describe("glasses", () => {
  it("round faces get angular frames", () => {
    const r = framePicks("round");
    expect(r.picks[0]!.shape).toBe("wellington");
    expect(r.avoid).toContain("round");
  });

});
