"use client";
import { useState } from "react";
import { EVENT_INFO, TPO_LABEL, parseIcs, planFromCalendar, type CalEntry, type CalGuess } from "@mycodi/engine";
import { Button } from "@/components/ui";
import { useEvents } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";

const DOW = "일월화수목금토";
const label = (d: string) => {
  const dt = new Date(d + "T00:00:00");
  return `${dt.getMonth() + 1}/${dt.getDate()} ${DOW[dt.getDay()]}`;
};

/** 캘린더(.ics 파일) 일정으로 요일별 자리를 채운다 */
export function CalendarImport({ onApply }: { onApply: (g: CalGuess[], addEvents: boolean) => void }) {
  const today = todayStr();
  const [guesses, setGuesses] = useState<CalGuess[] | null>(null);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [err, setErr] = useState("");
  const [events] = useEvents();
  const [addEvents, setAddEvents] = useState(true);

  function load(entries: CalEntry[]) {
    setOff(new Set());
    const g = planFromCalendar(entries, today);
    setGuesses(g);
    setErr(g.length ? "" : "이번 주(오늘부터 7일)에 자리를 알 수 있는 일정이 없어요.");
  }
  async function pickFile(f: File | undefined) {
    if (!f) return;
    try {
      load(parseIcs(await f.text()));
    } catch {
      setErr("파일을 읽지 못했어요. 캘린더 앱에서 내보낸 .ics 파일인지 확인해 주세요.");
    }
  }
  const picked = (guesses ?? []).filter((g) => !off.has(g.entry.date));
  const newEvents = picked.filter((g) => g.event && !events.some((e) => e.date === g.entry.date));

  return (
    <div className="space-y-4">
      <div>
        <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border border-line text-[0.9375rem] font-semibold focus-within:ring-2 focus-within:ring-ac">
          .ics 파일 고르기
          <input type="file" accept=".ics,text/calendar" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
        </label>
      </div>
      {err && <p className="rounded-2xl bg-panel p-3 text-[0.8125rem]">{err}</p>}
      {guesses && guesses.length > 0 && (
        <>
          <p className="text-[0.8125rem] font-semibold">파일에서 찾은 일정 · 바꿀 날을 고르세요</p>
          <ul className="space-y-1.5">
            {guesses.map((g) => {
              const on = !off.has(g.entry.date);
              return (
                <li key={g.entry.date}>
                  <button
                    onClick={() =>
                      setOff((s) => {
                        const n = new Set(s);
                        if (n.has(g.entry.date)) n.delete(g.entry.date);
                        else n.add(g.entry.date);
                        return n;
                      })
                    }
                    aria-pressed={on}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left ${on ? "border-ink" : "border-line opacity-60"}`}
                  >
                    <span className="w-14 shrink-0 text-[0.8125rem] text-mute tabular-nums">{label(g.entry.date)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.875rem] font-semibold">
                        {g.entry.title}
                        {g.entry.time && <span className="ml-1 font-normal text-mute tabular-nums">{g.entry.time}</span>}
                      </span>
                      <span className="block text-[0.75rem] text-mute">
                        → {TPO_LABEL[g.tpo]}
                        {g.event && ` · ${EVENT_INFO[g.event].label} 준비`}
                      </span>
                    </span>
                    <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[0.8125rem] ${on ? "bg-ink text-bg" : "border border-line"}`} aria-hidden>
                      {on ? "✓" : ""}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {newEvents.length > 0 && (
            <label className="flex items-start gap-2 text-[0.8125rem]">
              <input type="checkbox" checked={addEvents} onChange={(e) => setAddEvents(e.target.checked)} className="mt-0.5 size-4 accent-[var(--ac)]" />
              <span>
                중요한 날 {newEvents.length}개({newEvents.map((g) => EVENT_INFO[g.event!].label).join(", ")})도 준비 일정에 넣기
              </span>
            </label>
          )}
          <Button className="w-full" disabled={!picked.length} onClick={() => onApply(picked, addEvents)}>
            {picked.length}일 반영하기
          </Button>
        </>
      )}
    </div>
  );
}

/** 반영할 때 새로 만들 중요한 날 */
export function eventsFrom(g: CalGuess[], existing: { date: string }[]) {
  return g
    .filter((x) => x.event && !existing.some((e) => e.date === x.entry.date))
    .map((x) => ({ id: uid(), kind: x.event!, date: x.entry.date, title: x.entry.title }));
}
