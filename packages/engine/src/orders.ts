/** 주문 기록. 택배 조회 API가 없어 받은 날은 내가 누른다 */

export interface Order {
  id: string;
  productId: string;
  name: string;
  price?: number;
  size?: string;
  /** YYYY-MM-DD */
  orderedOn: string;
  /** 받았어요를 누른 날 */
  arrivedOn?: string;
  /** 받은 뒤 옷장에 넣었으면 그 날 */
  closetOn?: string;
  /** 반품했으면 그 날 */
  returnedOn?: string;
}

export type DeliveryStage = "waiting" | "arrived";

export const STAGE_LABEL: Record<DeliveryStage, string> = {
  waiting: "배송 기다리는 중",
  arrived: "받음",
};

/** 받은 뒤 반품(청약철회)할 수 있는 날 수 */
export const RETURN_DAYS = 7;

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
  /** 반품 마감일 (받은 날 + 7일) */
  returnBy?: string;
  /** 반품 마감까지 남은 날 */
  returnLeft?: number;
}

export function deliveryStatus(o: Order, today: string): DeliveryStatus {
  if (!o.arrivedOn) return { stage: "waiting" };
  const returnBy = addDay(o.arrivedOn, RETURN_DAYS);
  return { stage: "arrived", returnBy, returnLeft: daysBetween(today, returnBy) };
}

export interface OrderAlert {
  order: Order;
  kind: "return";
  text: string;
}

/** 오늘 화면에 띄울 알림: 받았는데 옷장에 안 넣었고 반품 마감이 2일 이내 */
export function orderAlerts(orders: Order[], today: string): OrderAlert[] {
  const out: OrderAlert[] = [];
  for (const o of orders) {
    if (o.returnedOn || o.closetOn) continue;
    const s = deliveryStatus(o, today);
    if (s.returnLeft !== undefined && s.returnLeft >= 0 && s.returnLeft <= 2)
      out.push({ order: o, kind: "return", text: `${o.name} 반품 마감 ${s.returnLeft === 0 ? "오늘" : `D-${s.returnLeft}`}` });
  }
  return out;
}
