import { describe, expect, it } from "vitest";
import { caffeineAt, caffeineReport, cutoffFor } from "./caffeine";
import { toMin } from "./morning";

describe("caffeine", () => {
  it("halves every 5 hours", () => {
    const e = [{ t: "09:00", key: "americano", mg: 200 }];
    expect(caffeineAt(e, toMin("09:00"))).toBe(200);
    expect(Math.round(caffeineAt(e, toMin("14:00")))).toBe(100);
    expect(caffeineAt(e, toMin("08:00"))).toBe(0);
  });

  it("cutoff for an americano before 23:30 bed is mid-afternoon", () => {
    expect(cutoffFor("23:30", 150)).toBe("15:30");
    // 이미 많이 마셨으면 더 일찍
    expect(toMin(cutoffFor("23:30", 150, [{ t: "13:00", key: "x", mg: 150 }])!)).toBeLessThan(toMin("15:30"));
    // 이미 넘었으면 없음
    expect(cutoffFor("23:00", 150, [{ t: "21:00", key: "x", mg: 200 }])).toBeNull();
  });

  it("report flags a late coffee", () => {
    expect(caffeineReport([{ t: "08:00", key: "a", mg: 150 }], "23:30").verdict).toBe("good");
    const late = caffeineReport([{ t: "22:00", key: "a", mg: 150 }], "00:30");
    expect(late.verdict).toBe("bad");
    expect(late.clearAt).not.toBeNull();
    expect(caffeineReport([], "23:00").total).toBe(0);
  });

  it("verdict and clearAt agree just under the 50mg line", () => {
    // 18시 99.2mg → 5시간 뒤 23시엔 49.6mg (반올림하면 50)
    const e = [{ t: "18:00", key: "a", mg: 99.2 }];
    const r = caffeineReport(e, "23:00");
    expect(r.verdict).toBe("good");
    expect(r.atBed).toBeLessThan(50);
    expect(r.clearAt).toBeNull();
  });
});
