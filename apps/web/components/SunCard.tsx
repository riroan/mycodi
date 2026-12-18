"use client";
import { useEffect, useState } from "react";
import { SUN_ACTIVITY, sunPlan, uvAt, uvLabel, type SunActivity, type Weather } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Card } from "@/components/ui";
import { useStored, todayStr } from "@/lib/store";

const nowHM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** 선크림 덧바르기 타이머 */
export function SunCard({ weather, className = "" }: { weather?: Weather; className?: string }) {
  const [log, setLog] = useStored<Record<string, string[]>>("sunLog", {});
  const [activity, setActivity] = useStored<SunActivity>("sunActivity", "out");
  const toast = useToast();
  const today = todayStr();
  const applied = log[today] ?? [];
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => setHour(new Date().getHours() + new Date().getMinutes() / 60), []);
  if (!weather) return null;
  const uvMax = Math.round(weather.uvIndex ?? 3);
  const plan = sunPlan(uvMax, activity, applied);
  const uvNow = hour === null ? undefined : uvAt(uvMax, hour);

  function mark() {
    const t = nowHM();
    const weekAgo = new Date(Date.now() - 7 * 864e5).toLocaleDateString("sv-SE");
    // 일주일 넘은 기록은 정리
    setLog((l) => ({ ...Object.fromEntries(Object.entries(l).filter(([d]) => d >= weekAgo)), [today]: [...(l[today] ?? []), t] }));
    const undo = (l: Record<string, string[]>) => {
      const list = l[today] ?? [];
      const i = list.lastIndexOf(t);
      return { ...l, [today]: i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)] };
    };
    toast(`${t}에 발랐어요`, { label: "되돌리기", run: () => setLog(undo) });
  }

  return (
    <Card className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">선크림 덧바르기</h2>
        <span className="text-[0.75rem] text-mute tabular-nums">
          자외선 최고 {uvMax} · {uvLabel(uvMax)}
        </span>
      </div>
      <p className="mt-1 text-[0.875rem] font-semibold">{plan.text}</p>
      {uvNow !== undefined && <p className="mt-0.5 text-[0.8125rem] text-mute">지금 자외선 약 {uvNow} ({uvLabel(uvNow)})</p>}

      <div className="mt-3 flex h-14 items-end gap-[3px]" role="img" aria-label={`시간대별 자외선. ${plan.strong ? `${plan.strong.from}시부터 ${plan.strong.to}시까지 보통 이상` : "하루 종일 낮음"}`}>
        {Array.from({ length: 12 }, (_, i) => i + 7).map((h) => {
          const v = uvAt(uvMax, h + 0.5);
          const isNow = hour !== null && Math.floor(hour) === h;
          return <div key={h} className={`flex-1 rounded-t-[4px] ${v >= 6 ? "bg-warn" : v >= 3 ? "bg-ac" : "bg-ink/15"} ${isNow ? "outline-2 outline-offset-1 outline-ink" : ""}`} style={{ height: `${Math.max(6, (v / Math.max(uvMax, 6)) * 100)}%` }} />;
        })}
      </div>
      <div className="mt-1 flex justify-between text-[0.6875rem] text-mute tabular-nums" aria-hidden>
        <span>7시</span>
        <span>13시</span>
        <span>19시</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="오늘 활동">
        {(Object.keys(SUN_ACTIVITY) as SunActivity[]).map((k) => (
          <button key={k} onClick={() => setActivity(k)} aria-pressed={activity === k} className={`min-h-9 rounded-full px-3 text-[0.8125rem] ${activity === k ? "bg-ink font-semibold text-bg" : "bg-panel"}`}>
            {SUN_ACTIVITY[k].label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={mark} className="min-h-10 rounded-full bg-ac px-4 text-[0.875rem] font-semibold text-onac">
          방금 발랐어요
        </button>
        {applied.length > 0 && <span className="text-[0.8125rem] text-mute tabular-nums">오늘 {applied.join(", ")}</span>}
      </div>
      {plan.next.length > 1 && <p className="mt-2 text-[0.8125rem] text-mute tabular-nums">이어서 {plan.next.slice(1).join(" → ")}</p>}
    </Card>
  );
}
