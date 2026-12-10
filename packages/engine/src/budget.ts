import type { Item } from "./types";
import type { Order } from "./orders";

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
    if (price && price > 0 && i.createdAt.slice(0, 7) === month) lines.push({ name: i.name, price, date: i.createdAt.slice(0, 10), kind: "closet" });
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
