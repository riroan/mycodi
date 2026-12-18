"use client";
import { useRate, useWearLog } from "@/lib/data";

/** 입은 코디 평가 버튼 두 개. 다시 누르면 취소 */
export function RateOutfit({ date, className = "", onRate }: { date: string; className?: string; onRate?: () => void }) {
  const [log] = useWearLog();
  const rate = useRate();
  const r = log[date]?.rating;
  if (!log[date]) return null;
  const btn = (v: 1 | -1, label: string, d: string) => (
    <button
      onClick={() => {
        rate(date, r === v ? undefined : v);
        onRate?.();
      }}
      aria-pressed={r === v}
      className={`flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] transition ${r === v ? (v === 1 ? "bg-ac text-onac" : "bg-ink text-bg") : "bg-panel text-ink hover:bg-line/60"}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
      {label}
    </button>
  );
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {btn(1, "좋았어요", "M7 10v11H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 21H7")}
      {btn(-1, "별로였어요", "M17 14V3h3v11zM17 14l-4 7a2 2 0 0 1-3-2l1-5H5a2 2 0 0 1-2-2.3l1.4-7A2 2 0 0 1 6.4 3H17")}
      {r && <span className="text-[0.75rem] text-mute">다음 추천에 반영해요</span>}
    </div>
  );
}
