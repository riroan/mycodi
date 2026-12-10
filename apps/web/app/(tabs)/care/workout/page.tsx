"use client";
import { useMemo, useState } from "react";
import {
  GOAL_LABEL,
  WEEKDAY,
  fmtKg,
  formatSets,
  liftKind,
  liftOverview,
  liftStats,
  type LiftLog,
  nextTarget,
  prsOn,
  restFor,
  mondayIndex,
  weeklyPlan,
  workoutKit,
  workoutIcs,
  type Goal,
} from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { downloadIcs } from "@/lib/calendar";
import { ProductCard, ProductDetail } from "@/components/Product";
import { catalogToProduct, type Product } from "@/lib/shop-types";
import { CareNav } from "@/components/CareNav";
import { Button, Card, Page, Seg, Sheet } from "@/components/ui";
import { ConsistencyGrid } from "@/components/ConsistencyGrid";
import { StretchCard } from "@/components/Stretch";
import { RecoveryCard } from "@/components/RecoveryCard";
import { GymCrowdCard } from "@/components/GymCrowd";
import { useCloset, useLiftLog, useWorkoutLog, useWorkoutProfile } from "@/lib/data";
import { LiftSheet } from "@/components/LiftSheet";
import { FormGuideBox } from "@/components/FormGuide";
import { RestTimer, type Rest } from "@/components/RestTimer";
import { Spark } from "@/components/Spark";
import { useToast } from "@/components/Toast";
import { todayStr } from "@/lib/store";

/** 이번 주 월~일 날짜 */
function thisWeek(now = new Date()): string[] {
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayIndex(now.getDay()));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return todayStr(d);
  });
}

function LiftHistoryCard({ lifts, onOpen, className = "" }: { lifts: LiftLog; onOpen: (name: string) => void; className?: string }) {
  const rows = useMemo(() => liftOverview(lifts), [lifts]);
  if (rows.length === 0) return null;
  return (
    <Card className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-[17px] font-bold">종목별 기록</h2>
        <span className="text-[12px] text-mute">{rows.length}종목</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.slice(0, 8).map((r) => (
          <li key={r.name}>
            <button onClick={() => onOpen(r.name)} className="-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-panel">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px]">{r.name}</span>
                <span className="block truncate text-[12px] text-mute tabular-nums">
                  {r.sessions}회 · {r.last.date.slice(5).replace("-", "/")} {formatSets(r.last.sets, r.kind)}
                </span>
              </span>
              {r.series.length > 1 && <Spark values={r.series} className="h-8 w-16 shrink-0" />}
              <span className="w-16 shrink-0 text-right text-[13px] tabular-nums">
                {r.kind === "weight" ? (
                  <>
                    <span className="block font-semibold">{Math.round(r.best)}kg</span>
                    <span className="block text-[11px] text-mute">최고 1RM</span>
                  </>
                ) : (
                  <>
                    <span className="block font-semibold">
                      {r.best}
                      {r.kind === "time" ? "초" : "회"}
                    </span>
                    <span className="block text-[11px] text-mute">최고</span>
                  </>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function WorkoutPage() {
  const [wp, setWp] = useWorkoutProfile();
  const [log, setLog] = useWorkoutLog();
  const [lifts, setLifts] = useLiftLog();
  const [lift, setLift] = useState<string | null>(null);
  // 앞으로 할 날 종목은 기록 대신 자세 미리 보기
  const [guide, setGuide] = useState<string | null>(null);
  const [rest, setRest] = useState<Rest | null>(null);
  /** 종목별 기록에서 연 종목 (오늘 날짜로 기록) */
  const [hist, setHist] = useState<string | null>(null);
  const toast = useToast();
  const [settings, setSettings] = useState(false);
  const [closet] = useCloset();
  const kit = useMemo(() => workoutKit(closet), [closet]);
  const [product, setProduct] = useState<Product | null>(null);
  const plan = useMemo(() => weeklyPlan(wp), [wp]);
  const week = thisWeek();
  const today = todayStr();
  const todayIdx = mondayIndex(new Date().getDay());
  const [sel, setSel] = useState(todayIdx);
  const session = plan.find((s) => s.weekday === sel);
  const next = plan.find((p) => p.weekday > sel) ?? plan[0];
  const doneThisWeek = week.filter((d) => log.done[d]).length;
  const weekStats = useMemo(() => liftStats(lifts, week[0]!, week[6]!), [lifts, week[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  const selDate = week[sel]!;
  const dayLifts = lifts[selDate] ?? {};
  const dayPRs = useMemo(() => new Set(prsOn(lifts, selDate).map((p) => p.name)), [lifts, selDate]);
  const liftPlan = session?.exercises.find((e) => e.name === lift);

  const [calTime, setCalTime] = useState("19:00");
  function exportCal() {
    downloadIcs(workoutIcs(plan, calTime, today), "mycodi-workout.ics");
    toast("캘린더 파일을 만들었어요. 열면 운동 요일이 들어가요");
  }

  function closeLift() {
    setLift(null);
    // 계획한 종목을 모두 목표 세트만큼 기록했으면 완료로 표시
    if (session && !log.done[selDate] && session.exercises.every((e) => (dayLifts[e.name]?.length ?? 0) >= e.sets)) {
      setLog((l) => ({ done: { ...l.done, [selDate]: session.title } }));
      toast("모든 종목을 마쳤어요. 운동 완료로 표시했어요");
    }
  }

  function toggle(date: string, title: string) {
    setLog((l) => {
      const done = { ...l.done };
      if (done[date]) delete done[date];
      else done[date] = title;
      return { done };
    });
  }

  return (
    <Page
      title="운동"
      sub={<CareNav />}
      right={
        <button
          onClick={() => setSettings(true)}
          className="flex min-h-11 items-center rounded-full bg-panel px-3.5 text-sm"
        >
          목표 설정
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-6">
        <div>
          <Card className="mb-3">
            <p className="text-sm text-mute">
              {GOAL_LABEL[wp.goal]} · 주 {wp.daysPerWeek}회 ·{" "}
              {wp.place === "gym" ? "헬스장" : "집"}
            </p>
            <p className="mt-1 text-[32px] font-semibold leading-none tabular-nums">
              {doneThisWeek}
              <span className="text-mute">/{wp.daysPerWeek}</span>
              <span className="ml-2 text-[15px] font-normal text-mute">
                이번 주
              </span>
            </p>
            {weekStats.sets > 0 && (
              <p className="mt-2 text-[13px] text-mute tabular-nums">
                이번 주 {weekStats.sets}세트
                {weekStats.volume > 0 && ` · 볼륨 ${weekStats.volume.toLocaleString()}kg`}
              </p>
            )}
            <ConsistencyGrid done={log.done} today={today} perWeek={wp.daysPerWeek} />
          </Card>

          <ul className="mb-3 grid grid-cols-7 gap-1 lg:mb-0 lg:grid-cols-1 lg:gap-2">
            {week.map((d, i) => {
              const s = plan.find((p) => p.weekday === i);
              const done = !!log.done[d];
              return (
                <li key={d}>
                  <button
                    onClick={() => setSel(i)}
                    aria-pressed={sel === i}
                    className={`flex min-h-16 w-full flex-col items-center justify-center rounded-2xl text-[13px] transition lg:min-h-14 lg:flex-row lg:justify-start lg:gap-4 lg:px-4 lg:text-[15px] ${sel === i ? "bg-ink text-bg" : "bg-card hover:bg-panel"} ${d === today && sel !== i ? "ring-2 ring-ac" : ""}`}
                  >
                    <span className="lg:w-5 lg:font-semibold">
                      {WEEKDAY[i]}
                    </span>
                    <span
                      className={`mt-1 h-2 w-2 rounded-full lg:hidden ${done ? "bg-ac" : s ? (sel === i ? "bg-bg/50" : "bg-ink/25") : "bg-transparent"}`}
                    />
                    <span
                      className={`hidden flex-1 text-left lg:block ${s ? "" : sel === i ? "opacity-80" : "text-mute"}`}
                    >
                      {s ? s.title : "쉬는 날"}
                    </span>
                    {s && (
                      <span
                        className={`hidden text-[13px] lg:block ${done ? `font-semibold ${sel === i ? "" : "text-ac"}` : sel === i ? "opacity-80" : "text-mute"}`}
                      >
                        {done ? "완료" : `${s.exercises.length}종목`}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <LiftHistoryCard lifts={lifts} onOpen={setHist} className="mt-5 hidden lg:block" />
        </div>
        <div className="lg:sticky lg:top-8">
          {session ? (
            <Card>
              <div className="flex items-baseline justify-between">
                <h2 className="text-[20px] font-bold">{session.title}</h2>
                <span className="text-[13px] text-mute">
                  {WEEKDAY[sel]}요일 · {week[sel]}
                </span>
              </div>
              <ol className="mt-3 divide-y divide-line">
                {session.exercises.map((e) => {
                  const done = dayLifts[e.name] ?? [];
                  const kind = liftKind(e.name);
                  const t = nextTarget(lifts, e.name, e, selDate);
                  const full = done.length >= e.sets;
                  const future = selDate > today;
                  return (
                    <li key={e.name}>
                      <button
                        onClick={() => (future ? setGuide(e.name) : setLift(e.name))}
                        className="-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-panel disabled:hover:bg-transparent"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${full ? "bg-ac text-onac" : done.length ? "bg-acbg text-ac" : "bg-panel text-mute"}`}
                          aria-hidden
                        >
                          {full ? "✓" : done.length || ""}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate">{e.name}</span>
                            {e.orig && (
                              <span className="shrink-0 rounded-full bg-panel px-1.5 text-[11px] text-mute" title={`원래: ${e.orig}`}>
                                대체
                              </span>
                            )}
                            {dayPRs.has(e.name) && (
                              <span className="shrink-0 rounded-full bg-acbg px-1.5 text-[11px] font-semibold text-ac">PR</span>
                            )}
                          </span>
                          <span className="block truncate text-[13px] text-mute tabular-nums">
                            {done.length
                              ? formatSets(done, kind)
                              : future
                                ? `${e.sets}세트 × ${e.reps}`
                                : t.weight !== undefined && t.tone !== "start"
                                  ? `목표 ${fmtKg(t.weight)}kg × ${t.reps}회${t.tone === "up" ? " ↑" : t.tone === "down" ? " ↓" : ""}`
                                  : t.tone === "start"
                                    ? `${e.sets}세트 × ${e.reps} · 첫 기록`
                                    : `목표 ${t.reps}${kind === "time" ? "초" : "회"}${t.tone === "up" ? " ↑" : ""}`}
                          </span>
                        </span>
                        <span className="shrink-0 text-[14px] text-mute tabular-nums">
                          {done.length}/{e.sets}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {selDate <= today && Object.keys(dayLifts).length === 0 && (
                <p className="mt-1 text-[12px] text-mute">종목을 누르면 세트를 기록하고, 지난번 기록으로 오늘 목표를 알려 드려요.</p>
              )}
              {session.cardio && (
                <p className="mt-2 rounded-2xl bg-panel p-3 text-[14px]">
                  {session.cardio}
                </p>
              )}
              <Button
                variant={log.done[week[sel]!] ? "ghost" : "accent"}
                className="mt-3 w-full"
                onClick={() => toggle(week[sel]!, session.title)}
                disabled={week[sel]! > today}
              >
                {log.done[week[sel]!]
                  ? "완료 취소"
                  : week[sel]! > today
                    ? "아직 안 된 날"
                    : "운동 완료"}
              </Button>
            </Card>
          ) : (
            <Card>
              <p className="text-[17px] font-bold">쉬는 날</p>
              <p className="mt-1 text-[14px] text-mute">
                가벼운 걷기 20~30분과 스트레칭 정도면 충분합니다.
              </p>
              {next && (
                <button
                  onClick={() => setSel(next.weekday)}
                  className="mt-4 block w-full rounded-2xl bg-panel p-4 text-left transition hover:bg-line/50"
                >
                  <p className="text-[12px] text-mute">
                    다음 운동 · {WEEKDAY[next.weekday]}요일
                  </p>
                  <p className="mt-0.5 font-semibold">{next.title}</p>
                  <p className="mt-1 text-[13px] text-mute">
                    {next.exercises.map((e) => e.name).join(" · ")}
                  </p>
                </button>
              )}
            </Card>
          )}
          {wp.place === "gym" && <GymCrowdCard className="mt-3 lg:mt-5" />}
          <RecoveryCard lifts={lifts} today={today} className="mt-3 lg:mt-5" />
          <StretchCard className="mt-3 lg:mt-5" hint={session ? "운동 끝나고 5분, 다음 날 덜 뻐근해요." : "쉬는 날엔 가볍게 풀어 주면 회복이 빨라요."} />
          <Card className="mt-3 lg:mt-5">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-bold">운동복</h2>
              <span className="text-[12px] text-mute">{kit.filter((k) => k.owned).length}/3 준비됨</span>
            </div>
            <ul className="grid grid-cols-3 gap-2.5 lg:max-w-xl">
              {kit.map((k) => (
                <li key={k.slot} className="min-w-0">
                  {k.owned ? (
                    <div>
                      <ItemThumb item={k.owned} className="aspect-[4/5] w-full" />
                      <p className="mt-1.5 text-[12px] text-mute">{k.label} ✓</p>
                      <p className="truncate text-[13px]">{k.owned.name}</p>
                    </div>
                  ) : k.product ? (
                    <div>
                      <ProductCard compact p={catalogToProduct(k.product)} onOpen={() => setProduct(catalogToProduct(k.product!))} />
                      <p className="mt-0.5 text-[12px] font-semibold text-ac">{k.label} 없음</p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            {kit.some((k) => k.product) && <p className="mt-2 text-[11px] text-mute">예시 상품 · 무신사 연결 전 가상 데이터</p>}
          </Card>
          <LiftHistoryCard lifts={lifts} onOpen={setHist} className="mt-3 lg:hidden" />
        </div>
      </div>
      <p className="mt-4 text-[12px] text-mute">
        처음 2주는 무게보다 자세에 집중하세요. 통증이 있으면 그 운동은 빼고
        진행합니다.
      </p>

      <Sheet
        open={settings}
        onClose={() => setSettings(false)}
        title="운동 목표"
      >
        <div className="space-y-3">
          <Seg
            value={wp.goal}
            options={(Object.keys(GOAL_LABEL) as Goal[]).map((g) => ({
              v: g,
              label: GOAL_LABEL[g],
            }))}
            onChange={(goal) => setWp({ ...wp, goal })}
          />
          <div>
            <p className="mb-1.5 text-[13px] text-mute">일주일에 며칠</p>
            <Seg
              value={wp.daysPerWeek}
              options={[2, 3, 4, 5, 6].map((n) => ({ v: n, label: `${n}일` }))}
              onChange={(daysPerWeek) => setWp({ ...wp, daysPerWeek, weekdays: undefined })}
            />
            <div className="mt-2 grid grid-cols-7 gap-1" role="group" aria-label="운동할 요일">
              {WEEKDAY.map((w, i) => {
                const on = plan.some((p) => p.weekday === i);
                return (
                  <button
                    key={w}
                    aria-pressed={on}
                    onClick={() => {
                      const cur = plan.map((p) => p.weekday);
                      const next = on ? cur.filter((d) => d !== i) : [...cur, i];
                      if (next.length < 2 || next.length > 6) return toast(next.length < 2 ? "최소 이틀은 골라 주세요" : "하루는 쉬는 날로 남겨 두세요");
                      setWp({ ...wp, weekdays: next.sort((a, b) => a - b), daysPerWeek: next.length });
                    }}
                    className={`min-h-10 rounded-xl text-[14px] ${on ? "bg-ink font-semibold text-bg" : "bg-panel text-mute"}`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[12px] text-mute">요일을 눌러 바꿀 수 있어요. 주 3일 이하면 전신 운동이라 하루씩 띄우는 게 회복에 좋아요.</p>
          </div>
          <Seg
            value={wp.place}
            options={[
              { v: "gym", label: "헬스장" },
              { v: "home", label: "집" },
            ]}
            onChange={(place) => setWp({ ...wp, place })}
          />
          <Seg
            value={wp.level}
            options={[
              { v: "beginner", label: "입문" },
              { v: "intermediate", label: "중급" },
            ]}
            onChange={(level) => setWp({ ...wp, level })}
          />
          <div className="rounded-2xl bg-panel p-3">
            <p className="text-[14px] font-semibold">캘린더에 운동 요일 넣기</p>
            <p className="mb-2 text-[12px] text-mute">매주 반복 일정과 30분 전 알림이 들어가요. 요일을 바꾸면 다시 넣어 주세요.</p>
            <div className="flex gap-2">
              <input
                type="time"
                aria-label="운동 시작 시각"
                value={calTime}
                onChange={(e) => setCalTime(e.target.value || "19:00")}
                className="h-11 flex-1 rounded-xl border border-line bg-card px-3 text-ink"
              />
              <Button variant="ghost" className="bg-card" onClick={exportCal}>
                캘린더 파일
              </Button>
            </div>
          </div>
          <Button className="w-full" onClick={() => setSettings(false)}>
            완료
          </Button>
        </div>
      </Sheet>
      {lift === null && hist === null && <RestTimer floating rest={rest} onChange={setRest} onOpen={() => rest?.name && setLift(rest.name)} />}
      <Sheet open={lift !== null} onClose={closeLift} title={lift ?? ""}>
        {lift && liftPlan && (
          <LiftSheet
            key={`${lift}-${selDate}`}
            name={lift}
            plan={liftPlan}
            date={selDate}
            log={lifts}
            setLog={setLifts}
            onPR={(t) => toast(t)}
            rest={rest}
            onRest={setRest}
            restSec={restFor(lift, wp.goal)}
            orig={liftPlan.orig}
            onSwap={(to) => {
              const base = liftPlan.orig ?? liftPlan.name;
              const swaps = { ...(wp.swaps ?? {}) };
              if (to === null || to === base) delete swaps[base];
              else swaps[base] = to;
              setWp({ ...wp, swaps });
              setLift(to ?? base);
              toast(to ? `${base} → ${to}` : `${base}(으)로 되돌렸어요`);
            }}
          />
        )}
      </Sheet>
      <Sheet open={hist !== null} onClose={() => setHist(null)} title={hist ?? ""}>
        {hist && (
          <LiftSheet
            key={`h-${hist}`}
            name={hist}
            plan={plan.flatMap((x) => x.exercises).find((e) => e.name === hist) ?? { sets: 3, reps: wp.goal === "fatloss" ? "12~15" : "8~12" }}
            date={today}
            log={lifts}
            setLog={setLifts}
            onPR={(t) => toast(t)}
            rest={rest}
            onRest={setRest}
            restSec={restFor(hist, wp.goal)}
          />
        )}
      </Sheet>
      <Sheet open={guide !== null} onClose={() => setGuide(null)} title={guide ?? ""}>
        {guide && (
          <>
            <p className="text-[13px] text-mute">아직 할 날이 아니라 기록은 그날 할 수 있어요. 자세를 미리 봐 두세요.</p>
            <FormGuideBox name={guide} defaultOpen />
          </>
        )}
      </Sheet>

      <Sheet wide open={product !== null} onClose={() => setProduct(null)} title="상품 정보">
        {product && <ProductDetail key={product.id} p={product} mock onAdded={() => setProduct(null)} onOpenOther={setProduct} />}
      </Sheet>
    </Page>
  );
}
