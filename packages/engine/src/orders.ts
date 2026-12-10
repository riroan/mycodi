/** 주문·배송 추적 (예시). 실제 택배사 조회 대신 주문일로 단계를 정한다 */

export interface Order {
  id: string;
  productId: string;
  name: string;
  price?: number;
  size?: string;
  /** YYYY-MM-DD */
  orderedOn: string;
  /** 받은 뒤 옷장에 넣었으면 그 날 */
  closetOn?: string;
  /** 반품했으면 그 날 */
  returnedOn?: string;
}

export type DeliveryStage = "paid" | "preparing" | "shipping" | "out" | "arrived";

export const STAGE_LABEL: Record<DeliveryStage, string> = {
  paid: "결제 완료",
  preparing: "상품 준비 중",
  shipping: "배송 중",
  out: "오늘 도착 예정",
  arrived: "배송 완료",
};

export const STAGES: DeliveryStage[] = ["paid", "preparing", "shipping", "out", "arrived"];

/** 받은 뒤 반품 신청할 수 있는 날 수 (예시 기준) */
export const RETURN_DAYS = 7;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function addDay(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86400000);
}

export interface DeliveryStatus {
  stage: DeliveryStage;
  /** 도착(예정)일 */
  arriveOn: string;
  /** 반품 마감일 (도착일 + 7일) */
  returnBy: string;
  /** 반품 마감까지 남은 날 (도착 전이면 undefined) */
  returnLeft?: number;
  /** 예시 송장 번호 */
  tracking: string;
}

/** 주문 후 1~3일(주문마다 고정)에 도착. 도착 전날은 배송 중, 그 전은 준비 중 */
export function deliveryStatus(o: Order, today: string): DeliveryStatus {
  const lead = 1 + (hash(o.id) % 3);
  const arriveOn = addDay(o.orderedOn, lead);
  const returnBy = addDay(arriveOn, RETURN_DAYS);
  const left = daysBetween(today, arriveOn);
  const since = daysBetween(o.orderedOn, today);
  const stage: DeliveryStage =
    left < 0 ? "arrived" : left === 0 ? "out" : since <= 0 ? "paid" : left === 1 ? "shipping" : "preparing";
  const tracking = String(hash("t" + o.id)).padStart(10, "0").slice(0, 10) + String(hash(o.id) % 100).padStart(2, "0");
  return { stage, arriveOn, returnBy, returnLeft: stage === "arrived" ? daysBetween(today, returnBy) : undefined, tracking };
}

export interface OrderAlert {
  order: Order;
  kind: "arriving" | "arrived" | "return";
  text: string;
}

/** 오늘 화면에 띄울 알림: 오늘 도착, 받았는데 옷장에 안 넣음, 반품 마감 임박(2일 이내) */
export function orderAlerts(orders: Order[], today: string): OrderAlert[] {
  const out: OrderAlert[] = [];
  for (const o of orders) {
    if (o.returnedOn) continue;
    const s = deliveryStatus(o, today);
    if (s.stage === "out") out.push({ order: o, kind: "arriving", text: `${o.name} 오늘 도착 예정` });
    else if (s.stage === "arrived" && s.returnLeft !== undefined && s.returnLeft >= 0) {
      if (!o.closetOn && s.returnLeft <= 2) out.push({ order: o, kind: "return", text: `${o.name} 반품 마감 ${s.returnLeft === 0 ? "오늘" : `D-${s.returnLeft}`}` });
      else if (!o.closetOn && daysBetween(s.arriveOn, today) <= 1) out.push({ order: o, kind: "arrived", text: `${o.name} 도착했어요` });
    }
  }
  return out;
}
