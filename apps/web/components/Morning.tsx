"use client";
import { useEffect, useMemo, useState } from "react";
import { fmtMin, prepNow, prepSchedule, type PrepStep } from "@mycodi/engine";
import { Button, Card, Field, Sheet, inputCls } from "@/components/ui";
import { useMorningOn, useMorningPrep, usePrepLog } from "@/lib/data";
import { todayStr } from "@/lib/store";

const nowMin = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

function useNowMin() {
  const [n, setN] = useState(nowMin);
  useEffect(() => {
    const t = setInterval(() => setN(nowMin()), 30_000);
    return () => clearInterval(t);
  }, []);
  return n;
}

/** 오늘 화면에 띄울 시간대인지: 일어날 시각 1시간 전부터 나간 뒤 30분까지 */
export function useMorningWindow() {
  const [prep, , ready] = useMorningPrep();
  const [on, , ready2] = useMorningOn();
  const now = useNowMin();
  const s = useMemo(() => prepSchedule(prep), [prep]);
  return ready && ready2 && on && now >= s.wake - 60 && now <= s.leave + 30;
}

function PrepSettings({ onClose }: { onClose: () => void }) {
  const [prep, setPrep] = useMorningPrep();
  const [on, setOn] = useMorningOn();
  const s = prepSchedule(prep);
  const setStep = (id: string, f: (x: PrepStep) => PrepStep) => setPrep((p) => ({ ...p, steps: p.steps.map((x) => (x.id === id ? f(x) : x)) }));
  return (
    <div className="space-y-4">
      <Field label="집에서 나갈 시각">
        <input type="time" className={inputCls} value={prep.leaveAt} onChange={(e) => e.target.value && setPrep((p) => ({ ...p, leaveAt: e.target.value }))} />
      </Field>
      <p className="rounded-2xl bg-panel px-3.5 py-2.5 text-[0.875rem]">
        <b className="font-semibold tabular-nums">{fmtMin(s.wake)}</b>에 일어나면 돼요 <span className="text-mute">· 준비 {s.total}분</span>
      </p>
      <ul className="divide-y divide-line">
        {prep.steps.map((x) => (
          <li key={x.id} className="flex items-center gap-2 py-2">
            <button
              onClick={() => setStep(x.id, (y) => ({ ...y, on: !y.on }))}
              aria-pressed={x.on}
              aria-label={`${x.label} ${x.on ? "빼기" : "넣기"}`}
              className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.8125rem] ${x.on ? "bg-ink text-bg" : "border border-line"}`}
            >
              {x.on ? "✓" : ""}
            </button>
            <span className={`min-w-0 flex-1 truncate text-[0.875rem] ${x.on ? "" : "text-mute line-through"}`}>{x.label}</span>
            <button onClick={() => setStep(x.id, (y) => ({ ...y, min: Math.max(1, y.min - 1) }))} className="grid size-9 place-items-center rounded-xl bg-panel" aria-label={`${x.label} 1분 줄이기`}>
              −
            </button>
            <span className="w-11 text-center text-[0.875rem] tabular-nums">{x.min}분</span>
            <button onClick={() => setStep(x.id, (y) => ({ ...y, min: Math.min(60, y.min + 1) }))} className="grid size-9 place-items-center rounded-xl bg-panel" aria-label={`${x.label} 1분 늘리기`}>
              +
            </button>
          </li>
        ))}
      </ul>
      <label className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-line px-3.5">
        <span className="text-[0.875rem]">아침마다 오늘 화면에 띄우기</span>
        <input type="checkbox" className="size-5 accent-[var(--ac)]" checked={on} onChange={(e) => setOn(e.target.checked)} />
      </label>
      <Button className="w-full" onClick={onClose}>
        완료
      </Button>
    </div>
  );
}

/** 아침 준비 타임라인. compact: 오늘 화면용(남은 단계 3개만) */
export function MorningCard({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const [prep, , ready] = useMorningPrep();
  const [log, setLog] = usePrepLog();
  const [editing, setEditing] = useState(false);
  const [expand, setExpand] = useState(false);
  const now = useNowMin();
  const today = todayStr();
  const done = log[today] ?? [];
  const s = useMemo(() => prepSchedule(prep), [prep]);
  const st = prepNow(s, now, done);
  const toggle = (id: string) =>
    setLog((l) => {
      const d = l[today] ?? [];
      // 지난 기록은 2주만 남긴다
      const keep = Object.fromEntries(Object.entries(l).filter(([k]) => k >= new Date(Date.now() - 14 * 864e5).toLocaleDateString("sv-SE")));
      return { ...keep, [today]: d.includes(id) ? d.filter((x) => x !== id) : [...d, id] };
    });
  if (!ready) return null;
  const live = st.state !== "before" && st.state !== "over";
  // 준비 시간이 지나면 시간표는 접어 둔다
  const folded = !compact && st.state === "over" && !expand;
  const rows = compact ? s.rows.filter((r) => !done.includes(r.step.id)).slice(0, 3) : folded ? [] : s.rows;

  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[1.0625rem] font-bold">
          아침 준비 <span className="text-[0.875rem] font-normal text-mute tabular-nums">· {prep.leaveAt} 출발</span>
        </h2>
        <button onClick={() => setEditing(true)} className="min-h-9 text-[0.8125rem] font-semibold text-ac">
          설정
        </button>
      </div>
      <p className={`mb-2.5 text-[0.8125rem] ${st.state === "tight" ? "font-semibold text-warn" : st.state === "ready" ? "font-semibold text-ac" : "text-mute"}`} aria-live="polite">
        {st.text}
      </p>
      {rows.length > 0 && (
        <ol className="space-y-1">
          {rows.map((r) => {
            const isDone = done.includes(r.step.id);
            const cur = live && st.current?.step.id === r.step.id;
            return (
              <li key={r.step.id}>
                <button
                  onClick={() => toggle(r.step.id)}
                  aria-pressed={isDone}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-2.5 text-left transition ${cur ? "bg-acbg" : "hover:bg-panel"}`}
                >
                  <span className="w-11 shrink-0 text-[0.8125rem] tabular-nums text-mute">{fmtMin(r.start)}</span>
                  <span className={`min-w-0 flex-1 truncate text-[0.875rem] ${isDone ? "text-mute line-through" : cur ? "font-semibold" : ""}`}>{r.step.label}</span>
                  <span className="text-[0.75rem] tabular-nums text-mute">{r.step.min}분</span>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.75rem] ${isDone ? "bg-ink text-bg" : "border border-line"}`} aria-hidden>
                    {isDone ? "✓" : ""}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {!compact && st.state === "over" && (
        <button onClick={() => setExpand((v) => !v)} aria-expanded={expand} className="-mt-1 min-h-9 text-[0.8125rem] font-semibold text-ac">
          {expand ? "시간표 접기" : `시간표 보기 · ${s.rows.length}단계`}
        </button>
      )}
      {compact && done.length > 0 && (
        <p className="mt-2 text-[0.75rem] text-mute tabular-nums">
          {done.length}/{s.rows.length} 끝냄
        </p>
      )}
      <Sheet open={editing} onClose={() => setEditing(false)} title="아침 준비">
        <PrepSettings onClose={() => setEditing(false)} />
      </Sheet>
    </Card>
  );
}

