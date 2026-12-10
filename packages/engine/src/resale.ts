import type { Item } from "./types";

function monthsBetween(from: string, to: string): number {
  const a = new Date(from.slice(0, 10) + "T00:00:00Z").getTime();
  const b = new Date(to.slice(0, 10) + "T00:00:00Z").getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, (b - a) / (30.44 * 86400000));
}

function lastWorn(item: Item): string | undefined {
  let last: string | undefined;
  for (const d of item.wornDates) if (!last || d > last) last = d;
  return last;
}

export interface ResaleCandidate {
  item: Item;
  reason: string;
  /** 마지막으로 입은 뒤(안 입었으면 등록 뒤) 지난 개월 수 */
  idleMonths: number;
}

/**
 * 정리 후보: 6개월 넘게 안 입었거나, 등록한 지 4개월이 넘도록 한 번도 안 입은 옷.
 * 넣어 둔 옷(계절 보관)은 철이 지난 것이니 기준을 12개월로 늘린다.
 */
export function resaleCandidates(items: Item[], today: string): ResaleCandidate[] {
  const out: ResaleCandidate[] = [];
  for (const item of items) {
    const last = lastWorn(item);
    const idle = monthsBetween(last ?? item.createdAt, today);
    const limit = item.stored ? 12 : last ? 6 : 4;
    if (idle < limit) continue;
    const m = Math.floor(idle);
    const reason = last ? `${m}개월째 안 입었어요` : `산 지 ${m}개월, 아직 안 입었어요`;
    out.push({ item, reason, idleMonths: m });
  }
  return out.sort((a, b) => b.idleMonths - a.idleMonths);
}

/** 중고 거래 검색 링크 (번개장터 검색) */
export function usedMarketSearch(item: Item): string {
  return `https://m.bunjang.co.kr/search/products?q=${encodeURIComponent(item.name)}`;
}

export interface OwnershipCost {
  months: number;
  wears: number;
  /** 한 번 입을 때 드는 돈 */
  perWear: number;
}

/** 이 가격에 사서 months개월 동안 주 perWeek번 입으면 한 번에 얼마 */
export function ownershipCost(price: number, months = 24, perWeek = 1): OwnershipCost {
  const wears = Math.max(1, Math.round((months * 30.44 * perWeek) / 7));
  return { months, wears, perWear: Math.round(price / wears / 10) * 10 };
}
