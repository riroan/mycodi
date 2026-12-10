import { describe, it, expect } from "vitest";
import { saleSavings, upcomingSales } from "./sales";

describe("sales", () => {
  it("다가오는 세일을 날짜순으로, 해 넘김 포함", () => {
    const u = upcomingSales("2026-12-10");
    expect(u.map((s) => s.name)).toEqual(["연말 세일", "새해 세일", "겨울 시즌오프"]);
    expect(u[0]!.inDays).toBe(10);
    expect(u[1]!.startDate).toBe("2027-01-01");
  });
  it("진행 중이면 0일", () => {
    const u = upcomingSales("2026-11-25", 1);
    expect(u[0]).toMatchObject({ name: "블랙프라이데이", ongoing: true, inDays: 0 });
  });
  it("종류가 맞는 찜만 아낄 금액에 넣는다", () => {
    const s = upcomingSales("2026-12-10")[2]!; // 겨울 시즌오프, 아우터만 50% → 실제 30%
    const r = saleSavings(s, [{ price: 200000, category: "outer" }, { price: 50000, category: "top" }, { price: 10000 }]);
    expect(r).toEqual({ count: 1, save: 60000 });
  });
});
