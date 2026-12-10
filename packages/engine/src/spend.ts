import type { Item } from "./types";

export interface SpendStats {
  /** 가격을 아는 옷 수 */
  count: number;
  total: number;
  /** 입은 횟수로 나눈 평균 회당 가격 (입은 옷만) */
  avgPerWear?: number;
  /** 회당 가격이 가장 싼 옷 */
  best?: { item: Item; perWear: number };
  /** 산 뒤 한 번도 안 입은 옷, 비싼 순 */
  unworn: Item[];
}

/** 옷값 결산: 산 가격을 넣은 옷으로 회당 가격을 계산한다. */
export function spendStats(closet: Item[]): SpendStats | undefined {
  const bought = closet.filter((i) => (i.source?.price ?? 0) > 0);
  if (!bought.length) return undefined;
  const total = bought.reduce((s, i) => s + i.source!.price!, 0);
  const worn = bought.filter((i) => i.wornDates.length > 0);
  const wears = worn.reduce((s, i) => s + i.wornDates.length, 0);
  const best = worn
    .map((item) => ({ item, perWear: Math.round(item.source!.price! / item.wornDates.length) }))
    .sort((a, b) => a.perWear - b.perWear)[0];
  return {
    count: bought.length,
    total,
    avgPerWear: wears ? Math.round(worn.reduce((s, i) => s + i.source!.price!, 0) / wears) : undefined,
    best,
    unworn: bought.filter((i) => i.wornDates.length === 0).sort((a, b) => b.source!.price! - a.source!.price!),
  };
}
