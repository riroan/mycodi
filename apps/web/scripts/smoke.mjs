// 화면 스모크 테스트: 모든 탭을 모바일·데스크톱 × 라이트·다크로 열어
// 페이지 오류(JS 예외)와 가로 넘침이 없는지 본다.
// 사용: pnpm build && pnpm start (다른 터미널) 후 `node scripts/smoke.mjs [http://localhost:3000]`
// Playwright가 설치된 환경이 필요하다 (npx playwright install chromium).
import { createRequire } from "node:module";

// 전역 설치된 playwright도 찾도록 require로
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] ?? "http://localhost:3000";
const pages = ["today", "closet", "looks", "plan", "trip", "care", "care/skin", "care/hair", "care/workout", "care/body", "care/sleep", "care/routine", "report", "shop", "me", "history"];
const configs = [
  { name: "mobile", viewport: { width: 402, height: 874 }, isMobile: true },
  { name: "desktop", viewport: { width: 1440, height: 1000 }, isMobile: false },
];

const browser = await chromium.launch();
let fail = 0;
for (const c of configs)
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: c.viewport, isMobile: c.isMobile, hasTouch: c.isMobile, colorScheme: scheme, locale: "ko-KR" });
    // 날씨 API는 막아 둔다 (없을 때 화면도 확인)
    await ctx.route(/open-meteo/, (r) => r.abort());
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}/today`);
    await page.evaluate(
      () =>
        new Promise((res) => {
          const r = indexedDB.open("keyval-store");
          r.onupgradeneeded = () => r.result.createObjectStore("keyval");
          r.onsuccess = () => {
            const tx = r.result.transaction("keyval", "readwrite");
            tx.objectStore("keyval").put(true, "mycodi:onboarded");
            tx.oncomplete = res;
          };
        }),
    );
    for (const p of pages) {
      errors.length = 0;
      await page.goto(`${base}/${p}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      const bad = [...errors, ...(overflow ? ["가로로 넘침"] : [])];
      if (bad.length) {
        fail++;
        console.log(`✗ ${c.name}/${scheme} /${p}: ${bad.join(" | ")}`);
      }
    }
    await ctx.close();
    console.log(`· ${c.name}/${scheme} 끝`);
  }
await browser.close();
console.log(fail ? `실패 ${fail}건` : "모두 통과");
process.exit(fail ? 1 : 0);
