"use client";
import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { Onboarding } from "@/components/Onboarding";
import { Sidebar } from "@/components/Sidebar";
import { TabBar } from "@/components/TabBar";
import { ToastProvider } from "@/components/Toast";
import { loadClientData } from "@/lib/appdata-client";
import { syncStore, useUnsentCount } from "@/lib/store";

/**
 * 모든 데이터가 기기(IndexedDB)에 있고 화면이 오늘 날짜에 따라 달라지므로
 * 서버 렌더링 결과와 어긋나지 않게 브라우저에서만 그린다.
 * 그리기 전에 실제 상품·룩 데이터(서버 /data)를 엔진에 붙인다.
 */
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // 내 데이터는 서버에서 가져온다. 늦으면(2초) 기기 사본으로 먼저 열고, 도착하면 바뀐다
    const sync = Promise.race([syncStore(), new Promise((r) => setTimeout(r, 2000))]);
    void Promise.all([loadClientData(), sync]).finally(() => setMounted(true));
    // 홈 화면 앱은 백그라운드에서 돌아올 때 다시 켜지지 않는다. 그사이 서버에 들어온 값(단축어 건강 기록,
    // 다른 기기에서 고친 것)을 받아야 이 기기의 옛 사본으로 덮어쓰지 않는다
    let last = Date.now();
    const onShow = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 30_000) return;
      last = Date.now();
      void syncStore();
    };
    document.addEventListener("visibilitychange", onShow);
    // 다시 연결되면 못 올린 것을 올린다
    const onOnline = () => void syncStore();
    window.addEventListener("online", onOnline);
    return () => {
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("online", onOnline);
    };
  }, []);
  return (
    <ToastProvider>
      <Sidebar />
      <div className="lg:pl-64">{mounted ? children : <div className="min-h-dvh" />}</div>
      <TabBar />
      {mounted && <Onboarding />}
      {mounted && <CommandPalette />}
      <UnsentNotice />
    </ToastProvider>
  );
}

/** 서버에 못 올린 기록이 있으면 탭 바 위에 조용히 알린다 */
function UnsentNotice() {
  const n = useUnsentCount();
  if (!n) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 flex justify-center lg:bottom-4 lg:left-64">
      <p className="rounded-full bg-ink/90 px-3.5 py-1.5 text-[0.75rem] text-bg shadow">서버에 저장 대기 중 · 연결되면 올려요 (기기엔 저장됨)</p>
    </div>
  );
}
