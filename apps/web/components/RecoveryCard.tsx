"use client";
import { useMemo } from "react";
import { MUSCLE_LABEL, recovery, recoveryAdvice, type LiftLog, type RecoveryStatus } from "@mycodi/engine";
import { Card } from "@/components/ui";

const STATUS: Record<RecoveryStatus, { label: string; dot: string }> = {
  sore: { label: "쉬는 중", dot: "bg-warn" },
  almost: { label: "거의 회복", dot: "bg-mute" },
  ready: { label: "준비됨", dot: "bg-ac" },
};

/** 이 정도면 근육 키우기에 충분하다고 흔히 보는 주간 세트 수 (부위별 10세트 안팎) */
const WEEK_TARGET = 10;

function ago(d?: number) {
  if (d === undefined) return "기록 없음";
  if (d === 0) return "오늘";
  if (d === 1) return "어제";
  return `${d}일 전`;
}

/** 부위별 회복 상태와 이번 주 세트 수 */
export function RecoveryCard({ lifts, today, className = "" }: { lifts: LiftLog; today: string; className?: string }) {
  const r = useMemo(() => recovery(lifts, today), [lifts, today]);
  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">부위별 회복</h2>
        
      </div>
      <p className="mb-3 text-[0.8125rem] text-mute">{recoveryAdvice(r)}</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {r.map((m) => {
          const s = STATUS[m.status];
          const pct = Math.min(100, (m.weekSets / WEEK_TARGET) * 100);
          return (
            <li key={m.muscle} className="rounded-2xl bg-panel px-3 py-2.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[0.875rem] font-semibold">{MUSCLE_LABEL[m.muscle]}</span>
                <span className="text-[0.75rem] tabular-nums text-mute">{m.weekSets}세트</span>
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-[0.6875rem] text-mute">
                <span className={`size-1.5 shrink-0 rounded-full ${s.dot}`} aria-hidden />
                <span className="truncate">
                  {m.last ? `${s.label} · ${ago(m.daysAgo)}` : ago(m.daysAgo)}
                </span>
              </p>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
                <div className="h-full rounded-full bg-ink/60" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
