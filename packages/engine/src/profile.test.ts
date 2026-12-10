import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE, normalizeProfile } from "./sample";

describe("normalizeProfile", () => {
  it("keeps a good profile and extra keys", () => {
    const p = { ...DEFAULT_PROFILE, height: 176, weight: 72, tone: "autumn" as const, name: "민수" };
    expect(normalizeProfile(p)).toEqual(p);
  });

  it("repairs bad values", () => {
    const p = normalizeProfile({ mainTpos: ["daily", "work", "work"], dressCode: "tux", coldSensitivity: 9, height: "176", weight: 5, tone: "pink" });
    expect(p.mainTpos).toEqual(["work"]);
    expect(p.dressCode).toBe(DEFAULT_PROFILE.dressCode);
    expect(p.coldSensitivity).toBe(0);
    expect(p.height).toBeUndefined();
    expect(p.weight).toBeUndefined();
    expect(p.tone).toBeUndefined();
    expect(normalizeProfile(null).mainTpos).toEqual(DEFAULT_PROFILE.mainTpos);
    expect(normalizeProfile({ mainTpos: [] }).mainTpos).toEqual(DEFAULT_PROFILE.mainTpos);
  });
});
