import { describe, expect, it } from "vitest";
import { eventPlan, upcomingEvents } from "./event";

describe("event prep", () => {
  it("schedules tasks backwards from the day", () => {
    const p = eventPlan({ id: "a", kind: "interview", date: "2026-12-15" }, "2026-12-10")!;
    expect(p.dLeft).toBe(5);
    expect(p.now.map((t) => t.key)).toEqual(["cut"]);
    expect(p.tasks.find((t) => t.key === "iron")!.on).toBe("2026-12-14");
    expect(p.tasks.some((t) => t.key === "route")).toBe(true);
  });
  it("pulls early tasks to today when time is short and tracks done", () => {
    const p = eventPlan({ id: "a", kind: "date", date: "2026-12-11", done: ["cut"] }, "2026-12-10")!;
    expect(p.now.map((t) => t.key)).toContain("try");
    expect(p.now.map((t) => t.key)).not.toContain("cut");
    expect(p.pct).toBeGreaterThan(0);
  });
  it("drops past events and sorts by nearest", () => {
    const list = upcomingEvents(
      [
        { id: "x", kind: "photo", date: "2026-12-01" },
        { id: "y", kind: "wedding", date: "2026-12-20" },
        { id: "z", kind: "date", date: "2026-12-12" },
      ],
      "2026-12-10",
    );
    expect(list.map((p) => p.event.id)).toEqual(["z", "y"]);
  });
});

import { eventIcs } from "./event";
describe("event ics", () => {
  it("exports undone tasks with alarms", () => {
    const p = eventPlan({ id: "a", kind: "interview", date: "2026-12-15", done: ["cut"] }, "2026-12-10")!;
    const ics = eventIcs(p);
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics).not.toContain("a-cut@");
    expect(ics).toContain("DTSTART:20261214T200000");
    expect(ics).toContain("DTSTART:20261215T070000");
    expect(ics.match(/BEGIN:VALARM/g)!.length).toBe(p.tasks.length - 1);
  });
});
