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

describe("loadAppData links", () => {
  it("keeps https links and drops javascript:/http: ones", () => {
    loadAppData({
      catalog: [
        { ...product, id: "ms-safe", url: "https://www.musinsa.com/products/1", image: "https://image.msscdn.net/a.jpg" },
        { ...product, id: "ms-bad", url: "javascript:alert(1)", image: "http://evil.example/a.jpg" },
      ],
      looks: [{ ...look, id: "x-bad", pieces: [{ ...look.pieces[0], url: "javascript:alert(1)", image: "data:text/html,x" }] }],
    });
    const safe = CATALOG.find((p) => p.id === "ms-safe")!;
    const bad = CATALOG.find((p) => p.id === "ms-bad")!;
    expect(safe.url).toBe("https://www.musinsa.com/products/1");
    expect(bad.url).toBeUndefined();
    expect(bad.image).toBeUndefined();
    const l = LOOKS.find((x) => x.id === "x-bad")!;
    expect(l.pieces[0]!.url).toBeUndefined();
    expect(l.pieces[0]!.image).toBeUndefined();
    loadAppData({});
  });
});
