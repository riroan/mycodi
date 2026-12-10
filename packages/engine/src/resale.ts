import type { Item, Category } from "./types";

/** 가격을 모를 때 쓰는 종류별 기본 정가 (원, 예시) */
const DEFAULT_PRICE: Record<Category, number> = {
  outer: 129000,
  top: 39000,
  bottom: 59000,
  shoes: 99000,
};

/** 종류별 중고 시장에서 값이 남는 정도 (예시) */
const KEEP: Record<Category, number> = {
  outer: 0.5,
  top: 0.3,
  bottom: 0.38,
  shoes: 0.42,
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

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

export interface ResaleEstimate {
  /** 정가 (모르면 종류별 기본값) */
  base: number;
  /** 정가를 몰라 기본값을 썼는지 */
  guessed: boolean;
  low: number;
  high: number;
  /** 거의 안 입은 옷인지 (상태 좋음) */
  likeNew: boolean;
}

function round1000(n: number): number {
  return Math.max(0, Math.round(n / 1000) * 1000);
}

/** 중고 예상 시세 (예시). 정가 × 종류별 잔존율 × 보유 기간·착용 횟수 감가 */
export function resaleEstimate(item: Item, today: string): ResaleEstimate {
  const known = item.source?.price;
  const base = known && known > 0 ? known : DEFAULT_PRICE[item.category];
  const months = monthsBetween(item.createdAt, today);
  const wears = item.wornDates.length;
  const age = Math.max(0.55, 1 - months * 0.012);
  const wear = Math.max(0.6, 1 - wears * 0.015);
  const jitter = 0.92 + (hash(item.id) % 17) / 100; // 0.92~1.08
  const mid = base * KEEP[item.category] * age * wear * jitter;
  return {
    base,
    guessed: !(known && known > 0),
    low: round1000(mid * 0.85),
    high: round1000(mid * 1.15),
    likeNew: wears <= 3,
  };
}

export interface ResaleCandidate {
  item: Item;
  reason: string;
  /** 마지막으로 입은 뒤(안 입었으면 등록 뒤) 지난 개월 수 */
  idleMonths: number;
  estimate: ResaleEstimate;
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
    out.push({ item, reason, idleMonths: m, estimate: resaleEstimate(item, today) });
  }
  return out.sort((a, b) => b.estimate.high - a.estimate.high || b.idleMonths - a.idleMonths);
}

/** 후보를 모두 팔았을 때 예상 합계 (중간값) */
export function resaleTotal(cands: ResaleCandidate[]): number {
  return round1000(cands.reduce((s, c) => s + (c.estimate.low + c.estimate.high) / 2, 0));
}

/** 중고 거래 검색 링크 (번개장터 검색) */
export function usedMarketSearch(item: Item): string {
  return `https://m.bunjang.co.kr/search/products?q=${encodeURIComponent(item.name)}`;
}

export interface OwnershipCost {
  months: number;
  wears: number;
  /** 그때 팔면 받을 예상 금액 (중간값, 예시 시세) */
  resale: number;
  /** 실제로 쓴 돈 = 가격 − 되판 금액 */
  net: number;
  /** 한 번 입을 때 드는 돈 */
  perWear: number;
}

/** 이 가격에 사서 months개월 동안 주 perWeek번 입고 팔면 (예시 시세 기준) */
export function ownershipCost(item: Item, price: number, today: string, months = 24, perWeek = 1): OwnershipCost {
  const wears = Math.max(1, Math.round((months * 30.44 * perWeek) / 7));
  const end = new Date(today.slice(0, 10) + "T00:00:00Z");
  end.setUTCDate(end.getUTCDate() + Math.round(months * 30.44));
  const sim: Item = { ...item, source: { ...item.source, price }, createdAt: today, wornDates: Array.from({ length: wears }, () => today) };
  const e = resaleEstimate(sim, end.toISOString().slice(0, 10));
  const resale = round1000((e.low + e.high) / 2);
  const net = Math.max(0, price - resale);
  return { months, wears, resale, net, perWear: Math.round(net / wears / 10) * 10 };
}
