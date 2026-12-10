import { describe, expect, it } from "vitest";
import { similarOwned } from "./similar";
import { sampleCloset } from "../test/fixtures";

describe("similarOwned", () => {
  const closet = sampleCloset("2026-12-10");
  it("finds same sub + color family", () => {
    const tee = closet.find((i) => i.sub === "tshirt")!;
    expect(similarOwned({ id: "new", category: tee.category, sub: tee.sub, colors: tee.colors }, closet).map((i) => i.id)).toContain(tee.id);
  });
  it("ignores self and other colors", () => {
    const tee = closet.find((i) => i.sub === "tshirt")!;
    expect(similarOwned(tee, closet).some((i) => i.id === tee.id)).toBe(false);
    expect(similarOwned({ id: "new", category: tee.category, sub: tee.sub, colors: ["red"] }, closet)).toHaveLength(0);
  });
});
