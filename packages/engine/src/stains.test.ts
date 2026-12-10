import { describe, expect, it } from "vitest";
import { STAIN_KINDS, fabricOf, stainGuide } from "./stains";

describe("stains", () => {
  it("every stain has steps for every fabric", () => {
    for (const s of STAIN_KINDS) {
      for (const f of ["cotton", "wool", "denim", "silk", "leather"] as const) {
        const g = stainGuide(s, f);
        expect(g.now.length).toBeGreaterThan(0);
        expect(g.home.length).toBeGreaterThan(0);
      }
    }
  });

  it("delicate fabrics go to the cleaner", () => {
    expect(stainGuide("wine", "silk").pro).toBe(true);
    expect(stainGuide("wine", "leather").home[0]).toContain("세탁소");
    expect(stainGuide("oil", "cotton").pro).toBe(false);
    expect(stainGuide("oil", "wool").water).toBe("미지근한 물까지만");
    expect(stainGuide("blood", "wool").water).toBe("찬물");
  });

  it("guesses fabric from the item", () => {
    expect(fabricOf({ sub: "knit", colors: ["grey"] })).toBe("wool");
    expect(fabricOf({ sub: "jeans", colors: ["indigo"] })).toBe("denim");
    expect(fabricOf({ sub: "jacket", material: "양가죽", colors: ["black"] })).toBe("leather");
    expect(fabricOf({ sub: "tshirt", colors: ["white"] })).toBe("cotton");
  });
});
