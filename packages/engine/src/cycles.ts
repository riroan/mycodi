import { icsCalendar } from "./ics";
/**
 * 관리 주기 — 이발, 손톱, 눈썹처럼 며칠에 한 번씩 돌아오는 일
 */

export type CycleGroup = "hair" | "face" | "body" | "life";

export const CYCLE_GROUP_LABEL: Record<CycleGroup, string> = {
  hair: "헤어",
  face: "얼굴",
  body: "몸",
  life: "생활",
};

export interface CycleDef {
  key: string;
  label: string;
  group: CycleGroup;
  /** 기본 주기 (일) */
  every: number;
  /** 왜·어떻게 한 줄 */
  tip: string;
}

export const DEFAULT_CYCLES: CycleDef[] = [
  { key: "haircut", label: "이발", group: "hair", every: 28, tip: "짧은 머리는 3~4주, 긴 머리는 6~8주. 옆·뒤가 귀를 덮기 시작하면 갈 때예요." },
  { key: "brow", label: "눈썹 정리", group: "face", every: 14, tip: "삐져나온 털만 족집게로. 모양을 바꾸는 건 숍에서 한 번 잡고 유지하세요." },
  { key: "nose", label: "코털 정리", group: "face", every: 10, tip: "밖으로 보이는 것만 전용 가위나 트리머로. 뽑지 마세요." },
  { key: "exfoliate", label: "각질 제거", group: "face", every: 7, tip: "주 1회면 충분해요. 자극이 느껴지면 2주로 늘리세요." },
  { key: "nails", label: "손톱 깎기", group: "body", every: 7, tip: "흰 부분이 1mm 남게. 다듬은 뒤 줄로 모서리를 정리하면 깔끔해요." },
  { key: "toenails", label: "발톱 깎기", group: "body", every: 21, tip: "일자로 자르면 파고드는 걸 막을 수 있어요." },
  { key: "pillow", label: "베개 커버 교체", group: "life", every: 7, tip: "피지와 각질이 쌓이면 트러블 원인이 돼요." },
  { key: "bedding", label: "이불 빨래", group: "life", every: 14, tip: "60도 이상 온수로 빨면 진드기도 잡혀요." },
  { key: "razor", label: "면도날 교체", group: "life", every: 14, tip: "당김이 느껴지면 바로 바꾸세요. 무딘 날이 면도 트러블의 주범이에요." },
  { key: "toothbrush", label: "칫솔 교체", group: "life", every: 90, tip: "솔이 벌어지면 3개월 전이라도 바꾸세요." },
  { key: "sneakers", label: "운동화 세탁", group: "life", every: 30, tip: "깔창은 따로 꺼내 말리면 냄새가 덜해요." },
];

export interface CycleEntry {
  /** 한 날짜들, 오래된 것부터 */
  done: string[];
  /** 사용자가 바꾼 주기 */
  every?: number;
  /** 안 쓰는 항목 */
  off?: boolean;
}

export type CycleLog = Record<string, CycleEntry>;

export type CycleState = "never" | "overdue" | "due" | "soon" | "ok";

export interface CycleStatus {
  def: CycleDef;
  every: number;
  last?: string;
  /** 마지막으로 한 뒤 지난 날 */
  since?: number;
  /** 다음까지 남은 날 (음수면 지남) */
  left?: number;
  state: CycleState;
  /** 실제로 몇 일마다 하고 있는지 (기록 2번 이상) */
  actual?: number;
}

const DAY = 864e5;
const parse = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
export const daysBetween = (a: string, b: string) => Math.round((parse(b) - parse(a)) / DAY);

export function cycleStatus(def: CycleDef, entry: CycleEntry | undefined, today: string): CycleStatus {
  const every = entry?.every ?? def.every;
  const done = (entry?.done ?? []).filter((d) => d <= today).sort();
  const last = done[done.length - 1];
  if (!last) return { def, every, state: "never" };
  const since = daysBetween(last, today);
  const left = every - since;
  const soonWindow = Math.max(1, Math.round(every * 0.15));
  const state: CycleState = left < 0 ? "overdue" : left === 0 ? "due" : left <= soonWindow ? "soon" : "ok";
  let actual: number | undefined;
  if (done.length >= 2) {
    const recent = done.slice(-4);
    actual = Math.round(daysBetween(recent[0]!, recent[recent.length - 1]!) / (recent.length - 1));
  }
  return { def, every, last, since, left, state, actual };
}

const ORDER: Record<CycleState, number> = { overdue: 0, due: 1, soon: 2, never: 3, ok: 4 };

/** 켜져 있는 항목을 급한 순으로 */
export function cycleList(log: CycleLog, today: string, defs: CycleDef[] = DEFAULT_CYCLES): CycleStatus[] {
  return defs
    .filter((d) => !log[d.key]?.off)
    .map((d) => cycleStatus(d, log[d.key], today))
    .sort((a, b) => ORDER[a.state] - ORDER[b.state] || (a.left ?? 999) - (b.left ?? 999));
}

/** 오늘 챙길 것: 지났거나 오늘이거나 곧인 항목 */
export function cyclesDue(log: CycleLog, today: string): CycleStatus[] {
  return cycleList(log, today).filter((s) => s.state === "overdue" || s.state === "due" || s.state === "soon");
}

export function cycleText(s: CycleStatus): string {
  if (s.state === "never") return "기록 없음";
  if (s.state === "overdue") return `${-s.left!}일 지났어요`;
  if (s.state === "due") return "오늘이에요";
  if (s.since === 0) return "오늘 했어요";
  return `${s.left}일 남음`;
}

/** 오늘 했다고 기록 (같은 날 중복 없이) */
export function markCycle(log: CycleLog, key: string, date: string): CycleLog {
  const e = log[key] ?? { done: [] };
  if (e.done.includes(date)) return log;
  return { ...log, [key]: { ...e, done: [...e.done, date].sort().slice(-24) } };
}


/** 기록이 있는 관리 항목의 다음 예정일을 캘린더 일정으로 (지난 건 내일로) */
export function cyclesIcs(log: CycleLog, today: string, time = "20:00"): string {
  const add = (d: string, n: number) => new Date(parse(d) + n * DAY).toISOString().slice(0, 10);
  return icsCalendar(
    "cycles",
    cycleList(log, today)
      .filter((s) => s.last && s.left !== undefined)
      .map((s) => ({
        uid: `cycle-${s.def.key}-${add(s.last!, s.every)}`,
        date: s.left! > 0 ? add(today, s.left!) : add(today, 1),
        start: time,
        minutes: 10,
        summary: `${s.def.label} 할 때예요`,
        description: s.def.tip,
      })),
  );
}
