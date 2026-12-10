import { describe, expect, it } from "vitest";
import { cycleList, cycleStatus, cyclesDue, cycleText, DEFAULT_CYCLES, markCycle, type CycleLog } from "./cycles";

const def = DEFAULT_CYCLES.find((d) => d.key === "haircut")!;

describe("cycles", () => {
  it("상태 계산", () => {
    expect(cycleStatus(def, undefined, "2026-12-10").state).toBe("never");
    const s = cycleStatus(def, { done: ["2026-11-01", "2026-11-29"] }, "2026-12-10");
    expect(s).toMatchObject({ since: 11, left: 17, state: "ok", actual: 28 });
    expect(cycleStatus(def, { done: ["2026-11-10"] }, "2026-12-10")).toMatchObject({ state: "overdue", left: -2 });
    expect(cycleStatus(def, { done: ["2026-11-12"] }, "2026-12-10").state).toBe("due");
    expect(cycleStatus(def, { done: ["2026-11-15"] }, "2026-12-10").state).toBe("soon");
    expect(cycleStatus(def, { done: ["2026-11-29"], every: 10 }, "2026-12-10").state).toBe("overdue");
  });

  it("목록·급한 것·기록", () => {
    let log: CycleLog = { nails: { done: ["2026-12-01"] }, toothbrush: { done: [], off: true } };
    expect(cycleList(log, "2026-12-10").some((s) => s.def.key === "toothbrush")).toBe(false);
    expect(cycleList(log, "2026-12-10")[0]!.def.key).toBe("nails");
    expect(cyclesDue(log, "2026-12-10").map((s) => s.def.key)).toEqual(["nails"]);
    log = markCycle(log, "nails", "2026-12-10");
    expect(markCycle(log, "nails", "2026-12-10")).toBe(log);
    expect(cycleText(cycleStatus(DEFAULT_CYCLES.find((d) => d.key === "nails")!, log.nails, "2026-12-10"))).toBe("오늘 했어요");
    expect(cyclesDue(log, "2026-12-10")).toEqual([]);
  });
});

import { cyclesIcs } from "./cycles";
describe("cycles ics", () => {
  it("next due dates for tracked items", () => {
    const ics = cyclesIcs({ haircut: { done: ["2026-11-20"] }, nails: { done: ["2026-11-01"] } }, "2026-12-10");
    expect(ics).toContain("SUMMARY:이발 할 때예요");
    expect(ics).toContain("DTSTART:20261218T200000"); // 11/20 + 28
    expect(ics).toContain("DTSTART:20261211T200000"); // 손톱 지남 → 내일
    expect(ics).not.toContain("눈썹");
  });
});
