import { expect, test } from "@playwright/test";
import { collectErrors, prepare } from "./helpers";

const ago = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // 브라우저(playwright.config)와 같은 시간대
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
  await expect(sheet.getByText(/개월째 안 입었어요/)).toBeVisible();
  await sheet.getByRole("button", { name: "정리했어요" }).click();
  await expect(sheet.getByText("정리할 옷이 없어요", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await expect(sheet.getByText("네이비 울 코트")).toBeVisible();
  expect(errors).toEqual([]);
});

test("쇼핑: 주문을 기록하고 받으면 반품 마감을 센다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {
    orders: [{ id: "o1", productId: "nonexistent", name: "옥스포드 셔츠", price: 39000, orderedOn: ago(30), returnedOn: ago(20) }],
  });
  // 카탈로그 상품으로 주문 하나 더
  await page.goto("/shop");
  await page.getByRole("button", { name: "둘러보기" }).click();
  await page.locator("main li button").first().click();
  await page.getByRole("button", { name: /^주문했어요/ }).click();
  await page.getByRole("link", { name: /배송 기다리는 중/ }).click();
  const sheet = page.getByRole("dialog", { name: "주문·배송" });
  await sheet.getByRole("button", { name: "받았어요" }).click();
  await expect(sheet.getByText(/반품은 .+까지/)).toBeVisible();
  await expect(sheet.getByText("지난 주문")).toBeVisible();
  expect(errors).toEqual([]);
});

test("이번 주 코디: 캘린더 파일을 반영한다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page);
  await page.goto("/plan");
  await page.getByRole("button", { name: /^일정/ }).click();
  const titles = ["주간 회의", "고객사 미팅", "팀 스탠드업", "분기 발표", "주간 회의", "친구들과 저녁 약속", "브런치"];
  const ics = ["BEGIN:VCALENDAR", ...titles.flatMap((t, i) => ["BEGIN:VEVENT", `DTSTART:${ago(-i).replaceAll("-", "")}T100000`, `SUMMARY:${t}`, "END:VEVENT"]), "END:VCALENDAR"].join("\r\n");
  await page.locator('input[type="file"][accept*=".ics"]').setInputFiles({ name: "cal.ics", mimeType: "text/calendar", buffer: Buffer.from(ics) });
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

test("예전 버전이 넣어 둔 예시 옷·코디는 보이지 않는다", async ({ page }) => {
  await prepare(page, {
    closet: [
      { id: "s-coat-camel", name: "싱글 코트", category: "outer", sub: "coat", colors: ["camel"], warmth: 4, formality: 4, wornDates: [], createdAt: ago(10) },
      { id: "c1", name: "내 화이트 티셔츠", category: "top", sub: "tshirt", colors: ["white"], warmth: 1, formality: 1, wornDates: [], createdAt: ago(10) },
    ],
    outfits: [{ id: "seed-camel-commute", title: "캐멀 코트 출근룩", itemIds: ["s-coat-camel"], lookId: "camel-commute", createdAt: ago(10) }],
  });
  await page.goto("/closet");
  await expect(page.getByText("내 화이트 티셔츠")).toBeVisible();
  await expect(page.getByText("싱글 코트")).toHaveCount(0);
  await page.goto("/looks");
  await expect(page.getByRole("button", { name: /내 코디 0/ })).toBeVisible();
});

test("코디: 옷장이 비어도 전체 상품에서 골라 코디를 저장한다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/looks");
  await page.getByRole("button", { name: "+ 코디 만들기" }).click();
  await expect(page.getByRole("button", { name: /^전체 상품/ })).toHaveAttribute("aria-pressed", "true");
  for (const c of ["상의", "하의", "신발"]) await page.getByRole("group", { name: c }).getByRole("button").first().click();
  await page.getByPlaceholder(/\+|예:/).fill("상품으로 짠 코디");
  await page.getByRole("button", { name: "저장" }).click();
  await page.getByRole("button", { name: /상품으로 짠 코디/ }).click();
  await expect(page.getByText(/옷장에 없는 3개를 채우면/)).toBeVisible();
  await expect(page.getByRole("link", { name: /원 · 무신사 ↗/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("내 정보: 건강 앱 내보내기 zip에서 걸음·수면·몸·달리기를 가져온다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  const d = await page.evaluate(() => {
    const t = new Date(Date.now() - 86400000);
    return t.toLocaleDateString("sv-SE");
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<HealthData>
 <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="${d} 08:00:00 +0900" endDate="${d} 08:10:00 +0900" value="6543"/>
 <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="${d} 00:30:00 +0900" endDate="${d} 07:10:00 +0900" value="HKCategoryValueSleepAnalysisAsleepCore"/>
 <Record type="HKQuantityTypeIdentifierBodyMass" sourceName="Scale" unit="kg" startDate="${d} 07:20:00 +0900" endDate="${d} 07:20:00 +0900" value="71.2"/>
 <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30" durationUnit="min" startDate="${d} 19:00:00 +0900" endDate="${d} 19:30:00 +0900">
  <WorkoutStatistics type="HKQuantityTypeIdentifierDistanceWalkingRunning" sum="5.1" unit="km"/>
 </Workout>
</HealthData>`;
  const { zipSync, strToU8 } = await import("fflate");
  const zip = zipSync({ "apple_health_export/export.xml": strToU8(xml), "apple_health_export/export_cda.xml": strToU8("<x/>") });
  await page.goto("/me");
  await page.getByLabel("건강 앱 내보내기 파일").setInputFiles({ name: "내보내기.zip", mimeType: "application/zip", buffer: Buffer.from(zip) });
  await expect(page.getByText("최근 1년: 걸음 1일 · 수면 1일 · 몸 기록 1일 · 달리기 1번")).toBeVisible();
  // 기기 저장(IndexedDB)이 끝난 뒤 넘어간다
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<number>((res) => {
            const r = indexedDB.open("keyval-store");
            r.onsuccess = () => {
              const g = r.result.transaction("keyval").objectStore("keyval").get("mycodi:runLog");
              g.onsuccess = () => res((g.result as unknown[] | undefined)?.length ?? 0);
            };
          }),
      ),
    )
    .toBe(1);
  await page.goto("/care/workout");
  await expect(page.getByRole("heading", { name: "달리기" })).toBeVisible();
  await expect(page.getByText("5.1", { exact: false }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("옷장: 검색으로 연 옷 추가 창이 저장 뒤 다시 열리지 않는다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/closet");
  await expect(page.getByRole("heading", { name: "옷장" })).toBeVisible();
  // ⌘K가 하는 것처럼 같은 페이지에서 주소를 바꾸고 이벤트를 보낸다
  await page.evaluate(() => {
    history.pushState(null, "", "/closet?add=1");
    window.dispatchEvent(new Event("mycodi:add-item"));
  });
  const sheet = page.getByRole("dialog");
  await sheet.getByPlaceholder("예: 싱글 코트").fill("테스트 셔츠");
  await sheet.getByRole("button", { name: "저장", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // 옷 수가 바뀐 뒤에도 창이 다시 뜨지 않는지 잠깐 지켜본다
  await page.waitForTimeout(800);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(page.url()).not.toContain("add=1");
  expect(errors).toEqual([]);
});

test("오늘: 직접 입력 날씨에 영하 기온을 넣는다", async ({ page }) => {
  const errors = collectErrors(page);
  await prepare(page, {});
  await page.goto("/today");
  await page.getByRole("button", { name: /직접 입력|수정/ }).first().click();
  const lo = page.getByRole("textbox", { name: "최저 기온" });
  await lo.fill("5");
  await page.getByRole("button", { name: "최저 기온 부호 바꾸기" }).click();
  await expect(lo).toHaveValue("-5");
  await page.getByRole("textbox", { name: "최고 기온" }).fill("");
  await page.getByRole("textbox", { name: "최고 기온" }).fill("3");
  await page.getByRole("button", { name: "이 날씨로 보기" }).click();
  await expect(page.getByText("-5°").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("서버에 못 올리면 저장 대기를 알리고, 다시 연결되면 올린다", async ({ page }) => {
  await prepare(page, {});
  await page.route("**/api/store", (r) => (r.request().method() === "PUT" ? r.abort() : r.continue()));
  await page.goto("/care/sleep");
  await page.locator("#caf-t").fill("09:00");
  await page.getByRole("button", { name: /^아메리카노/ }).click();
  await expect(page.getByText("서버에 저장 대기 중")).toBeVisible();
  await page.unroute("**/api/store");
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByText("서버에 저장 대기 중")).toHaveCount(0);
});
