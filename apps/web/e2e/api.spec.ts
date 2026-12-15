import { expect, test } from "@playwright/test";

// 키가 없는 CI에서는 Claude·무신사가 예시 데이터로 동작해야 한다
test.describe("예시(mock) API", () => {
  // API만 확인하니 한 번만
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop"));

  test("상태", async ({ request }) => {
    const s = await (await request.get("/api/status")).json();
    expect(s).toMatchObject({ claude: false, claudeMock: true, musinsaMock: true });
  });

  test("사진 분류: 이름과 색으로 어림", async ({ request }) => {
    const r = await request.post("/api/tag", {
      data: { image: "data:image/jpeg;base64,AAAA", hint: "울 트렌치 코트", palette: [[216, 199, 166]], aspect: 1.2 },
    });
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({ mock: true, category: "outer", sub: "trench", colors: ["beige"] });
  });

  test("퍼스널 컬러: 피부색으로 어림", async ({ request }) => {
    const r = await request.post("/api/tone", { data: { image: "data:image/jpeg;base64,AAAA", skin: [238, 205, 160] } });
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({ mock: true, tone: "spring" });
    const bad = await request.post("/api/tone", { data: { image: "nope" } });
    expect(bad.status()).toBe(400);
  });

  test("스타일리스트: 서로 다른 3개", async ({ request }) => {
    const r = await request.post("/api/outfit", {
      data: {
        weatherText: "기준 기온 3°",
        tpoLabel: "출근",
        profileText: "",
        candidates: ["캐멀 코트 + 그레이 니트 + 차콜 슬랙스", "캐멀 코트 + 그레이 니트 + 진청 청바지", "블랙 패딩 + 화이트 셔츠 + 진청 청바지", "네이비 블레이저 + 화이트 셔츠 + 베이지 치노"],
      },
    });
    const { picks, mock } = await r.json();
    expect(mock).toBe(true);
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p: { title: string }) => p.title)).size).toBe(3);
  });

  test("쇼핑: 앱 데이터 상품 검색", async ({ request }) => {
    const r = await request.get("/api/musinsa/search?q=코트");
    expect(r.status()).toBe(200);
    const body = await r.json();
    expect(JSON.stringify(body)).toContain("코트");
  });

  test("착장 이미지: 상품 사진 호스트만 받고, 키가 없으면 만들지 않는다", async ({ request }) => {
    const images = ["https://image.msscdn.net/a.jpg", "https://yemomile.com/web/product/big/b.webp"];
    const bad = await request.post("/api/lookimage", { data: { images: ["http://169.254.169.254/x", images[0]] } });
    expect(bad.status()).toBe(400);
    expect(await (await request.post("/api/lookimage", { data: { images, dry: true } })).json()).toEqual({ url: null });
    expect((await request.post("/api/lookimage", { data: { images } })).status()).toBe(503);
    expect((await request.get("/api/lookimage?k=../../etc")).status()).toBe(400);
  });
});

test.describe("보안", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop"));

  test("다른 사이트에서 보낸 쓰기 요청은 막는다", async ({ request }) => {
    for (const [path, method] of [["/api/store", "put"], ["/api/health", "post"], ["/api/lookimage", "post"], ["/api/outfit", "post"], ["/api/tag", "post"], ["/api/tone", "post"]] as const) {
      const r = await request[method](path, { headers: { "Sec-Fetch-Site": "cross-site", "Content-Type": "text/plain" }, data: "{}" });
      expect(r.status(), path).toBe(403);
      const o = await request[method](path, { headers: { Origin: "https://evil.example", "Content-Type": "text/plain" }, data: "{}" });
      expect(o.status(), path).toBe(403);
    }
  });

  test("보안 헤더", async ({ request }) => {
    const h = (await request.get("/today")).headers();
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["x-frame-options"]).toBe("DENY");
  });
});
