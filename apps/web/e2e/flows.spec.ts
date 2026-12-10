import { expect, test } from "@playwright/test";
import { collectErrors, prepare } from "./helpers";

const ago = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString("sv-SE");
};

test("옷장: 오래 안 입은 옷을 정리하고 되돌린다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {
    closet: [
      { id: "c1", name: "네이비 울 코트", category: "outer", sub: "coat", colors: ["navy"], warmth: 3, formality: 3, wornDates: [ago(300)], createdAt: ago(400), source: { price: 259000 } },
      { id: "c2", name: "화이트 티셔츠", category: "top", sub: "tshirt", colors: ["white"], warmth: 1, formality: 1, wornDates: [ago(1)], createdAt: ago(100) },
    ],
  });
  await page.goto("/closet");
  await page.getByRole("button", { name: /정리 후보 1벌/ }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByText("네이비 울 코트")).toBeVisible();
  await expect(sheet.getByText(/\d+~[\d,]+원/)).toBeVisible();
  await sheet.getByRole("button", { name: "정리했어요" }).click();
  await expect(sheet.getByText("지금은 정리할 옷이 없어요", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await expect(sheet.getByText("네이비 울 코트")).toBeVisible();
  expect(errors).toEqual([]);
});

test("쇼핑: 주문하면 배송을 따라간다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {
    orders: [{ id: "o1", productId: "nonexistent", name: "옥스포드 셔츠", price: 39000, orderedOn: ago(30), returnedOn: ago(20) }],
  });
  // 카탈로그 상품으로 주문 하나 더
  await page.goto("/shop");
  await page.getByRole("button", { name: "둘러보기" }).click();
  await page.locator("main li button").first().click();
  await page.getByRole("button", { name: /^주문했어요/ }).click();
  await expect(page.getByRole("link", { name: /결제 완료/ })).toBeVisible();
  await page.getByRole("link", { name: /결제 완료/ }).click();
  const sheet = page.getByRole("dialog", { name: "주문·배송" });
  await expect(sheet.getByText("결제 완료")).toBeVisible();
  await expect(sheet.getByText("지난 주문")).toBeVisible();
  expect(errors).toEqual([]);
});

test("이번 주 코디: 예시 캘린더를 반영한다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page);
  await page.goto("/plan");
  await page.getByRole("button", { name: /^일정/ }).click();
  await page.getByRole("button", { name: "예시 캘린더 불러오기" }).click();
  await page.getByRole("button", { name: /7일 반영하기/ }).click();
  await expect(page.getByText("7일 일정을 반영했어요")).toBeVisible();
  expect(errors).toEqual([]);
});

test("수면: 카페인을 기록하면 잠들 때 남는 양을 알려준다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/care/sleep");
  await page.locator("#caf-t").fill("21:30");
  await page.getByRole("button", { name: /^콜드브루/ }).click();
  await expect(page.getByText(/잠들 때 약 \d+mg 남아요/)).toBeVisible();
  await expect(page.getByText(/디카페인으로/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("옷장: 세탁 기호를 고르면 세탁 방법을 정리한다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/closet?label=1");
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "손세탁", exact: true }).click();
  await sheet.getByRole("button", { name: "건조기 금지", exact: true }).click();
  await expect(sheet.getByText(/^손세탁 \(세탁기라면/)).toBeVisible();
  await expect(sheet.getByText("건조기 금지", { exact: true }).last()).toBeVisible();
  expect(errors).toEqual([]);
});

test("코디: 드레스코드 문구로 뜻과 조합을 보여준다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/looks?code=1");
  await page.getByLabel("초대장·공지에 적힌 드레스코드").fill("세미 포멀로 와 주세요");
  await expect(page.getByRole("heading", { name: "세미 포멀" })).toBeVisible();
  await expect(page.getByText("내 옷장에서 맞춰 보면")).toBeVisible();
  expect(errors).toEqual([]);
});
