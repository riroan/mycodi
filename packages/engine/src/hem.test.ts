import { describe, expect, it } from "vitest";
import { hemAdvice } from "./hem";

describe("hemAdvice", () => {
  it("slacks depend on shoes", () => {
    expect(hemAdvice({ sub: "slacks", name: "울 슬랙스" }, "loafers").pick).toBe("none");
    expect(hemAdvice({ sub: "slacks", name: "울 슬랙스" }, "sneakers").pick).toBe("crop");
  });

  it("wide pants stay long", () => {
    expect(hemAdvice({ sub: "slacks", name: "와이드 슬랙스" }, "loafers").pick).toBe("half");
    expect(hemAdvice({ sub: "jeans", name: "와이드 데님" }, "boots").pick).toBe("full");
  });

  it("jeans get shrink and roll tips, shorter people go shorter", () => {
    const a = hemAdvice({ sub: "jeans", name: "스트레이트 데님" }, "sneakers", 168);
    expect(a.pick).toBe("none");
    expect(a.roll).toBeDefined();
    expect(hemAdvice({ sub: "jeans", name: "스트레이트 데님" }, "sneakers", 180).pick).toBe("half");
  });
});
