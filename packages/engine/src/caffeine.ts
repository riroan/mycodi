/** 카페인: 마신 시각과 양으로 몸에 남은 양을 반감기로 계산한다 */

export interface Drink {
  key: string;
  label: string;
  mg: number;
}

export const DRINKS: Drink[] = [
  { key: "americano", label: "아메리카노", mg: 150 },
  { key: "latte", label: "라떼", mg: 75 },
  { key: "coldbrew", label: "콜드브루", mg: 200 },
  { key: "energy", label: "에너지 드링크", mg: 80 },
  { key: "preworkout", label: "운동 부스터", mg: 200 },
  { key: "cola", label: "콜라", mg: 35 },
  { key: "greentea", label: "녹차", mg: 30 },
  { key: "decaf", label: "디카페인", mg: 10 },
];

export interface CaffeineEntry {
  /** HH:MM */
  t: string;
  key: string;
  mg: number;
}

/** 날짜 → 그날 마신 것 */
export type CaffeineLog = Record<string, CaffeineEntry[]>;

/** 성인 평균 반감기 (시간) */
export const HALF_LIFE = 5;
/** 잠들 때 이만큼 아래면 잠에 거의 영향 없음 */
export const SLEEP_SAFE_MG = 50;
/** 하루 권장 최대 (성인) */
export const DAILY_MAX_MG = 400;

const toMin = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const fmtHM = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** 잠자리 시각을 하루 안의 분으로. 새벽(정오 전)은 다음 날로 본다 */
export const bedMin = (bed: string) => {
  const b = toMin(bed);
  return b < 720 ? b + 1440 : b;
};

/** at(분, 자정 넘으면 1440+) 시점에 몸에 남은 카페인 mg */
export function caffeineAt(entries: CaffeineEntry[], at: number, halfLife = HALF_LIFE): number {
  let sum = 0;
  for (const e of entries) {
    const dt = at - toMin(e.t);
    if (dt < 0) continue;
    sum += e.mg * Math.pow(0.5, dt / 60 / halfLife);
  }
  return sum;
}

export function caffeineCurve(entries: CaffeineEntry[], from: number, to: number, step = 30, halfLife = HALF_LIFE): { at: number; mg: number }[] {
  const out: { at: number; mg: number }[] = [];
  for (let at = from; at <= to; at += step) out.push({ at, mg: Math.round(caffeineAt(entries, at, halfLife)) });
  return out;
}

/** 지금 mg 을 더 마셔도 잠들 때 SLEEP_SAFE_MG 아래로 떨어지는 마지막 시각 */
export function cutoffFor(bed: string, mg = 150, entries: CaffeineEntry[] = [], halfLife = HALF_LIFE): string | null {
  const b = bedMin(bed);
  const left = SLEEP_SAFE_MG - caffeineAt(entries, b, halfLife);
  if (left <= 0) return null;
  // mg * 0.5^(dt/h) <= left → dt >= h * log2(mg/left)
  const dt = mg <= left ? 0 : halfLife * Math.log2(mg / left) * 60;
  const at = b - dt;
  // 오늘 아침 6시보다 이르면 오늘은 이미 늦었다
  if (at < 360) return null;
  return fmtHM(Math.floor(at / 10) * 10);
}

export type CaffeineVerdict = "good" | "meh" | "bad";

export function caffeineReport(entries: CaffeineEntry[], bed: string, halfLife = HALF_LIFE) {
  const total = entries.reduce((s, e) => s + e.mg, 0);
  // 판정은 반올림 전 값으로 (49.6mg이 50으로 보여 '얕아질 수 있어요'가 되지 않게)
  const raw = caffeineAt(entries, bedMin(bed), halfLife);
  const verdict: CaffeineVerdict = raw < SLEEP_SAFE_MG ? "good" : raw < 100 ? "meh" : "bad";
  const atBed = verdict === "good" ? Math.min(Math.round(raw), SLEEP_SAFE_MG - 1) : Math.round(raw);
  // 잠자리에 남은 양이 50mg 이하로 떨어지는 시각
  let clearAt: number | null = null;
  if (raw >= SLEEP_SAFE_MG) {
    for (let at = bedMin(bed); at < bedMin(bed) + 1440; at += 10) {
      if (caffeineAt(entries, at, halfLife) < SLEEP_SAFE_MG) {
        clearAt = at;
        break;
      }
    }
  }
  const text =
    total === 0
      ? "오늘은 아직 카페인이 없어요."
      : verdict === "good"
        ? `잠들 때 약 ${atBed}mg 남아요. 잠에는 거의 영향 없어요.`
        : verdict === "meh"
          ? `잠들 때 약 ${atBed}mg 남아요. 커피 반 잔쯤이라 잠이 얕아질 수 있어요.`
          : `잠들 때 약 ${atBed}mg 남아요. 커피 한 잔을 자기 직전에 마신 셈이에요.`;
  return { total, atBed, verdict, overMax: total > DAILY_MAX_MG, clearAt: clearAt === null ? null : fmtHM(clearAt), text };
}
