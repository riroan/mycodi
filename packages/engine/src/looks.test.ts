import { describe, expect, it } from "vitest";
import { LOOKS, lookSeasons, matchLook, rankLooks, seasonOf } from "./index";
import { sampleCloset } from "../test/fixtures";

const closet = sampleCloset();

describe("looks", () => {
  it("has unique ids and valid pieces", () => {
    expect(new Set(LOOKS.map((l) => l.id)).size).toBe(LOOKS.length);
    for (const l of LOOKS) expect(l.pieces.length).toBeGreaterThanOrEqual(3);
  });
  it("matches the camel commute look fully from the sample closet", () => {
    const m = matchLook(LOOKS.find((l) => l.id === "camel-commute")!, closet);
    expect(m.owned).toBe(m.total);
    expect(m.pieces[0]!.item?.id).toBe("s-coat-camel");
  });
  it("never uses one item twice", () => {
    for (const l of LOOKS) {
      const ids = matchLook(l, closet).pieces.flatMap((p) => (p.item ? [p.item.id] : []));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it("reports missing pieces with an empty closet", () => {
    const m = matchLook(LOOKS[0]!, []);
    expect(m.owned).toBe(0);
  });
  it("ranks warm-weather looks first in summer", () => {
    const top = rankLooks(closet, { temp: 30, tpo: "casual" })[0]!;
    expect(top.look.temp[1]).toBeGreaterThanOrEqual(28);
  });
});

describe("seasonOf", () => {
  it("maps months to Korean seasons", () => {
    expect([0, 1, 2, 4, 5, 7, 8, 10, 11].map(seasonOf)).toEqual(["winter", "winter", "spring", "spring", "summer", "summer", "fall", "fall", "winter"]);
  });
});

describe("lookSeasons", () => {
  it("maps a look's temperature range to seasons", () => {
    expect(lookSeasons([-5, 5])).toEqual(["winter"]);
    expect(lookSeasons([0, 10])).toEqual(["spring", "fall", "winter"]);
    expect(lookSeasons([5, 14])).toEqual(["spring", "fall"]);
    expect(lookSeasons([18, 26])).toEqual(["spring", "summer", "fall"]);
    expect(lookSeasons([24, 32])).toEqual(["summer"]);
  });
});
