import type { Item } from "./types";
import type { Order } from "./orders";

/**
 * 저장된 시각(ISO, UTC)을 기기 시간대의 날짜로. 이미 날짜(YYYY-MM-DD)면 그대로.
 * toISOString().slice(0,10)은 UTC 날짜라 한국 오전 9시 전에 등록한 옷이 전날로 잡힌다.
 */
export function localDay(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface MonthSpend {
  /** YYYY-MM */
  month: string;
  total: number;
  /** 옷장에 넣은 옷(가격 아는 것)과 아직 옷장에 안 넣은 주문 */
  lines: { name: string; price: number; date: string; kind: "closet" | "order" }[];
}

/**
 * 이번 달 옷값. 반품한 주문은 빼고, 옷장에 넣은 주문은 옷장 쪽에서 한 번만 센다
 * (주문에서 옷장에 넣은 옷은 같은 달 같은 이름·가격이면 같은 것으로 본다).
 */
export function monthSpend(closet: Item[], orders: Order[], today: string): MonthSpend {
  const month = today.slice(0, 7);
  const lines: MonthSpend["lines"] = [];
  for (const i of closet) {
    const price = i.source?.price;
    const day = localDay(i.createdAt);
    if (price && price > 0 && day.slice(0, 7) === month) lines.push({ name: i.name, price, date: day, kind: "closet" });
  }
  for (const o of orders) {
    if (o.returnedOn || o.closetOn || !o.price || o.orderedOn.slice(0, 7) !== month) continue;
    lines.push({ name: o.name, price: o.price, date: o.orderedOn, kind: "order" });
  }
  lines.sort((a, b) => b.date.localeCompare(a.date));
  return { month, total: lines.reduce((s, l) => s + l.price, 0), lines };
}

export interface BudgetState {
  budget: number;
  spent: number;
  left: number;
  pct: number;
  over: boolean;
}

export function budgetState(budget: number, spent: number): BudgetState {
  const left = budget - spent;
  return { budget, spent, left, pct: budget > 0 ? Math.round((spent / budget) * 100) : 0, over: left < 0 };
}
