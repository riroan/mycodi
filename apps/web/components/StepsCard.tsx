"use client";
import { useState } from "react";
import { STEP_GOAL, WEEKDAY, latestWeight, stepKcal, stepKm, stepWeek } from "@mycodi/engine";
import { Card } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useBodyLog, useProfile, useStepLog } from "@/lib/data";
import { todayStr } from "@/lib/store";

const fmt = (n: number) => n.toLocaleString("ko-KR");

/** 오늘 걸음 수와 최근 7일 막대 */
export function StepsCard({ className = "" }: { className?: string }) {
  const [log, setLog] = useStepLog();
  const [body] = useBodyLog();
  const [profile] = useProfile();
  const toast = useToast();
  const today = todayStr();
  const [draft, setDraft] = useState("");
  const week = stepWeek(log, today);
  const now = log[today];
  const weight = latestWeight(body, profile.weight) ?? 70;
  const max = Math.max(STEP_GOAL * 1.25, ...week.days.map((d) => d.steps ?? 0));

  function save() {
    // 쉼표(12,345)는 자릿수로 보고, 소수점·마이너스는 잘못 친 것으로 본다 (예전엔 12.5가 125가 됐다)
    const t = draft.replace(/,/g, "");
    const n = Number(t);
    if (!/^\d+$/.test(t) || n > 100000) return toast("0~100,000 사이의 정수로 넣어 주세요");
    setLog((l) => ({ ...l, [today]: n }));
    setDraft("");
  }

  return (
    <Card className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">걸음</h2>
        <span className="text-[0.75rem] text-mute tabular-nums">하루 목표 {fmt(STEP_GOAL)}걸음</span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[1.75rem] font-bold leading-none tabular-nums">
            {now !== undefined ? fmt(now) : "—"}
            <span className="ml-1 text-[0.875rem] font-semibold text-mute">걸음</span>
          </p>
          {now !== undefined && (
            <p className="mt-1 text-[0.75rem] text-mute tabular-nums">
              약 {stepKm(now, profile.height)}km · {fmt(stepKcal(now, weight))}kcal
            </p>
          )}
        </div>
        {week.streak > 1 && <span className="rounded-full bg-acbg px-2.5 py-1 text-[0.75rem] font-semibold text-ac">{week.streak}일 연속 달성</span>}
      </div>

      <div className="relative mt-4 h-24" role="img" aria-label={`최근 7일 걸음 수. 평균 ${fmt(week.avg)}걸음, 목표 달성 ${week.hit}일`}>
        <div className="absolute inset-x-0 border-t border-dashed border-mute/50" style={{ bottom: `${(STEP_GOAL / max) * 100}%` }} aria-hidden />
        <div className="flex h-full items-end gap-2">
          {week.days.map((d) => {
            const v = d.steps ?? 0;
            const on = v >= STEP_GOAL;
            return (
              <div key={d.date} className="flex h-full flex-1 flex-col justify-end" title={d.steps !== undefined ? `${d.date} ${fmt(v)}걸음` : `${d.date} 기록 없음`}>
                <div
                  className={`mx-auto w-full max-w-7 rounded-t-[4px] ${on ? "bg-ac" : "bg-ink/25"}`}
                  style={{ height: d.steps !== undefined ? `${Math.max(2, (v / max) * 100)}%` : "2px" }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-1 flex gap-2 text-center text-[0.6875rem] text-mute" aria-hidden>
        {week.days.map((d) => (
          <span key={d.date} className={`flex-1 ${d.date === today ? "font-semibold text-ink" : ""}`}>
            {d.date === today ? "오늘" : WEEKDAY[(new Date(d.date + "T00:00:00").getDay() + 6) % 7]}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[0.75rem] text-mute tabular-nums">
        평균 {fmt(week.avg)}걸음 · 점선은 목표 · 달성 {week.hit}일
      </p>
      <p className="mt-2 text-[0.8125rem]">{week.note}</p>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className="sr-only" htmlFor="steps-today">오늘 걸음 수</label>
        <input
          id="steps-today"
          inputMode="numeric"
          placeholder="오늘 걸음 수"
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/[^0-9.,-]/g, ""))}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3 text-[0.9375rem] tabular-nums"
        />
        <button disabled={!draft} className="min-h-11 rounded-xl bg-ink px-4 text-[0.875rem] font-semibold text-bg disabled:opacity-40">
          저장
        </button>
        {now !== undefined && (
          <button
            type="button"
            onClick={() => {
              const prev = now;
              setLog((l) => {
                const { [today]: _, ...rest } = l;
                return rest;
              });
              toast("오늘 걸음 기록을 지웠어요", { label: "되돌리기", run: () => setLog((l) => ({ ...l, [today]: prev })) });
            }}
            className="min-h-11 rounded-xl px-3 text-[0.8125rem] text-mute hover:bg-panel"
          >
            지우기
          </button>
        )}
      </form>
    </Card>
  );
}
