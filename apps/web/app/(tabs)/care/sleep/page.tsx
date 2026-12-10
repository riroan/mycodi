"use client";
import { useMemo, useState } from "react";
import { bedtimeFor, fmtDuration, fmtMin, prepSchedule, sampleSleepWeek, sleepMinutes, sleepStats, type SleepEntry } from "@mycodi/engine";
import Link from "next/link";
import { CaffeineCard } from "@/components/CaffeineCard";
import { CareNav } from "@/components/CareNav";
import { SleepChart } from "@/components/SleepChart";
import { useToast } from "@/components/Toast";
import { Button, Card, Page, inputCls } from "@/components/ui";
import { useMorningOn, useMorningPrep, useSleepLog } from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";

const FEEL = [
  { v: 1, label: "피곤해요" },
  { v: 2, label: "보통" },
  { v: 3, label: "개운해요" },
] as const;

const TONE = {
  good: "bg-acbg text-ac",
  warn: "bg-panel text-warn",
  info: "bg-panel text-ink",
};

const TIPS = [
  ["잠들기 1시간 전", "폰 밝기를 낮추고 야간 모드. 침대에서는 영상 대신 오디오."],
  ["카페인은 오후 2시까지", "커피 반감기는 5~6시간. 저녁 운동 전 부스터도 조심."],
  ["주말에도 같은 시각에", "주말에 2시간 늦게 자면 월요일이 시차 적응이에요."],
  ["방은 서늘하고 어둡게", "18~20도, 암막 커튼. 덥게 자면 깊은 잠이 줄어요."],
] as const;

export default function SleepPage() {
  const [log, setLog] = useSleepLog();
  const toast = useToast();
  const today = todayStr();
  const [date, setDate] = useState(today);
  const last = useMemo(() => Object.keys(log).sort().pop(), [log]);
  const base: SleepEntry = log[date] ?? (last ? { bed: log[last]!.bed, wake: log[last]!.wake } : { bed: "23:30", wake: "07:00" });
  const [draft, setDraft] = useState<Partial<SleepEntry>>({});
  const e: SleepEntry = { ...base, ...draft };
  const [range, setRange] = useState<14 | 30>(14);
  const week = useMemo(() => sleepStats(log, today, 7), [log, today]);
  const [prep] = useMorningPrep();
  const [morningOn] = useMorningOn();
  // 일어날 시각: 아침 준비를 켜 뒀으면 그 시각, 아니면 최근 평균 기상
  const wakeAt = morningOn ? fmtMin(prepSchedule(prep).wake) : week.avgWake;
  const tonight = wakeAt ? bedtimeFor(wakeAt) : undefined;
  const prev = useMemo(() => sleepStats(log, addDays(today, -7), 7), [log, today]);
  const exists = !!log[date];

  function save() {
    const before = log[date];
    setLog((l) => ({ ...l, [date]: e }));
    setDraft({});
    toast(`${date === today ? "오늘" : `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`} 수면 ${fmtDuration(sleepMinutes(e))} 저장`, {
      label: "되돌리기",
      run: () =>
        setLog((l) => {
          const n = { ...l };
          if (before) n[date] = before;
          else delete n[date];
          return n;
        }),
    });
  }

  const delta = week.avg !== undefined && prev.avg !== undefined && prev.count >= 3 ? week.avg - prev.avg : undefined;

  return (
    <Page title="수면" sub={<CareNav />}>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
        <Card>
          <h2 className="text-[17px] font-bold">{date === today ? "어젯밤" : "그날 밤"} 잠</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="mb-1 block text-[13px] text-mute">잠든 시각</span>
              <input type="time" className={inputCls} value={e.bed} onChange={(x) => x.target.value && setDraft({ ...draft, bed: x.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] text-mute">일어난 시각</span>
              <input type="time" className={inputCls} value={e.wake} onChange={(x) => x.target.value && setDraft({ ...draft, wake: x.target.value })} />
            </label>
          </div>
          <p className="mt-2 text-[14px]">
            <span className="text-mute">잔 시간 </span>
            <span className="font-semibold tabular-nums">{fmtDuration(sleepMinutes(e))}</span>
          </p>
          <div className="mt-3 flex gap-1.5" role="group" aria-label="일어났을 때">
            {FEEL.map((f) => (
              <button
                key={f.v}
                onClick={() => setDraft({ ...draft, feel: e.feel === f.v ? undefined : f.v })}
                aria-pressed={e.feel === f.v}
                className={`min-h-10 flex-1 rounded-xl text-[14px] ${e.feel === f.v ? "bg-ink font-semibold text-bg" : "bg-panel"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <label className="w-[46%] shrink-0">
              <span className="sr-only">일어난 날</span>
              <input
                type="date"
                max={today}
                className={inputCls}
                value={date}
                onChange={(x) => {
                  if (!x.target.value) return;
                  setDate(x.target.value);
                  setDraft({});
                }}
              />
            </label>
            <Button className="flex-1" onClick={save}>
              {exists ? "고치기" : "저장"}
            </Button>
          </div>
          <p className="mt-2 text-[12px] text-mute">날짜는 일어난 날 기준이에요.</p>
          <button
            onClick={() => {
              const before = log;
              setLog((l) => sampleSleepWeek(l, today));
              setDraft({});
              toast("최근 7일 수면을 불러왔어요 (예시)", { label: "되돌리기", run: () => setLog(before) });
            }}
            className="mt-3 min-h-10 w-full rounded-xl border border-line text-[13px] font-semibold"
          >
            워치에서 불러오기 (예시)
          </button>
        </Card>

        <Card>
          <h2 className="text-[17px] font-bold">최근 7일</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div>
              <p className="text-[12px] text-mute">평균</p>
              <p className="text-[24px] font-semibold leading-tight tabular-nums">
                {week.avg !== undefined ? (
                  <>
                    {Math.floor(week.avg / 60)}
                    <span className="text-[13px] text-mute">시간 </span>
                    {week.avg % 60}
                    <span className="text-[13px] text-mute">분</span>
                  </>
                ) : (
                  "—"
                )}
              </p>
              {delta !== undefined && delta !== 0 && (
                <p className="text-[12px] text-mute tabular-nums">
                  지난주보다 {delta > 0 ? "+" : "−"}
                  {Math.abs(delta)}분
                </p>
              )}
            </div>
            <div>
              <p className="text-[12px] text-mute">평균 취침</p>
              <p className="text-[24px] font-semibold leading-tight tabular-nums">{week.avgBed ?? "—"}</p>
              {week.bedSpread !== undefined && week.count >= 3 && <p className="text-[12px] text-mute tabular-nums">±{week.bedSpread}분</p>}
            </div>
            <div>
              <p className="text-[12px] text-mute">부족분</p>
              <p className="text-[24px] font-semibold leading-tight tabular-nums">{week.count ? (week.debt >= 60 ? `${Math.round(week.debt / 6) / 10}h` : `${week.debt}분`) : "—"}</p>
              <p className="text-[12px] text-mute">7시간 30분 기준</p>
            </div>
          </div>
          {week.verdict && (
            <p className={`mt-3 flex items-start gap-2 rounded-2xl p-3 text-[14px] ${TONE[week.verdict.tone]}`}>
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
                {week.verdict.tone === "good" ? <path d="M5 12.5 10 17l9-10" /> : week.verdict.tone === "warn" ? <path d="M12 7v6M12 17h.01" /> : <path d="M12 11v6M12 7h.01" />}
              </svg>
              <span>{week.verdict.text}</span>
            </p>
          )}
          {tonight && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="text-[14px]">
                오늘 밤은 <b className="font-semibold tabular-nums">{tonight.bed}</b>쯤 누우세요
              </p>
              <p className="mt-0.5 text-[12px] text-mute">
                {morningOn ? (
                  <>
                    <Link href="/care/routine" className="underline underline-offset-2">
                      아침 준비
                    </Link>{" "}
                    기상 {wakeAt}
                  </>
                ) : (
                  `최근 평균 기상 ${wakeAt}`
                )}{" "}
                기준 · 잠드는 15분 포함 7시간 30분. 늦어도 {tonight.latest} 전엔 눕기
              </p>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-bold">밤마다 잔 시간</h2>
            <div className="flex gap-1 text-[13px]" role="group" aria-label="기간">
              {([14, 30] as const).map((r) => (
                <button key={r} onClick={() => setRange(r)} aria-pressed={range === r} className={`min-h-8 rounded-full px-2.5 ${range === r ? "bg-ink font-semibold text-bg" : "text-mute hover:bg-panel"}`}>
                  {r}일
                </button>
              ))}
            </div>
          </div>
          <SleepChart log={log} today={today} days={range} />
        </Card>

        <CaffeineCard bed={tonight?.bed ?? "23:30"} className="lg:col-span-2" />

        <Card className="lg:col-span-2">
          <h2 className="text-[17px] font-bold">잘 자는 습관</h2>
          <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TIPS.map(([t, b]) => (
              <li key={t} className="rounded-2xl bg-panel p-3">
                <p className="text-[14px] font-semibold">{t}</p>
                <p className="mt-0.5 text-[13px] text-mute">{b}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
}
