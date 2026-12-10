import { describe, expect, it } from "vitest";
import { hairDay } from "./hairday";

const nice = { tMin: 12, tMax: 20, rainProb: 0, humidity: 50, wind: 2 };

describe("hairDay", () => {
  it("calm dry day is a good hair day", () => {
    const d = hairDay(nice, { curl: "straight", thickness: "normal" });
    expect(d.score).toBe(100);
    expect(d.culprits).toEqual([]);
  });

  it("humid rainy day hurts curly hair more", () => {
    const w = { ...nice, humidity: 85, rainProb: 70 };
    const curly = hairDay(w, { curl: "curly", thickness: "normal" });
    const straight = hairDay(w, { curl: "straight", thickness: "normal" });
    expect(curly.score).toBeLessThan(straight.score);
    expect(curly.culprits.some((c) => c.includes("부스스"))).toBe(true);
    expect(curly.product).toContain("컬");
  });

  it("wind and heat show up as culprits", () => {
    const d = hairDay({ ...nice, wind: 9, tMax: 32 }, { curl: "straight", thickness: "thin" });
    expect(d.culprits.length).toBe(2);
    expect(d.score).toBeLessThan(70);
  });
});
