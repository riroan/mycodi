"use client";
import { useMemo } from "react";
import { workoutConsistency } from "@mycodi/engine";

const DAY = ["월", "화", "수", "목", "금", "토", "일"];

/** 최근 12주 운동한 날을 칸으로 보여 주는 격자. 열 = 주, 행 = 요일 */
export function ConsistencyGrid({ done, today, perWeek }: { done: Record<string, string>; today: string; perWeek: number }) {
  const c = useMemo(() => workoutConsistency(done, today, perWeek, 12), [done, today, perWeek]);
  const months = c.weeks.map((w, i) => {
    const m = Number(w.start.slice(5, 7));
    const prev = i ? Number(c.weeks[i - 1]!.start.slice(5, 7)) : 0;
    return m !== prev ? `${m}월` : "";
  });
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-[0.8125rem] font-semibold">최근 12주</p>
        <p className="text-[0.75rem] text-mute tabular-nums">
          {c.streak > 0 ? (
            <>
              <span className="font-semibold text-ac">{c.streak}주 연속</span> 목표 달성
            </>
          ) : (
            `${c.total}회 운동`
          )}
        </p>
      </div>
      <div className="flex gap-1.5">
        <div className="grid shrink-0 grid-rows-[14px_repeat(7,auto)] gap-[3px] pr-0.5 text-[0.625rem] leading-none text-mute">
          <span />
          {DAY.map((d, i) => (
            <span key={d} className="flex h-3.5 items-center sm:h-4">
              {i % 2 === 0 ? d : ""}
            </span>
          ))}
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-12 gap-[3px]" role="img" aria-label={`최근 12주 동안 ${c.total}회 운동, ${c.streak}주 연속 목표 달성`}>
          {c.weeks.map((w, i) => (
            <div key={w.start} className="grid grid-rows-[14px_repeat(7,auto)] gap-[3px]">
              <span className="whitespace-nowrap text-[0.625rem] leading-none text-mute">{months[i]}</span>
              {w.days.map((d) => (
                <span
                  key={d.date}
                  title={`${d.date.slice(5).replace("-", ".")}${d.done ? ` · ${done[d.date]}` : ""}`}
                  className={`h-3.5 w-full rounded-[3px] sm:h-4 ${
                    d.future
                      ? "bg-transparent outline outline-1 -outline-offset-1 outline-line"
                      : d.done
                        ? "bg-ac"
                        : "bg-panel"
                  } ${d.date === today ? "ring-2 ring-ink/70 ring-offset-1 ring-offset-card" : ""}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex gap-1.5">
        <div className="w-[13px] shrink-0" />
        <div className="grid flex-1 grid-cols-12 gap-[3px]" aria-hidden>
          {c.weeks.map((w) => (
            <span key={w.start} className={`h-1 rounded-full ${w.met ? "bg-ac" : w.count ? "bg-ink/20" : "bg-transparent"}`} />
          ))}
        </div>
      </div>
      <p className="mt-2 text-[0.6875rem] text-mute">아래 막대는 주 {perWeek}회 목표를 채운 주</p>
    </div>
  );
}
