"use client";
import { useMemo, useState } from "react";
import {
  CYCLE_GROUP_LABEL,
  DEFAULT_CYCLES,
  cycleList,
  cycleStatus,
  cyclesIcs,
  type CycleGroup,
} from "@mycodi/engine";
import { CareNav } from "@/components/CareNav";
import { useToast } from "@/components/Toast";
import { CycleRow } from "@/components/CycleRow";
import { MorningCard } from "@/components/Morning";
import { EventCard } from "@/components/EventCard";
import { Button, Card, Page, Sheet, inputCls } from "@/components/ui";
import { useCycles } from "@/lib/data";
import { todayStr } from "@/lib/store";
import { downloadIcs } from "@/lib/calendar";

export default function RoutinePage() {
  const { log, raw, set: setLog, mark, unmark } = useCycles();
  const toast = useToast();
  const today = todayStr();
  const list = useMemo(() => cycleList(log, today), [log, today]);
  const urgent = list.filter((s) => s.state === "overdue" || s.state === "due" || s.state === "soon");
  const never = list.filter((s) => s.state === "never");
  const [edit, setEdit] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const offDefs = DEFAULT_CYCLES.filter((d) => log[d.key]?.off);

  function done(key: string, label: string) {
    const undo = mark(key, today);
    toast(`${label} 기록했어요`, { label: "되돌리기", run: undo });
  }

  const groups = (Object.keys(CYCLE_GROUP_LABEL) as CycleGroup[])
    .map((g) => ({ g, items: list.filter((s) => s.def.group === g && s.state === "ok") }))
    .filter((x) => x.items.length > 0);

  const editDef = DEFAULT_CYCLES.find((d) => d.key === edit);
  const editEntry = edit ? log[edit] : undefined;
  const editStatus = editDef ? cycleStatus(editDef, editEntry, today) : undefined;

  function patch(key: string, p: Partial<{ every: number; off: boolean }>) {
    setLog((l) => ({ ...l, [key]: { done: [], ...l[key], ...p } }));
  }

  return (
    <Page title="관리 주기" sub={<CareNav />}>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        <div className="space-y-3 lg:space-y-5">
          <MorningCard />
          <EventCard />
          <Card>
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <h2 className="text-[1.0625rem] font-bold">챙길 때가 된 것</h2>
              <span className="text-[0.8125rem] text-mute tabular-nums">{urgent.length}개</span>
            </div>
            {urgent.length === 0 ? (
              <p className="py-3 text-[0.875rem] text-mute">
                {list.some((s) => s.last) ? "지금은 다 괜찮아요. 가까워지면 여기에 올라와요." : "아래에서 마지막으로 한 날을 알려 주면 주기를 계산해요."}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {urgent.map((s) => (
                  <CycleRow key={s.def.key} s={s} onDone={() => done(s.def.key, s.def.label)} onOpen={() => setEdit(s.def.key)} />
                ))}
              </ul>
            )}
            {list.some((s) => s.last) && (
              <button
                onClick={() => {
                  downloadIcs(cyclesIcs(log, today), "mycodi-care.ics");
                  toast("캘린더 파일을 만들었어요. 열면 다음 예정일이 들어가요");
                }}
                className="mt-2 min-h-9 text-[0.8125rem] font-semibold text-ac"
              >
                다음 예정일 캘린더에 넣기
              </button>
            )}
          </Card>

          {never.length > 0 && (
            <Card>
              <h2 className="text-[1.0625rem] font-bold">처음 기록하기</h2>
              <ul className="mt-2 divide-y divide-line">
                {never.map((s) => (
                  // 큰 글씨면 이름을 자르지 않고 버튼을 다음 줄로 넘긴다
                  <li key={s.def.key} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2">
                    <button onClick={() => setEdit(s.def.key)} className="min-w-[7.5rem] flex-1 text-left">
                      <span className="block text-[0.9375rem]">{s.def.label}</span>
                      <span className="text-[0.75rem] text-mute">{s.every}일마다</span>
                    </button>
                    <span className="ml-auto flex gap-1">
                    <button onClick={() => setEdit(s.def.key)} className="min-h-11 whitespace-nowrap rounded-2xl px-2.5 text-[0.8125rem] text-mute hover:text-ink">
                      날짜 넣기
                    </button>
                    <button onClick={() => done(s.def.key, s.def.label)} className="min-h-11 whitespace-nowrap rounded-2xl bg-panel px-3 text-[0.8125rem] font-semibold transition hover:bg-line/60">
                      오늘 했어요
                    </button>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-3 lg:space-y-5">
          {groups.map(({ g, items }) => (
            <Card key={g}>
              <h2 className="text-[1.0625rem] font-bold">{CYCLE_GROUP_LABEL[g]}</h2>
              <ul className="mt-1 divide-y divide-line">
                {items.map((s) => (
                  <CycleRow key={s.def.key} s={s} onDone={() => done(s.def.key, s.def.label)} onOpen={() => setEdit(s.def.key)} />
                ))}
              </ul>
            </Card>
          ))}
          {offDefs.length > 0 && (
            <div>
              <button onClick={() => setShowOff(!showOff)} className="min-h-11 text-[0.8125rem] text-mute" aria-expanded={showOff}>
                꺼 둔 항목 {offDefs.length}개 {showOff ? "숨기기" : "보기"}
              </button>
              {showOff && (
                <ul className="flex flex-wrap gap-1.5">
                  {offDefs.map((d) => (
                    <li key={d.key}>
                      <button onClick={() => patch(d.key, { off: false })} className="min-h-9 rounded-full bg-panel px-3 text-[0.8125rem]">
                        {d.label} 다시 켜기
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      <Sheet open={!!editDef} onClose={() => setEdit(null)} title={editDef?.label ?? ""}>
        {editDef && editStatus && (
          <div className="space-y-4">
            <p className="rounded-2xl bg-panel p-3 text-[0.875rem] leading-relaxed">{editDef.tip}</p>
            <div>
              <p className="mb-1.5 text-[0.8125rem] text-mute">며칠마다</p>
              <div className="flex items-center gap-2">
                <button
                  className="h-11 w-11 rounded-2xl bg-panel text-[1.25rem]"
                  onClick={() => patch(editDef.key, { every: Math.max(1, editStatus.every - (editStatus.every > 14 ? 7 : 1)) })}
                  aria-label="주기 줄이기"
                >
                  −
                </button>
                <span className="min-w-20 text-center text-[1.25rem] font-semibold tabular-nums">{editStatus.every}일</span>
                <button
                  className="h-11 w-11 rounded-2xl bg-panel text-[1.25rem]"
                  onClick={() => patch(editDef.key, { every: Math.min(365, editStatus.every + (editStatus.every >= 14 ? 7 : 1)) })}
                  aria-label="주기 늘리기"
                >
                  +
                </button>
                {raw[editDef.key]?.every !== undefined && (
                  <button className="ml-auto min-h-11 px-2 text-[0.8125rem] text-mute" onClick={() => patch(editDef.key, { every: undefined })}>
                    기본값으로
                  </button>
                )}
              </div>
              {editStatus.actual !== undefined && (
                <p className="mt-1.5 text-[0.75rem] text-mute">실제로는 평균 {editStatus.actual}일마다 하고 있어요.</p>
              )}
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[0.8125rem] text-mute">한 날 추가</span>
              <input
                type="date"
                max={today}
                className={inputCls}
                onChange={(e) => {
                  const d = e.target.value;
                  if (d && d <= today) mark(editDef.key, d);
                  e.target.value = "";
                }}
              />
            </label>
            {(editEntry?.done.length ?? 0) > 0 && (
              <div>
                <p className="mb-1 text-[0.8125rem] text-mute">기록</p>
                <ul className="flex flex-wrap gap-1.5">
                  {[...editEntry!.done].reverse().map((d) => (
                    <li key={d}>
                      <button
                        onClick={() => unmark(editDef.key, d)}
                        className="min-h-9 rounded-full bg-panel px-3 text-[0.8125rem] tabular-nums"
                        aria-label={`${d} 기록 지우기`}
                      >
                        {d.slice(2).replaceAll("-", ".")} ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => { patch(editDef.key, { off: true }); setEdit(null); }}>
                이 항목 끄기
              </Button>
              <Button className="flex-1" onClick={() => setEdit(null)}>
                완료
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </Page>
  );
}
