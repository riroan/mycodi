"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  HAIR_STYLES,
  WEEKDAY,
  bodyTrend,
  cycleList,
  fmtDuration,
  sleepMinutes,
  sleepStats,
  mondayIndex,
  nextCut,
  skinPlan,
  weeklyPlan,
  type Weather,
} from "@mycodi/engine";
import { CareNav } from "@/components/CareNav";
import { Spark } from "@/components/Spark";
import { CycleRow } from "@/components/CycleRow";
import { Insights } from "@/components/Insights";
import { FuelCard } from "@/components/FuelCard";
import { StepsCard } from "@/components/StepsCard";
import { GoalsCard } from "@/components/GoalsCard";
import { SkinCondition } from "@/components/SkinCondition";
import { useToast } from "@/components/Toast";
import { HairArt } from "@/components/HairArt";
import { Card, Page } from "@/components/ui";
import {
  useBodyLog,
  useCycles,
  useSleepLog,
  useHair,
  useProfile,
  useSkinLog,
  useSkinProducts,
  useSkinType,
  useWearLog,
  useWorkoutLog,
  useWorkoutProfile,
} from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";
import { loadForecastOnce } from "@/lib/weather";

function Ring({ done, total }: { done: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden>
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".15"
        strokeWidth="8"
      />
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke="var(--ac)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        style={{ transition: "stroke-dashoffset .5s ease" }}
      />
    </svg>
  );
}

function Check({
  on,
  label,
  sub,
  onClick,
  disabled,
}: {
  on: boolean;
  label: string;
  sub?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-3.5 text-left transition ${on ? "bg-acbg" : "bg-panel hover:bg-line/60"} disabled:opacity-50`}
    >
      <span
        className={`grid size-6 shrink-0 place-items-center rounded-full border-2 text-[12px] font-bold transition ${on ? "border-ac bg-ac text-onac" : "border-mute/40"}`}
        aria-hidden
      >
        {on && "✓"}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] font-semibold ${on ? "text-ac" : ""}`}
        >
          {label}
        </span>
        {sub && (
          <span className="block truncate text-[12px] text-mute">{sub}</span>
        )}
      </span>
    </button>
  );
}

/** 작은 추이선 (축 없음). 값은 대시보드에서 숫자로 따로 보여 준다. */
function WeekDots({
  days,
  isDone,
  today,
}: {
  days: string[];
  isDone: (d: string) => boolean;
  today: string;
}) {
  return (
    <div className="flex justify-between gap-1">
      {days.map((d, i) => (
        <div key={d} className="flex flex-1 flex-col items-center gap-1">
          <span
            className={`size-2.5 rounded-full ${isDone(d) ? "bg-ac" : d === today ? "ring-2 ring-ac/40 bg-transparent" : "bg-line"}`}
          />
          <span
            className={`text-[10px] ${d === today ? "font-semibold text-ink" : "text-mute"}`}
          >
            {WEEKDAY[i]}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CareHome() {
  const cycles = useCycles();
  const [sleep, setSleep] = useSleepLog();
  const toast = useToast();
  const today = todayStr();
  const [skin] = useSkinType();
  const [products] = useSkinProducts();
  const [skinLog, setSkinLog] = useSkinLog();
  const [hair] = useHair();
  const [wp] = useWorkoutProfile();
  const [wlog, setWlog] = useWorkoutLog();
  const [wear] = useWearLog();
  const [body] = useBodyLog();
  const [me] = useProfile();
  const [weather, setWeather] = useState<Weather | undefined>();

  useEffect(() => {
    loadForecastOnce()
      .then((f) => setWeather(f.today))
      .catch(() => undefined);
  }, []);

  const plan = useMemo(
    () => skinPlan(skin, products, weather),
    [skin, products, weather],
  );
  const sessions = useMemo(() => weeklyPlan(wp), [wp]);
  const dow = mondayIndex(new Date().getDay());
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - dow));
  const session = sessions.find((s) => s.weekday === dow);
  const nextSession = sessions.find((s) => s.weekday > dow) ?? sessions[0];

  const bt = useMemo(
    () =>
      bodyTrend(body, "weight", today, { goal: wp.goal, height: me.height }),
    [body, today, wp.goal, me.height],
  );
  const spark = bt.points.filter((p) => p.date > addDays(today, -30));
  const style = HAIR_STYLES.find((s) => s.key === hair.styleKey);
  const cut = style
    ? nextCut(hair.lastCutOn, style.cycleWeeks, today)
    : undefined;

  const t = skinLog[today] ?? {};
  const setSkin = (k: "am" | "pm") =>
    setSkinLog((l) => ({
      ...l,
      [today]: { ...l[today], [k]: !l[today]?.[k] },
    }));
  const workoutDone = !!wlog.done[today];
  const toggleWorkout = () =>
    setWlog((l) => {
      const done = { ...l.done };
      if (done[today]) delete done[today];
      else done[today] = session?.title ?? "운동";
      return { done };
    });

  const dueCycles = cycleList(cycles.log, today).filter(
    (c) => c.state === "overdue" || c.state === "due",
  );
  const todo: { label: string; done: boolean }[] = [
    { label: "아침 스킨케어", done: !!t.am },
    { label: "저녁 스킨케어", done: !!t.pm },
    ...(session ? [{ label: session.title, done: workoutDone }] : []),
    { label: "착용 기록", done: !!wear[today] },
    ...(Object.keys(sleep).length
      ? [{ label: "수면 기록", done: !!sleep[today] }]
      : []),
    ...dueCycles.map((c) => ({ label: c.def.label, done: false })),
  ];
  const tasks = todo.map((x) => x.done);
  const doneCount = tasks.filter(Boolean).length;

  let skinStreak = 0;
  for (
    let d = t.am || t.pm ? today : addDays(today, -1);
    skinLog[d]?.am || skinLog[d]?.pm;
    d = addDays(d, -1)
  )
    skinStreak++;
  const workoutsThisWeek = week.filter((d) => wlog.done[d]).length;

  const hour = new Date().getHours();
  const greet =
    hour < 11
      ? "좋은 아침이에요"
      : hour < 18
        ? "오늘도 잘 챙기고 있어요"
        : "하루 마무리할 시간";

  return (
    <Page title="관리" sub={<CareNav />}>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
        <Card className="flex items-center gap-4 lg:col-span-2">
          <div className="relative">
            <Ring done={doneCount} total={tasks.length} />
            <span className="absolute inset-0 grid place-items-center text-[17px] font-bold tabular-nums">
              {doneCount}/{tasks.length}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] text-mute">{greet}</p>
            <p className="text-[20px] font-bold leading-snug">
              {doneCount === tasks.length
                ? "오늘 할 일을 모두 끝냈어요"
                : `오늘 할 일 ${tasks.length - doneCount}개 남았어요`}
            </p>
            {skinStreak > 1 && (
              <p className="mt-0.5 text-[13px] text-ac">
                스킨케어 {skinStreak}일 연속
              </p>
            )}
            {doneCount < tasks.length && (
              <p className="mt-1 truncate text-[13px] text-mute">
                남은 것:{" "}
                {todo
                  .filter((x) => !x.done)
                  .map((x) => x.label)
                  .join(" · ")}
              </p>
            )}
          </div>
          <Link
            href="/report"
            aria-label="주간 리포트"
            className="ml-auto flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-panel text-[13px] font-medium transition hover:bg-line/60 sm:self-center sm:px-3.5"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
            <span className="hidden sm:inline">주간 리포트</span>
          </Link>
        </Card>

        <Insights className="lg:col-span-2" />

        <div className="grid grid-cols-1 gap-3 lg:col-span-2 lg:block lg:columns-2 lg:gap-5 lg:[&>*]:mb-5 [&>*]:break-inside-avoid">
          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">스킨케어</h2>
              <Link href="/care/skin" className="text-[13px] text-mute">
                루틴 보기 →
              </Link>
            </div>
            <div className="space-y-2">
              <Check
                on={!!t.am}
                label="아침 루틴"
                sub={plan.am
                  .map((s) => s.product?.name ?? s.suggestion)
                  .join(" → ")}
                onClick={() => setSkin("am")}
              />
              <Check
                on={!!t.pm}
                label="저녁 루틴"
                sub={plan.pm
                  .map((s) => s.product?.name ?? s.suggestion)
                  .join(" → ")}
                onClick={() => setSkin("pm")}
              />
            </div>
            <div className="mt-3">
              <p className="mb-1.5 text-[13px] text-mute">오늘 피부 상태</p>
              <SkinCondition compact />
            </div>
            {plan.todayTips[0] && (
              <p className="mt-3 rounded-2xl border border-line px-3 py-2.5 text-[13px]">
                💧 {plan.todayTips[0]}
              </p>
            )}
            {plan.conflicts.length > 0 && (
              <p className="mt-2 text-[13px] text-warn">
                {plan.conflicts[0]!.session} 성분 겹침:{" "}
                {plan.conflicts[0]!.conflict.fix}
              </p>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">운동</h2>
              <Link href="/care/workout" className="text-[13px] text-mute">
                이번 주 계획 →
              </Link>
            </div>
            {session ? (
              <Check
                on={workoutDone}
                label={session.title}
                sub={session.exercises.map((e) => e.name).join(" · ")}
                onClick={toggleWorkout}
              />
            ) : (
              <div className="rounded-2xl bg-panel px-3.5 py-3">
                <p className="text-[15px] font-semibold">오늘은 쉬는 날</p>
                {nextSession && (
                  <p className="mt-0.5 text-[12px] text-mute">
                    다음: {WEEKDAY[nextSession.weekday]}요일 {nextSession.title}
                  </p>
                )}
              </div>
            )}
            <div className="mt-4">
              <div className="mb-2 flex items-baseline justify-between text-[13px]">
                <span className="text-mute">이번 주</span>
                <span className="font-semibold tabular-nums">
                  {workoutsThisWeek}/{wp.daysPerWeek}회
                </span>
              </div>
              <WeekDots
                days={week}
                isDone={(d) => !!wlog.done[d]}
                today={today}
              />
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">헤어</h2>
              <Link href="/care/hair" className="text-[13px] text-mute">
                스타일 추천 →
              </Link>
            </div>
            {style ? (
              <div className="flex items-center gap-4">
                <HairArt
                  style={style.key}
                  className="size-20 shrink-0 rounded-2xl bg-panel"
                />
                <div className="min-w-0">
                  <p
                    className={`text-[22px] font-bold tabular-nums leading-none ${cut && cut.daysLeft <= 0 ? "text-warn" : ""}`}
                  >
                    {cut
                      ? cut.daysLeft > 0
                        ? `D-${cut.daysLeft}`
                        : "D-day"
                      : "D-?"}
                  </p>
                  <p className="text-[15px] font-semibold">{style.name}</p>
                  <p className="text-[13px] text-mute">
                    {cut
                      ? cut.daysLeft > 0
                        ? `${cut.due} 커트 예정 · ${style.cycleWeeks}주 주기`
                        : "커트할 때가 됐어요"
                      : "마지막 커트 날짜를 넣으면 알려 드려요"}
                  </p>
                </div>
              </div>
            ) : (
              <Link
                href="/care/hair"
                className="block rounded-2xl bg-panel px-3.5 py-3"
              >
                <p className="text-[15px] font-semibold">
                  얼굴형에 맞는 스타일 고르기
                </p>
                <p className="text-[12px] text-mute">
                  고르면 다음 커트 시점을 알려 드려요
                </p>
              </Link>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">수면</h2>
              <Link href="/care/sleep" className="text-[13px] text-mute">
                기록 보기 →
              </Link>
            </div>
            {(() => {
              const st = sleepStats(sleep, today, 7);
              const lastKey = Object.keys(sleep).sort().pop();
              const tonight = sleep[today];
              const series = Array.from(
                { length: 14 },
                (_, i) => sleep[addDays(today, i - 13)],
              )
                .filter(Boolean)
                .map((e) => sleepMinutes(e!));
              return (
                <>
                  {st.avg !== undefined && (
                    <div className="mb-3 flex items-end gap-4">
                      <div className="shrink-0">
                        <p className="text-[12px] text-mute">7일 평균</p>
                        <p className="text-[24px] font-semibold leading-tight tabular-nums">
                          {fmtDuration(st.avg)}
                        </p>
                      </div>
                      {series.length > 1 && <Spark values={series} />}
                    </div>
                  )}
                  {tonight ? (
                    <Link
                      href="/care/sleep"
                      className="block rounded-2xl bg-acbg px-3.5 py-3 text-ac"
                    >
                      <p className="text-[14px] font-semibold">
                        어젯밤 {fmtDuration(sleepMinutes(tonight))} 잤어요
                      </p>
                      <p className="text-[12px] tabular-nums">
                        {tonight.bed} → {tonight.wake}
                      </p>
                    </Link>
                  ) : lastKey ? (
                    <button
                      onClick={() => {
                        const e = {
                          bed: sleep[lastKey]!.bed,
                          wake: sleep[lastKey]!.wake,
                        };
                        setSleep((l) => ({ ...l, [today]: e }));
                        toast(
                          `어젯밤 ${fmtDuration(sleepMinutes(e))} 기록했어요`,
                          {
                            label: "되돌리기",
                            run: () =>
                              setSleep((l) => {
                                const n = { ...l };
                                delete n[today];
                                return n;
                              }),
                          },
                        );
                      }}
                      className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-panel px-3.5 text-left transition hover:bg-line/60"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">
                          어젯밤도 비슷하게 잤어요
                        </span>
                        <span className="block text-[12px] text-mute tabular-nums">
                          {sleep[lastKey]!.bed} → {sleep[lastKey]!.wake} 그대로
                          기록 · 다르면 기록 보기에서
                        </span>
                      </span>
                    </button>
                  ) : (
                    <Link
                      href="/care/sleep"
                      className="block rounded-2xl bg-panel px-3.5 py-3"
                    >
                      <p className="text-[14px] font-semibold">
                        수면 기록 시작하기
                      </p>
                      <p className="mt-0.5 text-[12px] text-mute">
                        잠든·일어난 시각만 넣으면 평균과 규칙성을 봐 드려요
                      </p>
                    </Link>
                  )}
                </>
              );
            })()}
          </Card>

          <Card>
            <div className="mb-1 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">관리 주기</h2>
              <Link href="/care/routine" className="text-[13px] text-mute">
                전체 보기 →
              </Link>
            </div>
            {(() => {
              const list = cycleList(cycles.log, today);
              const urgent = list
                .filter(
                  (s) =>
                    s.state === "overdue" ||
                    s.state === "due" ||
                    s.state === "soon",
                )
                .slice(0, 3);
              const next = list.find((s) => s.state === "ok");
              if (urgent.length)
                return (
                  <ul className="divide-y divide-line">
                    {urgent.map((s) => (
                      <CycleRow
                        key={s.def.key}
                        s={s}
                        onDone={() =>
                          toast(`${s.def.label} 기록했어요`, {
                            label: "되돌리기",
                            run: cycles.mark(s.def.key, today),
                          })
                        }
                      />
                    ))}
                  </ul>
                );
              return (
                <Link
                  href="/care/routine"
                  className="mt-2 block rounded-2xl bg-panel px-3.5 py-3"
                >
                  <p className="text-[14px] font-semibold">
                    {next
                      ? "지금 챙길 건 없어요"
                      : "이발·손톱·눈썹 주기 기록하기"}
                  </p>
                  <p className="mt-0.5 text-[12px] text-mute">
                    {next
                      ? `다음: ${next.def.label} · ${next.left}일 남음`
                      : "마지막으로 한 날만 넣으면 때 되면 알려 드려요"}
                  </p>
                </Link>
              );
            })()}
          </Card>

          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">몸</h2>
              <Link href="/care/body" className="text-[13px] text-mute">
                {body[today] ? "기록 보기 →" : "오늘 기록하기 →"}
              </Link>
            </div>
            {bt.latest ? (
              <div className="flex items-end gap-4">
                <div className="shrink-0">
                  <p className="text-[12px] text-mute">7일 평균</p>
                  <p className="text-[26px] font-bold tabular-nums leading-tight">
                    {bt.latest.smooth}
                    <span className="text-[14px] font-semibold text-mute">
                      kg
                    </span>
                  </p>
                  <p className="text-[13px] tabular-nums text-mute">
                    {bt.weekChange !== undefined
                      ? `지난주보다 ${bt.weekChange > 0 ? "+" : ""}${bt.weekChange}kg`
                      : `${bt.points.length}일 기록`}
                  </p>
                </div>
                {spark.length > 1 && (
                  <Spark values={spark.map((p) => p.smooth)} />
                )}
              </div>
            ) : (
              <Link
                href="/care/body"
                className="block rounded-2xl bg-panel px-3.5 py-3"
              >
                <p className="text-[15px] font-semibold">
                  몸무게 기록 시작하기
                </p>
                <p className="text-[12px] text-mute">
                  운동 목표에 맞는 속도인지 알려 드려요
                </p>
              </Link>
            )}
            {bt.verdict && bt.latest && (
              <p className="mt-3 text-[13px]">{bt.verdict.text}</p>
            )}
          </Card>

          <FuelCard />
          <StepsCard />
          <GoalsCard />

          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold">오늘 입은 옷</h2>
              <Link href="/history" className="text-[13px] text-mute">
                착용 기록 →
              </Link>
            </div>
            {wear[today] ? (
              <Check
                on
                label={wear[today]!.title || "오늘의 코디"}
                sub="기록했어요"
              />
            ) : (
              <Link
                href="/today"
                className="flex min-h-14 items-center gap-3 rounded-2xl bg-panel px-3.5"
              >
                <span
                  className="grid size-6 place-items-center rounded-full border-2 border-mute/40"
                  aria-hidden
                />
                <span>
                  <span className="block text-[15px] font-semibold">
                    오늘의 코디 고르기
                  </span>
                  <span className="text-[12px] text-mute">
                    날씨에 맞춰 추천해 드려요
                  </span>
                </span>
              </Link>
            )}
            <div className="mt-4">
              <p className="mb-2 text-[13px] text-mute">이번 주 기록</p>
              <WeekDots days={week} isDone={(d) => !!wear[d]} today={today} />
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
