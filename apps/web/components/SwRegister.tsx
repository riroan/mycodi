"use client";
import { useEffect } from "react";

export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      // 빌드마다 주소가 달라 새 버전이 나오면 서비스 워커가 다시 설치되며 화면 캐시를 새로 받는다
      navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`).catch(() => undefined);
    }
  }, []);
  return null;
}
