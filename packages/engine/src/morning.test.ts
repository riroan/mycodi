import { describe, expect, it } from "vitest";
import { DEFAULT_PREP, fmtMin, prepNow, prepSchedule, toMin } from "./morning";

describe("morning prep", () => {
  it("schedules backwards from leave time", () => {
    const s = prepSchedule(DEFAULT_PREP);
    expect(s.total).toBe(45);
    expect(fmtMin(s.wake)).toBe("07:35");
    expect(fmtMin(s.rows[1]!.start)).toBe("07:38");
    expect(s.rows.at(-1)!.end).toBe(toMin("08:20"));
    const off = prepSchedule({ ...DEFAULT_PREP, steps: DEFAULT_PREP.steps.map((x) => (x.id === "eat" ? { ...x, on: false } : x)) });
    expect(fmtMin(off.wake)).toBe("07:45");
    expect(fmtMin(-30)).toBe("23:30");
  });

  it("status lines", () => {
    const s = prepSchedule(DEFAULT_PREP);
    expect(prepNow(s, toMin("06:30"), []).state).toBe("before");
    const on = prepNow(s, toMin("07:37"), ["wake"]);
    expect(on.state).toBe("on");
    expect(on.current!.step.id).toBe("shower");
    expect(on.slack).toBe(1);
    expect(on.text).toBe("지금은 샤워 · 1분 여유");
  });

  it("suggests skipping optional steps when tight", () => {
    const s = prepSchedule(DEFAULT_PREP);
    const t = prepNow(s, toMin("07:50"), ["wake"]);
    expect(t.state).toBe("tight");
    expect(t.slack).toBe(-12);
    expect(t.text).toContain("아침 먹기·면도");
    expect(t.text).toBe("12분 빠듯해요. 아침 먹기·면도를 건너뛰면 맞아요.");
    const r = prepNow(s, toMin("08:15"), DEFAULT_PREP.steps.map((x) => x.id));
    expect(r.state).toBe("ready");
    expect(r.text).toContain("5분 뒤");
    expect(prepNow(s, toMin("09:30"), []).state).toBe("over");
  });
});
