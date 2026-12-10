import { describe, expect, it } from "vitest";
import { replaceSoon, wearLife } from "./wearlife";
import type { Item } from "./types";

const day = (n: number) => new Date(Date.parse("2026-12-10") - n * 86400000).toISOString().slice(0, 10);
const tee = (worn: number, created = "2026-01-01"): Item => ({
  id: "t" + worn,
  name: "흰 티",
  category: "top",
  sub: "tshirt",
  colors: ["white"],
  warmth: 1,
  formality: 2,
  wornDates: Array.from({ length: worn }, (_, i) => day(i * 3)),
  createdAt: created,
});

describe("wearLife", () => {
  it("stages by wear count", () => {
    expect(wearLife(tee(0, "2026-12-01"), "2026-12-10").stage).toBe("new");
    expect(wearLife(tee(20), "2026-12-10").stage).toBe("prime");
    expect(wearLife(tee(40), "2026-12-10").stage).toBe("aging");
    expect(wearLife(tee(55), "2026-12-10").stage).toBe("replace");
  });

  it("forecasts the month at current pace", () => {
    const l = wearLife(tee(40), "2026-12-10");
    expect(l.endMonth).toBeDefined();
    expect(l.endMonth! >= "2026-12").toBe(true);
    expect(l.endMonth! <= "2027-06").toBe(true);
  });

  it("age alone ages an unworn item", () => {
    expect(wearLife(tee(0, "2023-01-01"), "2026-12-10").stage).toBe("replace");
  });

  it("lists items to replace soon", () => {
    const r = replaceSoon([tee(10), tee(55), tee(40)], "2026-12-10");
    expect(r.map((x) => x.life.wears)).toEqual([55, 40]);
  });
});
