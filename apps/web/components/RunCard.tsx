"use client";
import { useMemo } from "react";
import { fmtPace, fmtRunTime, runPace, runStats } from "@mycodi/engine";
import { Spark } from "@/components/Spark";
import { Card } from "@/components/ui";
import { useRunLog } from "@/lib/data";

/** 건강 앱에서 가져온 달리기: 이번 주·이번 달 거리, 페이스·심박 추이, 최근 기록 */
export function RunCard({ today, className = "" }: { today: string; className?: string }) {
  const [runs] = useRunLog();
  const s = useMemo(() => runStats(runs, today), [runs, today]);
  if (runs.length === 0) return null;
  return (
    <Card className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">달리기</h2>
        <span className="text-[0.75rem] text-mute">건강 앱 기록</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[0.8125rem] text-mute">이번 주</p>
          <p className="text-[1.5rem] font-semibold leading-tight tabular-nums">
            {s.week.km.toFixed(1)}
            <span className="text-[0.875rem] text-mute">km · {s.week.n}회</span>
          </p>
        </div>
        <div>
          <p className="text-[0.8125rem] text-mute">이번 달</p>
          <p className="text-[1.5rem] font-semibold leading-tight tabular-nums">
            {s.month.km.toFixed(1)}
            <span className="text-[0.875rem] text-mute">km · {s.month.n}회</span>
          </p>
        </div>
      </div>
      {s.pace.length >= 2 && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[0.8125rem] text-mute tabular-nums">
              페이스 <span className="font-semibold text-ink">{fmtPace(s.pace.at(-1)!)}</span>/km
            </p>
            {/* 페이스는 낮을수록 빠르니 뒤집어 그려 올라가면 좋아진 것 */}
            <Spark values={s.pace.map((p) => -p)} className="h-10 w-full" />
          </div>
          {s.hr.length >= 2 && (
            <div>
              <p className="text-[0.8125rem] text-mute tabular-nums">
                평균 심박 <span className="font-semibold text-ink">{s.hr.at(-1)}</span>
              </p>
              <Spark values={s.hr} className="h-10 w-full" />
            </div>
          )}
        </div>
      )}
      {s.best5k && (
        <p className="mt-2 text-[0.8125rem] text-mute tabular-nums">
          5km 최고 <span className="font-semibold text-ac">{fmtRunTime(runPace(s.best5k) * 5)}</span> ({s.best5k.date.slice(5).replace("-", "/")})
        </p>
      )}
      <ul className="mt-2 divide-y divide-line">
        {s.recent.map((r) => (
          <li key={r.start} className="flex items-baseline justify-between gap-2 py-2 text-[0.875rem] tabular-nums">
            <span>
              {r.date.slice(5).replace("-", "/")}
              {r.indoor && <span className="ml-1.5 text-[0.75rem] text-mute">실내</span>}
            </span>
            <span className="text-mute">
              <span className="font-semibold text-ink">{r.km.toFixed(2)}km</span> · {fmtRunTime(r.min)} · {fmtPace(runPace(r))}
              {r.hr ? ` · ♥${r.hr}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
