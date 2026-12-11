import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3210);

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  // 서비스 워커가 요청을 가로채면 page.route 가짜 응답이 안 먹으므로 막는다
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "off", serviceWorkers: "block", locale: "ko-KR", timezoneId: "Asia/Seoul" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } },
    { name: "phone", use: { ...devices["iPhone 15 Pro"], browserName: "chromium" } },
  ],
  // `next build`의 standalone 결과물을 운영 이미지와 같은 방식으로 띄운다 (CI에서는 빌드 단계 뒤에 실행). 상품은 e2e/data 의 가짜 데이터
  webServer: {
    command: `rm -rf .next/standalone/apps/web/.next/static .next/standalone/apps/web/public && cp -r .next/static .next/standalone/apps/web/.next/ && cp -r public .next/standalone/apps/web/ && MYCODI_DATA_DIR=${process.cwd()}/e2e/data MYCODI_STORE=off PORT=${PORT} HOSTNAME=127.0.0.1 node .next/standalone/apps/web/server.js`,
    url: `http://127.0.0.1:${PORT}/healthz`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
