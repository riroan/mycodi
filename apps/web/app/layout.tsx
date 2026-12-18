import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SwRegister } from "@/components/SwRegister";

export const metadata: Metadata = {
  title: "mycodi",
  description: "내 옷장으로 고르는 오늘의 코디, 헤어·피부·운동까지",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "mycodi", statusBarStyle: "default" },
  icons: { apple: "/apple-icon" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f12" },
  ],
};

/*
 * iOS 사파리·홈 화면 앱은 px 글자에 시스템 '더 큰 텍스트'를 적용하지 않는다.
 * -apple-system-body 글꼴 크기(기본 17px, 설정을 키우면 커짐)를 재서 루트 글자 크기를 그만큼 키운다.
 * 글자 크기는 rem 이라 같이 커진다. 너무 커지면 화면이 무너지므로 1.35배까지만.
 * 확인용: localStorage "mycodi~textScale" 에 배율을 넣으면 그 값을 쓴다.
 */
const TEXT_SCALE = `(function(){try{var r=document.documentElement,s=parseFloat(localStorage.getItem("mycodi~textScale")||"");if(!(s>0)){var d=document.createElement("div");d.style.font="-apple-system-body";if(!d.style.font)return;d.style.position="absolute";d.style.visibility="hidden";r.appendChild(d);var px=parseFloat(getComputedStyle(d).fontSize);d.remove();s=px/17}s=Math.min(1.35,Math.max(1,s||1));if(s>1)r.style.fontSize=16*s+"px"}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 아이폰 '더 큰 텍스트' 설정을 따라 글자를 키운다 (그리기 전에 맞춰 깜빡임 없이). 설명은 TEXT_SCALE 위 주석 */}
        <script dangerouslySetInnerHTML={{ __html: TEXT_SCALE }} />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
