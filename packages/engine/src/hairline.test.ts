import { describe, expect, it } from "vitest";
import { hairlineReport } from "./hairline";

describe("hairlineReport", () => {
  it("empty log suggests starting", () => {
    expect(hairlineReport([], "2026-12-10").latest).toBeUndefined();
  });

  it("stable mature hairline is ok", () => {
    const r = hairlineReport(
      [
        { date: "2026-06-01", stage: 2, crown: 0, shed: 0 },
        { date: "2026-12-01", stage: 2, crown: 0, shed: 0 },
      ],
      "2026-12-10",
    );
    expect(r.level).toBe("ok");
    expect(r.months).toBe(6);
    expect(r.nextCheck).toBe("2026-12-31");
  });

  it("fast change suggests a dermatologist", () => {
    const r = hairlineReport(
      [
        { date: "2026-06-01", stage: 2, crown: 0, shed: 0 },
        { date: "2026-12-01", stage: 3, crown: 1, shed: 1 },
      ],
      "2026-12-10",
    );
    expect(r.change).toBe(1);
    expect(r.level).toBe("see");
  });
});
