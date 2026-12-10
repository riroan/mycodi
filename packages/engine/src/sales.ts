import type { Category } from "./types";

/** 시즌 세일 일정 (예시). 실제 쇼핑몰 행사 대신 흔한 시기로 만든 달력 */
export interface SaleEvent {
  name: string;
  /** MM-DD */
  start: string;
  end: string;
  /** 최대 할인율 % */
  maxPct: number;
  /** 정해진 종류만 할인. 없으면 전체 */
  categories?: Category[];
}

export const SALE_CALENDAR: SaleEvent[] = [
  { name: "새해 세일", start: "01-01", end: "01-07", maxPct: 25 },
  { name: "겨울 시즌오프", start: "02-20", end: "03-05", maxPct: 50, categories: ["outer"] },
  { name: "봄맞이 세일", start: "04-10", end: "04-16", maxPct: 20 },
  { name: "여름 시즌오프", start: "07-10", end: "07-25", maxPct: 40, categories: ["top", "bottom"] },
  { name: "가을 아우터 선판매", start: "09-01", end: "09-10", maxPct: 15, categories: ["outer"] },
  { name: "블랙프라이데이", start: "11-20", end: "11-30", maxPct: 40 },
  { name: "연말 세일", start: "12-20", end: "12-26", maxPct: 30 },
];

export interface UpcomingSale extends SaleEvent {
  startDate: string;
  endDate: string;
  /** 시작까지 남은 날 (진행 중이면 0) */
  inDays: number;
  ongoing: boolean;
}

const days = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);

/** 오늘 진행 중이거나 다가오는 세일 n개 */
export function upcomingSales(today: string, n = 3): UpcomingSale[] {
  const y = Number(today.slice(0, 4));
  const out: UpcomingSale[] = [];
  for (const yr of [y, y + 1]) {
    for (const s of SALE_CALENDAR) {
      const startDate = `${yr}-${s.start}`;
      const endDate = `${yr}-${s.end}`;
      if (endDate < today) continue;
      const ongoing = startDate <= today;
      out.push({ ...s, startDate, endDate, ongoing, inDays: ongoing ? 0 : days(today, startDate) });
    }
  }
  return out.sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, n);
}

/** 세일에서 실제로 기대할 만한 할인 (최대치의 60%) */
export const typicalPct = (s: SaleEvent) => Math.round(s.maxPct * 0.6);

/** 찜한 상품 중 이 세일에 해당하는 것과 아낄 만한 금액 */
export function saleSavings(s: SaleEvent, wish: { price: number; category?: Category }[]): { count: number; save: number } {
  const hit = wish.filter((w) => !s.categories || (w.category && s.categories.includes(w.category)));
  const pct = typicalPct(s) / 100;
  return { count: hit.length, save: Math.round(hit.reduce((a, w) => a + w.price * pct, 0) / 100) * 100 };
}
