"use client";
import { priceInsight, samplePriceHistory, type PriceInsight, type PricePoint } from "@mycodi/engine";
import type { Product } from "./shop-types";

export const nowPrice = (p: Product) => p.salePrice ?? p.price;

/** 예시 상품은 규칙으로 만든 60일 기록, 실제 상품은 볼 때마다 남긴 가격 */
export function historyFor(p: Product, today: string, observed: Record<string, Record<string, number>>): { points: PricePoint[]; sample: boolean } {
  const cur = nowPrice(p);
  if (!cur) return { points: [], sample: false };
  if (p.catalog) return { points: samplePriceHistory(p.id, p.price ?? cur, cur, today), sample: true };
  const log = { ...(observed[p.id] ?? {}), [today]: cur };
  return { points: Object.keys(log).sort().map((date) => ({ date, price: log[date]! })), sample: false };
}

export function insightFor(p: Product, today: string, observed: Record<string, Record<string, number>>): PriceInsight | undefined {
  return priceInsight(historyFor(p, today, observed).points, p.wishPrice);
}

/** 찜 목록에서 눈여겨볼 가격 변화: 최저가이거나 찜한 뒤 5% 이상 내림 */
export function priceDrop(i: PriceInsight | undefined): string | undefined {
  if (!i) return undefined;
  if (i.sinceWish !== undefined && i.sinceWish <= -5) return `찜한 뒤 −${Math.abs(i.sinceWish)}%`;
  if (i.verdict === "lowest") return "최근 최저가";
  return undefined;
}
