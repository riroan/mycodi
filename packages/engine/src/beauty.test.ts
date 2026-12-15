import { describe, expect, it } from "vitest";
import { BEAUTY, HAIR_STYLES, STEP_ORDER, STEP_USE, beautyFor, beautyToSkinProduct, hairProductsFor, skinPlan, whenToUse } from "./index";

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
  it("says when to use a product: its own note, else the step's", () => {
    const base = { id: "x", step: "toner" as const, actives: [], am: true, pm: true };
    expect(whenToUse({ ...base, name: "아무 토너", use: "직접 적은 설명" })).toBe("직접 적은 설명");
    expect(whenToUse({ ...base, name: "모르는 토너" })).toBe(STEP_USE.toner);
    const night = whenToUse({ ...base, name: "레티놀 세럼", step: "moisturizer", am: false, pm: true });
    expect(night.startsWith("저녁에만")).toBe(true);
    expect(night).not.toContain("아침");
    const b = { ...beautyFor("toner", "oily")[0]!, use: "세안 직후" };
    expect(whenToUse(beautyToSkinProduct(b, "y"))).toBe("세안 직후");
  });
});

import { productSupply } from "./groom";
describe("productSupply", () => {
  it("개봉일로 남은 날", () => {
    const base = { id: "x", name: "선크림", step: "sunscreen" as const, actives: [], am: true, pm: false };
    expect(productSupply(base, "2026-12-10")).toBeUndefined();
    expect(productSupply({ ...base, openedOn: "2026-11-05" }, "2026-12-10")).toMatchObject({ used: 35, life: 40, left: 5, state: "low" });
    expect(productSupply({ ...base, step: "moisturizer", pm: false, openedOn: "2026-12-01" }, "2026-12-10")).toMatchObject({ life: 90, state: "ok" });
  });
});
