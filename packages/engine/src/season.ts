import type { Item } from "./types";
import { bandFor, effectiveTemp, type Band } from "./weather";

/** 서울 월평균 최저/최고 기온 (대략, 1월부터) */
export const SEOUL_MONTHLY: [number, number][] = [
  [-6, 2], [-4, 5], [2, 11], [8, 18], [13, 24], [18, 27], [22, 29], [22, 30], [17, 26], [9, 20], [2, 11], [-4, 4],
];

/** 이번 달과 다음 달에 나올 법한 기온 구간들 (평년보다 춥거나 더운 날 포함) */
export function seasonBands(month: number, coldSensitivity = 0): Band[] {
  const out = new Map<string, Band>();
  for (const m of [month, (month + 1) % 12]) {
    const [lo, hi] = SEOUL_MONTHLY[m]!;
    for (const d of [-4, 0, 4]) out.set(bandFor(effectiveTemp({ tMin: lo + d, tMax: hi + d, rainProb: 0 }, coldSensitivity)).label, bandFor(effectiveTemp({ tMin: lo + d, tMax: hi + d, rainProb: 0 }, coldSensitivity)));
  }
  return [...out.values()];
}

function fits(item: Item, bands: Band[]): boolean {
  if (item.category === "shoes") return true;
  if (item.tags?.includes("sport")) return true;
  return bands.some((b) => {
    if (item.category === "outer") return b.outer !== "none" && Math.abs(item.warmth - b.outerWarmth) <= 1;
    // 상의·하의는 겹쳐 입으니 추천과 같은 기준(3단계 미만 차이)
    const t = item.category === "top" ? b.topWarmth : b.bottomWarmth;
    return Math.abs(item.warmth - t) < 3;
  });
}

export interface SeasonSwap {
  /** 지금 꺼내 둔 옷 중 두 달 동안 입을 일 없는 것 */
  toStore: Item[];
  /** 보관 중인데 다시 입을 때가 된 것 */
  toBring: Item[];
}

/** month: 0~11 */
export function seasonSwap(closet: Item[], month: number, coldSensitivity = 0): SeasonSwap {
  const bands = seasonBands(month, coldSensitivity);
  return {
    toStore: closet.filter((i) => !i.stored && !fits(i, bands)),
    toBring: closet.filter((i) => i.stored && fits(i, bands)),
  };
}
