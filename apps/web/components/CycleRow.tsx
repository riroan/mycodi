"use client";
import { cycleText, type CycleStatus } from "@mycodi/engine";

const PILL: Record<CycleStatus["state"], string> = {
  overdue: "bg-warn/15 text-warn",
  due: "bg-ac text-onac",
  soon: "bg-acbg text-ac",
  ok: "bg-panel text-mute",
  never: "bg-panel text-mute",
};

/** 주기 안에서 얼마나 왔는지 보여주는 가는 막대 */
function Progress({ s }: { s: CycleStatus }) {
  if (s.since === undefined) return <div className="h-1 rounded-full bg-panel" />;
  const pct = Math.min(100, (s.since / s.every) * 100);
  const over = s.state === "overdue";
  return (
    <div className="h-1 rounded-full bg-panel" aria-hidden>
      <div className={`h-1 rounded-full ${over ? "bg-warn" : s.state === "ok" ? "bg-ink/30" : "bg-ac"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function CycleRow({ s, onDone, onOpen }: { s: CycleStatus; onDone: () => void; onOpen?: () => void }) {
  const doneToday = s.since === 0;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <button onClick={onOpen} disabled={!onOpen} className="min-w-0 flex-1 text-left">
        <span className="flex items-center gap-2">
          <span className="truncate text-[0.9375rem] font-medium">{s.def.label}</span>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold tabular-nums ${doneToday ? "bg-acbg text-ac" : PILL[s.state]}`}>
            {cycleText(s)}
          </span>
        </span>
        <span className="mt-1.5 block">
          <Progress s={s} />
        </span>
        <span className="mt-1 block text-[0.75rem] text-mute tabular-nums">
          {s.every}일마다{s.last ? ` · 마지막 ${s.last.slice(5).replace("-", "/")}` : ""}
        </span>
      </button>
      <button
        onClick={onDone}
        disabled={doneToday}
        className={`min-h-11 shrink-0 rounded-2xl px-3.5 text-[0.875rem] font-semibold transition disabled:opacity-100 ${doneToday ? "bg-panel text-mute" : s.state === "ok" ? "bg-panel" : "bg-ink text-bg"}`}
      >
        {doneToday ? "완료" : "했어요"}
      </button>
    </li>
  );
}

