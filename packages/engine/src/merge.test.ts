import { describe, expect, it } from "vitest";
import { mergeValues } from "./merge";

describe("mergeValues", () => {
  it("keeps items added on both devices", () => {
    const base = [{ id: "a", name: "코트" }];
    const server = [{ id: "b", name: "맨투맨" }, ...base];
    const local = [{ id: "c", name: "니트" }, ...base];
    expect((mergeValues(server, local, "local") as { id: string }[]).map((x) => x.id)).toEqual(["b", "c", "a"]);
  });

  it("merges date-keyed logs and nested fields, newer side wins on the same field", () => {
    const server = { "2026-12-14": { weight: 72 }, "2026-12-15": { weight: 71.8 } };
    const local = { "2026-12-15": { weight: 71.5, waist: 80 }, "2026-12-16": { weight: 71.4 } };
    expect(mergeValues(server, local, "local")).toEqual({ "2026-12-14": { weight: 72 }, "2026-12-15": { weight: 71.5, waist: 80 }, "2026-12-16": { weight: 71.4 } });
    expect((mergeValues(server, local, "server") as Record<string, { weight: number }>)["2026-12-15"]!.weight).toBe(71.8);
  });

  it("unions plain lists and falls back to the newer value", () => {
    expect(mergeValues(["x", "y"], ["y", "z"], "local")).toEqual(["y", "z", "x"]);
    expect(mergeValues(3000, 5000, "server")).toBe(3000);
    expect(mergeValues({ done: { "2026-12-14": "상체" } }, { done: { "2026-12-15": "하체" } }, "local")).toEqual({ done: { "2026-12-14": "상체", "2026-12-15": "하체" } });
  });
});
