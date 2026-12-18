"use client";
import { useMemo } from "react";
import { findInsights } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useLiftLog, useSkinLog, useSleepLog, useWorkoutDone } from "@/lib/data";
import { todayStr } from "@/lib/store";

/** 기록 사이의 관계. 찾은 게 없으면 아무것도 그리지 않는다 (empty면 안내). */
export function Insights({ className = "", empty = false, max = 3 }: { className?: string; empty?: boolean; max?: number }) {
  const [skin] = useSkinLog();
  const [sleep] = useSleepLog();
  const doneDays = useWorkoutDone();
  const [lifts] = useLiftLog();
  const today = todayStr();
  const list = useMemo(() => {
    const workoutDays = new Set([...Object.keys(doneDays), ...Object.keys(lifts).filter((d) => Object.keys(lifts[d] ?? {}).length > 0)]);
    return findInsights({ skin, sleep, workoutDays }, today);
  }, [skin, sleep, doneDays, lifts, today]);

  if (!list.length && !empty) return null;
  return (
    <Card className={className}>
      <div className="mb-2 flex items-center gap-2">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-ac" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />
        </svg>
        <h2 className="text-[1.0625rem] font-bold">기록에서 찾은 것</h2>
      </div>
      {list.length ? (
        <ul className="divide-y divide-line">
          {list.slice(0, max).map((x) => (
            <li key={x.key} className="py-2.5">
              <p className="text-[0.9375rem] font-semibold leading-snug">{x.text}</p>
              <p className="mt-0.5 text-[0.75rem] text-mute">{x.detail}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[0.875rem] text-mute">1~2주 기록이 쌓이면 보여요.</p>
      )}
    </Card>
  );
}
