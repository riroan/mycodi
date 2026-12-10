import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES, prepare } from "./helpers";

// 모든 탭의 접근성 위반(WCAG 2.1 AA)을 라이트·다크로 검사한다
for (const scheme of ["light", "dark"] as const) {
  test(`접근성 (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await prepare(page);
    const found: string[] = [];
    for (const p of PAGES) {
      await page.goto(`/${p}`);
      await page.locator("main").first().waitFor();
      await page.waitForTimeout(400);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      for (const v of r.violations) found.push(`${p}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target.join(" ")}`);
    }
    expect([...new Set(found)]).toEqual([]);
  });
}
