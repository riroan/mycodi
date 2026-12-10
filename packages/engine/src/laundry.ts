import type { Item } from "./types";

/**
 * 몇 번 입으면 빨 때인지. 흔히 권하는 기준을 조금 넉넉하게 잡았다.
 * 속에 바로 닿는 옷은 1~2번, 청바지·아우터는 훨씬 길게. 신발은 세지 않는다.
 */
export const WASH_AFTER: Record<string, number> = {
  tshirt: 1,
  sleeveless: 1,
  polo: 2,
  shirt: 2,
  oxford: 2,
  linen: 2,
  sweatshirt: 4,
  hoodie: 4,
  knit: 5,
  cardigan: 5,
  turtleneck: 3,
  jeans: 8,
  slacks: 4,
  chino: 4,
  shorts: 2,
  jogger: 3,
  training: 1,
  coat: 20,
  padding: 20,
  jacket: 10,
  blazer: 10,
  windbreaker: 10,
  fleece: 6,
};

const CAT_DEFAULT: Record<Item["category"], number | undefined> = { top: 2, bottom: 4, outer: 12, shoes: undefined };

/** 이 옷은 몇 번 입고 빨면 되는지. 신발은 undefined */
export function washAfter(item: Item): number | undefined {
  if (item.category === "shoes") return undefined;
  if (item.tags?.includes("sport")) return 1;
  return WASH_AFTER[item.sub] ?? CAT_DEFAULT[item.category];
}

export interface LaundryState {
  /** 마지막 세탁 뒤로 입은 횟수 */
  wears: number;
  limit?: number;
  /** 빨 때가 됐거나 지남 */
  due: boolean;
}

/** 이보다 오래된 착용은 그새 빨았겠거니 하고 세지 않는다 */
export const LAUNDRY_WINDOW_DAYS = 21;

export function laundryState(item: Item, today?: string): LaundryState {
  const limit = washAfter(item);
  let since = item.washedOn ?? "";
  if (today) {
    const d = new Date(Date.parse(today + "T00:00:00Z") - LAUNDRY_WINDOW_DAYS * 864e5).toISOString().slice(0, 10);
    if (d > since) since = d;
  }
  // 같은 날 빨았다면 그날 입은 건 빨기 전으로 본다
  const wears = item.wornDates.filter((d) => d > since).length;
  return { wears, limit, due: limit !== undefined && wears >= limit };
}

export interface LaundryList {
  /** 빨 때가 된 옷 (바구니에 아직 안 넣은 것) */
  due: { item: Item; wears: number; limit: number }[];
  /** 바구니에 넣어 둔 옷 */
  basket: Item[];
}

export function laundryList(closet: Item[], today?: string): LaundryList {
  const due: LaundryList["due"] = [];
  const basket: Item[] = [];
  for (const item of closet) {
    if (item.stored) continue;
    if (item.inLaundry) {
      basket.push(item);
      continue;
    }
    const s = laundryState(item, today);
    if (s.due && s.limit !== undefined) due.push({ item, wears: s.wears, limit: s.limit });
  }
  due.sort((a, b) => b.wears / b.limit - a.wears / a.limit);
  return { due, basket };
}

/** 바구니에 넣기 / 빨래 끝 */
export function toBasket(item: Item): Item {
  return { ...item, inLaundry: true };
}
export function washed(item: Item, today: string): Item {
  return { ...item, inLaundry: false, washedOn: today };
}
