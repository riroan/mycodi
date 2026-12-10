/**
 * 가격 기록과 "지금 살까" 판단.
 * 가격 이력 API가 없어 상품을 볼 때마다 남긴 가격(관측값)으로 흐름을 만든다.
 */
export interface PricePoint {
  date: string;
  price: number;
}

export type PriceVerdict = "lowest" | "good" | "normal" | "wait";

export interface PriceInsight {
  now: number;
  low: number;
  high: number;
  avg: number;
  /** 찜한 날 가격 대비 % (음수면 내림) */
  sinceWish?: number;
  verdict: PriceVerdict;
  text: string;
}

export function priceInsight(history: PricePoint[], wishPrice?: number): PriceInsight | undefined {
  if (history.length < 2) return undefined;
  const prices = history.map((p) => p.price);
  const now = prices[prices.length - 1]!;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
  const sinceWish = wishPrice ? Math.round(((now - wishPrice) / wishPrice) * 100) : undefined;
  const span = history.length;
  let verdict: PriceVerdict;
  let text: string;
  if (now <= low && high > low) {
    verdict = "lowest";
    text = `최근 ${span}일 중 가장 싸요`;
  } else if (now < avg * 0.95) {
    verdict = "good";
    text = `최근 ${span}일 평균보다 ${Math.round((1 - now / avg) * 100)}% 싸요`;
  } else if (now >= high && high > low) {
    verdict = "wait";
    text = `지금은 정가예요. 최근 ${span}일 안에 ${Math.round((1 - low / high) * 100)}%까지 내려간 적이 있어요`;
  } else {
    verdict = "normal";
    text = `보통 가격이에요 (최저 ${low.toLocaleString("ko-KR")}원)`;
  }
  return { now, low, high, avg, sinceWish, verdict, text };
}

/** 관측한 가격을 날짜별로 남긴다 (같은 날은 마지막 값). 오래된 것은 maxDays 만큼만 */
export function recordPrice(log: Record<string, number>, date: string, price: number, maxDays = 120): Record<string, number> {
  const next = { ...log, [date]: price };
  const keep = Object.keys(next).sort().slice(-maxDays);
  return Object.fromEntries(keep.map((d) => [d, next[d]!]));
}
