import { mondayIndex } from "./workout";

/** 건강 앱에서 가져온 달리기 한 번 */
export interface Run {
  /** 시작 시각 (ISO, 시간대 포함) */
  start: string;
  /** YYYY-MM-DD */
  date: string;
  /** 분 */
  min: number;
  km: number;
  kcal?: number;
  /** 평균 심박 */
  hr?: number;
  indoor?: boolean;
}

/** 1km에 걸린 분 */
export const runPace = (r: Run) => r.min / r.km;

/** 6.63 → 6'38" */
export function fmtPace(p: number): string {
  const s = Math.round(p * 60);
  return `${Math.floor(s / 60)}'${String(s % 60).padStart(2, "0")}"`;
}

/** 33.09 → 33:05 */
export function fmtRunTime(min: number): string {
  const s = Math.round(min * 60);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s % 60).padStart(2, "0")}`;
}

const sum = (rs: Run[]) => ({ n: rs.length, km: rs.reduce((s, r) => s + r.km, 0) });

/** 이번 주(월요일부터)·이번 달 거리, 최근 기록, 최근 12번의 페이스·심박 추이, 5km 이상 중 가장 빠른 기록 */
export function runStats(runs: Run[], today: string) {
  const d = new Date(`${today}T00:00:00`);
  d.setDate(d.getDate() - mondayIndex(d.getDay()));
  const monday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const sorted = [...runs].sort((a, b) => a.start.localeCompare(b.start));
  const last = sorted.slice(-12);
  const fives = sorted.filter((r) => r.km >= 4.95);
  return {
    week: sum(sorted.filter((r) => r.date >= monday && r.date <= today)),
    month: sum(sorted.filter((r) => r.date.startsWith(today.slice(0, 7)))),
    recent: sorted.slice(-5).reverse(),
    pace: last.map(runPace),
    hr: last.flatMap((r) => (r.hr ? [r.hr] : [])),
    best5k: fives.length ? fives.reduce((a, b) => (runPace(b) < runPace(a) ? b : a)) : undefined,
  };
}
