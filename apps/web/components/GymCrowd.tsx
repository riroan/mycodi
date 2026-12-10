"use client";
import { useEffect, useState } from "react";
import { crowdDay, crowdLabel } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { todayStr } from "@/lib/store";

/** 오늘 헬스장 시간대별 혼잡도 (예시 패턴) */
export function GymCrowdCard({ className = "" }: { className?: string }) {
  const today = todayStr();
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => setHour(new Date().getHours()), []);
  const dow = new Date(today + "T00:00:00").getDay();
  const weekday = dow !== 0 && dow !== 6;
  // 평일엔 퇴근 뒤(17시~)에서 고른다
  const from = Math.max(hour !== null && hour >= 6 ? hour : 6, weekday ? 17 : 6);
  const d = crowdDay(today, from);
  const when = weekday && (hour ?? 0) < 17 ? "퇴근 뒤엔 " : "";
  const now = d.hours.find((h) => h.hour === hour);
  const open = !!now;

  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">헬스장 붐비는 시간</h2>
        <span className="text-[12px] text-mute">예시 혼잡도</span>
      </div>
      <p className="text-[14px]">
        {open ? (
          <>
            지금({hour}시)은 <b>{crowdLabel(now!.v)}</b>
            {d.best && d.best.hour !== hour && (
              <>
                {" "}
                · {when}<b className="text-ac">{d.best.hour}시</b>가 가장 한산해요
              </>
            )}
          </>
        ) : (
          d.best && (
            <>
              오늘 {when}<b className="text-ac">{d.best.hour}시</b>가 가장 한산해요
            </>
          )
        )}
      </p>
      <div className="mt-4 flex h-20 items-end gap-[2px]" role="img" aria-label={`오늘 시간대별 혼잡도. ${d.hours.map((h) => `${h.hour}시 ${crowdLabel(h.v)}`).join(", ")}`}>
        {d.hours.map((h) => {
          const isNow = h.hour === hour;
          const isBest = d.best?.hour === h.hour;
          return (
            <div
              key={h.hour}
              title={`${h.hour}시 ${crowdLabel(h.v)}`}
              className={`flex-1 rounded-t-[4px] ${isBest ? "bg-ac" : isNow ? "bg-ink" : "bg-ink/20"}`}
              style={{ height: `${Math.max(4, h.v)}%` }}
            />
          );
        })}
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-mute tabular-nums" aria-hidden>
        {[6, 9, 12, 15, 18, 21].map((t) => (
          <span key={t} className="absolute -translate-x-1/2" style={{ left: `${((t - 6 + 0.5) / 18) * 100}%` }}>
            {t}시
          </span>
        ))}
      </div>
      <p className="mt-2 text-[12px] text-mute">
        <span className="mr-1 inline-block size-2 rounded-sm bg-ink align-middle" aria-hidden /> 지금
        <span className="mx-1 ml-3 inline-block size-2 rounded-sm bg-ac align-middle" aria-hidden /> 추천 시간 · 흔한 요일·시간대 패턴으로 만든 예시예요.
      </p>
    </Card>
  );
}
