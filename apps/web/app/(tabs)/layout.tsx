"use client";
import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { Onboarding } from "@/components/Onboarding";
import { Sidebar } from "@/components/Sidebar";
import { TabBar } from "@/components/TabBar";
import { ToastProvider } from "@/components/Toast";

/**
 * 모든 데이터가 기기(IndexedDB)에 있고 화면이 오늘 날짜에 따라 달라지므로
 * 서버 렌더링 결과와 어긋나지 않게 브라우저에서만 그린다.
 */
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <ToastProvider>
      <Sidebar />
      <div className="lg:pl-64">{mounted ? children : <div className="min-h-dvh" />}</div>
      <TabBar />
      {mounted && <Onboarding />}
      {mounted && <CommandPalette />}
    </ToastProvider>
  );
}
