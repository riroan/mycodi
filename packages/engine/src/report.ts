import { localDay } from "./budget";
import type { BodyLog } from "./body";
import { DEFAULT_CYCLES, type CycleLog } from "./cycles";
import { sleepMinutes, type SleepLog } from "./sleep";
import { proteinOf, type FuelLog } from "./fuel";
import { liftStats, prsOn, type LiftLog, type LiftPR } from "./lift";
import type { Item } from "./types";
import { goalStatus, type UserGoal } from "./goals";
import type { Run } from "./run";
import { STEP_GOAL, type StepLog } from "./steps";

/** 주간 자기관리 리포트 — 착용·피부·운동·몸·소비 기록을 한 주 단위로 모은다 */

export interface ReportInput {
  wear: Record<string, { itemIds: string[] }>;
  skin: Record<string, { am?: boolean; pm?: boolean }>;
  workoutDone: Record<string, string>;
  /** 주당 목표 운동 횟수 */
  workoutTarget: number;
  lifts: LiftLog;
  body: BodyLog;
  closet: Item[];
  cycles?: CycleLog;
  sleep?: SleepLog;
  fuel?: FuelLog;
  /** 날짜 → 한 스트레칭 루틴 키 */
  stretch?: Record<string, string[]>;
  /** 하루 단백질 목표 (g) */
  proteinTarget?: number;
  goals?: UserGoal[];
  steps?: StepLog;
  /** 건강 앱에서 가져온 달리기 */
  runs?: Run[];
}

export interface ReportDay {
  date: string;
  /** 오늘 이후라 아직 오지 않은 날 */
  future: boolean;
  wore: boolean;
  am: boolean;
  pm: boolean;
  workout?: string;
  sets: number;
  weight?: number;
  /** 그날 아침 기준 잔 시간 (분) */
  slept?: number;
}

export interface WeeklyReport {
  start: string;
  end: string;
  days: ReportDay[];
  /** 지난(포함 오늘) 날 수 */
  elapsed: number;
  outfit: { days: number; items: number; most?: { item: Item; n: number }; firstWorn: Item[] };
  skin: { am: number; pm: number; pct: number };
  workout: { done: number; target: number; sets: number; volume: number; prs: LiftPR[] };
  body: { avg?: number; prevAvg?: number; change?: number; entries: number };
  spend: { total: number; items: Item[] };
  /** 이번 주에 챙긴 관리 주기 항목 이름 */
  cycles: string[];
  sleep: { avg?: number; count: number };
  protein: { hit: number; logged: number };
  stretch: number;
  /** 걸음 수: 기록한 날, 평균, 목표(8,000) 넘긴 날 */
  steps: { count: number; avg?: number; hit: number };
  /** 달리기: 횟수, 거리(km), 시간(분) */
  runs: { n: number; km: number; min: number };
  /** 목표별 이번 주 끝 진행률과 이번 주에 늘어난 만큼(%p) */
  goals: { goal: UserGoal; label: string; pct: number; delta: number; done: boolean; text: string }[];
  /** 0~100, 지난 날 기준 */
  score: number;
  parts: { key: string; label: string; got: number; max: number }[];
  highlights: string[];
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 그 날짜가 속한 주의 월요일 */
export function weekStart(date: string): string {
  const d = new Date(date + "T00:00:00");
  return addDays(date, -((d.getDay() + 6) % 7));
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : undefined);

export function weeklyReport(input: ReportInput, start: string, today: string): WeeklyReport {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const end = dates[6]!;
  const days: ReportDay[] = dates.map((date) => ({
    date,
    future: date > today,
    wore: (input.wear[date]?.itemIds.length ?? 0) > 0,
    am: !!input.skin[date]?.am,
    pm: !!input.skin[date]?.pm,
    workout: input.workoutDone[date] ?? (input.runs?.some((r) => r.date === date) ? "달리기" : undefined),
    sets: Object.values(input.lifts[date] ?? {}).reduce((a, s) => a + s.length, 0),
    weight: input.body[date]?.weight,
    slept: input.sleep?.[date] ? sleepMinutes(input.sleep[date]!) : undefined,
  }));
  const past = days.filter((d) => !d.future);
  const elapsed = past.length;

  // 코디
  const counts = new Map<string, number>();
  for (const d of past) for (const id of input.wear[d.date]?.itemIds ?? []) counts.set(id, (counts.get(id) ?? 0) + 1);
  const byId = new Map(input.closet.map((i) => [i.id, i]));
  const mostE = [...counts.entries()].filter(([id]) => byId.has(id)).sort((a, b) => b[1] - a[1])[0];
  const firstWorn = input.closet.filter((i) => {
    const first = [...i.wornDates].sort()[0];
    return first !== undefined && first >= start && first <= end && first <= today;
  });
  const outfit = {
    days: past.filter((d) => d.wore).length,
    items: counts.size,
    most: mostE && mostE[1] > 1 ? { item: byId.get(mostE[0])!, n: mostE[1] } : undefined,
    firstWorn,
  };

  // 피부
  const am = past.filter((d) => d.am).length;
  const pm = past.filter((d) => d.pm).length;
  const skin = { am, pm, pct: elapsed ? Math.round(((am + pm) / (elapsed * 2)) * 100) : 0 };

  // 운동 (세트만 기록하고 완료를 안 눌렀어도 운동한 날로 본다)
  const ls = liftStats(input.lifts, start, today < end ? today : end);
  const doneDays = past.filter((d) => d.workout || d.sets > 0).length;
  const prs: LiftPR[] = [];
  for (const d of past) for (const p of prsOn(input.lifts, d.date)) if (!prs.some((x) => x.name === p.name)) prs.push(p);
  const workout = { done: doneDays, target: input.workoutTarget, sets: ls.sets, volume: ls.volume, prs };

  // 몸
  const wk = past.map((d) => d.weight).filter((w): w is number => w !== undefined);
  const prevW = Array.from({ length: 7 }, (_, i) => input.body[addDays(start, i - 7)]?.weight).filter((w): w is number => w !== undefined);
  const a = avg(wk);
  const pa = avg(prevW);
  const body = { avg: a, prevAvg: pa, change: a !== undefined && pa !== undefined ? Math.round((a - pa) * 10) / 10 : undefined, entries: wk.length };

  // 소비 (이번 주에 옷장에 넣은 옷 중 가격을 아는 것)
  const bought = input.closet.filter((i) => {
    const day = localDay(i.createdAt);
    return day >= start && day <= end && (i.source?.price ?? 0) > 0;
  });
  const spend = { total: bought.reduce((s, i) => s + i.source!.price!, 0), items: bought };

  // 관리 주기
  const cycles = DEFAULT_CYCLES.filter((d) => (input.cycles?.[d.key]?.done ?? []).some((x) => x >= start && x <= end && x <= today)).map((d) => d.label);

  const sl = past.map((d) => d.slept).filter((m): m is number => m !== undefined);
  const sleep = { avg: sl.length ? Math.round(sl.reduce((a, b) => a + b, 0) / sl.length) : undefined, count: sl.length };

  const fuelDays = past.map((d) => input.fuel?.[d.date]).filter((f) => f && proteinOf(f) > 0);
  const protein = { logged: fuelDays.length, hit: input.proteinTarget ? fuelDays.filter((f) => proteinOf(f) >= input.proteinTarget!).length : 0 };

  const stretch = past.reduce((a, d) => a + (input.stretch?.[d.date]?.length ?? 0), 0);

  const st = past.map((d) => input.steps?.[d.date]).filter((n): n is number => n !== undefined);
  const steps = { count: st.length, avg: st.length ? Math.round(st.reduce((a, b) => a + b, 0) / st.length) : undefined, hit: st.filter((n) => n >= STEP_GOAL).length };

  const rs = (input.runs ?? []).filter((r) => r.date >= start && r.date <= end && r.date <= today);
  const runs = { n: rs.length, km: Math.round(rs.reduce((a, r) => a + r.km, 0) * 10) / 10, min: Math.round(rs.reduce((a, r) => a + r.min, 0)) };

  // 점수: 지난 날 기준으로 비례 — 주 초반에도 공정하게
  const frac = elapsed / 7;
  const wTarget = Math.max(1, Math.round(input.workoutTarget * frac)) || 1;
  const parts = [
    { key: "workout", label: "운동", got: Math.min(1, doneDays / wTarget) * 30, max: 30 },
    { key: "skin", label: "피부", got: (skin.pct / 100) * 20, max: 20 },
    { key: "sleep", label: "수면", got: elapsed ? (sl.length / elapsed) * Math.min(1, (sleep.avg ?? 0) / 420) * 20 : 0, max: 20 },
    { key: "outfit", label: "코디 기록", got: elapsed ? (outfit.days / elapsed) * 15 : 0, max: 15 },
    { key: "body", label: "몸 기록", got: Math.min(1, wk.length / Math.max(1, Math.ceil(3 * frac))) * 15, max: 15 },
].map((p) => ({ ...p, got: Math.round(p.got) }));
  const score = elapsed ? Math.min(100, parts.reduce((s, p) => s + p.got, 0)) : 0;

  const asOf = end < today ? end : today;
  const goals = (input.goals ?? []).map((g) => {
    const now = goalStatus(g, input.body, input.lifts, asOf);
    const before = goalStatus(g, input.body, input.lifts, addDays(start, -1));
    const label = `${g.kind === "lift" ? g.lift : g.kind === "waist" ? "허리" : "몸무게"} ${g.target}${now.unit}`;
    return { goal: g, label, pct: now.pct, delta: g.createdOn > asOf ? 0 : now.pct - before.pct, done: now.done, text: now.text };
  });

  const highlights: string[] = [];
  for (const g of goals) if (g.done && g.delta > 0) highlights.push(`${g.label} 목표 달성`);
  for (const p of prs.slice(0, 3)) highlights.push(`${p.name} 최고 기록`);
  if (doneDays >= input.workoutTarget) highlights.push(`운동 목표 ${input.workoutTarget}회 달성`);
  if (elapsed >= 3 && am === elapsed && pm === elapsed) highlights.push("스킨케어 아침·저녁 하루도 안 빠짐");
  if (body.change !== undefined && body.change !== 0) highlights.push(`평균 몸무게 ${body.change > 0 ? "+" : ""}${body.change}kg`);
  if (sleep.count >= 3 && sleep.avg! >= 420) highlights.push(`평균 ${Math.floor(sleep.avg! / 60)}시간 ${sleep.avg! % 60}분 수면`);
  if (stretch >= 2) highlights.push(`스트레칭 ${stretch}번`);
  if (runs.n) highlights.push(`달리기 ${runs.n}번 · ${runs.km}km`);
  if (steps.hit >= 3) highlights.push(`${STEP_GOAL.toLocaleString("ko-KR")}걸음 ${steps.hit}일`);
  if (protein.hit >= 3) highlights.push(`단백질 목표 ${protein.hit}일 채움`);
  if (cycles.length >= 2) highlights.push(`관리 ${cycles.length}가지 챙김`);
  if (firstWorn.length) highlights.push(`새 옷 ${firstWorn.length}벌 첫 착용`);

  return { start, end, days, elapsed, outfit, skin, workout, body, spend, cycles, sleep, protein, stretch, steps, runs, goals, score, parts, highlights };
}
