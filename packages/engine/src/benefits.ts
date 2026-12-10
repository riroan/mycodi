/**
 * 혜택가: 할인가 → 회원 등급 할인 → 쿠폰 하나 → 적립.
 * 쇼핑몰 등급·쿠폰 API가 없어 등급 표와 상품별 쿠폰은 예시다(실제 정책과 다를 수 있음).
 */
export interface Grade {
  lv: number;
  label: string;
  /** 등급 할인 % */
  discount: number;
  /** 적립 % */
  points: number;
}

export const GRADES: Grade[] = [
  { lv: 1, label: "LV.1", discount: 0, points: 0.5 },
  { lv: 2, label: "LV.2", discount: 1, points: 1 },
  { lv: 3, label: "LV.3", discount: 2, points: 1.5 },
  { lv: 4, label: "LV.4", discount: 3, points: 2 },
  { lv: 5, label: "LV.5", discount: 5, points: 3 },
];

export interface Coupon {
  label: string;
  kind: "rate" | "amount";
  value: number;
  /** 최소 결제 금액 */
  min?: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 상품마다 정해진 예시 쿠폰 0~2장 */
export function sampleCoupons(id: string, brand = ""): Coupon[] {
  const h = hash(id + ":coupon");
  const out: Coupon[] = [];
  if (h % 3 !== 0) out.push({ label: `${brand ? brand + " " : ""}브랜드 쿠폰`, kind: "rate", value: [5, 7, 10][h % 3 === 1 ? 0 : (h >>> 3) % 3]! });
  if ((h >>> 6) % 2 === 0) out.push({ label: "장바구니 쿠폰", kind: "amount", value: 5000, min: 50000 });
  return out;
}

export interface BenefitPrice {
  final: number;
  steps: { label: string; amount: number }[];
  points: number;
  coupon?: Coupon;
}

const r10 = (n: number) => Math.round(n / 10) * 10;

/** 쿠폰은 가장 많이 깎이는 한 장만 */
export function benefitPrice(price: number, grade: Grade, coupons: Coupon[]): BenefitPrice {
  const steps: BenefitPrice["steps"] = [];
  let cur = price;
  if (grade.discount) {
    const d = r10((cur * grade.discount) / 100);
    steps.push({ label: `${grade.label} 등급 ${grade.discount}%`, amount: d });
    cur -= d;
  }
  const off = (c: Coupon) => (c.min && cur < c.min ? 0 : c.kind === "rate" ? r10((cur * c.value) / 100) : Math.min(c.value, cur));
  const best = [...coupons].sort((a, b) => off(b) - off(a))[0];
  if (best && off(best) > 0) {
    const d = off(best);
    steps.push({ label: `${best.label} ${best.kind === "rate" ? best.value + "%" : best.value.toLocaleString("ko-KR") + "원"}`, amount: d });
    cur -= d;
  }
  return { final: cur, steps, points: Math.floor((cur * grade.points) / 100), coupon: best && off(best) > 0 ? best : undefined };
}
