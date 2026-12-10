import { expect, test } from "@playwright/test";
import { PAGES, collectErrors, prepare } from "./helpers";

// 모든 탭을 라이트·다크로 열어 JS 예외와 가로 넘침이 없는지 본다
for (const scheme of ["light", "dark"] as const) {
  test(`모든 탭 (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    const errors = collectErrors(page);
    await prepare(page);
    const overflow: string[] = [];
    for (const p of PAGES) {
      await page.goto(`/${p}`);
      await page.locator("main").first().waitFor();
      await page.waitForTimeout(400);
      const w = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (w > 1) overflow.push(`${p}: ${w}px`);
    }
    expect(errors).toEqual([]);
    expect(overflow).toEqual([]);
  });
}

test("헬스 체크", async ({ request }) => {
  const r = await request.get("/healthz");
  expect(r.status()).toBe(200);
  expect(await r.text()).toBe("ok");
});
