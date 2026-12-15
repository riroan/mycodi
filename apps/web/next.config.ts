import path from "node:path";
import type { NextConfig } from "next";

const CSP = [
  "default-src 'self'",
  // 개발 서버(빠른 새로고침)는 eval 을 쓴다
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src 'self' data: https://cdn.jsdelivr.net",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://api.open-meteo.com https://air-quality-api.open-meteo.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  // 컨테이너 이미지용: .next/standalone 에 서버와 필요한 node_modules만 모은다
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  transpilePackages: ["@mycodi/engine"],
  images: { unoptimized: true },
  poweredByHeader: false,
  // 서비스 워커 버전 (빌드할 때마다 바뀐다)
  env: { NEXT_PUBLIC_BUILD: Date.now().toString(36) },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // 날씨는 위치, 옷 등록은 카메라를 쓴다
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(self), payment=()" },
          // 스크립트·연결은 이 사이트와 날씨 API만. 상품 사진은 여러 쇼핑몰 https 주소라 이미지만 넓게.
          // Next가 넣는 인라인 스크립트 때문에 script-src 에 'unsafe-inline'이 필요하다
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      // 서비스 워커는 늘 새로 확인한다
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};

export default config;
