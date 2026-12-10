"use client";
import { useEffect, useState } from "react";

export interface Rest {
  /** 끝나는 시각 (ms) */
  end: number;
  total: number;
  /** 어느 종목 다음 휴식인지 */
  name?: string;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** 세트 사이 휴식 타이머. 끝나면 진동(지원 기기)하고 "다음 세트"를 잠깐 보여준 뒤 사라진다. */
export function RestTimer({
  rest,
  onChange,
  floating,
  onOpen,
}: {
  rest: Rest | null;
  onChange: (r: Rest | null) => void;
  /** 화면 아래에 떠 있는 작은 알약 모양 */
  floating?: boolean;
  onOpen?: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!rest) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [rest]);

  const left = rest ? Math.max(0, Math.ceil((rest.end - now) / 1000)) : 0;
  const over = rest !== null && left === 0;

  useEffect(() => {
    if (!over) return;
    try {
      navigator.vibrate?.([200, 100, 200]);
    } catch {
      /* 진동 미지원 */
    }
    const id = setTimeout(() => onChange(null), 4000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  if (!rest) return null;
  const pct = Math.min(100, ((rest.total - left) / rest.total) * 100);
  const shift = (d: number) => onChange({ ...rest, end: Math.max(Date.now() + 1000, rest.end + d * 1000), total: Math.max(1, rest.total + d) });

  if (floating) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+140px)] z-30 flex justify-center px-4 lg:bottom-24 lg:left-64">
        <div className="pointer-events-auto flex items-center gap-1 overflow-hidden rounded-full bg-ink py-1 pl-1 pr-1 text-bg shadow-lg">
          <button onClick={onOpen} className="relative flex min-h-10 items-center gap-2 rounded-full px-3 text-[14px]">
            <span className="font-semibold tabular-nums" aria-live="polite">
              {over ? "다음 세트!" : `휴식 ${fmt(left)}`}
            </span>
            {rest.name && !over && <span className="max-w-[120px] truncate opacity-60">{rest.name}</span>}
          </button>
          {!over && (
            <button onClick={() => shift(15)} className="min-h-10 rounded-full px-2.5 text-[13px] opacity-80" aria-label="15초 늘리기">
              +15
            </button>
          )}
          <button onClick={() => onChange(null)} className="min-h-10 rounded-full px-2.5 text-[13px] opacity-80" aria-label="휴식 끝내기">
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl p-3 ${over ? "bg-ac text-white" : "bg-panel"}`}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className={`text-[12px] ${over ? "opacity-80" : "text-mute"}`}>{over ? "휴식 끝" : "세트 사이 휴식"}</p>
          <p className="text-[26px] font-bold leading-tight tabular-nums" aria-live="polite">
            {over ? "다음 세트!" : fmt(left)}
          </p>
        </div>
        {!over && (
          <>
            <button onClick={() => shift(-15)} className="min-h-11 rounded-xl bg-card px-3 text-[14px]" aria-label="15초 줄이기">
              −15
            </button>
            <button onClick={() => shift(15)} className="min-h-11 rounded-xl bg-card px-3 text-[14px]" aria-label="15초 늘리기">
              +15
            </button>
          </>
        )}
        <button onClick={() => onChange(null)} className={`min-h-11 rounded-xl px-3 text-[14px] ${over ? "bg-white/20" : "bg-card"}`}>
          {over ? "닫기" : "건너뛰기"}
        </button>
      </div>
      {!over && (
        <div className="mt-2 h-1.5 rounded-full bg-card">
          <div className="h-1.5 rounded-full bg-ac transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}
