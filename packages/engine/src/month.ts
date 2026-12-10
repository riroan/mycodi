import type { ReportInput } from "./report";
import { sleepMinutes } from "./sleep";
import { volume, prsOn } from "./lift";
import { DEFAULT_CYCLES } from "./cycles";

/** 한 달 돌아보기 — 주간 리포트와 같은 기록으로 달 단위 숫자와 지난달 비교 */
export interface MonthRecap {
  month: string; // YYYY-MM
  /** 집계한 날 수 (이번 달이면 오늘까지) */
  days: number;
  workouts: number;
  /** 이 달 운동 총 볼륨 kg */
  volume: number;
  prs: number;
  /** 아침·저녁 스킨케어를 둘 다 한 날 비율 0~100 */
  skinRate: number;
  wornDays: number;
  distinctItems: number;
  top: { id: string; n: number }[];
  weight?: { from: number; to: number; delta: number };
  sleepAvg?: number; // 분
  sleepNights: number;
  /** 이발 등 관리 주기를 챙긴 횟수 (라벨, 횟수) */
  care: { label: string; n: number }[];
}

export function monthDays(month: string): string[] {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

export function prevMonth(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function nextMonth(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

export function monthRecap(input: ReportInput, month: string, today: string): MonthRecap {
  const all = monthDays(month);
  const days = all.filter((d) => d <= today);
  const inMonth = (d: string) => d.startsWith(month) && d <= today;

  const workouts = Object.keys(input.workoutDone).filter(inMonth).length;
  let vol = 0;
  let prs = 0;
  for (const [d, day] of Object.entries(input.lifts)) {
    if (!inMonth(d)) continue;
    for (const sets of Object.values(day)) vol += volume(sets);
    prs += prsOn(input.lifts, d).length;
  }

  const skinBoth = days.filter((d) => input.skin[d]?.am && input.skin[d]?.pm).length;
  const skinRate = days.length ? Math.round((skinBoth / days.length) * 100) : 0;

  const wornDates = Object.keys(input.wear).filter(inMonth);
  const count = new Map<string, number>();
  for (const d of wornDates) for (const id of input.wear[d]!.itemIds) count.set(id, (count.get(id) ?? 0) + 1);
  const top = [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, n]) => ({ id, n }));

  const ws = Object.entries(input.body)
    .filter(([d, e]) => inMonth(d) && typeof e.weight === "number")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, e]) => e.weight!);
  const weight = ws.length >= 2 ? { from: ws[0]!, to: ws[ws.length - 1]!, delta: Math.round((ws[ws.length - 1]! - ws[0]!) * 10) / 10 } : undefined;

  const nights = Object.entries(input.sleep ?? {}).filter(([d]) => inMonth(d));
  const sleepAvg = nights.length ? Math.round(nights.reduce((s, [, e]) => s + sleepMinutes(e), 0) / nights.length) : undefined;

  const care = DEFAULT_CYCLES.map((def) => ({ label: def.label, n: (input.cycles?.[def.key]?.done ?? []).filter(inMonth).length })).filter((c) => c.n > 0);

  return {
    month,
    days: days.length,
    workouts,
    volume: Math.round(vol),
    prs,
    skinRate,
    wornDays: wornDates.length,
    distinctItems: count.size,
    top,
    weight,
    sleepAvg,
    sleepNights: nights.length,
    care,
  };
}
