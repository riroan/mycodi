/**
 * 근처 미용실·바버샵. 지도·예약 API가 없어 가상 매장과 빈 시간을 규칙으로 만든다(같은 날이면 늘 같은 값).
 * 실제 매장은 네이버 지도 검색 링크로 보낸다.
 */
import type { HairStyle } from "./groom";

export interface Salon {
  id: string;
  name: string;
  kind: "barber" | "salon";
  area: string;
  walkMin: number;
  rating: number;
  reviews: number;
  cut: number;
  /** 펌 (커트 별도) */
  perm?: number;
  /** 옆머리 다운펌 */
  downPerm?: number;
  /** 잘하는 스타일 key */
  good: string[];
  tags: string[];
}

export const SALONS: Salon[] = [
  { id: "s1", name: "블루클립 바버샵", kind: "barber", area: "역삼동", walkMin: 6, rating: 4.9, reviews: 812, cut: 25000, good: ["ivy", "crop", "slick"], tags: ["남성 전문", "페이드", "면도"] },
  { id: "s2", name: "헤어 오브 맨", kind: "salon", area: "역삼동", walkMin: 4, rating: 4.7, reviews: 1290, cut: 18000, perm: 60000, downPerm: 25000, good: ["part-perm", "comma", "shadow", "dandy"], tags: ["남성 펌", "다운펌"] },
  { id: "s3", name: "더 그루밍룸", kind: "barber", area: "선릉", walkMin: 12, rating: 4.8, reviews: 540, cut: 30000, good: ["slick", "ivy"], tags: ["클래식", "포마드 스타일링"] },
  { id: "s4", name: "모노 헤어", kind: "salon", area: "역삼동", walkMin: 8, rating: 4.6, reviews: 2210, cut: 16000, perm: 55000, downPerm: 20000, good: ["dandy", "leaf", "comma"], tags: ["가성비", "남녀 모두"] },
  { id: "s5", name: "살롱 드 옴므", kind: "salon", area: "강남역", walkMin: 15, rating: 4.9, reviews: 980, cut: 28000, perm: 80000, downPerm: 30000, good: ["leaf", "shadow", "part-perm"], tags: ["남성 펌", "디자이너 지정"] },
  { id: "s6", name: "짧은머리 연구소", kind: "barber", area: "선릉", walkMin: 10, rating: 4.7, reviews: 430, cut: 20000, good: ["crop", "ivy"], tags: ["투블럭", "빠른 커트"] },
  { id: "s7", name: "데일리 컷", kind: "salon", area: "역삼동", walkMin: 3, rating: 4.4, reviews: 3120, cut: 13000, perm: 45000, downPerm: 15000, good: ["dandy", "crop"], tags: ["예약 없이", "가성비"] },
];

const DAY = 86400000;
const addDays = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 이 스타일에 드는 대략의 값 */
export function stylePrice(s: Salon, style: Pick<HairStyle, "perm" | "request">): { total: number; parts: string[] } | undefined {
  const parts = [`커트 ${s.cut.toLocaleString("ko-KR")}`];
  let total = s.cut;
  if (style.perm) {
    if (!s.perm) return undefined; // 펌을 안 하는 곳
    total += s.perm;
    parts.push(`펌 ${s.perm.toLocaleString("ko-KR")}`);
  }
  if (/다운펌/.test(style.request) && s.downPerm) {
    total += s.downPerm;
    parts.push(`다운펌 ${s.downPerm.toLocaleString("ko-KR")}`);
  }
  return { total, parts };
}

export interface SalonPick {
  salon: Salon;
  price: { total: number; parts: string[] };
  specialist: boolean;
}

/** 이 스타일을 할 수 있는 곳: 잘하는 곳 먼저, 그다음 평점·거리 */
export function salonsFor(style: Pick<HairStyle, "key" | "perm" | "request">, limit = 3): SalonPick[] {
  return SALONS.flatMap((salon) => {
    const price = stylePrice(salon, style);
    return price ? [{ salon, price, specialist: salon.good.includes(style.key) }] : [];
  })
    .sort((a, b) => Number(b.specialist) - Number(a.specialist) || b.salon.rating - a.salon.rating || a.salon.walkMin - b.salon.walkMin)
    .slice(0, limit);
}

/** 빈 예약 시간 (오늘부터 days일, 지난 시각은 뺀다) */
export function openSlots(salonId: string, today: string, nowMin: number, days = 3): { date: string; times: string[] }[] {
  const out: { date: string; times: string[] }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const times: string[] = [];
    for (let m = 10 * 60; m <= 20 * 60; m += 30) {
      if (i === 0 && m < nowMin + 60) continue;
      if (hash(salonId + date + m) % 10 < 3) times.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
    }
    out.push({ date, times });
  }
  return out;
}

export function naverMapSearch(query: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}
