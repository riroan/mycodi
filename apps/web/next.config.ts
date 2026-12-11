import path from "node:path";
import type { NextConfig } from "next";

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
        ],
      },
      // 서비스 워커는 늘 새로 확인한다
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};

export default config;
