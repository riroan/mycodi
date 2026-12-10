import { describe, expect, it } from "vitest";
import { dressCodeLooks, guessDressCode } from "./dresscode";
import { DEFAULT_PROFILE } from "./sample";
import { sampleCloset } from "../test/fixtures";

const w = { tMin: 8, tMax: 15, rainProb: 0 };

describe("dresscode", () => {
  it("guesses from invitation text", () => {
    expect(guessDressCode("드레스코드: Smart Casual")).toBe("smart");
    expect(guessDressCode("비즈니스 캐주얼로 와 주세요")).toBe("biz");
    expect(guessDressCode("결혼식 하객")).toBe("wedding");
    expect(guessDressCode("세미 포멀")).toBe("semi");
    expect(guessDressCode("정장 차림")).toBe("formal");
    expect(guessDressCode("아무 말")).toBeUndefined();
  });

  it("smart casual looks from the sample closet avoid sportswear", () => {
    const r = dressCodeLooks("smart", sampleCloset("2026-12-10"), DEFAULT_PROFILE, w, "2026-12-10");
    expect(r.picks.length).toBeGreaterThan(0);
    for (const p of r.picks) expect(["running", "jogger", "hoodie"]).not.toContain(p.shoes.sub);
  });

  it("funeral only uses dark colors or says what is missing", () => {
    const r = dressCodeLooks("funeral", sampleCloset("2026-12-10"), DEFAULT_PROFILE, w, "2026-12-10");
    for (const p of r.picks) for (const i of [p.top, p.bottom, p.shoes]) expect(["black", "charcoal", "navy", "white", "grey"]).toContain(i.colors[0]);
    expect(r.picks.length + r.missing.length).toBeGreaterThan(0);
  });
});
