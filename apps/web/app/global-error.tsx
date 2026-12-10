"use client";
import "./globals.css";
import { ErrorView } from "@/components/ErrorView";

/** 맨 바깥 레이아웃까지 깨졌을 때 */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ko">
      <body className="min-h-dvh font-sans antialiased">
        <ErrorView {...props} />
      </body>
    </html>
  );
}
