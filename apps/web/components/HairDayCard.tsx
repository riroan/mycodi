"use client";
import { useEffect, useState } from "react";
import { hairDay } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useHair } from "@/lib/data";
import { loadForecastOnce, type Forecast } from "@/lib/weather";

/** 오늘 머리 지수: 습도·바람·비·더위로 아침 머리가 얼마나 버틸지 */
export function HairDayCard({ className = "" }: { className?: string }) {
  const [hair] = useHair();
  const [fc, setFc] = useState<Forecast | undefined>();
  const [day, setDay] = useState<"today" | "tomorrow">("today");
  useEffect(() => {
    loadForecastOnce()
      .then(setFc)
      .catch(() => undefined);
  }, []);
  if (!fc) return null;
  const w = day === "today" ? fc.today : fc.tomorrow;
  const d = hairDay(w, hair);
  const tone = d.score >= 80 ? "text-ac" : d.score >= 60 ? "text-ink" : "text-warn";

  return (
    <Card className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">머리 지수</h2>
        <div className="flex gap-1 text-[0.8125rem]" role="group" aria-label="날짜">
          {(["today", "tomorrow"] as const).map((k) => (
            <button key={k} onClick={() => setDay(k)} aria-pressed={day === k} className={`min-h-8 rounded-full px-2.5 ${day === k ? "bg-ink font-semibold text-bg" : "text-mute hover:bg-panel"}`}>
              {k === "today" ? "오늘" : "내일"}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center" role="img" aria-label={`머리 지수 ${d.score}점, ${d.label}`}>
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx={18} cy={18} r={15.5} fill="none" strokeWidth={3.5} className="stroke-panel" />
            <circle cx={18} cy={18} r={15.5} fill="none" strokeWidth={3.5} strokeLinecap="round" className={d.score >= 60 ? "stroke-ac" : "stroke-warn"} strokeDasharray={`${(d.score / 100) * 97.4} 97.4`} />
          </svg>
          <span className={`text-[1.375rem] font-bold tabular-nums ${tone}`}>{d.score}</span>
        </div>
        <div className="min-w-0">
          <p className={`text-[0.9375rem] font-bold ${tone}`}>{d.label}</p>
          <p className="mt-0.5 text-[0.8125rem] text-mute">{d.culprits.length ? d.culprits.join(" · ") : "습도·바람 모두 순해요"}</p>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 text-[0.8125rem]">
        <div className="flex gap-2">
          <dt className="w-10 shrink-0 text-mute">드라이</dt>
          <dd>{d.style}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-10 shrink-0 text-mute">제품</dt>
          <dd className="font-semibold">{d.product}</dd>
        </div>
      </dl>
      <ul className="mt-3 space-y-1 rounded-2xl bg-panel p-3 text-[0.8125rem]">
        {d.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="mt-2 text-[0.75rem] text-mute">
        {fc.mock ? "예시 날씨(서울 평년값) 기준이에요. " : `${fc.place} 예보 기준 · `}내 머릿결({hair.curl === "straight" ? "직모" : "곱슬"}·{hair.thickness === "thin" ? "얇은 모발" : hair.thickness === "thick" ? "굵은 모발" : "보통 모발"})을 반영해요.
      </p>
    </Card>
  );
}
