import { describe, expect, it } from "vitest";
import { BEAUTY, HAIR_STYLES, STEP_ORDER, beautyFor, beautyToSkinProduct, hairProductsFor, skinPlan } from "./index";

describe("beauty catalog", () => {
  it("has unique ids and valid prices", () => {
    expect(new Set(BEAUTY.map((p) => p.id)).size).toBe(BEAUTY.length);
    for (const p of BEAUTY) {
      if (p.salePrice) expect(p.salePrice).toBeLessThan(p.price);
      expect(p.reviews).toBeGreaterThan(0);
    }
  });
  it("covers every routine step and puts matching skin first", () => {
    for (const step of STEP_ORDER) expect(beautyFor(step, "oily").length).toBeGreaterThan(0);
    expect(beautyFor("moisturizer", "dry")[0]!.skins).toContain("dry");
    expect(beautyFor("sunscreen", "sensitive")[0]!.name).toContain("무기자차");
  });
  it("gives styling products for every hairstyle", () => {
    for (const s of HAIR_STYLES) expect(hairProductsFor(s.key).length).toBeGreaterThan(0);
    expect(hairProductsFor("slick")[0]!.hair).toBe("pomade");
  });
  it("adding a suggested product fills the routine step", () => {
    const before = skinPlan("oily", []);
    expect(before.am.find((s) => s.step === "sunscreen")?.product).toBeUndefined();
    const p = beautyToSkinProduct(beautyFor("sunscreen", "oily")[0]!, "x");
    const after = skinPlan("oily", [p]);
    expect(after.am.find((s) => s.step === "sunscreen")?.product?.id).toBe("x");
    expect(after.pm.some((s) => s.step === "sunscreen")).toBe(false);
  });
});
