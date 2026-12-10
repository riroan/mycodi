import { describe, expect, it } from "vitest";
import { mockStylist, mockTag, nearestColor } from "./mock";

describe("mock tag", () => {
  it("maps colors", () => {
    expect(nearestColor([20, 20, 22])).toBe("black");
    expect(nearestColor([185, 138, 90])).toBe("camel");
    expect(nearestColor([31, 42, 68])).toBe("navy");
  });
  it("uses hint words first", () => {
    const t = mockTag({ hint: "울 트렌치 코트", palette: [[216, 199, 166]] });
    expect(t.sub).toBe("trench");
    expect(t.category).toBe("outer");
    expect(t.colors).toEqual(["beige"]);
  });
  it("falls back to shape", () => {
    expect(mockTag({ aspect: 1.6 }).category).toBe("bottom");
    expect(mockTag({ aspect: 0.5 }).category).toBe("shoes");
    expect(mockTag({}).category).toBe("top");
  });
});

describe("mock stylist", () => {
  it("picks three different outfits with text", () => {
    const c = [
      "캐멀 싱글 코트 + 그레이 케이블 니트 + 차콜 와이드 슬랙스",
      "캐멀 싱글 코트 + 그레이 케이블 니트 + 진청 청바지",
      "블랙 숏패딩 + 화이트 옥스포드 셔츠 + 진청 청바지",
      "네이비 블레이저 + 화이트 옥스포드 셔츠 + 베이지 치노",
    ];
    const r = mockStylist({ candidates: c, tpoLabel: "출근", weatherText: "기준 기온 3° (추움)" });
    expect(r.map((p) => p.index)).toEqual([0, 2, 3]);
    expect(r[0]!.title).toBe("단정한 캐멀 코트 출근룩");
    expect(r[0]!.why).toContain("기준 3°");
    // 2번과 3번은 같은 셔츠를 공유하지만 겉옷이 달라 제목이 다르다
    expect(new Set(r.map((p) => p.title)).size).toBe(3);
  });
  it("avoids the same title when outers repeat", () => {
    const c = ["블랙 숏패딩 + 화이트 셔츠 + 진청 청바지", "블랙 숏패딩 + 그레이 니트 + 차콜 슬랙스", "블랙 숏패딩 + 네이비 맨투맨 + 베이지 치노"];
    const r = mockStylist({ candidates: c, tpoLabel: "일상" });
    expect(r[1]!.title).toBe("편안한 그레이 니트 일상룩");
  });
});

import { euRo } from "./josa";
describe("josa", () => {
  it("로/으로", () => {
    expect(euRo("니트")).toBe("로");
    expect(euRo("청바지")).toBe("로");
    expect(euRo("코트 숄")).toBe("로");
    expect(euRo("셔츠 칼라 깃")).toBe("으로");
  });
  it("stylist sentence uses josa", () => {
    const r = mockStylist({ candidates: ["블랙 패딩 + 화이트 셔츠 + 진청 청바지", "그레이 코트 + 그레이 니트 + 차콜 슬랙스 바지랑"], tpoLabel: "출근" });
    expect(r[1]!.why).toContain("니트로 톤을");
  });
});

import { sampleForecast } from "./mock";
describe("sample forecast", () => {
  it("is deterministic and seasonal", () => {
    const a = sampleForecast("2026-12-10");
    expect(a).toHaveLength(7);
    expect(a).toEqual(sampleForecast("2026-12-10"));
    expect(a[0]!.date).toBe("2026-12-10");
    expect(a.every((d) => d.weather.tMax <= 10 && d.weather.tMin >= -10)).toBe(true);
    const summer = sampleForecast("2026-07-20");
    expect(summer.every((d) => d.weather.tMax >= 22)).toBe(true);
    expect(a.every((d) => d.weather.tMax > d.weather.tMin)).toBe(true);
  });
});
