/**
 * 가격 기록과 "지금 살까" 판단.
 * 무신사 가격 이력 API가 없어 예시 상품은 정해진 규칙으로 지난 가격을 만든다(같은 상품·날짜면 늘 같은 값).
 * 실제 상품은 볼 때마다 남긴 가격(관측값)을 쓴다.
 */
export interface PricePoint {
  date: string;
  price: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

const addDays = (d: string, n: number) => {
  const x = new Date(d + "T00:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};

const round100 = (n: number) => Math.round(n / 100) * 100;

/**
 * 예시 가격 기록: 정가를 기준으로 상품마다 주기가 다른 세일(10~30%)이 며칠씩 열린다.
 * 마지막 날(오늘)은 지금 가격(current)과 같다.
 */
export function samplePriceHistory(id: string, listPrice: number, current: number, today: string, days = 60): PricePoint[] {
  const h = hash(id);
  const period = 18 + (h % 17); // 18~34일마다
  const offset = h % period;
  const len = 3 + (h % 5); // 3~7일
  const depth = 0.1 + ((h >>> 8) % 21) / 100; // 10~30%
  const out: PricePoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const day = days - 1 - i;
    const onSale = (day + offset) % period < len;
    out.push({ date, price: round100(listPrice * (1 - (onSale ? depth : 0))) });
  }
  out[out.length - 1] = { date: today, price: current };
  return out;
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
