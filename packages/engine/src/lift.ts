/**
 * 세트 기록과 점진적 과부하 (double progression)
 *
 * - 무게 운동: 목표 반복수 범위(예: 8~12)의 윗값을 모든 세트에서 채우면 무게를 올리고,
 *   아니면 같은 무게로 반복수를 1회씩 늘린다. 같은 무게에서 두 번 연속 아랫값도 못 채우면 10% 내린다.
 * - 맨몸 운동: 반복수를 늘리고, 윗값을 넘기면 더 어려운 변형을 권한다.
 * - 시간 운동(플랭크 등): 5초씩 늘린다.
 */

export interface SetEntry {
  /** kg. 맨몸이면 0 */
  w: number;
  /** 반복수, 시간 운동이면 초 */
  r: number;
}

/** 날짜 → 종목 이름 → 세트들 */
export type LiftLog = Record<string, Record<string, SetEntry[]>>;

export type LiftKind = "weight" | "body" | "time";

const BODY = ["푸시업", "맨몸", "풀업", "런지", "딥스", "슈퍼맨", "버드독", "힙 브리지", "점프", "니레이즈", "도어 로우", "파이크"];
const TIME = ["플랭크", "월 싯"];
const LOWER = ["스쿼트", "데드리프트", "레그프레스", "레그 프레스"];
const SMALL = ["덤벨", "컬", "케이블", "플라이", "레이즈", "레그컬", "푸시다운"];

export function liftKind(name: string): LiftKind {
  if (TIME.some((k) => name.includes(k))) return "time";
  // "풀업 또는 랫풀다운"은 머신으로 기록하는 사람이 많아 무게 운동으로 본다
  if (name.includes("랫풀다운")) return "weight";
  if (name.includes("물병")) return "weight";
  if (BODY.some((k) => name.includes(k)) && !name.includes("덤벨") && !name.includes("바벨")) return "body";
  return "weight";
}

/** 한 번에 올릴 무게 (kg) */
export function stepFor(name: string): number {
  if (LOWER.some((k) => name.includes(k)) && !name.includes("불가리안") && !name.includes("맨몸")) return 5;
  if (SMALL.some((k) => name.includes(k))) return 1;
  return 2.5;
}

/** "8~12" → [8,12], "10" → [10,10], "30~45초" → [30,45] */
export function parseReps(reps: string): [number, number] {
  const nums = reps.match(/\d+/g)?.map(Number) ?? [];
  const lo = nums[0] ?? 10;
  const hi = nums[1] ?? lo;
  return [Math.min(lo, hi), Math.max(lo, hi)];
}

/** Epley 1RM 추정 */
export function e1rm(s: SetEntry): number {
  if (s.w <= 0 || s.r <= 0) return 0;
  if (s.r === 1) return s.w;
  return Math.round(s.w * (1 + s.r / 30) * 10) / 10;
}

export function volume(sets: SetEntry[]): number {
  return Math.round(sets.reduce((a, s) => a + s.w * s.r, 0));
}

export interface LiftSession {
  date: string;
  sets: SetEntry[];
  /** 가장 무거운 세트의 무게 */
  top: number;
  /** 최고 추정 1RM (무게 운동) */
  best: number;
  /** 총 반복수 (또는 총 초) */
  reps: number;
  volume: number;
}

function summarize(date: string, sets: SetEntry[]): LiftSession {
  return {
    date,
    sets,
    top: Math.max(0, ...sets.map((s) => s.w)),
    best: Math.max(0, ...sets.map(e1rm)),
    reps: sets.reduce((a, s) => a + s.r, 0),
    volume: volume(sets),
  };
}

/** 종목 기록을 날짜순(오래된 것부터)으로 */
export function liftHistory(log: LiftLog, name: string): LiftSession[] {
  return Object.keys(log)
    .filter((d) => (log[d]?.[name]?.length ?? 0) > 0)
    .sort()
    .map((d) => summarize(d, log[d]![name]!));
}

export interface LiftTarget {
  kind: LiftKind;
  /** 권장 무게 (무게 운동만) */
  weight?: number;
  /** 세트당 목표 반복수 (시간 운동이면 초) */
  reps: number;
  sets: number;
  /** 지난번 기록 요약, 예: "60kg 10·10·9" */
  last?: string;
  lastDate?: string;
  tone: "up" | "same" | "down" | "start";
  /** 한 줄 안내 */
  text: string;
}

export function formatSets(sets: SetEntry[], kind: LiftKind): string {
  if (sets.length === 0) return "";
  const unit = kind === "time" ? "초" : "";
  if (kind !== "weight") return sets.map((s) => `${s.r}${unit}`).join("·");
  const sameW = sets.every((s) => s.w === sets[0]!.w);
  if (sameW) return `${fmtKg(sets[0]!.w)}kg ${sets.map((s) => s.r).join("·")}`;
  return sets.map((s) => `${fmtKg(s.w)}×${s.r}`).join(" ");
}

export function fmtKg(w: number): string {
  return Number.isInteger(w) ? String(w) : w.toFixed(1).replace(/\.0$/, "");
}

/** 원판 무게: 1.25kg 원판이 1.3으로 보이지 않게 소수 둘째 자리까지 (뒤 0은 지운다) */
export function fmtPlate(w: number): string {
  return Number.isInteger(w) ? String(w) : String(Number(w.toFixed(2)));
}

/** 0.5kg 단위로 반올림 */
const roundW = (w: number) => Math.max(0, Math.round(w * 2) / 2);

/**
 * 오늘(또는 기록하려는 날) 기준, 그 전 마지막 기록을 보고 다음 목표를 정한다.
 * plan: 계획표의 세트 수와 반복수 문자열
 */
export function nextTarget(log: LiftLog, name: string, plan: { sets: number; reps: string }, date: string): LiftTarget {
  const kind = liftKind(name);
  const [lo, hi] = parseReps(plan.reps);
  const past = liftHistory(log, name).filter((s) => s.date < date);
  const last = past[past.length - 1];
  const sets = plan.sets;

  if (!last) {
    const text =
      kind === "weight"
        ? `처음이에요. ${hi}회가 조금 버거운 무게를 찾아 ${lo}~${hi}회로 시작하세요`
        : kind === "time"
          ? `처음이에요. 자세가 무너지기 전까지 버티고 기록해 두세요`
          : `처음이에요. 자세를 지키며 할 수 있는 만큼 기록해 두세요`;
    return { kind, reps: lo, sets, tone: "start", text };
  }

  const lastStr = formatSets(last.sets, kind);
  const base = { kind, sets, last: lastStr, lastDate: last.date };
  const work = last.sets.slice(0, sets);
  const minR = Math.min(...work.map((s) => s.r));
  const allHit = work.length >= sets && work.every((s) => s.r >= hi);

  if (kind === "time") {
    const t = Math.max(...work.map((s) => s.r)) + 5;
    return { ...base, reps: t, tone: "up", text: `지난번보다 5초 더, ${t}초 버티기` };
  }

  if (kind === "body") {
    if (allHit) {
      return { ...base, reps: hi + 2, tone: "up", text: `${hi}회를 다 채웠어요. ${hi + 2}회에 도전하거나 더 어려운 변형으로 바꿔 보세요` };
    }
    const r = Math.min(hi, Math.max(lo, minR + 1));
    return { ...base, reps: r, tone: "same", text: `세트마다 ${r}회 이상 목표` };
  }

  // 무게 운동
  const w = work.length > 0 ? Math.max(...work.map((s) => s.w)) : last.top;
  if (allHit) {
    const nw = roundW(w + stepFor(name));
    return { ...base, weight: nw, reps: lo, tone: "up", text: `지난번 ${hi}회를 다 채웠어요. ${fmtKg(nw)}kg로 올려 ${lo}회부터` };
  }
  if (minR >= lo) {
    const r = Math.min(hi, minR + 1);
    return { ...base, weight: w, reps: r, tone: "same", text: `${fmtKg(w)}kg 그대로, 세트마다 ${r}회 이상` };
  }
  // 아랫값을 못 채움 → 그 전 기록도 같은 무게에서 못 채웠으면 10% 내리기
  const prev = past[past.length - 2];
  const prevMiss =
    prev && Math.max(...prev.sets.slice(0, sets).map((s) => s.w)) === w && Math.min(...prev.sets.slice(0, sets).map((s) => s.r)) < lo;
  if (prevMiss) {
    const nw = roundW(w * 0.9);
    return { ...base, weight: nw, reps: hi, tone: "down", text: `두 번 연속 ${lo}회를 못 채웠어요. ${fmtKg(nw)}kg로 내려 ${hi}회를 깔끔하게` };
  }
  return { ...base, weight: w, reps: lo, tone: "same", text: `${fmtKg(w)}kg 한 번 더, 세트마다 ${lo}회 채우기` };
}

export interface LiftPR {
  name: string;
  /** 무게 운동: 추정 1RM, 그 외: 한 세트 최고 반복수 */
  value: number;
  prev: number;
}

/** 그날 기록이 그 종목 최고 기록을 넘었는지 */
export function prsOn(log: LiftLog, date: string): LiftPR[] {
  const day = log[date] ?? {};
  const out: LiftPR[] = [];
  for (const name of Object.keys(day)) {
    const sets = day[name]!;
    if (sets.length === 0) continue;
    const kind = liftKind(name);
    const score = (ss: SetEntry[]) => (kind === "weight" ? Math.max(0, ...ss.map(e1rm)) : Math.max(0, ...ss.map((s) => s.r)));
    const before = liftHistory(log, name).filter((s) => s.date < date);
    if (before.length === 0) continue;
    const prev = Math.max(...before.map((s) => score(s.sets)));
    const now = score(sets);
    if (now > prev) out.push({ name, value: now, prev });
  }
  return out;
}

/** 기간 안의 총 세트 수·볼륨·운동한 날 */
export function liftStats(log: LiftLog, from: string, to: string): { days: number; sets: number; volume: number } {
  let days = 0;
  let sets = 0;
  let vol = 0;
  for (const d of Object.keys(log)) {
    if (d < from || d > to) continue;
    const day = log[d]!;
    const n = Object.values(day).reduce((a, ss) => a + ss.length, 0);
    if (n === 0) continue;
    days++;
    sets += n;
    for (const [name, ss] of Object.entries(day)) if (liftKind(name) === "weight") vol += volume(ss);
  }
  return { days, sets, volume: vol };
}

/** 세트 사이 권장 휴식 (초) — 큰 하체·복합 운동은 30초 더 */
export function restFor(name: string, goal: "muscle" | "fatloss" | "fitness"): number {
  const base = goal === "muscle" ? 90 : 60;
  const kind = liftKind(name);
  if (kind === "time") return 45;
  const heavy = LOWER.some((k) => name.includes(k)) || name.includes("벤치") || name.includes("로우") || name.includes("오버헤드");
  return heavy && kind === "weight" ? base + 30 : base;
}

export interface LiftOverview {
  name: string;
  kind: LiftKind;
  sessions: number;
  last: LiftSession;
  /** 무게 운동: 추정 1RM, 그 외: 한 세트 최고 반복수 */
  best: number;
  /** 회차별 점수 (오래된 것부터, 최근 12회) */
  series: number[];
  /** 처음 대비 변화 */
  gain: number;
}

/** 기록이 있는 모든 종목, 최근에 한 순 */
export function liftOverview(log: LiftLog): LiftOverview[] {
  const names = new Set<string>();
  for (const d of Object.keys(log)) for (const n of Object.keys(log[d]!)) if (log[d]![n]!.length) names.add(n);
  return [...names]
    .map((name) => {
      const kind = liftKind(name);
      const h = liftHistory(log, name);
      const score = (s: LiftSession) => (kind === "weight" ? s.best : Math.max(...s.sets.map((x) => x.r)));
      const series = h.map(score);
      return {
        name,
        kind,
        sessions: h.length,
        last: h[h.length - 1]!,
        best: Math.max(...series),
        series: series.slice(-12),
        gain: Math.round((series[series.length - 1]! - series[0]!) * 10) / 10,
      };
    })
    .sort((a, b) => b.last.date.localeCompare(a.last.date) || b.sessions - a.sessions);
}

/** 올림픽 바(20kg)를 쓰는 바벨 종목인지 */
export function usesBarbell(name: string): boolean {
  if (/덤벨|케이블|머신|트랩바|맨몸|레그프레스|스미스/.test(name)) return false;
  return /바벨|벤치프레스|오버헤드 프레스|^스쿼트$|프론트 스쿼트|핵 스쿼트|데드리프트|랙 풀|힙 쓰러스트|T바/.test(name);
}

export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

/** 총 무게를 맞추려면 한쪽에 끼울 원판. 딱 맞지 않으면 rest에 남는 무게 */
export function platesFor(total: number, bar = 20, plates = PLATES): { side: number[]; rest: number } {
  let per = Math.round(((total - bar) / 2) * 100) / 100;
  if (per <= 0) return { side: [], rest: Math.max(0, total - bar) };
  const side: number[] = [];
  for (const p of plates) {
    while (per >= p - 1e-9) {
      side.push(p);
      per = Math.round((per - p) * 100) / 100;
    }
  }
  return { side, rest: per * 2 };
}

/** 작업 무게 전 워밍업 세트. 바벨이면 빈 바부터, 아니면 50%부터. 무게는 2.5kg 단위로 */
export function warmupSets(work: number, barbell: boolean): SetEntry[] {
  if (work <= 0) return [];
  const round = (x: number) => Math.round(x / 2.5) * 2.5;
  const out: SetEntry[] = [];
  if (barbell) {
    if (work <= 30) return [{ w: 20, r: 10 }];
    out.push({ w: 20, r: 10 });
  }
  const steps: [number, number][] = work >= 80 ? [[0.5, 5], [0.7, 3], [0.85, 1]] : work >= 40 ? [[0.5, 6], [0.75, 3]] : [[0.6, 8]];
  for (const [pct, r] of steps) {
    const w = round(work * pct);
    if (w <= (out[out.length - 1]?.w ?? 0) || w >= work) continue;
    out.push({ w, r });
  }
  return out;
}
