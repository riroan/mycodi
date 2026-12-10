import { describe, expect, it } from "vitest";
import { recommendBeard, shaveTips } from "./beard";

describe("beard", () => {
  it("sparse growth → clean shave first, no dense styles", () => {
    const r = recommendBeard("round", "sparse");
    expect(r[0]!.style.key).toBe("clean");
    expect(r.some((x) => x.style.key === "short-boxed")).toBe(false);
  });
  it("long face with dense growth favors boxed/corporate", () => {
    const r = recommendBeard("long", "dense");
    expect(["short-boxed", "corporate"]).toContain(r[0]!.style.key);
  });
  it("strict office drops goatee", () => {
    const r = recommendBeard("round", "normal", true);
    expect(r[0]!.style.office).toBe(true);
  });
  it("sensitive skin tips", () => {
    expect(shaveTips("sensitive").join()).toContain("결 방향으로만");
  });
});
