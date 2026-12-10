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

test("없는 주소는 404 안내", async ({ page }) => {
  await page.route(/open-meteo|jsdelivr/, (r) => r.abort());
  const r = await page.goto("/nope");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "없는 화면이에요" })).toBeVisible();
});

// 옛 백업이나 손으로 고친 값이 있어도 화면이 죽지 않아야 한다
test("깨진 저장값에도 화면이 열린다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {
    profile: { mainTpos: ["daily"], dressCode: "tux", height: "176" },
    closet: "broken",
    wishProducts: { not: "a list" },
  });
  for (const p of ["today", "closet", "looks", "shop", "me"]) {
    await page.goto(`/${p}`);
    await page.locator("main").first().waitFor();
    await page.waitForTimeout(400);
    await expect(page.getByText("잠깐 문제가 생겼어요")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
