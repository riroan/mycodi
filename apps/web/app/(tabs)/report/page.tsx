"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  WEEKDAY,
  fuelTargets,
  latestWeight,
  liftKind,
  weekStart,
  weeklyReport,
  type ReportInput,
  type WeeklyReport,
} from "@mycodi/engine";
import { ItemThumb } from "@/components/ItemThumb";
import { Insights } from "@/components/Insights";
import { MonthRecapCard } from "@/components/MonthRecap";
import { won } from "@/components/Product";
import { Card, Page } from "@/components/ui";
import {
  useBodyLog,
  useCloset,
  useCycles,
  useLiftLog,
  useSkinLog,
  useSleepLog,
  useFuelLog,
  useStretchLog,
  useStepLog,
  useRunLog,
  useGoals,
  useProfile,
  useWearLog,
  useWorkoutLog,
  useWorkoutProfile,
} from "@/lib/data";
import { addDays, todayStr } from "@/lib/store";
import { shareReport } from "@/lib/share-report";
import { useToast } from "@/components/Toast";

const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;

function rangeLabel(r: WeeklyReport): string {
  const sameMonth = r.start.slice(5, 7) === r.end.slice(5, 7);
  return `${md(r.start)} – ${sameMonth ? `${Number(r.end.slice(8))}일` : md(r.end)}`;
}

function Dot({
  on,
  future,
  label,
}: {
  on: boolean;
  future: boolean;
  label: string;
}) {
  return (
    <span className="flex h-9 items-center justify-center" title={label}>
      {future ? (
        <span
          className="h-1 w-3 rounded-full bg-line"
          role="img"
          aria-label={`${label}: 아직`}
        />
      ) : on ? (
        <span
          className="flex h-6 w-6 items-center justify-center rounded-full bg-ac text-onac"
          role="img"
          aria-label={`${label}: 했음`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M5 12.5 10 17l9-10" />
          </svg>
        </span>
      ) : (
        <span
          className="h-6 w-6 rounded-full border-2 border-line"
          role="img"
          aria-label={`${label}: 안 함`}
        />
      )}
    </span>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[0.75rem] text-mute">{label}</p>
      <p className="mt-0.5 text-[1.5rem] font-semibold leading-tight tabular-nums">
        {value}
      </p>
      {sub && <p className="text-[0.75rem] text-mute">{sub}</p>}
    </div>
  );
}

function SectionHead({
  title,
  href,
  more,
}: {
  title: string;
  href?: string;
  more?: string;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-2">
      <h2 className="text-[1.0625rem] font-bold">{title}</h2>
      {href && (
        <Link href={href} className="text-[0.8125rem] text-mute hover:text-ink">
          {more ?? "자세히"} ›
        </Link>
      )}
    </div>
  );
}

export default function ReportPage() {
  const today = todayStr();
  const thisWeek = weekStart(today);
  const [start, setStart] = useState(thisWeek);
  const [wear] = useWearLog();
  const [skin] = useSkinLog();
  const [wlog] = useWorkoutLog();
  const [wp] = useWorkoutProfile();
  const [lifts] = useLiftLog();
  const [body] = useBodyLog();
  const [closet] = useCloset();
  const { log: cycles } = useCycles();
  const [sleep] = useSleepLog();
  const [fuel] = useFuelLog();
  const [stretch] = useStretchLog();
  const [steps] = useStepLog();
  const [runs] = useRunLog();
  const [goals] = useGoals();
  const [me] = useProfile();
  const toast = useToast();
  const [sharing, setSharing] = useState(false);

  const input: ReportInput = useMemo(
    () => ({
      wear,
      skin,
      workoutDone: wlog.done,
      workoutTarget: wp.daysPerWeek,
      lifts,
      body,
      closet,
      cycles,
      sleep,
      fuel,
      stretch,
      proteinTarget: fuelTargets(latestWeight(body, me.weight), wp.goal)
        .protein,
      goals,
      steps,
      runs,
    }),
    [
      wear,
      skin,
      wlog,
      wp.daysPerWeek,
      wp.goal,
      lifts,
      body,
      closet,
      cycles,
      sleep,
      fuel,
      stretch,
      me.weight,
      goals,
      steps,
      runs,
    ],
  );
  const r = useMemo(
    () => weeklyReport(input, start, today),
    [input, start, today],
  );
  const prev = useMemo(
    () => weeklyReport(input, addDays(start, -7), today),
    [input, start, today],
  );
  const delta =
    r.elapsed === 7 || start === thisWeek ? r.score - prev.score : undefined;
  const isThis = start === thisWeek;
  const empty = r.elapsed === 0 || (r.score === 0 && r.spend.total === 0);

  const rows: {
    label: string;
    on: (d: WeeklyReport["days"][number]) => boolean;
  }[] = [
    { label: "코디 기록", on: (d) => d.wore },
    { label: "피부 아침", on: (d) => d.am },
    { label: "피부 저녁", on: (d) => d.pm },
    { label: "운동", on: (d) => !!d.workout || d.sets > 0 },
    { label: "몸무게", on: (d) => d.weight !== undefined },
    { label: "수면", on: (d) => d.slept !== undefined },
  ];

  return (
    <Page
      title="주간 리포트"
      right={
        <button
          disabled={sharing || r.elapsed === 0}
          onClick={async () => {
            setSharing(true);
            try {
              const how = await shareReport(r, rangeLabel(r));
              if (how === "downloaded") toast("이미지로 저장했어요");
            } catch {
              toast("이미지를 만들지 못했어요");
            } finally {
              setSharing(false);
            }
          }}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-panel px-3.5 text-sm disabled:opacity-40"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
          </svg>
          {sharing ? "만드는 중" : "공유"}
        </button>
      }
      sub={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStart(addDays(start, -7))}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-panel text-[1.125rem]"
            aria-label="지난주"
          >
            ‹
          </button>
          <div className="min-w-0 flex-1 text-center lg:flex-none lg:px-4">
            <p className="text-[1rem] font-semibold tabular-nums">
              {rangeLabel(r)}
            </p>
            <p className="text-[0.75rem] text-mute">
              {isThis
                ? `이번 주 · ${r.elapsed}일째`
                : start === addDays(thisWeek, -7)
                  ? "지난주"
                  : `${Math.round((Date.parse(thisWeek) - Date.parse(start)) / 6048e5)}주 전`}
            </p>
          </div>
          <button
            onClick={() => setStart(addDays(start, 7))}
            disabled={isThis}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-panel text-[1.125rem] disabled:opacity-30"
            aria-label="다음 주"
          >
            ›
          </button>
          {!isThis && (
            <button
              onClick={() => setStart(thisWeek)}
              className="ml-1 min-h-11 rounded-full px-3 text-[0.8125rem] text-mute hover:text-ink"
            >
              이번 주로
            </button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-5">
        <Card>
          <p className="text-[0.8125rem] text-mute">자기관리 점수</p>
          <div className="mt-1 flex items-end gap-3">
            <p className="text-[3.5rem] font-bold leading-none tracking-[-0.03em] tabular-nums">
              {r.score}
            </p>
            <p className="pb-1.5 text-[0.9375rem] text-mute">/ 100</p>
            {delta !== undefined && prev.score > 0 && delta !== 0 && (
              <p
                className={`mb-1.5 ml-auto rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold tabular-nums ${delta > 0 ? "bg-acbg text-ac" : "bg-panel text-mute"}`}
              >
                지난주보다 {delta > 0 ? "+" : ""}
                {delta}
              </p>
            )}
          </div>
          <ul className="mt-4 space-y-2.5">
            {r.parts.map((p) => (
              <li key={p.key}>
                <div className="flex items-baseline justify-between text-[0.8125rem]">
                  <span>{p.label}</span>
                  <span className="text-mute tabular-nums">
                    {p.got}/{p.max}
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-panel">
                  <div
                    className="h-1.5 rounded-full bg-ink"
                    style={{ width: `${(p.got / p.max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.6875rem] text-mute">
            {isThis
              ? "지난 날만큼만 목표를 나눠 계산해요. 주 초반이라도 공정하게."
              : "운동·피부·코디·몸 기록을 얼마나 꾸준히 했는지로 매겨요."}
          </p>
          {r.highlights.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {r.highlights.map((h) => (
                <li
                  key={h}
                  className="rounded-full bg-acbg px-3 py-1.5 text-[0.8125rem] font-medium text-ac"
                >
                  {h}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <SectionHead title="한 주 한눈에" />
          {/* 표 너비를 글자 크기(rem)에 맞춰 잡는다: 큰 글씨면 칸이 겹치는 대신 표가 넓어지고 옆으로 밀어 본다 */}
          <div className="-mx-1 overflow-x-auto px-1" tabIndex={0} role="region" aria-label="한 주 한눈에 표">
            <table className="w-full min-w-[19rem] table-fixed border-separate border-spacing-0 text-[0.8125rem]">
              <thead>
                <tr>
                  <th
                    className="w-[4.5rem] pb-1 text-left font-normal text-mute"
                    scope="col"
                  >
                    <span className="sr-only">항목</span>
                  </th>
                  {r.days.map((d, i) => (
                    <th
                      key={d.date}
                      scope="col"
                      className={`pb-1 text-center font-normal ${d.date === today ? "font-semibold text-ac" : "text-mute"}`}
                    >
                      {WEEKDAY[i]}
                      <span className="block text-[0.6875rem] tabular-nums">
                        {Number(d.date.slice(8))}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="whitespace-nowrap border-t border-line text-left font-normal"
                    >
                      {row.label}
                    </th>
                    {r.days.map((d, i) => (
                      <td key={d.date} className="border-t border-line">
                        {row.label === "몸무게" && d.weight !== undefined ? (
                          <span className="flex h-9 items-center justify-center text-[0.75rem] font-semibold tabular-nums">
                            {(Math.round(d.weight * 10) / 10).toFixed(1)}
                          </span>
                        ) : row.label === "수면" && d.slept !== undefined ? (
                          <span className="flex h-9 items-center justify-center text-[0.75rem] font-semibold tabular-nums">
                            {Math.floor(d.slept / 60)}:
                            {String(d.slept % 60).padStart(2, "0")}
                          </span>
                        ) : (
                          <Dot
                            on={row.on(d)}
                            future={d.future}
                            label={`${WEEKDAY[i]} ${row.label}`}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {empty && (
            <p className="mt-3 rounded-2xl bg-panel p-3 text-[0.875rem] text-mute">
              {r.elapsed === 0
                ? "아직 시작하지 않은 주예요."
                : "이번 주 기록이 아직 없어요. 오늘 입은 옷이나 스킨케어부터 체크해 보세요."}
            </p>
          )}
        </Card>
      </div>

      {isThis && <Insights className="mt-3 lg:mt-5" />}

      <div className="mt-3 grid grid-cols-1 gap-3 lg:mt-5 lg:grid-cols-2 lg:gap-5">
        <Card>
          <SectionHead title="운동" href="/care/workout" />
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label="운동한 날"
              value={
                <>
                  {r.workout.done}
                  <span className="text-[0.9375rem] text-mute">
                    /{r.workout.target}
                  </span>
                </>
              }
            />
            <Stat label="세트" value={r.workout.sets} />
            <Stat
              label="볼륨"
              value={
                r.workout.volume
                  ? `${(r.workout.volume / 1000).toFixed(1)}t`
                  : "—"
              }
              sub={
                r.workout.volume
                  ? `${r.workout.volume.toLocaleString()}kg`
                  : undefined
              }
            />
          </div>
          {r.workout.prs.length > 0 && (
            <ul className="mt-3 divide-y divide-line border-t border-line">
              {r.workout.prs.map((p) => (
                <li
                  key={p.name}
                  className="flex items-baseline justify-between gap-2 py-2 text-[0.875rem]"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="rounded-full bg-acbg px-1.5 text-[0.6875rem] font-semibold text-ac">
                      PR
                    </span>
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="shrink-0 text-[0.8125rem] text-mute tabular-nums">
                    {liftKind(p.name) === "weight"
                      ? `1RM ${Math.round(p.prev)} → ${Math.round(p.value)}kg`
                      : `${p.prev} → ${p.value}${liftKind(p.name) === "time" ? "초" : "회"}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {r.runs.n > 0 && (
            <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-line pt-3">
              <span className="text-[0.8125rem] text-mute">달리기 · {r.runs.n}번</span>
              <span className="text-[0.9375rem] font-semibold tabular-nums">
                {r.runs.km}km
                <span className="ml-1 text-[0.75rem] font-normal text-mute">{r.runs.min}분</span>
              </span>
            </div>
          )}
        </Card>

        <Card>
          <SectionHead title="피부" href="/care/skin" />
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label="아침"
              value={
                <>
                  {r.skin.am}
                  <span className="text-[0.9375rem] text-mute">/{r.elapsed}</span>
                </>
              }
            />
            <Stat
              label="저녁"
              value={
                <>
                  {r.skin.pm}
                  <span className="text-[0.9375rem] text-mute">/{r.elapsed}</span>
                </>
              }
            />
            <Stat label="지킨 비율" value={`${r.skin.pct}%`} />
          </div>
          <p className="mt-3 text-[0.8125rem] text-mute">
            {r.elapsed === 0
              ? ""
              : r.skin.pct >= 85
                ? "거의 빠짐없이 챙겼어요. 이 리듬이면 충분해요."
                : r.skin.pct >= 50 && r.skin.pm < r.skin.am
                  ? "저녁을 자주 건너뛰었어요. 세안 후 보습 한 단계만이라도 해 보세요."
                  : r.skin.pct >= 50 && r.skin.am < r.skin.pm
                    ? "아침을 자주 건너뛰었어요. 선크림 하나만은 챙겨 주세요."
                    : "하루 두 번, 짧게라도 꾸준히 하는 게 효과가 커요."}
          </p>
          {r.cycles.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="text-[0.8125rem] text-mute">이번 주 챙긴 관리</p>
              <p className="mt-0.5 text-[0.9375rem]">{r.cycles.join(" · ")}</p>
            </div>
          )}
        </Card>

        <Card>
          <SectionHead title="코디" href="/history" more="착용 기록" />
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label="기록한 날"
              value={
                <>
                  {r.outfit.days}
                  <span className="text-[0.9375rem] text-mute">/{r.elapsed}</span>
                </>
              }
            />
            <Stat label="입은 옷" value={`${r.outfit.items}벌`} />
            <Stat
              label="처음 입은 옷"
              value={`${r.outfit.firstWorn.length}벌`}
            />
          </div>
          {(r.outfit.most || r.outfit.firstWorn.length > 0) && (
            <ul className="mt-3 grid grid-cols-4 gap-2">
              {r.outfit.most && (
                <li className="min-w-0">
                  <ItemThumb
                    item={r.outfit.most.item}
                    className="aspect-square w-full"
                  />
                  <p className="mt-1 truncate text-[0.6875rem] text-mute">
                    최다 {r.outfit.most.n}번
                  </p>
                </li>
              )}
              {r.outfit.firstWorn.slice(0, r.outfit.most ? 3 : 4).map((i) => (
                <li key={i.id} className="min-w-0">
                  <ItemThumb item={i} className="aspect-square w-full" />
                  <p className="mt-1 truncate text-[0.6875rem] text-mute">첫 착용</p>
                </li>
              ))}
            </ul>
          )}
          {r.spend.total > 0 && (
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[0.8125rem] text-mute">이번 주 옷 구매</p>
              <p className="mt-0.5 text-[0.9375rem]">
                <span className="font-semibold tabular-nums">
                  {won(r.spend.total)}
                </span>
                <span className="text-mute">
                  {" "}
                  · {r.spend.items.map((i) => i.name).join(", ")}
                </span>
              </p>
            </div>
          )}
        </Card>

        <Card>
          <SectionHead title="몸" href="/care/body" />
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label="평균 몸무게"
              value={
                r.body.avg !== undefined ? (
                  <>
                    {r.body.avg.toFixed(1)}
                    <span className="text-[0.8125rem] text-mute">kg</span>
                  </>
                ) : (
                  "—"
                )
              }
            />
            <Stat
              label="지난주보다"
              value={
                r.body.change !== undefined
                  ? `${r.body.change > 0 ? "+" : r.body.change < 0 ? "−" : ""}${Math.abs(r.body.change).toFixed(1)}`
                  : "—"
              }
            />
            <Stat label="잰 날" value={`${r.body.entries}일`} />
          </div>
          {r.sleep.count > 0 && (
            <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-line pt-3">
              <span className="text-[0.8125rem] text-mute">
                평균 수면 · {r.sleep.count}일 기록
              </span>
              <Link
                href="/care/sleep"
                className="text-[0.9375rem] font-semibold tabular-nums"
              >
                {Math.floor(r.sleep.avg! / 60)}시간 {r.sleep.avg! % 60}분 ›
              </Link>
            </div>
          )}
          {r.protein.logged > 0 && (
            <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-line pt-3">
              <span className="text-[0.8125rem] text-mute">
                단백질 목표 {input.proteinTarget}g · {r.protein.logged}일 기록
              </span>
              <span className="text-[0.9375rem] font-semibold tabular-nums">
                {r.protein.hit}일 채움
              </span>
            </div>
          )}
          {r.steps.count > 0 && (
            <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-line pt-3">
              <span className="text-[0.8125rem] text-mute">
                평균 걸음 · {r.steps.count}일 기록
              </span>
              <span className="text-[0.9375rem] font-semibold tabular-nums">
                {r.steps.avg!.toLocaleString("ko-KR")}걸음
                <span className="ml-1 text-[0.75rem] font-normal text-mute">목표 {r.steps.hit}일</span>
              </span>
            </div>
          )}
          {r.goals.map((g) => (
            <div key={g.goal.id} className="mt-3 border-t border-line pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[0.8125rem] text-mute">목표 · {g.label}</span>
                <span className="text-[0.9375rem] font-semibold tabular-nums">
                  {g.pct}%
                  {g.delta !== 0 && (
                    <span
                      className={`ml-1 text-[0.75rem] ${g.delta > 0 ? "text-ac" : "text-mute"}`}
                    >
                      {g.delta > 0 ? `+${g.delta}` : g.delta}%p
                    </span>
                  )}
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-panel"
                aria-hidden
              >
                <div
                  className={`h-full rounded-full ${g.done ? "bg-ac" : "bg-ink/70"}`}
                  style={{ width: `${Math.max(3, g.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </Card>
      </div>
      <MonthRecapCard input={input} today={today} closet={closet} />
    </Page>
  );
}
