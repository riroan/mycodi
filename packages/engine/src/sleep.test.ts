import { describe, expect, it } from "vitest";
import { fmtHM, sleepMinutes, sleepStats, type SleepLog } from "./sleep";

describe("sleep", () => {
  it("자정을 넘기는 수면 시간", () => {
    expect(sleepMinutes({ bed: "23:30", wake: "07:00" })).toBe(450);
    expect(sleepMinutes({ bed: "01:00", wake: "08:00" })).toBe(420);
    expect(fmtHM(1500)).toBe("01:00");
  });

  it("평균·평균 취침·규칙성", () => {
    const log: SleepLog = {
      "2026-12-08": { bed: "23:30", wake: "07:00" },
      "2026-12-09": { bed: "00:30", wake: "07:30" },
      "2026-12-10": { bed: "23:30", wake: "07:00" },
    };
    const s = sleepStats(log, "2026-12-10");
    expect(s.count).toBe(3);
    expect(s.avg).toBe(440);
    expect(s.avgBed).toBe("23:50");
    expect(s.bedSpread).toBe(28);
    expect(s.verdict?.tone).toBe("good");
  });

  it("짧거나 들쭉날쭉하면 경고", () => {
    const short: SleepLog = { "2026-12-08": { bed: "01:30", wake: "07:00" }, "2026-12-09": { bed: "01:00", wake: "07:00" }, "2026-12-10": { bed: "01:30", wake: "07:00" } };
    expect(sleepStats(short, "2026-12-10").verdict?.tone).toBe("warn");
    const messy: SleepLog = { "2026-12-08": { bed: "22:00", wake: "06:00" }, "2026-12-09": { bed: "02:00", wake: "10:00" }, "2026-12-10": { bed: "22:00", wake: "06:00" } };
    expect(sleepStats(messy, "2026-12-10").verdict?.text).toContain("들쭉날쭉");
  });
});

describe("bedtimeFor", () => {
  it("counts back target + latency", async () => {
    const { bedtimeFor } = await import("./sleep");
    expect(bedtimeFor("07:35")).toEqual({ bed: "23:50", latest: "01:20", target: 450 });
    expect(bedtimeFor("06:00", 480)).toMatchObject({ bed: "21:45" });
  });
});
