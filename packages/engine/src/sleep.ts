/**
 * 수면 기록 — 잠든 시각과 일어난 시각으로 수면 시간과 규칙성을 본다.
 * 날짜 키는 "일어난 날".
 */

export interface SleepEntry {
  /** "23:40" */
  bed: string;
  /** "07:10" */
  wake: string;
  /** 1 개운하지 않음 · 2 보통 · 3 개운함 */
  feel?: 1 | 2 | 3;
}

export type SleepLog = Record<string, SleepEntry>;

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

export function fmtHM(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function fmtDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}시간 ${m}분` : `${h}시간`;
}

/** 잠든 시각부터 일어난 시각까지 (자정을 넘겨도) */
export function sleepMinutes(e: SleepEntry): number {
  const d = toMin(e.wake) - toMin(e.bed);
  return d <= 0 ? d + 1440 : d;
}

/** 정오 기준으로 펼친 취침 시각: 22시 → 1320, 새벽 1시 → 1500 */
const bedAxis = (t: string) => {
  const m = toMin(t);
  return m < 12 * 60 ? m + 1440 : m;
};

export interface SleepNight {
  date: string;
  minutes: number;
  bed: string;
  wake: string;
  feel?: 1 | 2 | 3;
}

export interface SleepStats {
  nights: SleepNight[];
  count: number;
  avg?: number;
  /** 평균 취침 시각 "23:50" */
  avgBed?: string;
  avgWake?: string;
  /** 취침 시각 표준편차 (분) */
  bedSpread?: number;
  /** 목표(분) 대비 이 기간 부족분 합 */
  debt: number;
  verdict?: { tone: "good" | "warn" | "info"; text: string };
}

function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const SLEEP_TARGET = 7.5 * 60;

export function sleepStats(log: SleepLog, today: string, days = 7, target = SLEEP_TARGET): SleepStats {
  const nights: SleepNight[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const e = log[date];
    if (e) nights.push({ date, minutes: sleepMinutes(e), bed: e.bed, wake: e.wake, feel: e.feel });
  }
  const count = nights.length;
  if (!count) return { nights, count, debt: 0 };
  const avg = Math.round(nights.reduce((a, n) => a + n.minutes, 0) / count);
  const beds = nights.map((n) => bedAxis(n.bed));
  const wakes = nights.map((n) => toMin(n.wake));
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const mb = mean(beds);
  const bedSpread = Math.round(Math.sqrt(mean(beds.map((b) => (b - mb) ** 2))));
  const debt = nights.reduce((a, n) => a + Math.max(0, target - n.minutes), 0);

  let verdict: SleepStats["verdict"];
  if (count < 3) verdict = { tone: "info", text: "3일 이상 기록하면 평균과 규칙성을 알려 드려요" };
  else if (avg < 6 * 60 + 30) verdict = { tone: "warn", text: `평균 ${fmtDuration(avg)}. 30분만 일찍 누워도 피부·운동 회복이 달라져요` };
  else if (bedSpread > 60) verdict = { tone: "warn", text: `잠드는 시각이 들쭉날쭉해요 (±${bedSpread}분). 같은 시각에 눕는 게 시간보다 중요해요` };
  else if (avg > 9 * 60 + 30) verdict = { tone: "info", text: `평균 ${fmtDuration(avg)}. 오래 자도 피곤하면 수면의 질을 점검해 보세요` };
  else if (avg >= 7 * 60) verdict = { tone: "good", text: `평균 ${fmtDuration(avg)}, 규칙적이에요. 이대로만` };
  else verdict = { tone: "info", text: `평균 ${fmtDuration(avg)}. 7시간까지 조금만 더` };

  return { nights, count, avg, avgBed: fmtHM(mb), avgWake: fmtHM(mean(wakes)), bedSpread, debt, verdict };
}

/** 잠드는 데 걸리는 시간 (분) */
export const SLEEP_LATENCY = 15;

/**
 * 일어날 시각에서 거꾸로 누울 시각. 잠드는 시간까지 더한다.
 * min: 이보다 덜 자면 다음 날 티가 나는 선 (6시간)
 */
export function bedtimeFor(wake: string, target = SLEEP_TARGET): { bed: string; latest: string; target: number } {
  const w = toMin(wake);
  return { bed: fmtHM(w - target - SLEEP_LATENCY), latest: fmtHM(w - 360 - SLEEP_LATENCY), target };
}

function sleepHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 워치에서 불러온 것처럼 보이는 예시 수면 (날짜 = 일어난 날). 주말 아침엔 늦게 일어난다 */
export function sampleSleep(date: string): SleepEntry {
  const h = sleepHash("sleep:" + date);
  const dow = new Date(date + "T00:00:00Z").getUTCDay();
  const weekend = dow === 0 || dow === 6;
  const bed = 23 * 60 + ((h % 100) - 25) + (weekend ? 40 : 0); // 평일 22:35~00:14, 주말 40분 늦게
  const wake = (weekend ? 7 * 60 + 50 : 6 * 60 + 50) + ((h >>> 8) % 50);
  const feel = (1 + ((h >>> 16) % 3)) as 1 | 2 | 3;
  return { bed: fmtHM(bed), wake: fmtHM(wake), feel };
}

/** 최근 n일 중 기록 없는 날만 예시 수면으로 채운다 */
export function sampleSleepWeek(log: SleepLog, today: string, n = 7): SleepLog {
  const out: SleepLog = { ...log };
  for (let i = 0; i < n; i++) {
    const d = new Date(today + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - i);
    const k = d.toISOString().slice(0, 10);
    if (!out[k]) out[k] = sampleSleep(k);
  }
  return out;
}
