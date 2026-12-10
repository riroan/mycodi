"use client";
import { useMemo, useState } from "react";
import {
  EVENT_INFO,
  TPO_LABEL,
  addDaysStr,
  eventIcs,
  eventName,
  upcomingEvents,
  type EventKind,
  type EventPlan,
} from "@mycodi/engine";
import { Button, Card, Sheet, inputCls } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useCycles, useEvents } from "@/lib/data";
import { todayStr, uid } from "@/lib/store";

const KINDS = Object.keys(EVENT_INFO) as EventKind[];
const CYCLE_OF: Record<string, string> = {
  cut: "haircut",
  brow: "brow",
  exfoliate: "exfoliate",
  nails: "nails",
};

export function dLabel(n: number) {
  return n === 0 ? "오늘" : n === 1 ? "내일" : `D-${n}`;
}

function md(date: string) {
  const d = new Date(date + "T00:00:00");
  return `${d.getMonth() + 1}/${d.getDate()} (${"일월화수목금토"[d.getDay()]})`;
}

/** 중요한 날(면접·소개팅·하객·촬영)까지 남은 날을 거꾸로 세서 그루밍·옷 준비를 나눠 보여 준다 */
export function EventCard({ className = "" }: { className?: string }) {
  const [events, setEvents] = useEvents();
  const toast = useToast();
  const today = todayStr();
  const plans = useMemo(() => upcomingEvents(events, today), [events, today]);
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<EventKind>("interview");
  const [date, setDate] = useState(addDaysStr(today, 7));
  const [title, setTitle] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const cycles = useCycles();
  const toggle = (id: string, key: string) => {
    // 이발·눈썹·각질·손톱은 관리 주기에도 같이 기록
    const cyc = CYCLE_OF[key];
    const wasDone = events.find((e) => e.id === id)?.done?.includes(key);
    if (cyc) {
      if (wasDone) cycles.unmark(cyc, today);
      else cycles.mark(cyc, today);
    }
    setEvents((list) =>
      list.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              done: e.done?.includes(key)
                ? e.done.filter((k) => k !== key)
                : [...(e.done ?? []), key],
            },
      ),
    );
  };
  const remove = (p: EventPlan) => {
    const prev = events;
    setEvents((list) => list.filter((e) => e.id !== p.event.id));
    toast(`${eventName(p.event)} 일정을 지웠어요`, {
      label: "되돌리기",
      run: () => setEvents(prev),
    });
  };
  const toCalendar = (p: EventPlan) => {
    const blob = new Blob([eventIcs(p)], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mycodi-${p.event.date}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("캘린더 파일을 만들었어요. 열면 준비 알림이 들어가요");
  };
  const save = () => {
    if (date < today) return toast("오늘이나 그 뒤 날짜를 골라 주세요");
    const id = uid();
    // 지난 일정은 정리하고 새 일정 추가
    setEvents((list) => [
      ...list.filter((e) => e.date >= today),
      { id, kind, date, title: title.trim() || undefined },
    ]);
    setOpenId(id);
    setAdding(false);
    setTitle("");
  };

  return (
    <Card className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">중요한 날 준비</h2>
        <button
          onClick={() => setAdding(true)}
          className="text-[13px] font-semibold text-ac"
        >
          + 일정
        </button>
      </div>
      {plans.length === 0 ? (
        <button
          onClick={() => setAdding(true)}
          className="block w-full rounded-2xl bg-panel px-3.5 py-3 text-left"
        >
          <span className="block text-[15px] font-semibold">
            면접·소개팅이 잡혔나요?
          </span>
          <span className="block text-[12px] text-mute">
            날짜만 넣으면 이발은 5일 전, 다림질은 전날처럼 준비를 나눠 드려요
          </span>
        </button>
      ) : (
        <ul className="space-y-2.5">
          {plans.map((p) => {
            const info = EVENT_INFO[p.event.kind];
            const open =
              openId === p.event.id || (openId === null && p === plans[0]);
            return (
              <li key={p.event.id} className="rounded-2xl bg-panel">
                <button
                  onClick={() => setOpenId(open ? "" : p.event.id)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
                >
                  <span className="text-[22px]" aria-hidden>
                    {info.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">
                      {eventName(p.event)}
                    </span>
                    <span className="block text-[12px] text-mute">
                      {md(p.event.date)} · {TPO_LABEL[info.tpo]} 코디 · 준비{" "}
                      {p.pct}%
                    </span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[13px] font-bold tabular-nums ${p.dLeft <= 1 ? "bg-ac text-onac" : "bg-card"}`}
                  >
                    {dLabel(p.dLeft)}
                  </span>
                </button>
                {open && (
                  <div className="px-3.5 pb-3">
                    <div
                      className="mb-3 h-1.5 overflow-hidden rounded-full bg-card"
                      role="progressbar"
                      aria-label="준비한 정도"
                      aria-valuenow={p.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-ac"
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                    <ul className="space-y-1">
                      {p.tasks.map((t) => (
                        <li key={t.key}>
                          <button
                            onClick={() => toggle(p.event.id, t.key)}
                            aria-pressed={t.state === "done"}
                            className="flex w-full items-start gap-3 rounded-xl px-1 py-2 text-left"
                          >
                            <span
                              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 text-[11px] ${t.state === "done" ? "border-ac bg-ac text-onac" : t.state === "later" ? "border-mute/40" : "border-ac"}`}
                              aria-hidden
                            >
                              {t.state === "done" && "✓"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block text-[14px] ${t.state === "done" ? "text-mute line-through" : t.state === "later" ? "" : "font-semibold"}`}
                              >
                                {t.label}
                              </span>
                              <span className="block text-[12px] text-mute">
                                {t.why}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 text-[12px] tabular-nums ${t.state === "today" || t.state === "late" ? "font-semibold text-ac" : "text-mute"}`}
                            >
                              {t.state === "late"
                                ? "놓쳤어요"
                                : t.state === "today"
                                  ? "오늘"
                                  : t.before === 0
                                    ? "당일"
                                    : `${t.before}일 전`}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        onClick={() => toCalendar(p)}
                        className="min-h-9 rounded-full bg-card px-3.5 text-[13px] font-semibold"
                      >
                        캘린더 알림 넣기
                      </button>
                      <button
                        onClick={() => remove(p)}
                        className="min-h-9 text-[13px] text-mute"
                      >
                        일정 지우기
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Sheet
        open={adding}
        onClose={() => setAdding(false)}
        title="중요한 날 추가"
      >
        <div className="space-y-4">
          <div
            className="grid grid-cols-2 gap-2"
            role="group"
            aria-label="어떤 날인가요"
          >
            {KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className={`flex min-h-12 items-center gap-2 rounded-2xl px-3 text-[15px] ${kind === k ? "bg-ink text-bg font-semibold" : "bg-panel"}`}
              >
                <span aria-hidden>{EVENT_INFO[k].icon}</span>
                {EVENT_INFO[k].label}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="mb-1 block text-[13px] text-mute">날짜</span>
            <input
              type="date"
              className={inputCls}
              value={date}
              min={today}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] text-mute">
              이름 (선택)
            </span>
            <input
              className={inputCls}
              value={title}
              maxLength={30}
              placeholder={`예: ○○회사 ${EVENT_INFO[kind].label}`}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <p className="text-[13px] text-mute">
            그날 코디는 이번 주 코디에서 {TPO_LABEL[EVENT_INFO[kind].tpo]}{" "}
            코디로 맞춰 둘게요.
          </p>
          <Button className="w-full" onClick={save}>
            추가
          </Button>
        </div>
      </Sheet>
    </Card>
  );
}
