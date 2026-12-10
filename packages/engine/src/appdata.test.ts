import { describe, expect, it } from "vitest";
import { BEAUTY, CATALOG, LOOKS, loadAppData } from "./index";

const look = { id: "x-look", title: "t", mood: "minimal", summary: "s", tpos: ["casual"], temp: [0, 10], tips: [], pieces: [{ category: "top", sub: "knit", color: "black", name: "n", warmth: 3, formality: 3, query: "q" }] };
const product = { id: "ms-1", brand: "b", name: "n", price: 1000, category: "top", sub: "knit", colors: ["black"], warmth: 3, formality: 3, rating: 4.8, reviews: 3, detail: "d", shop: "musinsa" };

describe("loadAppData", () => {
  it("appends valid entries, drops invalid and duplicate ids, and replaces on reload", () => {
    loadAppData({}); // 테스트 픽스처까지 걷어 내고 코드 기본 목록만 남긴다
    const base = { l: LOOKS.length, c: CATALOG.length, b: BEAUTY.length };
    const first = LOOKS[0]!;
    expect(loadAppData({ looks: [look, look, { id: "bad" }, { ...look, id: first.id }], catalog: [product], beauty: "nope" })).toEqual({ looks: 2, beauty: 0, catalog: 1 });
    expect(LOOKS.length).toBe(base.l + 1);
    // 같은 id의 기본 룩은 그 자리에서 갈아 끼우고, 다시 부르면 원래대로
    expect(LOOKS[0]!.title).toBe("t");
    expect(CATALOG.at(-1)!.id).toBe("ms-1");
    loadAppData({ looks: [], catalog: [product] });
    expect(LOOKS.length).toBe(base.l);
    expect(LOOKS[0]).toBe(first);
    expect(CATALOG.length).toBe(base.c + 1);
    expect(BEAUTY.length).toBe(base.b);
    loadAppData({});
    expect(CATALOG.length).toBe(base.c);
  });
});
