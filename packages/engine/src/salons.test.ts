import { describe, expect, it } from "vitest";
import { HAIR_STYLES } from "./groom";
import { SALONS, openSlots, salonsFor, stylePrice } from "./salons";

const style = (k: string) => HAIR_STYLES.find((s) => s.key === k)!;

describe("salons", () => {
  it("perm styles only go to places that perm, specialists first", () => {
    const r = salonsFor(style("part-perm"));
    expect(r.length).toBe(3);
    for (const x of r) expect(x.salon.perm).toBeDefined();
    expect(r[0]!.specialist).toBe(true);
    // 가르마펌은 다운펌까지
    expect(r[0]!.price.parts.some((p) => p.startsWith("다운펌"))).toBe(true);
  });

  it("cut-only styles cost just the cut", () => {
    const s = SALONS.find((x) => x.id === "s1")!;
    expect(stylePrice(s, style("ivy"))).toEqual({ total: 25000, parts: ["커트 25,000"] });
    expect(stylePrice(s, style("leaf"))).toBeUndefined();
  });

  it("slots skip past times today and are stable", () => {
    const a = openSlots("s2", "2026-12-10", 15 * 60);
    expect(a).toEqual(openSlots("s2", "2026-12-10", 15 * 60));
    expect(a).toHaveLength(3);
    for (const t of a[0]!.times) expect(t >= "16:00").toBe(true);
    expect(a[1]!.times.length).toBeGreaterThan(0);
  });
});
