import type { BodyLog } from "./body";
import type { Run } from "./run";
import type { SleepLog } from "./sleep";
import type { StepLog } from "./steps";

/**
 * 아이폰 건강 앱 "모든 건강 데이터 내보내기"의 export.xml 을 조각조각 읽어
 * 걸음·수면·체중·체지방·허리둘레·달리기로 모은다. 파일이 수백 MB라 한 번에 읽지 않는다.
 */

const TAG = /<(Record|Workout|WorkoutStatistics|MetadataEntry|\/Workout)\b([^>]*)>/g;
const ATTR = /([A-Za-z]+)="([^"]*)"/g;

function attrs(s: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const m of s.matchAll(ATTR)) o[m[1]!] = m[2]!;
  return o;
}

/** "2026-12-14 07:31:22 +0900" → 분 단위 타임스탬프(ms)와 그 기기 시간대의 날짜·시각 */
function when(s: string | undefined): { ms: number; date: string; hm: string; iso: string } | undefined {
  const m = s?.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2}):(\d{2}) ([+-])(\d{2})(\d{2})$/);
  if (!m) return undefined;
  const iso = `${m[1]}T${m[2]}:${m[3]}:${m[4]}${m[5]}${m[6]}:${m[7]}`;
  return { ms: Date.parse(iso), date: m[1]!, hm: `${m[2]}:${m[3]}`, iso };
}

const SLEEP_ASLEEP = /SleepAnalysisAsleep/;

const nextDay = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);

interface OpenWorkout {
  run: Partial<Run> & { start: string; date: string };
  km?: number;
}

export interface HealthImport {
  steps: StepLog;
  sleep: SleepLog;
  body: BodyLog;
  runs: Run[];
  /** 읽은 기록 수 */
  records: number;
}

export class HealthXmlReader {
  private buf = "";
  private records = 0;
  /** 날짜 → 기기 이름 → 걸음 합 */
  private stepsBy = new Map<string, Map<string, number>>();
  /** 깬 날짜 → 잠든 시각·깬 시각 (ms) */
  private nights = new Map<string, { from: number; to: number; bed: string; wake: string }>();
  private body: BodyLog = {};
  private bodyAt = new Map<string, number>();
  private runs: Run[] = [];
  private open: OpenWorkout | undefined;
  /** 이 날짜 이후만 (YYYY-MM-DD) */
  constructor(private since = "0000-00-00") {}

  feed(chunk: string) {
    this.buf += chunk;
    const end = this.buf.lastIndexOf(">");
    if (end < 0) return;
    const text = this.buf.slice(0, end + 1);
    this.buf = this.buf.slice(end + 1);
    for (const m of text.matchAll(TAG)) this.tag(m[1]!, m[2]!);
  }

  private tag(name: string, raw: string) {
    if (name === "/Workout") return this.closeWorkout();
    const a = attrs(raw);
    if (name === "Workout") {
      this.closeWorkout();
      if (a.workoutActivityType !== "HKWorkoutActivityTypeRunning") return;
      const s = when(a.startDate);
      if (!s || s.date < this.since) return;
      const dur = Number(a.duration);
      const min = a.durationUnit === "s" ? dur / 60 : a.durationUnit === "h" ? dur * 60 : dur;
      const dist = Number(a.totalDistance);
      const km = Number.isFinite(dist) && dist > 0 ? (a.totalDistanceUnit === "mi" ? dist * 1.609344 : a.totalDistanceUnit === "m" ? dist / 1000 : dist) : undefined;
      const kcal = Number(a.totalEnergyBurned);
      this.open = { run: { start: s.iso, date: s.date, min, kcal: Number.isFinite(kcal) && kcal > 0 ? Math.round(kcal) : undefined }, km };
      // 자식 없이 닫힌 태그(<Workout .../>)
      if (raw.trimEnd().endsWith("/")) this.closeWorkout();
      return;
    }
    if (name === "WorkoutStatistics") {
      if (!this.open) return;
      const v = Number(a.sum ?? a.average);
      if (/DistanceWalkingRunning/.test(a.type ?? "") && a.sum) this.open.km = a.unit === "mi" ? v * 1.609344 : a.unit === "m" ? v / 1000 : v;
      if (/HeartRate$/.test(a.type ?? "") && a.average) this.open.run.hr = Math.round(Number(a.average));
      if (/ActiveEnergyBurned/.test(a.type ?? "") && a.sum && !this.open.run.kcal) this.open.run.kcal = Math.round(v);
      return;
    }
    if (name === "MetadataEntry") {
      if (this.open && a.key === "HKIndoorWorkout" && a.value === "1") this.open.run.indoor = true;
      return;
    }
    // Record
    this.records++;
    const type = a.type ?? "";
    if (type === "HKQuantityTypeIdentifierStepCount") {
      const s = when(a.startDate);
      if (!s || s.date < this.since) return;
      const by = this.stepsBy.get(s.date) ?? new Map<string, number>();
      const src = a.sourceName ?? "";
      by.set(src, (by.get(src) ?? 0) + (Number(a.value) || 0));
      this.stepsBy.set(s.date, by);
    } else if (type === "HKCategoryTypeIdentifierSleepAnalysis" && SLEEP_ASLEEP.test(a.value ?? "")) {
      const s = when(a.startDate);
      const e = when(a.endDate);
      if (!s || !e || e.date < this.since) return;
      // 밤잠은 깬 날로 묶는다. 저녁(18시~)에 끝난 조각은 그날 밤에 잠든 앞부분이라 다음 날 아침 몫,
      // 오후(14~18시)에 끝난 조각은 낮잠이라 뺀다
      const endH = Number(e.hm.slice(0, 2));
      if (endH >= 14 && endH < 18) return;
      const night = endH >= 18 ? nextDay(e.date) : e.date;
      const n = this.nights.get(night);
      if (!n) this.nights.set(night, { from: s.ms, to: e.ms, bed: s.hm, wake: e.hm });
      else {
        if (s.ms < n.from) Object.assign(n, { from: s.ms, bed: s.hm });
        if (e.ms > n.to) Object.assign(n, { to: e.ms, wake: e.hm });
      }
    } else if (type === "HKQuantityTypeIdentifierBodyMass" || type === "HKQuantityTypeIdentifierBodyFatPercentage" || type === "HKQuantityTypeIdentifierWaistCircumference") {
      const s = when(a.startDate);
      if (!s || s.date < this.since) return;
      const v = Number(a.value);
      if (!Number.isFinite(v)) return;
      const key = `${s.date}:${type}`;
      if ((this.bodyAt.get(key) ?? -Infinity) > s.ms) return;
      this.bodyAt.set(key, s.ms);
      const e = (this.body[s.date] ??= {});
      if (type.endsWith("BodyMass")) e.weight = round1(a.unit === "lb" ? v * 0.45359237 : v);
      else if (type.endsWith("BodyFatPercentage")) e.fat = round1(v <= 1 ? v * 100 : v);
      else e.waist = round1(a.unit === "in" ? v * 2.54 : a.unit === "m" ? v * 100 : v);
    }
  }

  private closeWorkout() {
    const o = this.open;
    this.open = undefined;
    if (!o || !o.km || o.km < 0.3 || !o.run.min) return;
    this.runs.push({ ...o.run, km: Math.round(o.km * 100) / 100, min: Math.round(o.run.min * 100) / 100 } as Run);
  }

  result(): HealthImport {
    this.closeWorkout();
    const steps: StepLog = {};
    // 아이폰과 워치가 같은 걸음을 함께 세므로 기기별 합 중 큰 쪽을 그날 걸음으로
    for (const [d, by] of this.stepsBy) steps[d] = Math.round(Math.max(...by.values()));
    const sleep: SleepLog = {};
    for (const [d, n] of this.nights) {
      const h = (n.to - n.from) / 3600000;
      if (h >= 2 && h <= 16) sleep[d] = { bed: n.bed, wake: n.wake };
    }
    return { steps, sleep, body: this.body, runs: this.runs, records: this.records };
  }
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** 가져온 것을 기존 기록에 합친다. 손으로 넣은 수면 기록(기분 포함)은 덮지 않는다 */
export function mergeHealth(
  cur: { steps: StepLog; sleep: SleepLog; body: BodyLog; runs: Run[] },
  imp: HealthImport,
): { steps: StepLog; sleep: SleepLog; body: BodyLog; runs: Run[]; added: { steps: number; sleep: number; body: number; runs: number } } {
  const steps = { ...cur.steps, ...imp.steps };
  const sleep = { ...cur.sleep };
  let sleepN = 0;
  for (const [d, e] of Object.entries(imp.sleep))
    if (!sleep[d]) {
      sleep[d] = e;
      sleepN++;
    }
  const body = { ...cur.body };
  let bodyN = 0;
  for (const [d, e] of Object.entries(imp.body)) {
    const before = JSON.stringify(body[d] ?? {});
    body[d] = { ...e, ...body[d] };
    if (JSON.stringify(body[d]) !== before) bodyN++;
  }
  const have = new Set(cur.runs.map((r) => r.start.slice(0, 16)));
  const newRuns = imp.runs.filter((r) => !have.has(r.start.slice(0, 16)));
  const runs = [...cur.runs, ...newRuns].sort((a, b) => a.start.localeCompare(b.start));
  const stepsN = Object.keys(imp.steps).filter((d) => cur.steps[d] !== imp.steps[d]).length;
  return { steps, sleep, body, runs, added: { steps: stepsN, sleep: sleepN, body: bodyN, runs: newRuns.length } };
}

/** 단축어가 보내는 하루치 건강 값 (숫자가 글자로 와도 된다) */
export interface HealthDayInput {
  date?: unknown;
  steps?: unknown;
  bed?: unknown;
  wake?: unknown;
  weight?: unknown;
  fat?: unknown;
  waist?: unknown;
}

const numOf = (x: unknown): number | undefined => {
  if (typeof x === "string" && !/\d/.test(x)) return undefined;
  const n = typeof x === "number" ? x : typeof x === "string" ? Number(x.replace(/[,\s]/g, "").replace(/[^\d.+-]+$/, "")) : NaN;
  return Number.isFinite(n) ? n : undefined;
};
const hmOf = (x: unknown): string | undefined => {
  const m = typeof x === "string" ? x.match(/(\d{1,2}):(\d{2})/) : null;
  return m && Number(m[1]) < 24 ? `${m[1]!.padStart(2, "0")}:${m[2]}` : undefined;
};

/**
 * 하루치 값을 기록에 합친다. 없는 값은 건드리지 않고, 수면은 기분(feel)을 남긴다.
 * 잘못된 값은 건너뛰고 무엇을 넣었는지 돌려준다.
 */
export function applyHealthDay(
  cur: { steps: StepLog; sleep: SleepLog; body: BodyLog },
  input: HealthDayInput,
  today: string,
): { date: string; steps?: StepLog; sleep?: SleepLog; body?: BodyLog; saved: string[] } {
  const date = typeof input.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.date.slice(0, 10)) ? input.date.slice(0, 10) : today;
  const saved: string[] = [];
  const out: { date: string; steps?: StepLog; sleep?: SleepLog; body?: BodyLog; saved: string[] } = { date, saved };
  const steps = numOf(input.steps);
  if (steps !== undefined && steps >= 0 && steps < 200000) {
    out.steps = { ...cur.steps, [date]: Math.round(steps) };
    saved.push("steps");
  }
  const bed = hmOf(input.bed);
  const wake = hmOf(input.wake);
  if (bed && wake) {
    out.sleep = { ...cur.sleep, [date]: { ...cur.sleep[date], bed, wake } };
    saved.push("sleep");
  }
  const e = { ...cur.body[date] };
  const w = numOf(input.weight);
  if (w !== undefined && w > 20 && w < 300) e.weight = round1(w);
  const f = numOf(input.fat);
  if (f !== undefined && f > 0 && f < 70) e.fat = round1(f <= 1 ? f * 100 : f);
  const wa = numOf(input.waist);
  if (wa !== undefined && wa > 40 && wa < 200) e.waist = round1(wa);
  if (JSON.stringify(e) !== JSON.stringify(cur.body[date] ?? {})) {
    out.body = { ...cur.body, [date]: e };
    saved.push("body");
  }
  return out;
}
