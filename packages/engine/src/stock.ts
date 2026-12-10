/**
 * 사이즈별 재고와 재입고 알림.
 * 무신사 재고 API가 없어 예시 상품은 정해진 규칙으로 재고를 만든다(같은 상품·사이즈·날짜면 늘 같은 값):
 * 사이즈마다 주기가 다른 "품절 기간"이 있고, 품절 직전 며칠은 재고가 적다.
 */
export interface StockInfo {
  /** 남은 수량 (0이면 품절) */
  left: number;
  /** 품절이면 다시 들어오는 날 */
  restockOn?: string;
}

export interface RestockWatch {
  productId: string;
  size: string;
  /** 알림을 건 날 */
  since: string;
  name: string;
}

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

const DAY = 86400000;
const dayNum = (d: string) => Math.floor(Date.parse(d + "T00:00:00Z") / DAY);
const fromDay = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

export function sampleStock(productId: string, size: string, date: string): StockInfo {
  const h = hash(productId + ":" + size);
  // 넉넉한 사이즈는 거의 품절되지 않는다
  if (h % 5 >= 3) return { left: 12 + (h % 30) };
  const period = 21 + (h % 19); // 21~39일마다
  const out = 4 + ((h >>> 8) % 8); // 4~11일 품절
  const day = dayNum(date);
  const pos = (day + ((h >>> 4) % period)) % period;
  if (pos < out) return { left: 0, restockOn: fromDay(day + (out - pos)) };
  // 재입고 직후 넉넉 → 품절 직전 몇 개
  const toOut = period - pos;
  return { left: toOut <= 4 ? toOut : 6 + ((h >>> 12) % 20) };
}

/** 사이즈 칩에 쓸 짧은 문구 */
export function stockLabel(s: StockInfo): string | undefined {
  if (s.left === 0) return "품절";
  if (s.left <= 5) return `${s.left}개 남음`;
  return undefined;
}

/** 알림 건 것 중 지금 다시 들어온 것 */
export function restocked(watches: RestockWatch[], today: string, stock: (w: RestockWatch) => StockInfo = (w) => sampleStock(w.productId, w.size, today)): RestockWatch[] {
  return watches.filter((w) => w.since <= today && stock(w).left > 0);
}
