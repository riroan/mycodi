"use client";
import { MISSION_KIND, MISSIONS, dailyMission, missionStreak, type MissionLog } from "@mycodi/engine";
import { useToast } from "@/components/Toast";
import { Card } from "@/components/ui";
import { useTodayAlertsOff } from "@/lib/data";
import { addDays, todayStr, useStored } from "@/lib/store";

/** 오늘의 한 끗: 하루 하나 작은 미션과 연속 기록 */
export function MissionCard({ className = "" }: { className?: string }) {
  const [log, setLog] = useStored<MissionLog>("missionLog", {});
  const [skip, setSkip] = useStored<{ date: string; n: number }>("missionSkip", { date: "", n: 0 });
  const toast = useToast();
  const today = todayStr();
  const doneKey = log[today];
  const n = skip.date === today ? skip.n : 0;
  const m = doneKey ? (MISSIONS.find((x) => x.key === doneKey) ?? dailyMission(today, log, n)) : dailyMission(today, log, n);
  const streak = missionStreak(log, today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const [off] = useTodayAlertsOff();
  if (off.includes("mission")) return null;

  function done() {
    const next = { ...log, [today]: m.key };
    setLog((l) => ({ ...l, [today]: m.key }));
    const s = missionStreak(next, today);
    const undo = (l: MissionLog) => {
      if (l[today] !== m.key) return l;
      const { [today]: _, ...rest } = l;
      return rest;
    };
    toast(s >= 2 ? `${s}일째 이어가는 중이에요` : "오늘의 한 끗 완료", { label: "되돌리기", run: () => setLog(undo) });
  }

  return (
    <Card className={className}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-mute">
            오늘의 한 끗 · <span className="font-semibold text-ac">{MISSION_KIND[m.kind]}</span>
          </p>
          <p className={`mt-0.5 text-[16px] font-bold ${doneKey ? "text-mute line-through decoration-2" : ""}`}>{m.title}</p>
          <p className="mt-1 text-[13px] text-mute">{m.how}</p>
        </div>
        <div className="shrink-0 text-right" aria-label={`연속 ${streak}일`}>
          <p className="text-[22px] font-bold tabular-nums leading-none">{streak}</p>
          <p className="text-[11px] text-mute">일 연속</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        {doneKey ? (
          <p className="text-[14px] font-semibold text-ac">했어요 ✓ 내일 또 만나요</p>
        ) : (
          <>
            <button onClick={done} className="min-h-10 rounded-full bg-ac px-4 text-[14px] font-semibold text-onac">
              했어요
            </button>
            <button onClick={() => setSkip({ date: today, n: n + 1 })} className="min-h-10 rounded-full px-3 text-[13px] text-mute hover:bg-panel">
              다른 미션
            </button>
          </>
        )}
        <ol className="ml-auto flex gap-1" aria-label="최근 7일">
          {week.map((d) => (
            <li key={d} title={d} className={`size-2.5 rounded-full ${log[d] ? "bg-ac" : d === today ? "border border-ac" : "bg-line"}`}>
              <span className="sr-only">
                {d} {log[d] ? "완료" : "안 함"}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
