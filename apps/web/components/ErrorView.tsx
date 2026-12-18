"use client";
import { useEffect } from "react";

/** 화면이 깨졌을 때 보여 줄 안내. 레이아웃 밖에서도 쓸 수 있게 자체 스타일만 쓴다 */
export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-6 text-ink">
      <div className="w-full max-w-sm">
        <h1 className="text-[1.375rem] font-bold">잠깐 문제가 생겼어요</h1>
        <p className="mt-2 text-[0.9375rem]">화면을 그리다 오류가 났어요. 기록은 기기에 그대로 있어요.</p>
        <ul className="mt-2 space-y-1 text-[0.875rem] text-mute">
          <li>· 다시 시도하면 대부분 괜찮아져요.</li>
          <li>· 계속되면 내 정보에서 백업을 내보내 두고 알려 주세요.</li>
        </ul>
        <div className="mt-5 flex gap-2">
          <button onClick={reset} className="min-h-11 flex-1 rounded-2xl bg-ink text-[0.9375rem] font-semibold text-bg">
            다시 시도
          </button>
          {/* 레이아웃이 깨졌을 수 있어 새로 불러오는 링크 */}
          <a href="/me" className="grid min-h-11 flex-1 place-items-center rounded-2xl bg-panel text-[0.9375rem] font-semibold">
            백업하러 가기
          </a>
        </div>
        {error.message && <p className="mt-4 break-all text-[0.75rem] text-mute">오류: {error.message}</p>}
      </div>
    </main>
  );
}
