import type { Page } from "@playwright/test";

export const PAGES = ["today", "closet", "looks", "plan", "trip", "care", "care/skin", "care/hair", "care/workout", "care/body", "care/sleep", "care/routine", "report", "shop", "me", "history"];

/** 바깥 API(날씨·글꼴)는 막고, 온보딩은 끝난 상태로 시작한다. extra는 함께 넣을 저장값 */
export async function prepare(page: Page, extra: Record<string, unknown> = {}) {
  await page.route(/open-meteo|jsdelivr/, (r) => r.abort());
  await page.goto("/today");
  await page.evaluate(
    (extra) =>
      new Promise<void>((res) => {
        const r = indexedDB.open("keyval-store");
        r.onupgradeneeded = () => r.result.createObjectStore("keyval");
        r.onsuccess = () => {
          const tx = r.result.transaction("keyval", "readwrite");
          tx.objectStore("keyval").put(true, "mycodi:onboarded");
          for (const [k, v] of Object.entries(extra)) tx.objectStore("keyval").put(v, "mycodi:" + k);
          tx.oncomplete = () => res();
        };
      }),
    extra,
  );
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  return errors;
}
